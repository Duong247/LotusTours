import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { LoadingSpinner } from "../../components/LoadingOverlay";
import DataTable from "../components/DataTable";
import Notice from "../components/Notice";
import PageHead from "../components/PageHead";
import StatusBadge from "../components/StatusBadge";
import adminApi from "../services/adminApi";
import { formatDate, formatMoney } from "../utils";

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi("/dashboard")
      .then((payload) => setData(payload.data))
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <Notice error={error} />;

  if (!data) {
    return (
      <LoadingSpinner
        className="admin-loading"
        message="Đang tải tổng quan..."
      />
    );
  }

  const cards = [
    ["Tổng booking", data.stats.bookings, "◎"],
    ["Chờ xử lý", data.stats.pending_bookings, "◷"],
    ["Tổng tour", data.stats.tours, "◇"],
    ["Bài đã xuất bản", data.stats.published_articles, "▤"],
  ];

  return (
    <>
      <PageHead eyebrow="TRUNG TÂM ĐIỀU HÀNH" title="Tổng quan" />
      <section className="admin-stats">
        {cards.map(([label, value, icon]) => (
          <article key={label}>
            <i>{icon}</i>
            <span>{label}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </section>
      <section className="admin-panel">
        <div className="panel-title">
          <div>
            <p>MỚI NHẤT</p>
            <h2>Booking gần đây</h2>
          </div>
          <NavLink to="/admin/bookings">Xem tất cả →</NavLink>
        </div>
        <DataTable
          headers={[
            "Mã",
            "Khách hàng",
            "Tour",
            "Số khách",
            "Tổng tiền",
            "Trạng thái",
          ]}
        >
          {data.recentBookings.map((item) => (
            <tr key={item.id}>
              <td>
                <b>{item.booking_code}</b>
              </td>
              <td>
                {item.full_name}
                <small>{formatDate(item.created_at)}</small>
              </td>
              <td>{item.tour_name}</td>
              <td>{item.num_participants}</td>
              <td>{formatMoney(item.total_price)}</td>
              <td>
                <StatusBadge value={item.status} />
              </td>
            </tr>
          ))}
        </DataTable>
      </section>
    </>
  );
}
