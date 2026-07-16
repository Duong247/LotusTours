import { useRef, useState } from "react";
import adminApi from "../../services/adminApi";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_SIZE = 8 * 1024 * 1024;

function validateFiles(files, multiple) {
  const selected = Array.from(files || []);
  if (!selected.length) return { files: [], message: "" };
  if (!multiple && selected.length > 1)
    return { files: [], message: "Vui lòng chỉ chọn một ảnh." };
  if (selected.length > 10)
    return { files: [], message: "Chỉ được tải tối đa 10 ảnh mỗi lần." };

  const invalidType = selected.find(
    (file) => !ACCEPTED_TYPES.includes(file.type),
  );
  if (invalidType)
    return {
      files: [],
      message: `${invalidType.name} không phải định dạng ảnh được hỗ trợ.`,
    };

  const oversized = selected.find((file) => file.size > MAX_SIZE);
  if (oversized)
    return {
      files: [],
      message: `${oversized.name} vượt quá dung lượng 8 MB.`,
    };

  return { files: selected, message: "" };
}

export default function ImageUploader({
  multiple = false,
  disabled = false,
  label,
  onUploaded,
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  const upload = async (fileList) => {
    const validation = validateFiles(fileList, multiple);
    setMessage(validation.message);
    if (!validation.files.length) return;

    setUploading(true);
    try {
      const body = new FormData();
      validation.files.forEach((file) => body.append("images", file));
      const response = await adminApi("/uploads/images", {
        method: "POST",
        body,
      });
      onUploaded(response.data || []);
      setMessage(
        validation.files.length > 1
          ? `Đã tải lên ${validation.files.length} ảnh.`
          : "Đã tải ảnh lên.",
      );
    } catch (error) {
      setMessage(error.message);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="image-uploader">
      <input
        ref={inputRef}
        className="image-file-input"
        type="file"
        accept={ACCEPTED_TYPES.join(",")}
        multiple={multiple}
        disabled={disabled || uploading}
        onChange={(event) => upload(event.target.files)}
      />
      <button
        type="button"
        className="admin-btn image-upload-button"
        disabled={disabled || uploading}
        onClick={() => inputRef.current?.click()}
      >
        {uploading ? "Đang tải ảnh..." : label}
      </button>
      <small
        className={message && !message.startsWith("Đã") ? "upload-error" : ""}
      >
        {message || "JPG, PNG, WEBP hoặc GIF. Tối đa 8 MB mỗi ảnh."}
      </small>
    </div>
  );
}
