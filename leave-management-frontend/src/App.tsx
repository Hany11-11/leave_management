import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { ThemeProvider } from "@/hooks/useTheme";
import { DashboardLayout } from "@/components/templates";
import {
  LoginPage,
  EmployeeDashboard,
  ManagerDashboard,
  AdminDashboard,
  MyLeaves,
  PendingRequests,
  Employees,
  AllLeaves,
} from "@/components/pages";
import { Toaster } from "sonner";

function ProtectedRoute({
  children,
  allowedRoles,
}: {
  children: React.ReactNode;
  allowedRoles?: string[];
}) {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    const redirectPath =
      user.role === "admin"
        ? "/admin"
        : user.role === "manager"
          ? "/manager"
          : "/dashboard";
    return <Navigate to={redirectPath} replace />;
  }

  return <>{children}</>;
}

function RedirectToDashboard() {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const redirectPath =
    user?.role === "admin"
      ? "/admin"
      : user?.role === "manager"
        ? "/manager"
        : "/dashboard";
  return <Navigate to={redirectPath} replace />;
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/" element={<RedirectToDashboard />} />

              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute allowedRoles={["employee"]}>
                    <EmployeeDashboard />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/manager"
                element={
                  <ProtectedRoute allowedRoles={["manager", "admin"]}>
                    <ManagerDashboard />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={["admin"]}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/my-leaves"
                element={
                  <ProtectedRoute
                    allowedRoles={["employee", "manager", "admin"]}
                  >
                    <MyLeaves />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/pending-requests"
                element={
                  <ProtectedRoute allowedRoles={["manager", "admin"]}>
                    <PendingRequests />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/employees"
                element={
                  <ProtectedRoute allowedRoles={["admin"]}>
                    <Employees />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/all-leaves"
                element={
                  <ProtectedRoute allowedRoles={["manager", "admin"]}>
                    <AllLeaves />
                  </ProtectedRoute>
                }
              />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
        <Toaster position="top-right" richColors />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
