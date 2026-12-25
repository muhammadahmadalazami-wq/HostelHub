import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import LoadingSpinner from './components/common/LoadingSpinner';
import OwnerLayout from './layouts/OwnerLayout';
import AdminLayout from './layouts/AdminLayout';
import { ROLES } from './utils/permissionHelpers';

// Route-level code splitting for faster initial load
const Home = lazy(() => import('./pages/Home'));
const Unauthorized = lazy(() => import('./pages/Unauthorized'));

// Owner Authentication & Account Recovery
const OwnerLogin = lazy(() => import('./pages/owner/OwnerLogin'));
const OwnerRegister = lazy(() => import('./pages/owner/OwnerRegister'));
const VerifyEmail = lazy(() => import('./pages/owner/VerifyEmail'));
const ResetPassword = lazy(() => import('./pages/owner/ResetPassword'));

// Owner Management Portal
const OwnerDashboard = lazy(() => import('./pages/owner/OwnerDashboard'));
const OwnerProfile = lazy(() => import('./pages/owner/OwnerProfile'));
const OwnerVerification = lazy(() => import('./pages/owner/OwnerVerification'));
const ManageHostels = lazy(() => import('./pages/owner/ManageHostels'));
const CreateHostel = lazy(() => import('./pages/owner/CreateHostel'));
const EditHostel = lazy(() => import('./pages/owner/EditHostel'));
const ManageRooms = lazy(() => import('./pages/owner/ManageRooms'));
const ManageAvailability = lazy(() => import('./pages/owner/ManageAvailability'));
const OwnerInquiries = lazy(() => import('./pages/owner/OwnerInquiries'));
const OwnerVisitRequests = lazy(() => import('./pages/owner/OwnerVisitRequests'));
const OwnerMessages = lazy(() => import('./pages/owner/OwnerMessages'));

// Admin Console (no public admin registration)
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const OwnerVerificationQueue = lazy(() => import('./pages/admin/OwnerVerificationQueue'));
const ManageOwners = lazy(() => import('./pages/admin/ManageOwners'));
const ListingModeration = lazy(() => import('./pages/admin/ListingModeration'));
const AdminManageHostels = lazy(() => import('./pages/admin/ManageHostels'));
const ManageReviews = lazy(() => import('./pages/admin/ManageReviews'));
const ManageReports = lazy(() => import('./pages/admin/ManageReports'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));
const ManageCatalog = lazy(() => import('./pages/admin/ManageCatalog'));
const AdminAuditLogs = lazy(() => import('./pages/admin/AdminAuditLogs'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Suspense fallback={<LoadingSpinner fullScreen label="Loading page..." />}>
          <Routes>
            {/* Public entry & owner authentication */}
            <Route path="/" element={<Home />} />
            <Route path="/owner/login" element={<OwnerLogin />} />
            <Route path="/owner/register" element={<OwnerRegister />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/unauthorized" element={<Unauthorized />} />

            {/* Protected Owner routes (UX guard; backend must also enforce auth + OWNER role) */}
            <Route
              path="/owner"
              element={<ProtectedRoute allowedRoles={[ROLES.OWNER]} redirectTo="/owner/login" />}
            >
              <Route element={<OwnerLayout />}>
                <Route index element={<Navigate to="/owner/dashboard" replace />} />
                <Route path="dashboard" element={<OwnerDashboard />} />
                <Route path="profile" element={<OwnerProfile />} />
                <Route path="verification" element={<OwnerVerification />} />
                <Route path="hostels" element={<ManageHostels />} />
                <Route path="hostels/new" element={<CreateHostel />} />
                <Route path="hostels/:id/edit" element={<EditHostel />} />
                <Route path="rooms" element={<ManageRooms />} />
                <Route path="availability" element={<ManageAvailability />} />
                <Route path="inquiries" element={<OwnerInquiries />} />
                <Route path="visits" element={<OwnerVisitRequests />} />
                <Route path="messages" element={<OwnerMessages />} />
              </Route>
            </Route>

            {/* Protected Admin routes (UX guard; backend must enforce auth + ADMIN role) */}
            <Route
              path="/admin"
              element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} redirectTo="/admin/login" />}
            >
              <Route element={<AdminLayout />}>
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="verifications" element={<OwnerVerificationQueue />} />
                <Route path="owners" element={<ManageOwners />} />
                <Route path="moderation" element={<ListingModeration />} />
                <Route path="hostels" element={<AdminManageHostels />} />
                <Route path="reviews" element={<ManageReviews />} />
                <Route path="reports" element={<ManageReports />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="catalog" element={<ManageCatalog />} />
                <Route path="audit-logs" element={<AdminAuditLogs />} />
                <Route path="settings" element={<AdminSettings />} />
              </Route>
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}
