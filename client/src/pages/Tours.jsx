import { useMemo, useState } from "react";
import TourCard from "../components/TourCard";
import LoadingOverlay from "../components/LoadingOverlay";
import useApi from "../hooks/useApi";

export default function Tours() {
  const { data: tours, loading, error } = useApi("/api/tours", []);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Tất cả");
  const filtered = useMemo(
    () =>
      tours.filter(
        (tour) =>
          (category === "Tất cả" || tour.category === category) &&
          `${tour.title} ${tour.location}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [tours, query, category],
  );
  const categories = useMemo(
    () => [...new Set(tours.map((tour) => tour.category).filter(Boolean))],
    [tours],
  );

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Khám phá Việt Nam</p>
          <h1>Chọn hành trình của bạn</h1>
          <p>Những tour du lịch chọn lọc cho mọi phong cách khám phá.</p>
        </div>
      </section>
      <section className="section">
        <div
          className="container loading-host public-data-host"
          aria-busy={loading}
        >
          <LoadingOverlay active={loading} message="Đang tải hành trình..." />
          <div className="filters">
            <input
              aria-label="Tìm tour"
              placeholder="Tìm theo tên tour hoặc điểm đến..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              disabled={loading}
            />
            <select
              aria-label="Lọc danh mục"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={loading}
            >
              <option>Tất cả</option>
              {categories.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>
          <div className="results-bar">
            <strong>{filtered.length} hành trình</strong>
            <span>Được thiết kế dành cho bạn</span>
          </div>
          <div className="tour-grid">
            {error && <p className="empty-state">{error}</p>}
            {!loading &&
              !error &&
              filtered.map((tour) => <TourCard key={tour.id} tour={tour} />)}
            {!loading && filtered.length === 0 && (
              <p className="empty-state">Không tìm thấy tour phù hợp.</p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
