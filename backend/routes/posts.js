const router = require('express').Router();
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const Post = require('../models/Post');
const { protect } = require('../middleware/auth');

// ─── Cloudinary Configuration ─────────────────────────────────────────────────
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Store uploaded images directly to Cloudinary
const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'social-posts',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    transformation: [{ width: 1080, crop: 'limit', quality: 'auto' }],
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB limit
});

// ─── GET /api/posts ────────────────────────────────────────────────────────────
// Query params: ?page=1&limit=10&sort=latest|likes|comments
router.get('/', async (req, res) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(20, parseInt(req.query.limit) || 10);
    const sort  = req.query.sort || 'latest';
    const skip  = (page - 1) * limit;

    // Build sort criteria
    let sortObj = {};
    if (sort === 'likes')    sortObj = { likesCount: -1, createdAt: -1 };
    else if (sort === 'comments') sortObj = { commentsCount: -1, createdAt: -1 };
    else sortObj = { createdAt: -1 };

    // Use aggregation so we can sort by computed array lengths
    const posts = await Post.aggregate([
      {
        $addFields: {
          likesCount:    { $size: '$likes' },
          commentsCount: { $size: '$comments' },
        },
      },
      { $sort: sortObj },
      { $skip: skip },
      { $limit: limit },
    ]);

    const total = await Post.countDocuments();

    res.json({
      posts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasMore: page * limit < total,
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Helper: wrap multer middleware in a promise so errors don't crash the server
const runUpload = (req, res) =>
  new Promise((resolve, reject) => {
    upload.single('image')(req, res, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });

// ─── POST /api/posts ───────────────────────────────────────────────────────────
// Protected — requires JWT. Accepts multipart/form-data for image uploads.
router.post('/', protect, async (req, res) => {
  try {
    // Only run upload middleware if the request contains a file
    const contentType = req.headers['content-type'] || '';
    if (contentType.includes('multipart/form-data')) {
      await runUpload(req, res);
    }

    const { text } = req.body;
    const imageUrl = req.file ? req.file.path : '';

    // At least one of text or image must be provided
    if (!text?.trim() && !imageUrl) {
      return res.status(400).json({ message: 'Post must contain text or an image' });
    }

    const post = await Post.create({
      author: {
        userId:      req.user._id,
        username:    req.user.username,
        avatarColor: req.user.avatarColor,
      },
      text:  text?.trim() || '',
      image: imageUrl,
    });

    const postObj = post.toObject();
    postObj.likesCount    = 0;
    postObj.commentsCount = 0;

    res.status(201).json(postObj);
  } catch (err) {
    console.error('Create post error:', err.message);
    // Cloudinary or upload error — return friendly message
    if (err.message?.includes('cloud') || err.http_code) {
      return res.status(500).json({ message: 'Image upload failed. Check Cloudinary credentials.' });
    }
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── PUT /api/posts/:id/like ───────────────────────────────────────────────────
// Toggle like — adds username if not liked, removes if already liked
router.put('/:id/like', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const username  = req.user.username;
    const alreadyLiked = post.likes.includes(username);

    if (alreadyLiked) {
      post.likes = post.likes.filter((u) => u !== username);
    } else {
      post.likes.push(username);
    }

    await post.save();

    res.json({
      likes:      post.likes,
      likesCount: post.likes.length,
      liked:      !alreadyLiked,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── POST /api/posts/:id/comment ──────────────────────────────────────────────
// Add a comment to a post
router.post('/:id/comment', protect, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text?.trim()) {
      return res.status(400).json({ message: 'Comment text is required' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const comment = {
      userId:      req.user._id,
      username:    req.user.username,
      avatarColor: req.user.avatarColor,
      text:        text.trim(),
    };

    post.comments.push(comment);
    await post.save();

    // Return just the new comment + updated count
    const newComment = post.comments[post.comments.length - 1];
    res.status(201).json({
      comment:       newComment,
      commentsCount: post.comments.length,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── GET /api/posts/:id/comments ──────────────────────────────────────────────
// Fetch all comments for a specific post
router.get('/:id/comments', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).select('comments');
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json({ comments: post.comments });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
