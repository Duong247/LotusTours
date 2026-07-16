import { STATUS_LABELS } from "../constants";

export default function StatusBadge({ value }) {
  return (
    <span className={`admin-status ${value}`}>
      {STATUS_LABELS[value] || value}
    </span>
  );
}
