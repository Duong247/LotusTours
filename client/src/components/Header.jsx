import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";
import logo from "../assets/logo.webp";

export default function Header() {
  const [open, setOpen] = useState(false);
  const closeMenu = () => setOpen(false);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" to="/" onClick={closeMenu}>
          <img src={logo} alt="Logo LostusTours" />
          <span>
            Lostus<span>Tours</span>
          </span>
        </Link>
        <nav
          className={`nav ${open ? "open" : ""}`}
          aria-label="Điều hướng chính"
        >
          <NavLink className="nav-link" to="/" onClick={closeMenu}>
            Trang chủ
          </NavLink>
          <NavLink className="nav-link" to="/tours" onClick={closeMenu}>
            Danh sách tour
          </NavLink>
          <NavLink className="nav-link" to="/articles" onClick={closeMenu}>
            Bài viết
          </NavLink>
          <a className="nav-link" href="#contact" onClick={closeMenu}>
            Liên hệ
          </a>
        </nav>
        <Link className="btn btn-primary header-cta" to="/tours">
          Đặt tour ngay
        </Link>
        <button
          className="menu-btn"
          type="button"
          aria-label="Mở menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>
    </header>
  );
}
