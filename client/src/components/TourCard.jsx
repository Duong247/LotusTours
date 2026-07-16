import { Clock, MapPin, Users } from "lucide-react";
import { Link } from "react-router-dom";

const money = new Intl.NumberFormat("vi-VN");

export default function TourCard({ tour }) {
  const thumbnail =
    typeof tour.thumbnail === "string" ? tour.thumbnail.trim() : "";

  return (
    <Link
      className="tour-card"
      to={`/tours/${tour.id}`}
      aria-label={`Xem chi tiết tour ${tour.title}`}
    >
      <div
        className={`card-image${thumbnail ? "" : ` image-${tour.id}`}`}
        style={
          thumbnail ? { backgroundImage: `url("${thumbnail}")` } : undefined
        }
      >
        <span className="badge">{tour.badge}</span>
      </div>
      <div className="card-body">
        <div className="card-location">
          <MapPin size={14} /> {tour.location}
        </div>
        <h3>{tour.title}</h3>
        <div className="card-meta">
          <span>
            <Clock size={14} /> {tour.duration}
          </span>
          <span>
            <Users size={14} /> {tour.group}
          </span>
        </div>
        <div className="card-price">
          <div className="price">
            <small>Chỉ từ</small>
            <strong>{money.format(tour.price)}đ</strong>
          </div>
          <span className="rating">{tour.category}</span>
        </div>
      </div>
    </Link>
  );
}
