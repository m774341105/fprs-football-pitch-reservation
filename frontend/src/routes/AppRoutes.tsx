import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Navbar } from '../shared/components/Navbar';
import { Footer } from '../shared/components/Footer';
import { MobileBottomNav } from '../shared/components/MobileBottomNav';
import { ProtectedRoute } from '../shared/components/ProtectedRoute';
import { LoginPage } from '../features/auth/LoginPage';
import { RegisterPage } from '../features/auth/RegisterPage';
import { PitchesExplorePage } from '../features/pitches/PitchesExplorePage';
import { PitchDetailBookingPage } from '../features/pitches/PitchDetailBookingPage';
import { PlayerBookingsPage } from '../features/bookings/PlayerBookingsPage';
import { OwnerDashboardPage } from '../features/owner/OwnerDashboardPage';
import { OwnerPitchesPage } from '../features/owner/OwnerPitchesPage';
import { OwnerSchedulePage } from '../features/owner/OwnerSchedulePage';
import { AdminDashboardPage } from '../features/admin/AdminDashboardPage';
import { AdminUsersPage } from '../features/admin/AdminUsersPage';
import { AdminPitchesApprovalPage } from '../features/admin/AdminPitchesApprovalPage';

export function AppRoutes() {
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';
  return (
    <BrowserRouter basename={basePath}>
      <div className="app-shell">
        <Navbar />
        <main style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<PitchesExplorePage />} />
            <Route path="/pitches/:id" element={<PitchDetailBookingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route
              path="/my-bookings"
              element={
                <ProtectedRoute allowedRoles={['PLAYER', 'ADMIN']}>
                  <PlayerBookingsPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/owner"
              element={
                <ProtectedRoute allowedRoles={['OWNER', 'ADMIN']}>
                  <OwnerDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/owner/pitches"
              element={
                <ProtectedRoute allowedRoles={['OWNER', 'ADMIN']}>
                  <OwnerPitchesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/owner/schedule"
              element={
                <ProtectedRoute allowedRoles={['OWNER', 'ADMIN']}>
                  <OwnerSchedulePage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminUsersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/pitches"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminPitchesApprovalPage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
        <Footer />
        <MobileBottomNav />
      </div>
    </BrowserRouter>
  );
}
