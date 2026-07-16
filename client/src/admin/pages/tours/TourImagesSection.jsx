import DynamicRow from "../../components/form/DynamicRow";
import DynamicSection from "../../components/form/DynamicSection";

export default function TourImagesSection({ items, onChange, onListChange }) {
  return (
    <DynamicSection
      title="Thư viện ảnh"
      onAdd={() =>
        onChange("images", [...items, { imageUrl: "", altText: "" }])
      }
    >
      {items.map((item, index) => (
        <DynamicRow
          key={index}
          vertical
          onRemove={() =>
            onChange(
              "images",
              items.filter((_, itemIndex) => itemIndex !== index),
            )
          }
        >
          <div className="inline-fields image-fields">
            <input
              required
              type="url"
              placeholder="URL hình ảnh"
              value={item.imageUrl}
              onChange={(event) =>
                onListChange("images", index, "imageUrl", event.target.value)
              }
            />
            <input
              placeholder="Mô tả ảnh (alt)"
              value={item.altText}
              onChange={(event) =>
                onListChange("images", index, "altText", event.target.value)
              }
            />
          </div>
        </DynamicRow>
      ))}
    </DynamicSection>
  );
}
