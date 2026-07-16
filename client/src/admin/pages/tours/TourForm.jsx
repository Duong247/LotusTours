import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import LoadingOverlay from "../../../components/LoadingOverlay";
import Notice from "../../components/Notice";
import PageHead from "../../components/PageHead";
import adminApi from "../../services/adminApi";
import { toDateInput } from "../../utils";
import TourBasicSection from "./TourBasicSection";
import TourDeparturesSection from "./TourDeparturesSection";
import TourHighlightsSection from "./TourHighlightsSection";
import TourImagesSection from "./TourImagesSection";
import TourItinerarySection from "./TourItinerarySection";
import TourPricingSection from "./TourPricingSection";

const EMPTY_TOUR = {
  categoryId: "",
  name: "",
  slug: "",
  thumbnail: "",
  description: "",
  overview: "",
  content: "",
  departureLocation: "",
  destination: "",
  durationDays: 1,
  durationNights: 0,
  basePrice: "",
  discountPrice: "",
  minParticipants: 1,
  maxParticipants: 20,
  status: "draft",
  highlights: [],
  itinerary: [],
  departures: [],
  images: [],
};

function mapTourToForm(tour) {
  return {
    categoryId: tour.category_id ?? "",
    name: tour.name ?? "",
    slug: tour.slug ?? "",
    thumbnail: tour.thumbnail || "",
    description: tour.description || "",
    overview: tour.overview || "",
    content: tour.content || "",
    departureLocation: tour.departure_location || "",
    destination: tour.destination || "",
    durationDays: tour.duration_days ?? EMPTY_TOUR.durationDays,
    durationNights: tour.duration_nights ?? EMPTY_TOUR.durationNights,
    basePrice: tour.base_price ?? "",
    discountPrice: tour.discount_price ?? "",
    minParticipants: tour.min_participants ?? EMPTY_TOUR.minParticipants,
    maxParticipants: tour.max_participants ?? EMPTY_TOUR.maxParticipants,
    status: tour.status ?? EMPTY_TOUR.status,
    highlights: (tour.highlights ?? []).map((item) => ({
      content: item.content,
    })),
    itinerary: (tour.itinerary ?? []).map((item) => ({
      dayNumber: item.day_number,
      dayLabel: item.day_label,
      title: item.title || "",
      description: item.description,
    })),
    departures: (tour.departures ?? []).map((item) => ({
      id: item.id,
      departureDate: toDateInput(item.departure_date),
      returnDate: toDateInput(item.return_date),
      price: item.price,
      totalSlots: item.total_slots,
      bookedSlots: item.booked_slots,
      status: item.status,
    })),
    images: (tour.images ?? []).map((item) => ({
      imageUrl: item.image_url,
      altText: item.alt_text || "",
    })),
  };
}

export default function TourForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editing = Boolean(id);
  const [form, setForm] = useState(EMPTY_TOUR);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    Promise.all([
      adminApi("/metadata"),
      id ? adminApi(`/tours/${id}`) : Promise.resolve(null),
    ])
      .then(([metadata, tourPayload]) => {
        if (!active) return;
        setCategories(metadata.data.tourCategories);
        if (tourPayload) setForm(mapTourToForm(tourPayload.data));
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [id]);

  const updateField = (name, value) =>
    setForm((current) => ({ ...current, [name]: value }));

  const updateListField = (listName, index, name, value) =>
    setForm((current) => ({
      ...current,
      [listName]: current[listName].map((item, itemIndex) =>
        itemIndex === index ? { ...item, [name]: value } : item,
      ),
    }));

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      await adminApi(editing ? `/tours/${id}` : "/tours", {
        method: editing ? "PUT" : "POST",
        body: JSON.stringify(form),
      });
      navigate("/admin/tours");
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
        message={loading ? "Đang tải dữ liệu tour..." : "Đang lưu tour..."}
      />
      <PageHead
        eyebrow="QUẢN LÝ TOUR"
        title={editing ? "Chỉnh sửa tour" : "Thêm tour mới"}
      >
        <button
          type="button"
          className="admin-btn"
          onClick={() => navigate(-1)}
        >
          Hủy
        </button>
        <button className="admin-btn primary" disabled={loading || busy}>
          {busy ? "Đang lưu..." : "Lưu tour"}
        </button>
      </PageHead>
      <Notice error={error} />
      <TourBasicSection
        form={form}
        categories={categories}
        editing={editing}
        onChange={updateField}
      />
      <TourPricingSection form={form} onChange={updateField} />
      <TourHighlightsSection
        items={form.highlights}
        onChange={updateField}
        onListChange={updateListField}
      />
      <TourItinerarySection
        items={form.itinerary}
        onChange={updateField}
        onListChange={updateListField}
      />
      <TourImagesSection items={form.images} onChange={updateField} />
      <TourDeparturesSection
        items={form.departures}
        defaultPrice={form.discountPrice || form.basePrice}
        defaultSlots={form.maxParticipants}
        onChange={updateField}
        onListChange={updateListField}
      />
    </form>
  );
}
