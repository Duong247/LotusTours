import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Clock, MapPin, Users } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import LoadingOverlay, { LoadingSpinner } from "../components/LoadingOverlay";
import useApi from "../hooks/useApi";
import parseApiResponse from "../utils/apiResponse";

const money = new Intl.NumberFormat("vi-VN");

export default function TourDetail() {
  const { id } = useParams();
  const { data: tour, loading, error } = useApi(`/api/tours/${id}`);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    departureId: "",
    participants: 1,
    children: 0,
    note: "",
  });
  const [status, setStatus] = useState({ type: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const [gallerySelection, setGallerySelection] = useState({
    tourId: id,
    imageIndex: 0,
  });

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
      const result = await parseApiResponse(response);
      if (!response.ok)
        throw new Error(result.message || "Không thể gửi đăng ký");
      setStatus({ type: "success", message: result.message });
      setForm((current) => ({
        fullName: "",
        email: "",
        phone: "",
        departureId: current.departureId,
        participants: 1,
        children: 0,
        note: "",
      }));
    } catch (submitError) {
      setStatus({ type: "error", message: submitError.message });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading)
    return (
      <div className="container detail-state">
        <LoadingSpinner message="Đang tải thông tin tour..." />
      </div>
    );
  if (error || !tour || typeof tour !== "object" || Array.isArray(tour))
    return (
      <div className="container detail-state">
        {error || "Không tìm thấy tour."}
      </div>
    );

  const gallery = [
    tour.thumbnail,
    ...(tour.images || []).map((image) => image.imageUrl),
  ].reduce((images, imageUrl) => {
    const normalizedUrl = typeof imageUrl === "string" ? imageUrl.trim() : "";

    if (normalizedUrl && !images.includes(normalizedUrl)) {
      images.push(normalizedUrl);
    }

    return images;
  }, []);
  const heroImage = gallery[0];
  const activeImageIndex =
    gallerySelection.tourId === id &&
    gallerySelection.imageIndex < gallery.length
      ? gallerySelection.imageIndex
      : 0;
  const activeImage = gallery[activeImageIndex] || gallery[0];

  return (
    <>
      <section
        className={`tour-detail-hero${heroImage ? "" : ` image-${tour.id}`}`}
        style={
          heroImage ? { backgroundImage: `url("${heroImage}")` } : undefined
        }
      >
        <div className="tour-detail-overlay" />
        <div className="container detail-hero-content">
          <Link to="/tours" className="back-link">
            <ArrowLeft size={17} /> Tất cả tour
          </Link>
          <span className="detail-badge">{tour.badge}</span>
          <h1>{tour.title}</h1>
          <p>
            <MapPin size={18} /> {tour.location} · {tour.category}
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
                <MapPin />
                <span>
                  Khởi hành<strong>{tour.departureLocation}</strong>
                </span>
              </div>
            </div>
            {gallery.length > 1 && (
              <figure
                className="tour-detail-gallery"
                aria-label="Thư viện ảnh tour"
              >
                <div className="tour-gallery-main">
                  <img
                    src={activeImage}
                    alt={`${tour.title} - ảnh ${activeImageIndex + 1}`}
                  />
                </div>
                <div className="tour-gallery-thumbnails" aria-label="Chọn ảnh">
                  {gallery.map((imageUrl, index) => {
                    const isActive = index === activeImageIndex;

                    return (
                      <button
                        type="button"
                        className={`tour-gallery-thumbnail${isActive ? " active" : ""}`}
                        onClick={() =>
                          setGallerySelection({ tourId: id, imageIndex: index })
                        }
                        aria-label={`Xem ảnh ${index + 1} của ${tour.title}`}
                        aria-pressed={isActive}
                        key={imageUrl}
                      >
                        <img
                          src={imageUrl}
                          alt=""
                          loading={index ? "lazy" : "eager"}
                        />
                      </button>
                    );
                  })}
                </div>
              </figure>
            )}
            <h2>Thông tin hành trình</h2>
            <p>
              {tour.overview ||
                tour.description ||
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
              {(tour.itinerary || []).map((item) => (
                <div key={item.id || `${item.day}-${item.title}`}>
                  <strong>{item.day || `Ngày ${item.dayNumber}`}</strong>
                  <p>
                    <b>{item.title}</b>
                    {item.description ? ` — ${item.description}` : ""}
                  </p>
                </div>
              ))}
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
            <form
              onSubmit={submitRegistration}
              className="booking-form loading-host"
              aria-busy={submitting}
            >
              <LoadingOverlay
                active={submitting}
                message="Đang gửi đăng ký..."
              />
              <label>
                Họ và tên
                <input
                  name="fullName"
                  value={form.fullName}
                  onChange={updateField}
                  required
                  minLength="2"
                  placeholder="Nguyễn Văn An"
                  disabled={submitting}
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
                  disabled={submitting}
                />
              </label>
              <label>
                Số điện thoại
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={updateField}
                  required
                  placeholder="0901234567"
                  disabled={submitting}
                />
              </label>
              <label>
                Lịch khởi hành
                <select
                  name="departureId"
                  value={form.departureId}
                  onChange={updateField}
                  required
                  disabled={submitting}
                >
                  <option value="">Chọn ngày khởi hành</option>
                  {(tour.departures || [])
                    .filter(
                      (item) =>
                        item.status === "open" && item.availableSlots > 0,
                    )
                    .map((item) => (
                      <option key={item.id} value={item.id}>
                        {new Intl.DateTimeFormat("vi-VN").format(
                          new Date(item.departureDate),
                        )}{" "}
                        · {item.availableSlots} chỗ · {money.format(item.price)}
                        đ
                      </option>
                    ))}
                </select>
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
                    disabled={submitting}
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
                    disabled={submitting}
                  />
                </label>
              </div>
              <label>
                Ghi chú
                <textarea
                  name="note"
                  value={form.note}
                  onChange={updateField}
                  rows="3"
                  placeholder="Yêu cầu thêm (nếu có)"
                  disabled={submitting}
                />
              </label>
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
