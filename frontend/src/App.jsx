import { useEffect, useRef } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import AppHeader from "./components/AppHeader";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import { animatePageIn } from "./lib/motion";
import AdminPage from "./pages/AdminPage";
import EventsPage from "./pages/EventsPage";
import LoginPage from "./pages/LoginPage";
import MyBookingsPage from "./pages/MyBookingsPage";
import RegisterPage from "./pages/RegisterPage";

function RequireAuth({ children, adminOnly = false }) {
  const { user, ready, isAdmin } = useAuth();

  if (!ready) {
    return (
      <p className="mx-auto max-w-6xl px-6 py-16 text-sm text-ink-muted">Loading…</p>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && !isAdmin) return <Navigate to="/" replace />;
  return children;
}

function AppShell() {
  const location = useLocation();
  const mainRef = useRef(null);

  useEffect(() => {
    animatePageIn(mainRef.current);
  }, [location.pathname]);

  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader />
      <div className="flex-1" ref={mainRef}>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route
                path="/"
                element={
                  <RequireAuth>
                    <EventsPage />
                  </RequireAuth>
                }
              />
              <Route
                path="/bookings"
                element={
                  <RequireAuth>
                    <MyBookingsPage />
                  </RequireAuth>
                }
              />
              <Route
                path="/admin"
                element={
                  <RequireAuth adminOnly>
                    <AdminPage />
                  </RequireAuth>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
      </div>
      <footer className="border-t border-line/70 px-4 py-6 text-center text-xs text-ink-faint">
        Ticketbox · built for the Incubyte Event Ticket Booking kata
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </AuthProvider>
  );
}
