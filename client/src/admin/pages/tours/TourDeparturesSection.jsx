import DynamicRow from "../../components/form/DynamicRow";
import DynamicSection from "../../components/form/DynamicSection";
import Field from "../../components/form/Field";
import { DEPARTURE_STATUSES, STATUS_LABELS } from "../../constants";

export default function TourDeparturesSection({
  items,
  defaultPrice,
  defaultSlots,
  onChange,
  onListChange,
}) {
  const addItem = () =>
    onChange("departures", [
      ...items,
      {
        departureDate: "",
        returnDate: "",
        price: defaultPrice,
        totalSlots: defaultSlots,
        status: "open",
      },
    ]);

  return (
    <DynamicSection title="Lịch khởi hành" onAdd={addItem}>
      {items.map((item, index) => (
        <DynamicRow
          key={item.id || index}
          vertical
          onRemove={() =>
            onChange(
              "departures",
              items.filter((_, itemIndex) => itemIndex !== index),
            )
          }
        >
          <div className="departure-fields">
            <Field label="Ngày đi">
              <input
                required
                type="date"
                value={item.departureDate}
                onChange={(event) =>
                  onListChange(
                    "departures",
                    index,
                    "departureDate",
                    event.target.value,
                  )
                }
              />
            </Field>
            <Field label="Ngày về">
              <input
                type="date"
                min={item.departureDate || undefined}
                value={item.returnDate}
                onChange={(event) =>
                  onListChange(
                    "departures",
                    index,
                    "returnDate",
                    event.target.value,
                  )
                }
              />
            </Field>
            <Field label="Giá">
              <input
                required
                type="number"
                min="0"
                value={item.price}
                onChange={(event) =>
                  onListChange("departures", index, "price", event.target.value)
                }
              />
            </Field>
            <Field
              label={`Tổng chỗ${
                item.bookedSlots ? ` (${item.bookedSlots} đã đặt)` : ""
              }`}
            >
              <input
                required
                type="number"
                min={item.bookedSlots || 1}
                value={item.totalSlots}
                onChange={(event) =>
                  onListChange(
                    "departures",
                    index,
                    "totalSlots",
                    event.target.value,
                  )
                }
              />
            </Field>
            <Field label="Trạng thái">
              <select
                value={item.status}
                onChange={(event) =>
                  onListChange(
                    "departures",
                    index,
                    "status",
                    event.target.value,
                  )
                }
              >
                {DEPARTURE_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </DynamicRow>
      ))}
    </DynamicSection>
  );
}
