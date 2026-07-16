export default function PageHead({ eyebrow, title, children }) {
  return (
    <header className="admin-page-head">
      <div>
        <p>{eyebrow}</p>
        <h1>{title}</h1>
      </div>
      <div>{children}</div>
    </header>
  );
}
