import { useState } from 'react';
import {
  Dialog, DialogContent, Box, TextField, Button,
  Typography, IconButton, InputAdornment, Divider, CircularProgress
} from '@mui/material';
import { Visibility, VisibilityOff, Close } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

/**
 * AuthModal — handles both Signup and Login in a single dialog.
 * Controlled by `open` prop from parent. Calls `onClose` when done.
 */
export default function AuthModal({ open, onClose }) {
  const { login } = useAuth();
  const [mode, setMode]           = useState('login'); // 'login' | 'signup'
  const [showPassword, setShow]   = useState(false);
  const [loading, setLoading]     = useState(false);
  const [form, setForm]           = useState({ username: '', email: '', password: '' });

  const isSignup = mode === 'signup';

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const endpoint = isSignup ? '/auth/signup' : '/auth/login';
      const payload  = isSignup
        ? { username: form.username, email: form.email, password: form.password }
        : { email: form.email, password: form.password };

      const { data } = await api.post(endpoint, payload);
      login(data.user, data.token);
      toast.success(isSignup ? `Welcome, ${data.user.username}! 🎉` : `Welcome back, ${data.user.username}!`);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setMode((m) => (m === 'login' ? 'signup' : 'login'));
    setForm({ username: '', email: '', password: '' });
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            background: 'linear-gradient(145deg, #1a1a2e, #16213e)',
            border: '1px solid rgba(102,126,234,0.25)',
            borderRadius: 3,
            boxShadow: '0 25px 50px rgba(0,0,0,0.5)',
          },
        },
      }}
    >
      <DialogContent sx={{ p: 4 }}>
        {/* Close button */}
        <IconButton
          onClick={onClose}
          sx={{ position: 'absolute', top: 12, right: 12, color: 'rgba(255,255,255,0.4)' }}
        >
          <Close />
        </IconButton>

        {/* Logo / Title */}
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Box
            sx={{
              width: 56, height: 56, borderRadius: '50%', mx: 'auto', mb: 1.5,
              background: 'linear-gradient(135deg, #667eea, #764ba2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 24,
            }}
          >
            🌐
          </Box>
          <Typography variant="h5" fontWeight={700} color="white">
            {isSignup ? 'Create Account' : 'Welcome Back'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {isSignup ? 'Join the community today' : 'Sign in to continue'}
          </Typography>
        </Box>

        {/* Form */}
        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {isSignup && (
            <TextField
              name="username"
              label="Username"
              value={form.username}
              onChange={handleChange}
              required
              fullWidth
              slotProps={{ htmlInput: { minLength: 3, maxLength: 20 } }}
              sx={fieldSx}
            />
          )}
          <TextField
            name="email"
            label="Email"
            type="email"
            value={form.email}
            onChange={handleChange}
            required
            fullWidth
            sx={fieldSx}
          />
          <TextField
            name="password"
            label="Password"
            type={showPassword ? 'text' : 'password'}
            value={form.password}
            onChange={handleChange}
            required
            fullWidth
            sx={fieldSx}
            slotProps={{
              htmlInput: { minLength: 6 },
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShow((s) => !s)} edge="end" sx={{ color: 'rgba(255,255,255,0.4)' }}>
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={loading}
            sx={{
              mt: 1, py: 1.4, fontWeight: 700, fontSize: '1rem',
              background: 'linear-gradient(135deg, #667eea, #764ba2)',
              borderRadius: 2,
              '&:hover': { background: 'linear-gradient(135deg, #5a72d6, #6a3f9c)', transform: 'translateY(-1px)' },
              transition: 'all 0.2s',
            }}
          >
            {loading ? <CircularProgress size={22} color="inherit" /> : isSignup ? 'Sign Up' : 'Log In'}
          </Button>
        </Box>

        <Divider sx={{ my: 2.5, borderColor: 'rgba(255,255,255,0.08)' }} />

        <Typography variant="body2" align="center" color="text.secondary">
          {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
          <Box
            component="span"
            onClick={toggleMode}
            sx={{ color: '#667eea', cursor: 'pointer', fontWeight: 600, '&:hover': { textDecoration: 'underline' } }}
          >
            {isSignup ? 'Log In' : 'Sign Up'}
          </Box>
        </Typography>
      </DialogContent>
    </Dialog>
  );
}

// Shared MUI TextField dark-theme styles
const fieldSx = {
  '& .MuiOutlinedInput-root': {
    color: 'white',
    '& fieldset': { borderColor: 'rgba(255,255,255,0.15)' },
    '&:hover fieldset': { borderColor: 'rgba(102,126,234,0.5)' },
    '&.Mui-focused fieldset': { borderColor: '#667eea' },
    borderRadius: 2,
  },
  '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.4)' },
  '& .MuiInputLabel-root.Mui-focused': { color: '#667eea' },
};
