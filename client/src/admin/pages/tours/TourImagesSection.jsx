import ImageUploader from "../../components/form/ImageUploader";

export default function TourImagesSection({ items, onChange }) {
  const addImages = (uploaded) => {
    const newItems = uploaded.map((image) => ({
      imageUrl: image.url,
      altText: image.originalName?.replace(/\.[^.]+$/, "") || "Ảnh tour",
    }));
    onChange("images", [...items, ...newItems]);
  };

  const removeImage = (index) =>
    onChange(
      "images",
      items.filter((_, itemIndex) => itemIndex !== index),
    );

  return (
    <section className="admin-panel form-section tour-images-section">
      <div className="panel-title">
        <div>
          <h2>Thư viện ảnh</h2>
          <p>Tải nhiều ảnh cùng lúc để giới thiệu tour.</p>
        </div>
        <ImageUploader multiple label="+ Chọn ảnh" onUploaded={addImages} />
      </div>

      {items.length ? (
        <div className="tour-image-grid">
          {items.map((item, index) => (
            <article
              className="tour-image-item"
              key={`${item.imageUrl}-${index}`}
            >
              <img
                src={item.imageUrl}
                alt={item.altText || `Ảnh tour ${index + 1}`}
              />
              <div>
                <span>Ảnh {index + 1}</span>
                <button type="button" onClick={() => removeImage(index)}>
                  Xóa
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="image-gallery-empty">
          Chưa có ảnh trong thư viện. Nhấn “Chọn ảnh” để tải ảnh lên.
        </div>
      )}
    </section>
  );
}
