export default async function adminApi(path, options = {}) {
  let response;

  try {
    response = await fetch(`/api/admin${path}`, {
      credentials: "include",
      ...options,
      headers: { "Content-Type": "application/json", ...options.headers },
    });
  } catch (cause) {
    throw new Error(
      "Không thể kết nối máy chủ API. Hãy chạy cả frontend và backend bằng lệnh npm run dev.",
      { cause },
    );
  }

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      payload.message ||
      (response.status === 502 || response.status === 503
        ? "Máy chủ API chưa chạy hoặc không thể kết nối. Hãy chạy npm run dev từ thư mục gốc."
        : "Không thể xử lý yêu cầu.");
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return payload;
}
