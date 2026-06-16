const mongoose = require('mongoose');

/**
 * Post Schema — stored in the `posts` collection
 * Embeds author info (denormalized) so feed queries are fast (no joins needed)
 * Likes = array of usernames (easy toggle + duplicate prevention)
 * Comments = array of sub-documents with username + text
 */
const commentSchema = new mongoose.Schema(
  {
    userId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    username: { type: String, required: true },
    avatarColor: { type: String, default: '#667eea' },
    text:     { type: String, required: true, maxlength: 500 },
  },
  { timestamps: true }
);

const postSchema = new mongoose.Schema(
  {
    // Denormalized author info for fast feed rendering
    author: {
      userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      username:    { type: String, required: true },
      avatarColor: { type: String, default: '#667eea' },
    },

    // Content — at least one of text or image must be provided (validated in route)
    text:  { type: String, maxlength: 2000, default: '' },
    image: { type: String, default: '' }, // Cloudinary URL

    // Social interactions stored as arrays of usernames for O(1) toggle checks
    likes:    { type: [String], default: [] },
    comments: { type: [commentSchema], default: [] },
  },
  { timestamps: true }
);

// Index for fast sorting by date and likes count
postSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Post', postSchema);
