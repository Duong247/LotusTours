import DynamicRow from "../../components/form/DynamicRow";
import DynamicSection from "../../components/form/DynamicSection";

export default function TourHighlightsSection({
  items,
  onChange,
  onListChange,
}) {
  return (
    <DynamicSection
      title="Điểm nổi bật"
      onAdd={() => onChange("highlights", [...items, { content: "" }])}
    >
      {items.map((item, index) => (
        <DynamicRow
          key={index}
          onRemove={() =>
            onChange(
              "highlights",
              items.filter((_, itemIndex) => itemIndex !== index),
            )
          }
        >
          <input
            placeholder="Điểm nổi bật"
            value={item.content}
            onChange={(event) =>
              onListChange("highlights", index, "content", event.target.value)
            }
          />
        </DynamicRow>
      ))}
    </DynamicSection>
  );
}
