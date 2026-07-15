import { Clock, MapPin, Star, Users } from "lucide-react";
import { Link } from "react-router-dom";

const money = new Intl.NumberFormat("vi-VN");

export default function TourCard({ tour }) {
  return (
    <Link
      className="tour-card"
      to={`/tours/${tour.id}`}
      aria-label={`Xem chi tiết tour ${tour.title}`}
    >
      <div className={`card-image image-${tour.id}`}>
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
          <span className="rating">
            <Star size={14} fill="currentColor" /> {tour.rating}
          </span>
        </div>
      </div>
    </Link>
  );
}
