export default function DynamicSection({ title, onAdd, children }) {
  return (
    <section className="admin-panel form-section">
      <div className="panel-title">
        <h2>{title}</h2>
        <button type="button" className="admin-btn small" onClick={onAdd}>
          + Thêm
        </button>
      </div>
      <div className="dynamic-list">{children}</div>
    </section>
  );
}
