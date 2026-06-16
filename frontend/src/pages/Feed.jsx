import { useState, useEffect, useCallback } from 'react';
import {
  Box, Container, Typography, Button, CircularProgress,
  Skeleton, Fade
} from '@mui/material';
import { AutoAwesome } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import PostCard from '../components/PostCard';
import CreatePost from '../components/CreatePost';
import FeedFilter from '../components/FeedFilter';
import AuthModal from '../components/AuthModal';

/**
 * Feed — the main social feed page.
 * Handles pagination, sort filtering, and prepending new posts.
 */
export default function Feed() {
  const { user } = useAuth();

  const [posts, setPosts]         = useState([]);
  const [sort, setSort]           = useState('latest');
  const [page, setPage]           = useState(1);
  const [hasMore, setHasMore]     = useState(true);
  const [loading, setLoading]     = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [authOpen, setAuthOpen]   = useState(false);

  // Fetch posts — reset when sort changes
  const fetchPosts = useCallback(async (pageNum = 1, currentSort = sort, reset = false) => {
    if (pageNum === 1) setLoading(true);
    else setLoadingMore(true);

    try {
      const { data } = await api.get(`/posts?page=${pageNum}&limit=10&sort=${currentSort}`);
      setPosts((prev) => reset || pageNum === 1 ? data.posts : [...prev, ...data.posts]);
      setHasMore(data.pagination.hasMore);
      setPage(pageNum);
    } catch {
      // Silent — toast shown by axios interceptor
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [sort]);

  // Initial load
  useEffect(() => {
    fetchPosts(1, sort, true);
  }, [sort]);

  const handleSortChange = (newSort) => {
    setSort(newSort);
    setPage(1);
    setPosts([]);
  };

  const handleLoadMore = () => {
    if (!loadingMore && hasMore) {
      fetchPosts(page + 1, sort);
    }
  };

  // Prepend newly created post to feed
  const handlePostCreated = (newPost) => {
    setPosts((prev) => [newPost, ...prev]);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'radial-gradient(ellipse at top left, rgba(102,126,234,0.08) 0%, transparent 50%), #0f0f1a',
        pt: 3, pb: 8,
      }}
    >
      <Container maxWidth="sm">

        {/* ── Page header ── */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 1.5 }}>
          <AutoAwesome sx={{ color: '#667eea', fontSize: 22 }} />
          <Typography variant="h5" fontWeight={800} color="white">
            Social Feed
          </Typography>
        </Box>

        {/* ── Create Post (only if logged in) ── */}
        {user ? (
          <CreatePost onPostCreated={handlePostCreated} />
        ) : (
          <Box
            onClick={() => setAuthOpen(true)}
            sx={{
              background: 'linear-gradient(145deg, rgba(26,26,46,0.9), rgba(22,33,62,0.8))',
              border: '1px dashed rgba(102,126,234,0.3)',
              borderRadius: 3,
              px: 3, py: 2.5, mb: 2,
              cursor: 'pointer',
              textAlign: 'center',
              transition: 'all 0.2s',
              '&:hover': {
                borderColor: 'rgba(102,126,234,0.6)',
                background: 'rgba(102,126,234,0.05)',
              },
            }}
          >
            <Typography color="text.secondary" fontSize="0.95rem">
              ✍️{' '}
              <Box component="span" sx={{ color: '#a78bfa', fontWeight: 600 }}>
                Sign in
              </Box>{' '}
              to create a post and join the conversation
            </Typography>
          </Box>
        )}

        {/* ── Feed filter tabs ── */}
        <FeedFilter active={sort} onChange={handleSortChange} />

        {/* ── Post list ── */}
        {loading ? (
          <PostSkeletons />
        ) : posts.length === 0 ? (
          <EmptyFeed />
        ) : (
          <>
            {posts.map((post, i) => (
              <Fade in key={post._id} timeout={300 + i * 60}>
                <div>
                  <PostCard post={post} />
                </div>
              </Fade>
            ))}

            {/* Load more */}
            {hasMore && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                <Button
                  variant="outlined"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  sx={{
                    borderColor: 'rgba(102,126,234,0.4)',
                    color: '#a78bfa',
                    borderRadius: 3,
                    px: 4,
                    '&:hover': { borderColor: '#667eea', background: 'rgba(102,126,234,0.08)' },
                  }}
                >
                  {loadingMore ? <CircularProgress size={20} sx={{ color: '#667eea' }} /> : 'Load More'}
                </Button>
              </Box>
            )}

            {!hasMore && posts.length > 0 && (
              <Typography align="center" color="text.secondary" variant="caption" sx={{ display: 'block', mt: 3, pb: 2 }}>
                🎉 You've seen all posts
              </Typography>
            )}
          </>
        )}
      </Container>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </Box>
  );
}

/** Skeleton loading state for post cards */
function PostSkeletons() {
  return (
    <>
      {[1, 2, 3].map((n) => (
        <Box
          key={n}
          sx={{
            background: 'rgba(26,26,46,0.7)',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: 3, p: 2.5, mb: 2,
          }}
        >
          <Box sx={{ display: 'flex', gap: 1.5, mb: 2 }}>
            <Skeleton variant="circular" width={44} height={44} sx={{ bgcolor: 'rgba(255,255,255,0.06)' }} />
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width="40%" sx={{ bgcolor: 'rgba(255,255,255,0.06)' }} />
              <Skeleton variant="text" width="25%" sx={{ bgcolor: 'rgba(255,255,255,0.04)' }} />
            </Box>
          </Box>
          <Skeleton variant="text" sx={{ bgcolor: 'rgba(255,255,255,0.05)' }} />
          <Skeleton variant="text" width="80%" sx={{ bgcolor: 'rgba(255,255,255,0.04)' }} />
          <Skeleton variant="rectangular" height={180} sx={{ borderRadius: 2, mt: 1.5, bgcolor: 'rgba(255,255,255,0.04)' }} />
        </Box>
      ))}
    </>
  );
}

/** Empty feed state */
function EmptyFeed() {
  return (
    <Box sx={{ textAlign: 'center', py: 10 }}>
      <Typography fontSize={48} mb={1}>🌟</Typography>
      <Typography variant="h6" color="white" fontWeight={700}>No posts yet</Typography>
      <Typography color="text.secondary" mt={1}>
        Be the first to share something with the community!
      </Typography>
    </Box>
  );
}
