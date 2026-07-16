export default function FormSection({ title, children }) {
  return (
    <section className="admin-panel form-section">
      <h2>{title}</h2>
      {children}
    </section>
  );
}
