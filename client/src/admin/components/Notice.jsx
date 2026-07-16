export default function Notice({ error, success }) {
  if (!error && !success) return null;

  return (
    <div className={`admin-alert ${error ? "error" : "success"}`}>
      {error || success}
    </div>
  );
}
