import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  MapPin,
  Star,
  Users,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import useApi from "../hooks/useApi";

const money = new Intl.NumberFormat("vi-VN");

export default function TourDetail() {
  const { id } = useParams();
  const { data: tour, loading, error } = useApi(`/api/tours/${id}`);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    participants: 1,
    children: 0,
  });
  const [status, setStatus] = useState({ type: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const submitRegistration = async (event) => {
    event.preventDefault();
    const participants = Number(form.participants);
    const children = Number(form.children);
    if (children > participants) {
      setStatus({
        type: "error",
        message: "Số trẻ em không được lớn hơn tổng số người tham gia.",
      });
      return;
    }
    setSubmitting(true);
    setStatus({ type: "", message: "" });
    try {
      const response = await fetch(`/api/tours/${id}/registrations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, participants, children }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || "Không thể gửi đăng ký");
      setStatus({ type: "success", message: result.message });
      setForm({ fullName: "", email: "", participants: 1, children: 0 });
    } catch (submitError) {
      setStatus({ type: "error", message: submitError.message });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading)
    return (
      <div className="container detail-state">Đang tải thông tin tour...</div>
    );
  if (error || !tour || typeof tour !== "object" || Array.isArray(tour))
    return (
      <div className="container detail-state">
        {error || "Không tìm thấy tour."}
      </div>
    );

  return (
    <>
      <section className={`tour-detail-hero image-${tour.id}`}>
        <div className="tour-detail-overlay" />
        <div className="container detail-hero-content">
          <Link to="/tours" className="back-link">
            <ArrowLeft size={17} /> Tất cả tour
          </Link>
          <span className="detail-badge">{tour.badge}</span>
          <h1>{tour.title}</h1>
          <p>
            <MapPin size={18} /> {tour.location} · {tour.region}
          </p>
        </div>
      </section>

      <section className="section detail-section">
        <div className="container detail-layout">
          <article className="detail-content">
            <div className="detail-facts">
              <div>
                <Clock />
                <span>
                  Thời lượng<strong>{tour.duration}</strong>
                </span>
              </div>
              <div>
                <Users />
                <span>
                  Quy mô đoàn<strong>{tour.group}</strong>
                </span>
              </div>
              <div>
                <Star />
                <span>
                  Đánh giá<strong>{tour.rating}/5</strong>
                </span>
              </div>
            </div>
            <h2>Thông tin hành trình</h2>
            <p>
              {tour.description ||
                `Khám phá ${tour.location} qua hành trình được LostusTours thiết kế chỉn chu, cân bằng giữa trải nghiệm văn hóa, thiên nhiên và thời gian nghỉ ngơi.`}
            </p>
            <h2>Điểm nổi bật</h2>
            <ul className="highlight-list">
              {(
                tour.highlights || [
                  "Lịch trình chọn lọc với hướng dẫn viên giàu kinh nghiệm",
                  "Trải nghiệm văn hóa và ẩm thực đặc trưng địa phương",
                  "Dịch vụ lưu trú, di chuyển an toàn và tiện nghi",
                ]
              ).map((item) => (
                <li key={item}>
                  <CheckCircle2 size={19} /> {item}
                </li>
              ))}
            </ul>
            <h2>Lịch trình dự kiến</h2>
            <div className="itinerary">
              <div>
                <strong>Ngày 1</strong>
                <p>
                  Đón khách, di chuyển đến điểm đến và nhận phòng. Khám phá khu
                  vực trung tâm.
                </p>
              </div>
              <div>
                <strong>Ngày 2</strong>
                <p>
                  Tham quan các thắng cảnh nổi bật, thưởng thức ẩm thực và trải
                  nghiệm văn hóa bản địa.
                </p>
              </div>
              <div>
                <strong>Ngày cuối</strong>
                <p>Tự do mua sắm, trả phòng và trở về điểm đón ban đầu.</p>
              </div>
            </div>
          </article>

          <aside className="booking-card">
            <div className="booking-price">
              <span>Giá từ</span>
              <strong>{money.format(tour.price)}đ</strong>
              <small>/ người</small>
            </div>
            <h2>Đăng ký tour</h2>
            <p>Điền thông tin, LostusTours sẽ liên hệ tư vấn sớm nhất.</p>
            <form onSubmit={submitRegistration} className="booking-form">
              <label>
                Họ và tên
                <input
                  name="fullName"
                  value={form.fullName}
                  onChange={updateField}
                  required
                  minLength="2"
                  placeholder="Nguyễn Văn An"
                />
              </label>
              <label>
                Email
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={updateField}
                  required
                  placeholder="ban@email.com"
                />
              </label>
              <div className="form-row">
                <label>
                  Số người tham gia
                  <input
                    type="number"
                    name="participants"
                    value={form.participants}
                    onChange={updateField}
                    required
                    min="1"
                    max="50"
                  />
                </label>
                <label>
                  Số trẻ em
                  <input
                    type="number"
                    name="children"
                    value={form.children}
                    onChange={updateField}
                    required
                    min="0"
                    max="50"
                  />
                </label>
              </div>
              {status.message && (
                <p role="status" className={`form-message ${status.type}`}>
                  {status.message}
                </p>
              )}
              <button
                className="btn btn-primary booking-submit"
                disabled={submitting}
              >
                {submitting ? "Đang gửi..." : "Gửi đăng ký"}
              </button>
            </form>
          </aside>
        </div>
      </section>
    </>
  );
}
