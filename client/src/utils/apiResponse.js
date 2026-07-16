export default async function parseApiResponse(response) {
  const contentType = response.headers.get("content-type") || "";

  if (!contentType.toLowerCase().includes("application/json")) {
    const body = await response.text();
    const returnedHtml = /^\s*(?:<!doctype\s+html|<html)/i.test(body);
    const error = new Error(
      returnedHtml
        ? "Máy chủ trả về HTML thay vì JSON. Vui lòng kiểm tra cấu hình route /api trên Vercel."
        : "Máy chủ API trả về dữ liệu không hợp lệ.",
    );
    error.status = response.status;
    throw error;
  }

  try {
    return await response.json();
  } catch (cause) {
    const error = new Error("Phản hồi JSON từ máy chủ không hợp lệ.", {
      cause,
    });
    error.status = response.status;
    throw error;
  }
}
