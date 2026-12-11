import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive ? "bg-indigo-500/15 text-indigo-200" : "text-slate-300 hover:bg-slate-800 hover:text-white"
  }`;

export default function NavBar() {
  const { user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();

  function handleSignOut() {
    signOut();
    navigate("/login");
  }

  return (
    <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3">
        <Link to="/" className="mr-4 flex items-center gap-2 text-lg font-semibold tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-500 text-white">T</span>
          Ticketbox
        </Link>

        {user && (
          <div className="flex flex-wrap items-center gap-1">
            <NavLink to="/" end className={linkClass}>
              Events
            </NavLink>
            <NavLink to="/bookings" className={linkClass}>
              My bookings
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" className={linkClass}>
                Admin
              </NavLink>
            )}
          </div>
        )}

        <div className="ml-auto flex items-center gap-3 text-sm">
          {user ? (
            <>
              <span className="hidden text-slate-400 sm:inline">{user.email}</span>
              {isAdmin && (
                <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-xs font-semibold text-amber-300">admin</span>
              )}
              <button
                type="button"
                onClick={handleSignOut}
                className="rounded-lg border border-slate-700 px-3 py-1.5 font-medium text-slate-200 transition hover:border-slate-500 hover:text-white"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="font-medium text-slate-300 hover:text-white">
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-indigo-500 px-3 py-1.5 font-semibold text-white transition hover:bg-indigo-400"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
