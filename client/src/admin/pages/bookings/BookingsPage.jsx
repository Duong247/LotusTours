import { useCallback, useEffect, useState } from "react";
import LoadingOverlay from "../../../components/LoadingOverlay";
import DataTable from "../../components/DataTable";
import EmptyState from "../../components/EmptyState";
import Filters from "../../components/Filters";
import Notice from "../../components/Notice";
import PageHead from "../../components/PageHead";
import { BOOKING_STATUSES, STATUS_LABELS } from "../../constants";
import adminApi from "../../services/adminApi";
import { formatDate, formatMoney } from "../../utils";
import BookingDetailsModal from "./BookingDetailsModal";

export default function BookingsPage() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const payload = await adminApi(
        `/bookings?search=${encodeURIComponent(search)}&status=${status}`,
      );
      setItems(payload.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    // Initial/filter data synchronization is intentionally handled here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const changeStatus = async (id, nextStatus) => {
    setBusy(true);
    setError("");

    try {
      await adminApi(`/bookings/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      await load();
      if (selected?.id === id) {
        setSelected((booking) => ({ ...booking, status: nextStatus }));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const pageBusy = loading || busy;

  return (
    <>
      <PageHead eyebrow="ĐIỀU HÀNH" title="Booking">
        <span className="admin-count">{items.length} đơn</span>
      </PageHead>
      <Filters
        search={search}
        setSearch={setSearch}
        status={status}
        setStatus={setStatus}
        statuses={BOOKING_STATUSES}
        placeholder="Mã, tên, email, số điện thoại..."
        onSubmit={load}
        loading={pageBusy}
      />
      <div className="loading-host admin-list-content" aria-busy={pageBusy}>
        <LoadingOverlay
          active={pageBusy}
          message={busy ? "Đang cập nhật booking..." : "Đang tải booking..."}
        />
        <Notice error={error} />
        <section className="admin-panel admin-data-panel">
          <DataTable
            headers={[
              "Mã booking",
              "Khách hàng",
              "Tour / Khởi hành",
              "Số khách",
              "Tổng tiền",
              "Trạng thái",
              "",
            ]}
          >
            {items.map((item) => (
              <tr key={item.id}>
                <td>
                  <b>{item.booking_code}</b>
                  <small>{formatDate(item.created_at)}</small>
                </td>
                <td>
                  {item.full_name}
                  <small>{item.phone}</small>
                </td>
                <td>
                  {item.tour_name}
                  <small>{formatDate(item.departure_date)}</small>
                </td>
                <td>{item.num_participants}</td>
                <td>{formatMoney(item.total_price)}</td>
                <td>
                  <select
                    className="status-select"
                    value={item.status}
                    disabled={pageBusy}
                    onChange={(event) =>
                      changeStatus(item.id, event.target.value)
                    }
                  >
                    {BOOKING_STATUSES.map((itemStatus) => (
                      <option key={itemStatus} value={itemStatus}>
                        {STATUS_LABELS[itemStatus]}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <button
                    className="icon-btn"
                    onClick={() => setSelected(item)}
                  >
                    ›
                  </button>
                </td>
              </tr>
            ))}
          </DataTable>
          {!loading && !items.length && (
            <EmptyState>Không tìm thấy booking.</EmptyState>
          )}
        </section>
      </div>
      {selected && (
        <BookingDetailsModal
          booking={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}
