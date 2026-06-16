const router  = require('express').Router();
const User    = require('../models/User');
const Post    = require('../models/Post');
const { protect } = require('../middleware/auth');

// ─── GET /api/users/:username ─────────────────────────────────────────────────
// Public — returns profile info + post count for any user
router.get('/:username', async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .select('-password -email');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const postCount = await Post.countDocuments({ 'author.username': req.params.username });

    res.json({
      _id:          user._id,
      username:     user.username,
      avatarColor:  user.avatarColor,
      bio:          user.bio,
      followers:    user.followers || [],
      following:    user.following || [],
      followerCount: (user.followers || []).length,
      followingCount: (user.following || []).length,
      postCount,
      createdAt:    user.createdAt,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── GET /api/users/:username/posts ──────────────────────────────────────────
// Public — returns paginated posts for a specific user
router.get('/:username/posts', async (req, res) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(20, parseInt(req.query.limit) || 10);
    const skip  = (page - 1) * limit;

    const posts = await Post.aggregate([
      { $match: { 'author.username': req.params.username } },
      { $addFields: { likesCount: { $size: '$likes' }, commentsCount: { $size: '$comments' } } },
      { $sort: { createdAt: -1 } },
      { $skip: skip },
      { $limit: limit },
    ]);

    const total = await Post.countDocuments({ 'author.username': req.params.username });

    res.json({
      posts,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit), hasMore: page * limit < total },
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── PUT /api/users/:username/follow ─────────────────────────────────────────
// Toggle follow: if already following → unfollow, else follow.
// Returns { following: boolean, followerCount: number }
router.put('/:username/follow', protect, async (req, res) => {
  try {
    const targetUsername = req.params.username;
    const currentUsername = req.user.username;

    // Can't follow yourself
    if (targetUsername === currentUsername) {
      return res.status(400).json({ message: "You can't follow yourself" });
    }

    const [target, current] = await Promise.all([
      User.findOne({ username: targetUsername }),
      User.findById(req.user._id),
    ]);

    if (!target) return res.status(404).json({ message: 'User not found' });

    const alreadyFollowing = current.following.includes(targetUsername);

    if (alreadyFollowing) {
      // Unfollow
      current.following = current.following.filter((u) => u !== targetUsername);
      target.followers  = target.followers.filter((u) => u !== currentUsername);
    } else {
      // Follow
      current.following.push(targetUsername);
      target.followers.push(currentUsername);
    }

    await Promise.all([current.save(), target.save()]);

    res.json({
      following:     !alreadyFollowing,
      followerCount: target.followers.length,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── GET /api/users/me/following ──────────────────────────────────────────────
// Returns list of usernames the current user follows (for UI state sync)
router.get('/me/following', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('following');
    res.json({ following: user.following });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
