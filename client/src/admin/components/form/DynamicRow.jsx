export default function DynamicRow({ children, onRemove, vertical }) {
  return (
    <div className={`dynamic-row ${vertical ? "vertical" : ""}`}>
      <div>{children}</div>
      <button type="button" onClick={onRemove}>
        ×
      </button>
    </div>
  );
}
