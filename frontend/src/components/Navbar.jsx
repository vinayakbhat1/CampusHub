import { useCallback, useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import useSocketEvent from "../hooks/useSocketEvent";
import API from "../utils/api";

const linkCls = ({ isActive }) =>
  `nav-link ${isActive ? "active" : ""}`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [unread, setUnread] = useState(0);

  const fetchUnread = useCallback(async () => {
    if (!user) return setUnread(0);
    try {
      const { data } = await API.get("/messages/unread/count");
      setUnread(data.count);
    } catch {
      /* badge is best-effort */
    }
  }, [user]);

  useEffect(() => {
    fetchUnread();
  }, [fetchUnread, location.pathname]);

  useSocketEvent("message:new", (m) => {
    if (user && m.receiver === user._id) fetchUnread();
  });

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="navbar-shell">
      <div className="nav-inner flex flex-wrap items-center justify-between gap-3">
        <Link to="/" className="brand-mark">
          Campus<span className="brand-dot">Hub</span>
        </Link>
        <nav className="flex flex-wrap items-center gap-1">
          <NavLink to="/" end className={linkCls}>Marketplace</NavLink>
          <NavLink to="/community" className={linkCls}>Community</NavLink>
          {user ? (
            <>
              <NavLink to="/chat" className={linkCls}>
                Messages
                {unread > 0 && (
                  <span className="ml-1.5 rounded-full bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700">{unread}</span>
                )}
              </NavLink>
              <NavLink to={`/users/${user._id}`} className={linkCls}>{user.name.split(" ")[0]}</NavLink>
              <button onClick={handleLogout} className="nav-link">
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkCls}>Login</NavLink>
              <Link to="/register" className="nav-cta">
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
