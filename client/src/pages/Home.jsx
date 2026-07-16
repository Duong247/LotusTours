import {
  ArrowRight,
  CalendarDays,
  Headphones,
  Map,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import TourCard from "../components/TourCard";
import ArticleCard from "../components/ArticleCard";
import LoadingOverlay, { LoadingSpinner } from "../components/LoadingOverlay";
import useApi from "../hooks/useApi";

export default function Home() {
  const navigate = useNavigate();
  const { data: tours, loading: toursLoading } = useApi("/api/tours", []);
  const { data: articles, loading: articlesLoading } = useApi(
    "/api/articles",
    [],
  );
  const pageDataLoading = toursLoading || articlesLoading;

  return (
    <>
      <section className="hero-section">
        <div className="hero-overlay" />
        <div className="container hero-content">
          <span className="hero-kicker">
            <Sparkles size={16} /> Hành trình riêng, trải nghiệm thật
          </span>
          <h1>
            Đi để cảm nhận
            <br />
            Việt Nam diệu kỳ
          </h1>
          <p>
            Từ những đỉnh núi mờ sương đến biển xanh cát trắng, chúng tôi đưa
            bạn đến gần hơn với vẻ đẹp, con người và văn hóa Việt Nam.
          </p>
        </div>
        <form
          className="search-panel loading-host"
          aria-busy={pageDataLoading}
          onSubmit={(e) => {
            e.preventDefault();
            navigate("/tours");
          }}
        >
          <LoadingOverlay
            active={pageDataLoading}
            message="Đang chuẩn bị dữ liệu tìm kiếm..."
          />
          <div className="field">
            <label>Điểm đến</label>
            <select aria-label="Điểm đến" disabled={pageDataLoading}>
              <option>Bạn muốn đi đâu?</option>
              <option>Miền Bắc</option>
              <option>Miền Trung</option>
              <option>Miền Nam</option>
            </select>
          </div>
          <div className="field">
            <label>Thời gian</label>
            <select aria-label="Thời gian" disabled={pageDataLoading}>
              <option>Mọi thời điểm</option>
              <option>Tháng này</option>
              <option>Tháng sau</option>
            </select>
          </div>
          <div className="field">
            <label>Số khách</label>
            <select aria-label="Số khách" disabled={pageDataLoading}>
              <option>2 người</option>
              <option>3 - 5 người</option>
              <option>Trên 5 người</option>
            </select>
          </div>
          <button className="btn btn-primary" disabled={pageDataLoading}>
            <Search size={18} /> Tìm tour
          </button>
        </form>
      </section>
      <section className="section home-after-hero">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Điểm đến nổi bật</p>
              <h2 className="section-title">Việt Nam đẹp đến nao lòng</h2>
              <p className="section-copy">
                Mỗi vùng đất là một câu chuyện, một hương vị và một trải nghiệm
                không thể nào quên.
              </p>
            </div>
            <Link className="btn btn-outline" to="/tours">
              Xem tất cả <ArrowRight size={17} />
            </Link>
          </div>
          <div className="destination-grid">
            {[
              ["Hà Giang", "12 hành trình"],
              ["Hội An", "8 hành trình"],
              ["Vịnh Hạ Long", "10 hành trình"],
              ["Phú Quốc", "15 hành trình"],
            ].map(([name, count], i) => (
              <div className={`destination destination-${i + 1}`} key={name}>
                <div className="destination-info">
                  <h3>{name}</h3>
                  <span>{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section section-soft">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Tour được yêu thích</p>
              <h2 className="section-title">Hành trình dành riêng cho bạn</h2>
            </div>
            <Link className="btn btn-outline" to="/tours">
              Khám phá thêm <ArrowRight size={17} />
            </Link>
          </div>
          <div className="tour-grid">
            {toursLoading ? (
              <LoadingSpinner
                className="grid-loading"
                message="Đang tải hành trình..."
              />
            ) : (
              tours.slice(0, 3).map((t) => <TourCard key={t.id} tour={t} />)
            )}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="center-heading">
            <p className="eyebrow">Vì sao chọn LotusTours?</p>
            <h2 className="section-title">An tâm trong từng bước chân</h2>
          </div>
          <div className="benefit-grid">
            {[
              [
                ShieldCheck,
                "Uy tín & an toàn",
                "Đối tác được kiểm định, bảo hiểm du lịch đầy đủ.",
              ],
              [
                Map,
                "Lịch trình độc đáo",
                "Hành trình chọn lọc, cân bằng khám phá và nghỉ ngơi.",
              ],
              [
                Headphones,
                "Hỗ trợ tận tâm",
                "Đội ngũ luôn đồng hành cùng bạn 24/7.",
              ],
              [
                Users,
                "Hướng dẫn bản địa",
                "Am hiểu văn hóa và những câu chuyện của vùng đất.",
              ],
            ].map(([Icon, title, copy]) => (
              <div className="benefit" key={title}>
                <div className="icon-box">
                  <Icon />
                </div>
                <h3>{title}</h3>
                <p>{copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section section-soft">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Cẩm nang du lịch</p>
              <h2 className="section-title">Cảm hứng cho chuyến đi</h2>
            </div>
            <Link className="btn btn-outline" to="/articles">
              Tất cả bài viết <ArrowRight size={17} />
            </Link>
          </div>
          <div className="article-grid">
            {articlesLoading ? (
              <LoadingSpinner
                className="grid-loading"
                message="Đang tải bài viết..."
              />
            ) : (
              articles
                .slice(0, 3)
                .map((a) => <ArticleCard key={a.id} article={a} />)
            )}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="cta">
            <div>
              <h2>Sẵn sàng cho hành trình tiếp theo?</h2>
              <p>
                Để LotusTours giúp bạn biến chuyến đi trong mơ thành hiện thực.
              </p>
            </div>
            <Link className="btn btn-light" to="/tours">
              <CalendarDays size={18} /> Khám phá tour
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
