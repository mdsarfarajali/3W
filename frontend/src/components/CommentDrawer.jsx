import { useState, useEffect, useRef } from 'react';
import {
  Drawer, Box, Typography, Avatar, TextField, IconButton,
  Divider, CircularProgress, Button
} from '@mui/material';
import { Close, Send } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

/** Format relative time (e.g. "2 hours ago") */
function timeAgo(dateStr) {
  const diff = (Date.now() - new Date(dateStr)) / 1000;
  if (diff < 60)   return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

/**
 * CommentDrawer — bottom drawer showing comments for a post.
 * Loads existing comments and allows adding new ones.
 */
export default function CommentDrawer({ open, onClose, post, onCommentAdded }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [text, setText]         = useState('');
  const [loading, setLoading]   = useState(false);
  const [sending, setSending]   = useState(false);
  const bottomRef               = useRef(null);

  // Load comments when drawer opens
  useEffect(() => {
    if (!open || !post?._id) return;
    setLoading(true);
    api.get(`/posts/${post._id}/comments`)
      .then(({ data }) => setComments(data.comments || []))
      .catch(() => toast.error('Failed to load comments'))
      .finally(() => setLoading(false));
  }, [open, post?._id]);

  // Scroll to bottom on new comment
  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [comments.length]);

  const handleSend = async () => {
    if (!text.trim()) return;
    if (!user) { toast.error('Please log in to comment'); return; }
    setSending(true);
    try {
      const { data } = await api.post(`/posts/${post._id}/comment`, { text: text.trim() });
      setComments((prev) => [...prev, data.comment]);
      onCommentAdded(data.commentsCount); // update count in parent
      setText('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post comment');
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const initials = user?.username?.slice(0, 2).toUpperCase() || '?';

  return (
    <Drawer
      anchor="bottom"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          background: 'linear-gradient(180deg, #1a1a2e, #0f0f1a)',
          border: '1px solid rgba(102,126,234,0.2)',
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          maxHeight: '75vh',
          display: 'flex',
          flexDirection: 'column',
        },
      }}
    >
      {/* Drag handle */}
      <Box sx={{ display: 'flex', justifyContent: 'center', pt: 1.5, pb: 0.5 }}>
        <Box sx={{ width: 40, height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.15)' }} />
      </Box>

      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', px: 2.5, py: 1.5 }}>
        <Typography variant="h6" fontWeight={700} color="white" sx={{ flex: 1 }}>
          Comments
          <Typography component="span" variant="body2" color="text.secondary" sx={{ ml: 1 }}>
            ({comments.length})
          </Typography>
        </Typography>
        <IconButton onClick={onClose} sx={{ color: 'rgba(255,255,255,0.4)' }}>
          <Close />
        </IconButton>
      </Box>
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />

      {/* Comment list */}
      <Box sx={{ flex: 1, overflowY: 'auto', px: 2.5, py: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress size={28} sx={{ color: '#667eea' }} />
          </Box>
        )}

        {!loading && comments.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 6 }}>
            <Typography fontSize={32}>💬</Typography>
            <Typography color="text.secondary" mt={1}>
              No comments yet. Be the first!
            </Typography>
          </Box>
        )}

        {comments.map((c, i) => (
          <Box key={c._id || i} sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
            <Avatar
              sx={{
                width: 34, height: 34, flexShrink: 0,
                background: c.avatarColor || '#667eea',
                fontSize: '0.75rem', fontWeight: 700,
              }}
            >
              {c.username?.slice(0, 2).toUpperCase()}
            </Avatar>
            <Box
              sx={{
                flex: 1,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: 2,
                px: 2, py: 1.5,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                <Typography variant="caption" fontWeight={700} color="white">
                  @{c.username}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {timeAgo(c.createdAt)}
                </Typography>
              </Box>
              <Typography variant="body2" color="rgba(255,255,255,0.8)" sx={{ lineHeight: 1.6 }}>
                {c.text}
              </Typography>
            </Box>
          </Box>
        ))}
        <div ref={bottomRef} />
      </Box>

      {/* Input area */}
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />
      <Box sx={{ px: 2.5, py: 2, display: 'flex', gap: 1.5, alignItems: 'flex-end' }}>
        {user && (
          <Avatar
            sx={{
              width: 34, height: 34, flexShrink: 0,
              background: user.avatarColor || '#667eea',
              fontSize: '0.75rem', fontWeight: 700,
            }}
          >
            {initials}
          </Avatar>
        )}
        <TextField
          fullWidth
          multiline
          maxRows={4}
          placeholder={user ? 'Write a comment…' : 'Log in to comment'}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={!user}
          size="small"
          sx={{
            '& .MuiOutlinedInput-root': {
              color: 'white',
              fontSize: '0.9rem',
              borderRadius: 3,
              '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' },
              '&:hover fieldset': { borderColor: 'rgba(102,126,234,0.4)' },
              '&.Mui-focused fieldset': { borderColor: '#667eea' },
            },
          }}
        />
        <IconButton
          onClick={handleSend}
          disabled={!text.trim() || sending || !user}
          sx={{
            background: text.trim() && user
              ? 'linear-gradient(135deg, #667eea, #764ba2)'
              : 'rgba(255,255,255,0.06)',
            color: 'white', flexShrink: 0,
            '&:hover': { transform: 'scale(1.05)' },
            '&:disabled': { color: 'rgba(255,255,255,0.2)' },
            transition: 'all 0.2s',
          }}
        >
          {sending ? <CircularProgress size={20} color="inherit" /> : <Send fontSize="small" />}
        </IconButton>
      </Box>
    </Drawer>
  );
}
