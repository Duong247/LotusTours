import Field from "../../components/form/Field";
import FormSection from "../../components/form/FormSection";
import ImageUploader from "../../components/form/ImageUploader";
import { STATUS_LABELS, TOUR_STATUSES } from "../../constants";
import { slugify } from "../../utils";

export default function TourBasicSection({
  form,
  categories,
  editing,
  onChange,
}) {
  return (
    <FormSection title="Thông tin cơ bản">
      <div className="form-grid">
        <Field label="Tên tour *">
          <input
            required
            value={form.name}
            onChange={(event) => {
              onChange("name", event.target.value);
              if (!editing) onChange("slug", slugify(event.target.value));
            }}
          />
        </Field>
        <Field label="Slug *">
          <input
            required
            pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
            value={form.slug}
            onChange={(event) => onChange("slug", slugify(event.target.value))}
          />
        </Field>
        <Field label="Danh mục *">
          <select
            required
            value={form.categoryId}
            onChange={(event) => onChange("categoryId", event.target.value)}
          >
            <option value="">Không chọn</option>
            {categories.map((category) => (
              <option value={category.id} key={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Trạng thái">
          <select
            value={form.status}
            onChange={(event) => onChange("status", event.target.value)}
          >
            {TOUR_STATUSES.map((status) => (
              <option value={status} key={status}>
                {STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </Field>
        <div className="wide image-field">
          <span className="image-field-label">Ảnh đại diện</span>
          {form.thumbnail ? (
            <div className="thumbnail-preview">
              <img src={form.thumbnail} alt="Ảnh đại diện tour" />
              <div>
                <strong>Ảnh đại diện hiện tại</strong>
                <button
                  type="button"
                  className="admin-btn small"
                  onClick={() => onChange("thumbnail", "")}
                >
                  Xóa ảnh
                </button>
              </div>
            </div>
          ) : (
            <p className="image-empty-message">Tour chưa có ảnh đại diện.</p>
          )}
          <ImageUploader
            label={form.thumbnail ? "Thay ảnh đại diện" : "Chọn ảnh đại diện"}
            onUploaded={(images) => onChange("thumbnail", images[0]?.url || "")}
          />
        </div>
        <Field label="Mô tả ngắn" wide>
          <textarea
            value={form.description}
            onChange={(event) => onChange("description", event.target.value)}
          />
        </Field>
        <Field label="Tổng quan" wide>
          <textarea
            rows="5"
            value={form.overview}
            onChange={(event) => onChange("overview", event.target.value)}
          />
        </Field>
        <Field label="Nội dung bổ sung" wide>
          <textarea
            rows="5"
            value={form.content}
            onChange={(event) => onChange("content", event.target.value)}
          />
        </Field>
      </div>
    </FormSection>
  );
}
