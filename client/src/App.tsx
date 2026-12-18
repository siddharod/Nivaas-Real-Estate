import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MainLayout } from './components/layout/MainLayout';
import { Skeleton } from './components/ui/Skeleton';
import { AuthProvider } from './context/AuthContext';
import { CompareProvider } from './context/CompareContext';
import { SocketProvider } from './context/SocketContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute } from './routes/ProtectedRoute';

const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const ExplorePropertiesPage = lazy(() =>
  import('./pages/ExplorePropertiesPage').then((m) => ({ default: m.ExplorePropertiesPage }))
);
const PropertyDetailsPage = lazy(() =>
  import('./pages/PropertyDetailsPage').then((m) => ({ default: m.PropertyDetailsPage }))
);
const ComparePropertiesPage = lazy(() =>
  import('./pages/ComparePropertiesPage').then((m) => ({ default: m.ComparePropertiesPage }))
);
const PriceIntelligencePage = lazy(() =>
  import('./pages/PriceIntelligencePage').then((m) => ({
    default: m.PriceIntelligencePage,
  }))
);
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() =>
  import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('./pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage }))
);
const ResetPasswordPage = lazy(() =>
  import('./pages/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage }))
);

const UserDashboardPage = lazy(() =>
  import('./pages/UserDashboardPage').then((m) => ({ default: m.UserDashboardPage }))
);
const SavedPropertiesPage = lazy(() =>
  import('./pages/SavedPropertiesPage').then((m) => ({ default: m.SavedPropertiesPage }))
);
const RecentlyViewedPage = lazy(() =>
  import('./pages/RecentlyViewedPage').then((m) => ({ default: m.RecentlyViewedPage }))
);
const MyAppointmentsPage = lazy(() =>
  import('./pages/MyAppointmentsPage').then((m) => ({ default: m.MyAppointmentsPage }))
);
const MyListingsPage = lazy(() =>
  import('./pages/MyListingsPage').then((m) => ({ default: m.MyListingsPage }))
);
const CreatePropertyPage = lazy(() =>
  import('./pages/CreatePropertyPage').then((m) => ({ default: m.CreatePropertyPage }))
);
const EditPropertyPage = lazy(() =>
  import('./pages/EditPropertyPage').then((m) => ({ default: m.EditPropertyPage }))
);
const ProfileSettingsPage = lazy(() =>
  import('./pages/ProfileSettingsPage').then((m) => ({ default: m.ProfileSettingsPage }))
);
const MessagesPage = lazy(() =>
  import('./pages/MessagesPage').then((m) => ({ default: m.MessagesPage }))
);
const NotificationsPage = lazy(() =>
  import('./pages/NotificationsPage').then((m) => ({ default: m.NotificationsPage }))
);
const SavedSearchesPage = lazy(() =>
  import('./pages/SavedSearchesPage').then((m) => ({ default: m.SavedSearchesPage }))
);

const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminUsersPage = lazy(() =>
  import('./pages/admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage }))
);
const AdminPropertiesPage = lazy(() =>
  import('./pages/admin/AdminPropertiesPage').then((m) => ({ default: m.AdminPropertiesPage }))
);
const AdminAppointmentsPage = lazy(() =>
  import('./pages/admin/AdminAppointmentsPage').then((m) => ({
    default: m.AdminAppointmentsPage,
  }))
);
const AdminReportsPage = lazy(() =>
  import('./pages/admin/AdminReportsPage').then((m) => ({ default: m.AdminReportsPage }))
);
const AdminVerificationsPage = lazy(() =>
  import('./pages/admin/AdminVerificationsPage').then((m) => ({
    default: m.AdminVerificationsPage,
  }))
);

const AIPropertyHubPage = lazy(() =>
  import('./pages/AIPropertyHubPage').then((m) => ({ default: m.AIPropertyHubPage }))
);

function RouteFallback() {
  return (
    <div className="mx-auto max-w-6xl space-y-4 px-4 py-12">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-64 w-full rounded-2xl" />
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <SocketProvider>
            <CompareProvider>
              <BrowserRouter>
                <MainLayout>
                  <Suspense fallback={<RouteFallback />}>
                    <Routes>
                      {/* Public */}
                      <Route path="/" element={<HomePage />} />
                      <Route path="/explore" element={<ExplorePropertiesPage />} />
                      <Route path="/properties/:id" element={<PropertyDetailsPage />} />
                      <Route path="/compare" element={<ComparePropertiesPage />} />
                      <Route path="/price-intelligence" element={<PriceIntelligencePage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                    <Route path="/reset-password" element={<ResetPasswordPage />} />

                    {/* Authenticated */}
                    <Route
                      path="/dashboard"
                      element={
                        <ProtectedRoute>
                          <UserDashboardPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/saved"
                      element={
                        <ProtectedRoute>
                          <SavedPropertiesPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/recently-viewed"
                      element={
                        <ProtectedRoute>
                          <RecentlyViewedPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/appointments"
                      element={
                        <ProtectedRoute>
                          <MyAppointmentsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/my-listings"
                      element={
                        <ProtectedRoute allowedRoles={['seller', 'agent', 'admin']}>
                          <MyListingsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/properties/create"
                      element={
                        <ProtectedRoute allowedRoles={['seller', 'agent', 'admin']}>
                          <CreatePropertyPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/properties/edit/:id"
                      element={
                        <ProtectedRoute allowedRoles={['seller', 'agent', 'admin']}>
                          <EditPropertyPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/profile"
                      element={
                        <ProtectedRoute>
                          <ProfileSettingsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/messages"
                      element={
                        <ProtectedRoute>
                          <MessagesPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/notifications"
                      element={
                        <ProtectedRoute>
                          <NotificationsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/saved-searches"
                      element={
                        <ProtectedRoute>
                          <SavedSearchesPage />
                        </ProtectedRoute>
                      }
                    />

                    {/* Admin */}
                    <Route
                      path="/admin"
                      element={
                        <ProtectedRoute allowedRoles={['admin']}>
                          <AdminDashboardPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/users"
                      element={
                        <ProtectedRoute allowedRoles={['admin']}>
                          <AdminUsersPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/properties"
                      element={
                        <ProtectedRoute allowedRoles={['admin']}>
                          <AdminPropertiesPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/appointments"
                      element={
                        <ProtectedRoute allowedRoles={['admin']}>
                          <AdminAppointmentsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/reports"
                      element={
                        <ProtectedRoute allowedRoles={['admin']}>
                          <AdminReportsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/verifications"
                      element={
                        <ProtectedRoute allowedRoles={['admin']}>
                          <AdminVerificationsPage />
                        </ProtectedRoute>
                      }
                    />

                    {/* Optional AI Hub */}
                    <Route path="/ai-hub" element={<AIPropertyHubPage />} />

                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </Suspense>
              </MainLayout>
            </BrowserRouter>
          </CompareProvider>
          </SocketProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
