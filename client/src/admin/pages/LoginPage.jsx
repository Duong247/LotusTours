import { useState } from "react";
import { useNavigate } from "react-router-dom";
import LoadingOverlay from "../../components/LoadingOverlay";
import Notice from "../components/Notice";
import adminApi from "../services/adminApi";

export default function LoginPage({ onLogin }) {
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const payload = await adminApi("/auth/login", {
        method: "POST",
        body: JSON.stringify(form),
      });
      onLogin(payload.data);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-login">
      <form
        className="admin-login-card loading-host"
        onSubmit={submit}
        aria-busy={busy}
      >
        <LoadingOverlay active={busy} message="Đang đăng nhập..." />
        <div className="admin-brand-mark">L</div>
        <p className="eyebrow">LOTUS TOURS</p>
        <h1>Quản trị hệ thống</h1>
        <p>Đăng nhập để quản lý booking và nội dung website.</p>
        <Notice error={error} />
        <label>
          Tên đăng nhập hoặc email
          <input
            autoFocus
            required
            disabled={busy}
            value={form.username}
            onChange={(event) =>
              setForm({ ...form, username: event.target.value })
            }
          />
        </label>
        <label>
          Mật khẩu
          <input
            required
            minLength="6"
            type="password"
            disabled={busy}
            value={form.password}
            onChange={(event) =>
              setForm({ ...form, password: event.target.value })
            }
          />
        </label>
        <button className="admin-btn primary wide" disabled={busy}>
          {busy ? "Đang đăng nhập..." : "Đăng nhập"}
        </button>
        <a href="/">← Trở về website</a>
      </form>
    </div>
  );
}
