import { useMemo, useState } from "react";
import TourCard from "../components/TourCard";
import useApi from "../hooks/useApi";

export default function Tours() {
  const { data: tours, loading, error } = useApi("/api/tours", []);
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("Tất cả");
  const filtered = useMemo(
    () =>
      tours.filter(
        (tour) =>
          (region === "Tất cả" || tour.region === region) &&
          `${tour.title} ${tour.location}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [tours, query, region],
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
        <div className="container">
          <div className="filters">
            <input
              aria-label="Tìm tour"
              placeholder="Tìm theo tên tour hoặc điểm đến..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select
              aria-label="Lọc khu vực"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
            >
              <option>Tất cả</option>
              <option>Miền Bắc</option>
              <option>Miền Trung</option>
              <option>Miền Nam</option>
            </select>
          </div>
          <div className="results-bar">
            <strong>{filtered.length} hành trình</strong>
            <span>Được thiết kế dành cho bạn</span>
          </div>
          <div className="tour-grid">
            {loading && <p className="empty-state">Đang tải hành trình...</p>}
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
