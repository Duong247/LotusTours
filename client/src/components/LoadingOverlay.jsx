export function LoadingSpinner({
  message = "Đang tải dữ liệu...",
  className = "",
}) {
  return (
    <div
      className={`loading-indicator ${className}`.trim()}
      role="status"
      aria-live="polite"
    >
      <span className="loading-spinner" aria-hidden="true" />
      {message && <span>{message}</span>}
    </div>
  );
}

export default function LoadingOverlay({
  active = false,
  fullscreen = false,
  message = "Đang tải dữ liệu...",
}) {
  if (!active) return null;

  return (
    <div
      className={`loading-overlay${fullscreen ? " loading-overlay--fullscreen" : ""}`}
      aria-label={message}
    >
      <LoadingSpinner message={message} />
    </div>
  );
}
