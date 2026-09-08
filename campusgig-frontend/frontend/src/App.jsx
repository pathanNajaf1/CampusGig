import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/AppLayout';

import Login from './pages/Login';
import Register from './pages/Register';
import Feed from './pages/Feed';
import BrowseGigs from './pages/BrowseGigs';
import GigDetail from './pages/GigDetail';
import PostGig from './pages/PostGig';
import MyBoard from './pages/MyBoard';
import ApplicantsBoard from './pages/client/ApplicantsBoard';
import Messages from './pages/Messages';
import Profile from './pages/Profile';

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return <Navigate to={user ? '/feed' : '/login'} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                fontFamily: 'Manrope, sans-serif',
                fontSize: '14px',
                background: '#1E1B17',
                color: '#EFE6D3',
                border: '1px solid #3A3226',
              },
            }}
          />
          <Routes>
            <Route path="/" element={<RootRedirect />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
              <Route path="/feed" element={<Feed />} />
              <Route path="/gigs" element={<BrowseGigs />} />
              <Route path="/gigs/new" element={<PostGig />} />
              <Route path="/gigs/:id" element={<GigDetail />} />
              <Route path="/gigs/:id/edit" element={<PostGig />} />
              <Route path="/gigs/:id/applicants" element={<ApplicantsBoard />} />
              <Route path="/board" element={<MyBoard />} />
              <Route path="/messages" element={<Messages />} />
              <Route path="/messages/:conversationId" element={<Messages />} />
              <Route path="/profile" element={<Profile />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
