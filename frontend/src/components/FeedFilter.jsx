import { Box, Chip } from '@mui/material';

const FILTERS = [
  { label: 'All Posts',      value: 'latest'   },
  { label: 'Most Liked',     value: 'likes'    },
  { label: 'Most Commented', value: 'comments' },
];

/**
 * FeedFilter — horizontal pill-tab row for switching feed sort mode.
 */
export default function FeedFilter({ active, onChange }) {
  return (
    <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
      {FILTERS.map((f) => {
        const isActive = active === f.value;
        return (
          <Chip
            key={f.value}
            label={f.label}
            onClick={() => onChange(f.value)}
            sx={{
              fontWeight: 600,
              fontSize: '0.82rem',
              px: 0.5,
              height: 34,
              cursor: 'pointer',
              background: isActive
                ? 'linear-gradient(135deg, #667eea, #764ba2)'
                : 'rgba(255,255,255,0.06)',
              color: isActive ? 'white' : 'rgba(255,255,255,0.5)',
              border: isActive ? 'none' : '1px solid rgba(255,255,255,0.1)',
              boxShadow: isActive ? '0 4px 12px rgba(102,126,234,0.35)' : 'none',
              transition: 'all 0.2s',
              '&:hover': {
                background: isActive
                  ? 'linear-gradient(135deg, #5a72d6, #6a3f9c)'
                  : 'rgba(102,126,234,0.15)',
                color: 'white',
              },
            }}
          />
        );
      })}
    </Box>
  );
}
