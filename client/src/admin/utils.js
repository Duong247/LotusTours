export const formatMoney = (value) =>
  `${Number(value || 0).toLocaleString("vi-VN")} ₫`;

export const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("vi-VN") : "—";

export const toDateInput = (value) => (value ? String(value).slice(0, 10) : "");

export function slugify(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
