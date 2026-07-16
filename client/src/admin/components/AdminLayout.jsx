import {
  Navigate,
  NavLink,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import adminApi from "../services/adminApi";
import ArticleForm from "../pages/articles/ArticleForm";
import ArticlesPage from "../pages/articles/ArticlesPage";
import BookingsPage from "../pages/bookings/BookingsPage";
import DashboardPage from "../pages/DashboardPage";
import TourForm from "../pages/tours/TourForm";
import ToursPage from "../pages/tours/ToursPage";

const NAVIGATION_LINKS = [
  ["/admin", "▦", "Tổng quan", true],
  ["/admin/bookings", "◎", "Booking"],
  ["/admin/tours", "◇", "Tour"],
  ["/admin/articles", "▤", "Bài viết"],
];

export default function AdminLayout({ admin, onLogout }) {
  const navigate = useNavigate();

  const logout = async () => {
    await adminApi("/auth/logout", { method: "POST" }).catch(() => null);
    onLogout();
    navigate("/admin/login", { replace: true });
  };

  const displayName = admin.fullName || admin.username;

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <a className="admin-logo" href="/admin">
          <b>L</b>
          <span>
            Lotus Tours<small>ADMIN PORTAL</small>
          </span>
        </a>
        <nav>
          {NAVIGATION_LINKS.map(([to, icon, title, end]) => (
            <NavLink key={to} end={end} to={to}>
              <i>{icon}</i>
              {title}
            </NavLink>
          ))}
        </nav>
        <div className="admin-profile">
          <span>{displayName[0].toUpperCase()}</span>
          <div>
            <b>{displayName}</b>
            <small>
              {admin.role === "super_admin" ? "Quản trị viên" : "Biên tập viên"}
            </small>
          </div>
        </div>
        <button className="admin-logout" onClick={logout}>
          ↪ Đăng xuất
        </button>
      </aside>
      <main className="admin-main">
        <Routes>
          <Route index element={<DashboardPage />} />
          <Route path="bookings" element={<BookingsPage />} />
          <Route path="tours" element={<ToursPage />} />
          <Route path="tours/new" element={<TourForm />} />
          <Route path="tours/:id/edit" element={<TourForm />} />
          <Route path="articles" element={<ArticlesPage />} />
          <Route path="articles/new" element={<ArticleForm />} />
          <Route path="articles/:id/edit" element={<ArticleForm />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </main>
    </div>
  );
}
