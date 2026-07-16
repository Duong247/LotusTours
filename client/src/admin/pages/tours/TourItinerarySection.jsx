import DynamicRow from "../../components/form/DynamicRow";
import DynamicSection from "../../components/form/DynamicSection";

export default function TourItinerarySection({
  items,
  onChange,
  onListChange,
}) {
  const addItem = () => {
    const dayNumber = items.length + 1;
    onChange("itinerary", [
      ...items,
      {
        dayNumber,
        dayLabel: `Ngày ${dayNumber}`,
        title: "",
        description: "",
      },
    ]);
  };

  return (
    <DynamicSection title="Lịch trình" onAdd={addItem}>
      {items.map((item, index) => (
        <DynamicRow
          key={index}
          vertical
          onRemove={() =>
            onChange(
              "itinerary",
              items.filter((_, itemIndex) => itemIndex !== index),
            )
          }
        >
          <div className="inline-fields">
            <input
              type="number"
              min="1"
              value={item.dayNumber}
              onChange={(event) =>
                onListChange(
                  "itinerary",
                  index,
                  "dayNumber",
                  event.target.value,
                )
              }
            />
            <input
              placeholder="Nhãn ngày"
              value={item.dayLabel}
              onChange={(event) =>
                onListChange("itinerary", index, "dayLabel", event.target.value)
              }
            />
            <input
              placeholder="Tiêu đề"
              value={item.title}
              onChange={(event) =>
                onListChange("itinerary", index, "title", event.target.value)
              }
            />
          </div>
          <textarea
            required
            placeholder="Nội dung lịch trình"
            value={item.description}
            onChange={(event) =>
              onListChange(
                "itinerary",
                index,
                "description",
                event.target.value,
              )
            }
          />
        </DynamicRow>
      ))}
    </DynamicSection>
  );
}
