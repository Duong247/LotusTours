import { useCallback, useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import LoadingOverlay from "../../../components/LoadingOverlay";
import DataTable from "../../components/DataTable";
import EmptyState from "../../components/EmptyState";
import Filters from "../../components/Filters";
import Notice from "../../components/Notice";
import PageHead from "../../components/PageHead";
import StatusBadge from "../../components/StatusBadge";
import { ARTICLE_STATUSES } from "../../constants";
import adminApi from "../../services/adminApi";
import { formatDate } from "../../utils";

export default function ArticlesPage() {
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
        `/articles?search=${encodeURIComponent(search)}&status=${status}`,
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
    if (!window.confirm(`Xóa bài viết “${item.title}”?`)) return;

    setBusy(true);
    setError("");
    try {
      await adminApi(`/articles/${item.id}`, { method: "DELETE" });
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
      <PageHead eyebrow="NỘI DUNG" title="Quản lý bài viết">
        <NavLink className="admin-btn primary" to="/admin/articles/new">
          + Thêm bài viết
        </NavLink>
      </PageHead>
      <Filters
        search={search}
        setSearch={setSearch}
        status={status}
        setStatus={setStatus}
        statuses={ARTICLE_STATUSES}
        placeholder="Tìm theo tiêu đề..."
        onSubmit={load}
        loading={pageBusy}
      />
      <div className="loading-host admin-list-content" aria-busy={pageBusy}>
        <LoadingOverlay
          active={pageBusy}
          message={
            busy ? "Đang xóa bài viết..." : "Đang tải danh sách bài viết..."
          }
        />
        <Notice error={error} />
        <section className="admin-panel admin-data-panel">
          <DataTable
            headers={[
              "Bài viết",
              "Danh mục",
              "Tác giả",
              "Lượt xem",
              "Trạng thái",
              "Cập nhật",
              "Thao tác",
            ]}
          >
            {items.map((item) => (
              <tr key={item.id}>
                <td>
                  <b>{item.title}</b>
                  <small>/{item.slug}</small>
                </td>
                <td>{item.category_name || "—"}</td>
                <td>{item.author_name || "—"}</td>
                <td>{item.views}</td>
                <td>
                  <StatusBadge value={item.status} />
                </td>
                <td>{formatDate(item.updated_at)}</td>
                <td className="table-actions">
                  <NavLink to={`/admin/articles/${item.id}/edit`}>Sửa</NavLink>
                  <button onClick={() => remove(item)}>Xóa</button>
                </td>
              </tr>
            ))}
          </DataTable>
          {!loading && !items.length && (
            <EmptyState>Chưa có bài viết phù hợp.</EmptyState>
          )}
        </section>
      </div>
    </>
  );
}
