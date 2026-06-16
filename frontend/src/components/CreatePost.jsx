import { useState, useRef } from 'react';
import {
  Box, Card, CardContent, TextField, Button, Avatar, Typography,
  IconButton, Chip, CircularProgress, Collapse
} from '@mui/material';
import {
  PhotoCamera, EmojiEmotions, Send, Close, Image
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

/**
 * CreatePost — card at top of feed for composing new posts.
 * Supports text and/or image upload. Triggers onPostCreated callback.
 */
export default function CreatePost({ onPostCreated }) {
  const { user } = useAuth();
  const fileRef  = useRef(null);

  const [text, setText]         = useState('');
  const [image, setImage]       = useState(null);   // File object
  const [preview, setPreview]   = useState(null);   // Data URL
  const [loading, setLoading]   = useState(false);
  const [focused, setFocused]   = useState(false);

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5 MB');
      return;
    }
    setImage(file);
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImage(null);
    setPreview(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleSubmit = async () => {
    if (!text.trim() && !image) {
      toast.error('Add some text or an image to post');
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      if (text.trim()) formData.append('text', text.trim());
      if (image)        formData.append('image', image);

      const { data } = await api.post('/posts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast.success('Post shared! 🎉');
      setText('');
      removeImage();
      setFocused(false);
      onPostCreated(data); // bubble new post up to feed
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  const initials = user?.username?.slice(0, 2).toUpperCase() || '?';
  const canPost  = (text.trim() || image) && !loading;

  return (
    <Card
      sx={{
        background: 'linear-gradient(145deg, rgba(26,26,46,0.9), rgba(22,33,62,0.8))',
        border: '1px solid rgba(102,126,234,0.2)',
        borderRadius: 3,
        backdropFilter: 'blur(20px)',
        mb: 2,
        transition: 'box-shadow 0.3s',
        '&:hover': { boxShadow: '0 8px 32px rgba(102,126,234,0.15)' },
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Typography variant="subtitle1" fontWeight={700} color="white" mb={2}>
          Create Post
        </Typography>

        {/* Input row */}
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
          <Avatar
            sx={{
              width: 40, height: 40, mt: 0.5,
              background: user?.avatarColor || 'linear-gradient(135deg, #667eea, #764ba2)',
              fontWeight: 700, fontSize: '0.85rem',
              border: '2px solid rgba(102,126,234,0.4)',
              flexShrink: 0,
            }}
          >
            {initials}
          </Avatar>

          <TextField
            multiline
            minRows={focused ? 3 : 1}
            maxRows={8}
            fullWidth
            placeholder="What's on your mind?"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onFocus={() => setFocused(true)}
            sx={{
              '& .MuiOutlinedInput-root': {
                color: 'white',
                fontSize: '0.95rem',
                '& fieldset': { borderColor: 'rgba(255,255,255,0.1)', borderRadius: 2 },
                '&:hover fieldset': { borderColor: 'rgba(102,126,234,0.4)' },
                '&.Mui-focused fieldset': { borderColor: '#667eea' },
              },
            }}
          />
        </Box>

        {/* Image preview */}
        <Collapse in={Boolean(preview)}>
          <Box sx={{ mt: 2, position: 'relative', display: 'inline-block' }}>
            <Box
              component="img"
              src={preview}
              alt="preview"
              sx={{
                maxWidth: '100%', maxHeight: 300,
                borderRadius: 2, border: '1px solid rgba(102,126,234,0.3)',
                objectFit: 'cover',
              }}
            />
            <IconButton
              onClick={removeImage}
              size="small"
              sx={{
                position: 'absolute', top: 6, right: 6,
                background: 'rgba(0,0,0,0.6)', color: 'white',
                '&:hover': { background: 'rgba(255,0,0,0.7)' },
              }}
            >
              <Close fontSize="small" />
            </IconButton>
          </Box>
        </Collapse>

        {/* Bottom action row */}
        <Collapse in={focused || Boolean(preview)}>
          <Box sx={{ display: 'flex', alignItems: 'center', mt: 2, gap: 1 }}>
            {/* Hidden file input */}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleImageSelect}
              id="post-image-upload"
            />

            <IconButton
              component="label"
              htmlFor="post-image-upload"
              sx={{ color: 'rgba(255,255,255,0.4)', '&:hover': { color: '#4facfe' } }}
            >
              <PhotoCamera />
            </IconButton>
            <IconButton sx={{ color: 'rgba(255,255,255,0.4)', '&:hover': { color: '#f7971e' } }}>
              <EmojiEmotions />
            </IconButton>

            {image && (
              <Chip
                icon={<Image sx={{ fontSize: 16 }} />}
                label={image.name.length > 20 ? image.name.slice(0, 18) + '…' : image.name}
                size="small"
                sx={{ color: 'rgba(255,255,255,0.6)', borderColor: 'rgba(255,255,255,0.15)', ml: 0.5 }}
                variant="outlined"
              />
            )}

            <Box sx={{ ml: 'auto' }}>
              <Button
                variant="contained"
                disabled={!canPost}
                onClick={handleSubmit}
                endIcon={loading ? <CircularProgress size={16} color="inherit" /> : <Send />}
                sx={{
                  background: canPost
                    ? 'linear-gradient(135deg, #667eea, #764ba2)'
                    : 'rgba(255,255,255,0.08)',
                  borderRadius: 2, fontWeight: 700, px: 2.5,
                  '&:hover': { transform: 'translateY(-1px)', boxShadow: '0 4px 15px rgba(102,126,234,0.4)' },
                  transition: 'all 0.2s',
                }}
              >
                Post
              </Button>
            </Box>
          </Box>
        </Collapse>

        {/* Collapsed bottom icons */}
        <Collapse in={!focused && !preview}>
          <Box sx={{ display: 'flex', alignItems: 'center', mt: 1.5, gap: 1 }}>
            <IconButton
              component="label"
              htmlFor="post-image-upload"
              size="small"
              sx={{ color: 'rgba(255,255,255,0.35)', '&:hover': { color: '#4facfe' } }}
            >
              <PhotoCamera fontSize="small" />
            </IconButton>
            <Typography variant="caption" color="text.secondary">
              Photo
            </Typography>
          </Box>
        </Collapse>
      </CardContent>
    </Card>
  );
}
