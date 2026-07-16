import { useCallback, useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import LoadingOverlay from "../../../components/LoadingOverlay";
import DataTable from "../../components/DataTable";
import EmptyState from "../../components/EmptyState";
import Filters from "../../components/Filters";
import Notice from "../../components/Notice";
import PageHead from "../../components/PageHead";
import StatusBadge from "../../components/StatusBadge";
import { TOUR_STATUSES } from "../../constants";
import adminApi from "../../services/adminApi";
import { formatMoney } from "../../utils";

export default function ToursPage() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const payload = await adminApi(
        `/tours?search=${encodeURIComponent(search)}&status=${status}`,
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

  const remove = async (item) => {
    if (!window.confirm(`Xóa tour “${item.name}”?`)) return;

    setBusy(true);
    setError("");
    try {
      await adminApi(`/tours/${item.id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const pageBusy = loading || busy;

  return (
    <>
      <PageHead eyebrow="NỘI DUNG" title="Quản lý tour">
        <NavLink className="admin-btn primary" to="/admin/tours/new">
          + Thêm tour
        </NavLink>
      </PageHead>
      <Filters
        search={search}
        setSearch={setSearch}
        status={status}
        setStatus={setStatus}
        statuses={TOUR_STATUSES}
        placeholder="Tên tour hoặc điểm đến..."
        onSubmit={load}
        loading={pageBusy}
      />
      <div className="loading-host admin-list-content" aria-busy={pageBusy}>
        <LoadingOverlay
          active={pageBusy}
          message={busy ? "Đang xóa tour..." : "Đang tải danh sách tour..."}
        />
        <Notice error={error} />
        <section className="admin-panel admin-data-panel">
          <DataTable
            headers={[
              "Tên tour",
              "Danh mục",
              "Điểm đến",
              "Giá",
              "Lịch đi",
              "Trạng thái",
              "Thao tác",
            ]}
          >
            {items.map((item) => (
              <tr key={item.id}>
                <td>
                  <b>{item.name}</b>
                  <small>/{item.slug}</small>
                </td>
                <td>{item.category_name || "—"}</td>
                <td>{item.destination || "—"}</td>
                <td>{formatMoney(item.discount_price || item.base_price)}</td>
                <td>{item.departure_count}</td>
                <td>
                  <StatusBadge value={item.status} />
                </td>
                <td className="table-actions">
                  <NavLink to={`/admin/tours/${item.id}/edit`}>Sửa</NavLink>
                  <button onClick={() => remove(item)}>Xóa</button>
                </td>
              </tr>
            ))}
          </DataTable>
          {!loading && !items.length && (
            <EmptyState>Chưa có tour phù hợp.</EmptyState>
          )}
        </section>
      </div>
    </>
  );
}
