import { Toaster } from 'react-hot-toast';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Feed from './pages/Feed';
import Profile from './pages/Profile';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        {/* Global toast notifications */}
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: '#1a1a2e',
              color: '#fff',
              border: '1px solid rgba(102,126,234,0.3)',
              borderRadius: '12px',
              fontSize: '0.9rem',
            },
            success: { iconTheme: { primary: '#43e97b', secondary: '#0f0f1a' } },
            error:   { iconTheme: { primary: '#ff6b9d', secondary: '#0f0f1a' } },
          }}
        />
        <Navbar />
        <Routes>
          <Route path="/"                    element={<Feed />} />
          <Route path="/profile/:username"   element={<Profile />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
