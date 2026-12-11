import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { cx } from "../lib/cx";

function Wordmark() {
  return (
    <span className="grid size-7 place-items-center rounded-[7px] bg-accent text-xs font-bold text-accent-ink">
      T
    </span>
  );
}

const navLink = ({ isActive }) =>
  cx(
    "press whitespace-nowrap rounded-pill px-2.5 py-1.5 text-sm transition-colors sm:px-3",
    isActive
      ? "bg-accent-soft font-medium text-accent"
      : "text-ink-muted hover:bg-ink/5 hover:text-ink",
  );

export default function AppHeader() {
  const { user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();

  function handleSignOut() {
    signOut();
    navigate("/login");
  }

  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/85 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 sm:gap-6 sm:px-6">
        <Link
          to="/"
          className="press flex shrink-0 items-center gap-2 rounded-control pr-1 text-base font-semibold tracking-tight text-ink"
        >
          <Wordmark />
          <span className="hidden sm:inline">Ticketbox</span>
        </Link>

        {user && (
          <nav aria-label="Main" className="flex items-center gap-0.5">
            <NavLink to="/" end className={navLink}>
              Events
            </NavLink>
            <NavLink to="/bookings" className={navLink}>
              Bookings
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" className={navLink}>
                Admin
              </NavLink>
            )}
          </nav>
        )}

        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <>
              <span className="hidden max-w-[16ch] truncate text-xs text-ink-faint md:inline">
                {user.email}
              </span>
              {isAdmin && (
                <span className="hidden rounded-pill bg-surface-sunken px-2 py-0.5 text-2xs font-semibold uppercase text-ink-muted sm:inline">
                  Admin
                </span>
              )}
              <button
                type="button"
                onClick={handleSignOut}
                className="press whitespace-nowrap rounded-control px-2 py-1.5 text-xs text-ink-muted hover:bg-ink/5 hover:text-ink sm:px-2.5 sm:text-sm"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="press rounded-control px-2.5 py-1.5 text-sm text-ink-soft hover:bg-ink/5"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="press whitespace-nowrap rounded-control bg-ink px-3 py-1.5 text-sm font-medium text-paper hover:bg-ink-soft"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
