import Field from "../../components/form/Field";
import FormSection from "../../components/form/FormSection";

export default function TourPricingSection({ form, onChange }) {
  return (
    <FormSection title="Hành trình & giá">
      <div className="form-grid four">
        <Field label="Điểm khởi hành *">
          <input
            required
            value={form.departureLocation}
            onChange={(event) =>
              onChange("departureLocation", event.target.value)
            }
          />
        </Field>
        <Field label="Điểm đến *">
          <input
            required
            value={form.destination}
            onChange={(event) => onChange("destination", event.target.value)}
          />
        </Field>
        <Field label="Số ngày">
          <input
            min="0"
            type="number"
            value={form.durationDays}
            onChange={(event) => onChange("durationDays", event.target.value)}
          />
        </Field>
        <Field label="Số đêm">
          <input
            min="0"
            type="number"
            value={form.durationNights}
            onChange={(event) => onChange("durationNights", event.target.value)}
          />
        </Field>
        <Field label="Giá gốc *">
          <input
            required
            min="0"
            type="number"
            value={form.basePrice}
            onChange={(event) => onChange("basePrice", event.target.value)}
          />
        </Field>
        <Field label="Giá ưu đãi">
          <input
            min="0"
            type="number"
            value={form.discountPrice}
            onChange={(event) => onChange("discountPrice", event.target.value)}
          />
        </Field>
        <Field label="Khách tối thiểu">
          <input
            min="1"
            type="number"
            value={form.minParticipants}
            onChange={(event) =>
              onChange("minParticipants", event.target.value)
            }
          />
        </Field>
        <Field label="Khách tối đa *">
          <input
            required
            min="1"
            type="number"
            value={form.maxParticipants}
            onChange={(event) =>
              onChange("maxParticipants", event.target.value)
            }
          />
        </Field>
      </div>
    </FormSection>
  );
}
