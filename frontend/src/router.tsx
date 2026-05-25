import { createBrowserRouter, Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuthStore } from './store/authStore';
import Layout from './components/layout/Layout';
import OnboardingPage from './pages/OnboardingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import SchedulePage from './pages/SchedulePage';
import FacilitiesPage from './pages/FacilitiesPage';
import PlayersPage from './pages/PlayersPage';
import ProfilePage from './pages/ProfilePage';
import MyBookingsPage from './pages/MyBookingsPage';
import SparringPage from './pages/SparringPage';
import NotificationsPage from './pages/NotificationsPage';
import RatingPage from './pages/RatingPage';
import HistoryPage from './pages/HistoryPage';
import GuestPage from './pages/GuestPage';
import AdminCourtPage from './pages/AdminCourtPage';
import ChatsPage from './pages/ChatsPage';

function ProtectedRoute({ children }: { children: ReactNode }) {
  const token = useAuthStore((s) => s.token);
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AdminRoute({ children }: { children: ReactNode }) {
  const user = useAuthStore((s) => s.user);
  if (!user || user.role !== 'ADMIN') return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

export const router = createBrowserRouter([
  { path: '/', element: <OnboardingPage /> },
  { path: '/guest', element: <GuestPage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'schedule', element: <SchedulePage /> },
      { path: 'facilities', element: <FacilitiesPage /> },
      { path: 'players', element: <PlayersPage /> },
      { path: 'profile', element: <ProfilePage /> },
      { path: 'bookings', element: <MyBookingsPage /> },
      { path: 'sparring', element: <SparringPage /> },
      { path: 'notifications', element: <NotificationsPage /> },
      { path: 'chats', element: <ChatsPage /> },
      { path: 'rating', element: <RatingPage /> },
      { path: 'history', element: <HistoryPage /> },
      {
        path: 'admin/court',
        element: (
          <AdminRoute>
            <AdminCourtPage />
          </AdminRoute>
        ),
      },
    ],
  },
]);
