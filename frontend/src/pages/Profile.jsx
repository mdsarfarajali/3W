import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Avatar, Typography, Button, Divider, CircularProgress,
  Grid, Chip, Skeleton, Paper,
} from '@mui/material';
import {
  CalendarMonth, GridView, PersonAdd, PersonRemove, Edit,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import PostCard from '../components/PostCard';

/** Format join date */
function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

/** Stat box — shows a number and a label */
function StatBox({ value, label }) {
  return (
    <Box sx={{ textAlign: 'center', px: 2 }}>
      <Typography variant="h6" fontWeight={800} color="white" sx={{ lineHeight: 1 }}>
        {value ?? '—'}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>
        {label}
      </Typography>
    </Box>
  );
}

export default function Profile() {
  const { username } = useParams();
  const navigate     = useNavigate();
  const { user: me } = useAuth();

  const [profile,      setProfile]      = useState(null);
  const [posts,        setPosts]        = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [postsLoading, setPostsLoading] = useState(true);
  const [following,    setFollowing]    = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [page,         setPage]         = useState(1);
  const [hasMore,      setHasMore]      = useState(false);

  const isOwn = me?.username === username;

  // ── Fetch profile ──────────────────────────────────────────────────────────
  useEffect(() => {
    setLoading(true);
    api.get(`/users/${username}`)
      .then(({ data }) => {
        setProfile(data);
        // Check if current user follows this profile
        if (me) setFollowing(data.followers.includes(me.username));
      })
      .catch(() => toast.error('User not found'))
      .finally(() => setLoading(false));
  }, [username, me]);

  // ── Fetch posts ────────────────────────────────────────────────────────────
  const fetchPosts = useCallback(async (pageNum = 1) => {
    setPostsLoading(true);
    try {
      const { data } = await api.get(`/users/${username}/posts?page=${pageNum}&limit=9`);
      if (pageNum === 1) {
        setPosts(data.posts);
      } else {
        setPosts((prev) => [...prev, ...data.posts]);
      }
      setHasMore(data.pagination.hasMore);
    } catch {
      toast.error('Failed to load posts');
    } finally {
      setPostsLoading(false);
    }
  }, [username]);

  useEffect(() => {
    setPosts([]);
    setPage(1);
    fetchPosts(1);
  }, [username, fetchPosts]);

  // ── Follow toggle ──────────────────────────────────────────────────────────
  const handleFollow = async () => {
    if (!me) { toast.error('Log in to follow users'); return; }
    if (followLoading) return;

    const wasFollowing = following;
    setFollowing(!wasFollowing);
    setFollowLoading(true);

    try {
      const { data } = await api.put(`/users/${username}/follow`);
      setFollowing(data.following);
      setProfile((p) => ({ ...p, followerCount: data.followerCount }));
      toast.success(data.following ? `Following @${username}` : `Unfollowed @${username}`);
    } catch (err) {
      setFollowing(wasFollowing);
      toast.error(err.response?.data?.message || 'Failed to update follow');
    } finally {
      setFollowLoading(false);
    }
  };

  // ── Load more posts ────────────────────────────────────────────────────────
  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    fetchPosts(next);
  };

  if (loading) return (
    <Box sx={{ maxWidth: 680, mx: 'auto', pt: 4, px: 2 }}>
      <Skeleton variant="circular" width={100} height={100} sx={{ mx: 'auto', mb: 2, bgcolor: 'rgba(255,255,255,0.08)' }} />
      <Skeleton variant="text" width={200} sx={{ mx: 'auto', bgcolor: 'rgba(255,255,255,0.08)' }} />
      <Skeleton variant="text" width={300} sx={{ mx: 'auto', bgcolor: 'rgba(255,255,255,0.08)' }} />
    </Box>
  );

  if (!profile) return (
    <Box sx={{ textAlign: 'center', pt: 10, color: 'text.secondary' }}>
      <Typography>User not found</Typography>
    </Box>
  );

  const initials = profile.username.slice(0, 2).toUpperCase();

  return (
    <Box sx={{ maxWidth: 740, mx: 'auto', px: 2, pt: 4, pb: 6 }}>
      {/* ── Profile Card ── */}
      <Paper
        sx={{
          background: 'linear-gradient(145deg, rgba(26,26,46,0.95), rgba(22,33,62,0.9))',
          border: '1px solid rgba(102,126,234,0.2)',
          borderRadius: 4,
          overflow: 'hidden',
          mb: 3,
        }}
      >
        {/* Banner */}
        <Box
          sx={{
            height: 120,
            background: `linear-gradient(135deg, ${profile.avatarColor || '#667eea'}, #764ba2)`,
            opacity: 0.7,
          }}
        />

        {/* Avatar + Action row */}
        <Box sx={{ px: 3, pb: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mt: '-44px', mb: 1.5 }}>
            <Avatar
              sx={{
                width: 88, height: 88,
                background: profile.avatarColor || 'linear-gradient(135deg, #667eea, #764ba2)',
                fontWeight: 800, fontSize: '1.8rem',
                border: '4px solid #0f0f23',
                boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
              }}
            >
              {initials}
            </Avatar>

            {isOwn ? (
              <Button
                variant="outlined"
                startIcon={<Edit />}
                size="small"
                sx={{
                  borderColor: 'rgba(102,126,234,0.4)', color: '#667eea',
                  borderRadius: 2, fontWeight: 700,
                  '&:hover': { borderColor: '#667eea', background: 'rgba(102,126,234,0.1)' },
                }}
                onClick={() => toast('Edit profile coming soon!', { icon: '🛠️' })}
              >
                Edit Profile
              </Button>
            ) : (
              <Button
                variant={following ? 'outlined' : 'contained'}
                startIcon={following ? <PersonRemove /> : <PersonAdd />}
                size="small"
                disabled={followLoading}
                onClick={handleFollow}
                sx={{
                  borderRadius: 2, fontWeight: 700, px: 2.5,
                  ...(following
                    ? { borderColor: 'rgba(102,126,234,0.4)', color: '#667eea', '&:hover': { borderColor: '#ff6b6b', color: '#ff6b6b' } }
                    : { background: 'linear-gradient(135deg, #667eea, #764ba2)', '&:hover': { opacity: 0.9 } }),
                }}
              >
                {followLoading ? '...' : following ? 'Following' : 'Follow'}
              </Button>
            )}
          </Box>

          {/* Name & bio */}
          <Typography variant="h6" fontWeight={800} color="white" sx={{ lineHeight: 1.1 }}>
            @{profile.username}
          </Typography>
          {profile.bio && (
            <Typography variant="body2" color="rgba(255,255,255,0.65)" sx={{ mt: 0.75, lineHeight: 1.5 }}>
              {profile.bio}
            </Typography>
          )}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}>
            <CalendarMonth sx={{ fontSize: 14, color: 'text.secondary' }} />
            <Typography variant="caption" color="text.secondary">
              Joined {formatDate(profile.createdAt)}
            </Typography>
          </Box>

          {/* Stats row */}
          <Divider sx={{ my: 2, borderColor: 'rgba(255,255,255,0.07)' }} />
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
            <StatBox value={profile.postCount} label="Posts" />
            <Divider orientation="vertical" flexItem sx={{ borderColor: 'rgba(255,255,255,0.07)' }} />
            <StatBox value={profile.followerCount} label="Followers" />
            <Divider orientation="vertical" flexItem sx={{ borderColor: 'rgba(255,255,255,0.07)' }} />
            <StatBox value={profile.followingCount} label="Following" />
          </Box>
        </Box>
      </Paper>

      {/* ── Posts ── */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <GridView sx={{ color: '#667eea' }} />
        <Typography variant="subtitle1" fontWeight={700} color="white">
          Posts
        </Typography>
        <Chip
          label={profile.postCount}
          size="small"
          sx={{ background: 'rgba(102,126,234,0.2)', color: '#a78bfa', fontWeight: 700 }}
        />
      </Box>

      {postsLoading && posts.length === 0 ? (
        [1, 2, 3].map((k) => (
          <Skeleton key={k} variant="rectangular" height={160} sx={{ mb: 2, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.06)' }} />
        ))
      ) : posts.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8, color: 'text.secondary' }}>
          <Typography>No posts yet</Typography>
        </Box>
      ) : (
        <>
          {posts.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}
          {hasMore && (
            <Box sx={{ textAlign: 'center', mt: 2 }}>
              <Button
                variant="outlined"
                onClick={loadMore}
                disabled={postsLoading}
                sx={{ borderColor: 'rgba(102,126,234,0.4)', color: '#667eea', borderRadius: 2, fontWeight: 700 }}
              >
                {postsLoading ? <CircularProgress size={18} color="inherit" /> : 'Load More'}
              </Button>
            </Box>
          )}
        </>
      )}
    </Box>
  );
}
