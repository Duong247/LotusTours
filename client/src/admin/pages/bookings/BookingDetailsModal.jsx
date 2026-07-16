import StatusBadge from "../../components/StatusBadge";
import { formatDate, formatMoney } from "../../utils";

export default function BookingDetailsModal({ booking, onClose }) {
  return (
    <div className="admin-modal-backdrop" onClick={onClose}>
      <article
        className="admin-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <button className="modal-close" onClick={onClose}>
          ×
        </button>
        <p className="eyebrow">CHI TIẾT BOOKING</p>
        <h2>{booking.booking_code}</h2>
        <div className="detail-grid">
          <span>
            Khách hàng<b>{booking.full_name}</b>
          </span>
          <span>
            Trạng thái
            <b>
              <StatusBadge value={booking.status} />
            </b>
          </span>
          <span>
            Email<b>{booking.email}</b>
          </span>
          <span>
            Điện thoại<b>{booking.phone}</b>
          </span>
          <span>
            Tour<b>{booking.tour_name}</b>
          </span>
          <span>
            Khởi hành<b>{formatDate(booking.departure_date)}</b>
          </span>
          <span>
            Người tham gia
            <b>
              {booking.num_participants} (trẻ em:{" "}
              {booking.num_children_participants})
            </b>
          </span>
          <span>
            Tổng tiền<b>{formatMoney(booking.total_price)}</b>
          </span>
        </div>
        <label>
          Ghi chú
          <textarea readOnly value={booking.note || "Không có ghi chú"} />
        </label>
      </article>
    </div>
  );
}
