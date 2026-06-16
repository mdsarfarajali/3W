import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AppBar, Toolbar, Typography, IconButton, Avatar, Button,
  Box, InputBase, Menu, MenuItem, Divider
} from '@mui/material';
import { Search, Notifications, LogoutRounded, Person } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import AuthModal from './AuthModal';
import toast from 'react-hot-toast';

/**
 * Navbar — top app bar with search, notification icon, user avatar/menu,
 * and login/signup trigger.
 */
export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [authOpen, setAuthOpen]   = useState(false);
  const [anchorEl, setAnchorEl]   = useState(null);

  const handleAvatarClick = (e) => setAnchorEl(e.currentTarget);
  const handleMenuClose   = () => setAnchorEl(null);

  const handleProfile = () => {
    handleMenuClose();
    navigate(`/profile/${user.username}`);
  };

  const handleLogout = () => {
    handleMenuClose();
    logout();
    toast.success('Logged out successfully');
  };

  // Get initials for avatar
  const initials = user?.username?.slice(0, 2).toUpperCase() || '?';

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          background: 'rgba(15,15,26,0.85)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(102,126,234,0.15)',
        }}
      >
        <Toolbar sx={{ gap: 2, px: { xs: 2, sm: 3 } }}>
          {/* Logo — click to go home */}
          <Box
            onClick={() => navigate('/')}
            sx={{ display: 'flex', alignItems: 'center', gap: 1, mr: 2, cursor: 'pointer',
                  '&:hover': { opacity: 0.85 }, transition: 'opacity 0.2s' }}
          >
            <Box
              sx={{
                width: 36, height: 36, borderRadius: '10px',
                background: 'linear-gradient(135deg, #667eea, #764ba2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 18,
              }}
            >
              🌐
            </Box>
            <Typography
              variant="h6"
              fontWeight={800}
              sx={{
                background: 'linear-gradient(135deg, #667eea, #a78bfa)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                display: { xs: 'none', sm: 'block' },
              }}
            >
              SocialFeed
            </Typography>
          </Box>

          {/* Search bar */}
          <Box
            sx={{
              flex: 1,
              maxWidth: 420,
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 3,
              display: 'flex',
              alignItems: 'center',
              px: 2,
              py: 0.5,
              '&:hover': { borderColor: 'rgba(102,126,234,0.4)' },
              transition: 'border-color 0.2s',
            }}
          >
            <Search sx={{ color: 'rgba(255,255,255,0.3)', mr: 1, fontSize: 20 }} />
            <InputBase
              placeholder="Search posts, users…"
              sx={{ color: 'rgba(255,255,255,0.7)', flex: 1, fontSize: '0.9rem' }}
            />
          </Box>

          <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center', gap: 1 }}>
            {/* Notifications */}
            <IconButton sx={{ color: 'rgba(255,255,255,0.5)', '&:hover': { color: '#667eea' } }}>
              <Notifications />
            </IconButton>

            {user ? (
              /* Logged-in avatar */
              <>
                <IconButton onClick={handleAvatarClick} sx={{ p: 0.5 }}>
                  <Avatar
                    sx={{
                      width: 36, height: 36,
                      background: user.avatarColor || 'linear-gradient(135deg, #667eea, #764ba2)',
                      fontWeight: 700, fontSize: '0.85rem',
                      border: '2px solid rgba(102,126,234,0.5)',
                    }}
                  >
                    {initials}
                  </Avatar>
                </IconButton>
                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={handleMenuClose}
                  slotProps={{
                    paper: {
                      sx: {
                        background: '#1a1a2e',
                        border: '1px solid rgba(102,126,234,0.2)',
                        borderRadius: 2,
                        minWidth: 200,
                        mt: 1,
                      },
                    },
                  }}
                >
                  <Box sx={{ px: 2, py: 1.5 }}>
                    <Typography variant="subtitle2" fontWeight={700} color="white">
                      @{user.username}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {user.email}
                    </Typography>
                  </Box>
                  <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />
                  <MenuItem
                    onClick={handleProfile}
                    sx={{
                      color: 'rgba(255,255,255,0.8)', gap: 1.5,
                      '&:hover': { background: 'rgba(102,126,234,0.1)' },
                    }}
                  >
                    <Person fontSize="small" sx={{ color: '#667eea' }} /> My Profile
                  </MenuItem>
                  <Divider sx={{ borderColor: 'rgba(255,255,255,0.05)' }} />
                  <MenuItem
                    onClick={handleLogout}
                    sx={{
                      color: '#ff6b9d', gap: 1.5,
                      '&:hover': { background: 'rgba(255,107,157,0.1)' },
                    }}
                  >
                    <LogoutRounded fontSize="small" /> Logout
                  </MenuItem>
                </Menu>
              </>
            ) : (
              /* Guest — show login button */
              <Button
                variant="contained"
                size="small"
                onClick={() => setAuthOpen(true)}
                sx={{
                  background: 'linear-gradient(135deg, #667eea, #764ba2)',
                  borderRadius: 2, fontWeight: 700, px: 2,
                  '&:hover': { transform: 'translateY(-1px)', boxShadow: '0 4px 15px rgba(102,126,234,0.4)' },
                  transition: 'all 0.2s',
                }}
              >
                Sign In
              </Button>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
