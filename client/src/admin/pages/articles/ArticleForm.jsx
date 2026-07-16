import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import LoadingOverlay from "../../../components/LoadingOverlay";
import Notice from "../../components/Notice";
import PageHead from "../../components/PageHead";
import Field from "../../components/form/Field";
import FormSection from "../../components/form/FormSection";
import { ARTICLE_STATUSES, STATUS_LABELS } from "../../constants";
import adminApi from "../../services/adminApi";
import { slugify } from "../../utils";

const EMPTY_ARTICLE = {
  categoryId: "",
  title: "",
  slug: "",
  thumbnail: "",
  excerpt: "",
  content: "",
  status: "draft",
};

export default function ArticleForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editing = Boolean(id);
  const [form, setForm] = useState(EMPTY_ARTICLE);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    Promise.all([
      adminApi("/metadata"),
      id ? adminApi(`/articles/${id}`) : Promise.resolve(null),
    ])
      .then(([metadata, articlePayload]) => {
        if (!active) return;
        setCategories(metadata.data.articleCategories);
        if (articlePayload) {
          const article = articlePayload.data;
          setForm({
            categoryId: article.category_id || "",
            title: article.title,
            slug: article.slug,
            thumbnail: article.thumbnail || "",
            excerpt: article.excerpt || "",
            content: article.content || "",
            status: article.status,
          });
        }
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [id]);

  const updateField = (name, value) =>
    setForm((current) => ({ ...current, [name]: value }));

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      await adminApi(editing ? `/articles/${id}` : "/articles", {
        method: editing ? "PUT" : "POST",
        body: JSON.stringify(form),
      });
      navigate("/admin/articles");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="loading-host admin-editor-form"
      aria-busy={loading || busy}
    >
      <LoadingOverlay
        active={loading || busy}
        fullscreen
        message={
          loading ? "Đang tải dữ liệu bài viết..." : "Đang lưu bài viết..."
        }
      />
      <PageHead
        eyebrow="QUẢN LÝ BÀI VIẾT"
        title={editing ? "Chỉnh sửa bài viết" : "Thêm bài viết mới"}
      >
        <button
          type="button"
          className="admin-btn"
          onClick={() => navigate(-1)}
        >
          Hủy
        </button>
        <button className="admin-btn primary" disabled={loading || busy}>
          {busy ? "Đang lưu..." : "Lưu bài viết"}
        </button>
      </PageHead>
      <Notice error={error} />
      <FormSection title="Nội dung bài viết">
        <div className="form-grid">
          <Field label="Tiêu đề *" wide>
            <input
              required
              value={form.title}
              onChange={(event) => {
                updateField("title", event.target.value);
                if (!editing) updateField("slug", slugify(event.target.value));
              }}
            />
          </Field>
          <Field label="Slug *">
            <input
              required
              pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
              value={form.slug}
              onChange={(event) =>
                updateField("slug", slugify(event.target.value))
              }
            />
          </Field>
          <Field label="Danh mục">
            <select
              value={form.categoryId}
              onChange={(event) =>
                updateField("categoryId", event.target.value)
              }
            >
              <option value="">Không chọn</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Trạng thái">
            <select
              value={form.status}
              onChange={(event) => updateField("status", event.target.value)}
            >
              {ARTICLE_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="URL ảnh đại diện">
            <input
              value={form.thumbnail}
              onChange={(event) => updateField("thumbnail", event.target.value)}
            />
          </Field>
          <Field label="Mô tả ngắn" wide>
            <textarea
              rows="3"
              value={form.excerpt}
              onChange={(event) => updateField("excerpt", event.target.value)}
            />
          </Field>
          <Field label="Nội dung *" wide>
            <textarea
              className="content-editor"
              required
              value={form.content}
              onChange={(event) => updateField("content", event.target.value)}
              placeholder="Có thể nhập văn bản hoặc HTML..."
            />
          </Field>
        </div>
      </FormSection>
    </form>
  );
}
