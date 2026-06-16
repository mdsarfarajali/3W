import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card, CardContent, CardMedia, Box, Avatar, Typography,
  IconButton, Divider, Tooltip, Chip
} from '@mui/material';
import {
  FavoriteBorder, Favorite, ModeCommentOutlined, Share
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import CommentDrawer from './CommentDrawer';
import AuthModal from './AuthModal';

/** Format relative time */
function timeAgo(dateStr) {
  const diff = (Date.now() - new Date(dateStr)) / 1000;
  if (diff < 60)    return 'just now';
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

/**
 * PostCard — displays a single post with author info, content, image,
 * and interactive like/comment/share actions.
 * All state updates are optimistic for instant UI feedback.
 */
export default function PostCard({ post: initialPost }) {
  const { user } = useAuth();

  // Local post state for optimistic UI updates
  const [post, setPost]             = useState(initialPost);
  const [liking, setLiking]         = useState(false);
  const [commentOpen, setCommentOpen] = useState(false);
  const [authOpen, setAuthOpen]     = useState(false);

  // Follow state — initialise from current user's following list if available
  const [following, setFollowing]   = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  // Sync follow state when user changes (e.g. after login)
  useState(() => {
    // We don't have a global following list, so default false;
    // the button will be accurate after first click
    setFollowing(false);
  });

  const isLiked = user ? post.likes?.includes(user.username) : false;
  const likesCount    = post.likes?.length || post.likesCount || 0;
  const commentsCount = post.comments?.length || post.commentsCount || 0;

  // ── Follow toggle ───────────────────────────────────────────────────────────
  const handleFollow = async () => {
    if (!user) { setAuthOpen(true); return; }
    if (followLoading) return;

    const wasFollowing = following;
    setFollowing(!wasFollowing); // optimistic
    setFollowLoading(true);

    try {
      const { data } = await api.put(`/users/${post.author.username}/follow`);
      setFollowing(data.following);
      toast.success(data.following ? `Following @${post.author.username}` : `Unfollowed @${post.author.username}`);
    } catch (err) {
      setFollowing(wasFollowing); // rollback
      toast.error(err.response?.data?.message || 'Failed to update follow');
    } finally {
      setFollowLoading(false);
    }
  };

  // ── Like toggle ────────────────────────────────────────────────────────────
  const handleLike = async () => {
    if (!user) { setAuthOpen(true); return; }
    if (liking) return;

    // Optimistic update
    const wasLiked = isLiked;
    setPost((p) => ({
      ...p,
      likes: wasLiked
        ? (p.likes || []).filter((u) => u !== user.username)
        : [...(p.likes || []), user.username],
    }));
    setLiking(true);

    try {
      const { data } = await api.put(`/posts/${post._id}/like`);
      // Sync with server response
      setPost((p) => ({ ...p, likes: data.likes }));
    } catch {
      // Rollback on failure
      setPost((p) => ({
        ...p,
        likes: wasLiked
          ? [...(p.likes || []), user.username]
          : (p.likes || []).filter((u) => u !== user.username),
      }));
      toast.error('Failed to update like');
    } finally {
      setLiking(false);
    }
  };

  // ── Comment count update (called from drawer) ──────────────────────────────
  const handleCommentAdded = (newCount) => {
    setPost((p) => ({ ...p, commentsCount: newCount }));
  };

  // ── Share ──────────────────────────────────────────────────────────────────
  const handleShare = () => {
    const url = `${window.location.origin}/?post=${post._id}`;
    navigator.clipboard.writeText(url).then(() => toast.success('Link copied!'));
  };

  const authorInitials = post.author?.username?.slice(0, 2).toUpperCase() || '?';
  const navigate = useNavigate();
  const goToProfile = () => navigate(`/profile/${post.author?.username}`);

  return (
    <>
      <Card
        sx={{
          background: 'linear-gradient(145deg, rgba(26,26,46,0.9), rgba(22,33,62,0.75))',
          border: '1px solid rgba(102,126,234,0.12)',
          borderRadius: 3,
          backdropFilter: 'blur(10px)',
          mb: 2,
          overflow: 'visible',
          transition: 'transform 0.2s, box-shadow 0.2s',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 12px 40px rgba(0,0,0,0.3)',
          },
        }}
      >
        <CardContent sx={{ pb: '12px !important' }}>
          {/* ── Author row ── */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
            <Avatar
              onClick={goToProfile}
              sx={{
                width: 44, height: 44,
                background: post.author?.avatarColor || '#667eea',
                fontWeight: 700, fontSize: '0.9rem',
                border: '2px solid rgba(102,126,234,0.35)',
                cursor: 'pointer',
                '&:hover': { opacity: 0.85, transform: 'scale(1.05)' },
                transition: 'all 0.2s',
              }}
            >
              {authorInitials}
            </Avatar>

            <Box sx={{ flex: 1 }}>
              <Typography
                variant="subtitle2" fontWeight={700} color="white"
                onClick={goToProfile}
                sx={{ lineHeight: 1.2, cursor: 'pointer', '&:hover': { color: '#a78bfa' }, transition: 'color 0.2s' }}
              >
                {post.author?.username}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                @{post.author?.username} · {timeAgo(post.createdAt)}
              </Typography>
            </Box>

            {/* Follow chip (visual only — not in scope) */}
            {user && user.username !== post.author?.username && (
              <Chip
                label={followLoading ? '...' : following ? 'Following' : 'Follow'}
                size="small"
                onClick={handleFollow}
                sx={{
                  background: following
                    ? 'rgba(102,126,234,0.15)'
                    : 'linear-gradient(135deg, #667eea, #764ba2)',
                  border: following ? '1px solid rgba(102,126,234,0.4)' : 'none',
                  color: 'white', fontWeight: 700, fontSize: '0.72rem',
                  height: 26, cursor: 'pointer',
                  '&:hover': { opacity: 0.85 },
                  transition: 'all 0.2s',
                }}
              />
            )}
          </Box>

          {/* ── Post text ── */}
          {post.text && (
            <Typography
              variant="body1"
              color="rgba(255,255,255,0.85)"
              sx={{ mb: post.image ? 2 : 1, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}
            >
              {/* Highlight hashtags in purple */}
              {post.text.split(/(\s+)/).map((word, i) =>
                word.startsWith('#') ? (
                  <Box key={i} component="span" sx={{ color: '#a78bfa', fontWeight: 600 }}>
                    {word}
                  </Box>
                ) : word
              )}
            </Typography>
          )}
        </CardContent>

        {/* ── Post image ── */}
        {post.image && (
          <CardMedia
            component="img"
            image={post.image}
            alt="post image"
            sx={{
              maxHeight: 420,
              width: '100%',
              objectFit: 'cover',
              borderTop: '1px solid rgba(255,255,255,0.06)',
              borderBottom: '1px solid rgba(255,255,255,0.06)',
            }}
          />
        )}

        {/* ── Action bar ── */}
        <CardContent sx={{ pt: 1, pb: '12px !important' }}>
          <Divider sx={{ mb: 1.5, borderColor: 'rgba(255,255,255,0.06)' }} />
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {/* Like */}
            <Tooltip title={isLiked ? 'Unlike' : 'Like'} arrow>
              <Box
                sx={{ display: 'flex', alignItems: 'center', gap: 0.5, cursor: 'pointer' }}
                onClick={handleLike}
              >
                <IconButton
                  size="small"
                  sx={{
                    color: isLiked ? '#ff6b9d' : 'rgba(255,255,255,0.4)',
                    transition: 'all 0.2s',
                    '&:hover': { color: '#ff6b9d', transform: 'scale(1.2)' },
                  }}
                >
                  {isLiked
                    ? <Favorite sx={{ fontSize: 20 }} />
                    : <FavoriteBorder sx={{ fontSize: 20 }} />}
                </IconButton>
                <Typography
                  variant="body2"
                  fontWeight={600}
                  sx={{ color: isLiked ? '#ff6b9d' : 'rgba(255,255,255,0.45)', minWidth: 16 }}
                >
                  {likesCount}
                </Typography>
              </Box>
            </Tooltip>

            {/* Comment */}
            <Tooltip title="Comments" arrow>
              <Box
                sx={{ display: 'flex', alignItems: 'center', gap: 0.5, cursor: 'pointer', ml: 1 }}
                onClick={() => setCommentOpen(true)}
              >
                <IconButton
                  size="small"
                  sx={{
                    color: 'rgba(255,255,255,0.4)',
                    '&:hover': { color: '#4facfe', transform: 'scale(1.2)' },
                    transition: 'all 0.2s',
                  }}
                >
                  <ModeCommentOutlined sx={{ fontSize: 20 }} />
                </IconButton>
                <Typography variant="body2" fontWeight={600} sx={{ color: 'rgba(255,255,255,0.45)', minWidth: 16 }}>
                  {commentsCount}
                </Typography>
              </Box>
            </Tooltip>

            {/* Share */}
            <Tooltip title="Copy link" arrow>
              <IconButton
                size="small"
                onClick={handleShare}
                sx={{
                  ml: 1,
                  color: 'rgba(255,255,255,0.4)',
                  '&:hover': { color: '#43e97b', transform: 'scale(1.2)' },
                  transition: 'all 0.2s',
                }}
              >
                <Share sx={{ fontSize: 19 }} />
              </IconButton>
            </Tooltip>

            {/* Likes label */}
            {likesCount > 0 && (
              <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto', fontStyle: 'italic' }}>
                {isLiked && likesCount === 1
                  ? 'You liked this'
                  : isLiked
                    ? `You and ${likesCount - 1} others`
                    : `${likesCount} ${likesCount === 1 ? 'like' : 'likes'}`}
              </Typography>
            )}
          </Box>
        </CardContent>
      </Card>

      {/* Comment Drawer */}
      <CommentDrawer
        open={commentOpen}
        onClose={() => setCommentOpen(false)}
        post={post}
        onCommentAdded={handleCommentAdded}
      />

      {/* Auth prompt if non-logged-in user tries to like */}
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
