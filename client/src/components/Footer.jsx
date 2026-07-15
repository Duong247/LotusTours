import { Link } from "react-router-dom";
import { Mail, MapPin, Phone } from "lucide-react";
import logo from "../assets/logo.webp";

export default function Footer() {
  return (
    <footer className="site-footer" id="contact">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand footer-brand">
              <img src={logo} alt="" />
              <span>
                Lostus<span>Tours</span>
              </span>
            </div>
            <p>
              Đồng hành cùng bạn khám phá vẻ đẹp Việt Nam qua những hành trình
              chỉn chu và đầy cảm xúc.
            </p>
          </div>
          <div>
            <h3>Khám phá</h3>
            <div className="footer-links">
              <Link to="/">Trang chủ</Link>
              <Link to="/tours">Tour du lịch</Link>
              <Link to="/articles">Cẩm nang</Link>
            </div>
          </div>
          <div>
            <h3>Hỗ trợ</h3>
            <div className="footer-links">
              <a href="#faq">Câu hỏi thường gặp</a>
              <a href="#policy">Chính sách đặt tour</a>
              <a href="#terms">Điều khoản sử dụng</a>
            </div>
          </div>
          <div>
            <h3>Liên hệ</h3>
            <div className="footer-links">
              <a href="tel:19001234">
                <Phone size={15} /> 1900 1234
              </a>
              <a href="mailto:hello@lostustours.vn">
                <Mail size={15} /> hello@lostustours.vn
              </a>
              <span>
                <MapPin size={15} /> Huế, Việt Nam
              </span>
            </div>
          </div>
        </div>
        <div className="copyright">
          © 2026 LostusTours. Thiết kế cho những hành trình đáng nhớ.
        </div>
      </div>
    </footer>
  );
}
