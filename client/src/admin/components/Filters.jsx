import { STATUS_LABELS } from "../constants";

export default function Filters({
  search,
  setSearch,
  status,
  setStatus,
  statuses,
  placeholder,
  onSubmit,
  loading = false,
}) {
  return (
    <form
      className="admin-filters"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <input
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder={placeholder}
        disabled={loading}
      />
      <select
        value={status}
        onChange={(event) => setStatus(event.target.value)}
        disabled={loading}
      >
        <option value="">Tất cả trạng thái</option>
        {statuses.map((item) => (
          <option key={item} value={item}>
            {STATUS_LABELS[item]}
          </option>
        ))}
      </select>
      <button className="admin-btn" disabled={loading}>
        Tìm kiếm
      </button>
    </form>
  );
}
