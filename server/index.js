require("dotenv").config();
const crypto = require("crypto");
const cors = require("cors");
const express = require("express");
const pool = require("./db");
const adminRoutes = require("./adminRoutes");

const app = express();
const port = Number(process.env.PORT) || 5000;
app.use(cors());
app.use(express.json({ limit: "100kb" }));
app.use("/api/admin", adminRoutes);

const asyncRoute = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);
const num = (value) => (value == null ? null : Number(value));
const getArticleReadTime = (content) =>
  `${Math.max(
    1,
    Math.ceil(
      String(content || "")
        .replace(/<[^>]*>/g, " ")
        .split(/\s+/)
        .filter(Boolean).length / 220,
    ),
  )} phút đọc`;
const tourSql = `SELECT t.*, tc.name AS category_name, tc.slug AS category_slug
  FROM tours t LEFT JOIN tour_categories tc ON tc.id = t.category_id`;
const mapTour = (row) => ({
  id: Number(row.id),
  slug: row.slug,
  title: row.name,
  category: row.category_name,
  categorySlug: row.category_slug,
  location: row.destination,
  departureLocation: row.departure_location,
  duration: `${row.duration_days} ngày ${row.duration_nights} đêm`,
  group: `Tối đa ${row.max_participants} khách`,
  maxParticipants: Number(row.max_participants),
  price: num(row.discount_price ?? row.base_price),
  basePrice: num(row.base_price),
  discountPrice: num(row.discount_price),
  badge: row.discount_price ? "Ưu đãi" : row.category_name,
  thumbnail: row.thumbnail,
  description: row.description,
  overview: row.overview || row.description || row.content,
});

app.get(
  "/api/health",
  asyncRoute(async (_req, res) => {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  }),
);

app.get(
  "/api/tours",
  asyncRoute(async (req, res) => {
    const category = String(req.query.category || "").trim();
    const result = await pool.query(
      `${tourSql} WHERE t.status = 'published' ${category ? "AND tc.slug = $1" : ""}
     ORDER BY t.created_at DESC, t.id DESC`,
      category ? [category] : [],
    );
    res.json({ data: result.rows.map(mapTour), total: result.rowCount });
  }),
);

app.get(
  "/api/tours/:id",
  asyncRoute(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1)
      return res.status(400).json({ message: "Mã tour không hợp lệ." });
    const result = await pool.query(
      `${tourSql} WHERE t.id = $1 AND t.status = 'published'`,
      [id],
    );
    if (!result.rowCount)
      return res.status(404).json({ message: "Không tìm thấy tour." });

    const highlights = await pool.query(
      "SELECT content FROM tour_highlights WHERE tour_id=$1 ORDER BY sort_order,id",
      [id],
    );
    const itinerary = await pool.query(
      "SELECT id,day_number,day_label,title,description FROM tour_itinerary WHERE tour_id=$1 ORDER BY sort_order,day_number,id",
      [id],
    );
    const departures = await pool.query(
      "SELECT id,departure_date,return_date,price,total_slots,booked_slots,status FROM tour_departures WHERE tour_id=$1 AND departure_date>=CURRENT_DATE ORDER BY departure_date,id",
      [id],
    );
    const images = await pool.query(
      "SELECT id,image_url,sort_order FROM tour_images WHERE tour_id=$1 ORDER BY sort_order,id",
      [id],
    );
    const tour = mapTour(result.rows[0]);
    tour.highlights = highlights.rows.map((item) => item.content);
    tour.itinerary = itinerary.rows.map((item) => ({
      id: Number(item.id),
      dayNumber: Number(item.day_number),
      day: item.day_label,
      title: item.title,
      description: item.description,
    }));
    tour.departures = departures.rows.map((item) => ({
      id: Number(item.id),
      departureDate: item.departure_date,
      returnDate: item.return_date,
      price: Number(item.price),
      totalSlots: Number(item.total_slots),
      bookedSlots: Number(item.booked_slots),
      availableSlots: Math.max(
        Number(item.total_slots) - Number(item.booked_slots),
        0,
      ),
      status: item.status,
    }));
    tour.images = images.rows.map((item) => ({
      id: Number(item.id),
      imageUrl: item.image_url,
      sortOrder: Number(item.sort_order),
    }));
    res.json({ data: tour });
  }),
);

app.post(
  "/api/tours/:id/registrations",
  asyncRoute(async (req, res) => {
    const tourId = Number(req.params.id);
    const departureId = Number(req.body.departureId);
    const participants = Number(req.body.participants);
    const children = Number(req.body.children ?? 0);
    const fullName = String(req.body.fullName || "").trim();
    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();
    const phone = String(req.body.phone || "").trim();
    const note = String(req.body.note || "").trim();
    if (!Number.isInteger(tourId) || tourId < 1)
      return res.status(400).json({ message: "Mã tour không hợp lệ." });
    if (!Number.isInteger(departureId) || departureId < 1)
      return res.status(400).json({ message: "Vui lòng chọn lịch khởi hành." });
    if (!fullName || !phone || !/^\S+@\S+\.\S+$/.test(email))
      return res
        .status(400)
        .json({ message: "Họ tên, email hoặc số điện thoại không hợp lệ." });
    if (
      !Number.isInteger(participants) ||
      participants < 1 ||
      !Number.isInteger(children) ||
      children < 0 ||
      children > participants
    )
      return res
        .status(400)
        .json({ message: "Số người tham gia hoặc số trẻ em không hợp lệ." });

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const found = await client.query(
        "SELECT d.*,t.status AS tour_status FROM tour_departures d JOIN tours t ON t.id=d.tour_id WHERE d.id=$1 AND d.tour_id=$2 FOR UPDATE OF d",
        [departureId, tourId],
      );
      if (!found.rowCount || found.rows[0].tour_status !== "published") {
        await client.query("ROLLBACK");
        return res
          .status(404)
          .json({ message: "Không tìm thấy lịch khởi hành." });
      }
      const departure = found.rows[0];
      if (
        departure.status !== "open" ||
        Number(departure.total_slots) - Number(departure.booked_slots) <
          participants
      ) {
        await client.query("ROLLBACK");
        return res
          .status(409)
          .json({ message: "Lịch khởi hành không còn đủ chỗ." });
      }
      const code = `LT${Date.now().toString(36).toUpperCase()}${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
      const booking = await client.query(
        "INSERT INTO bookings(booking_code,tour_id,departure_id,full_name,email,phone,num_participants,num_children_participants,total_price,note,status) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'pending') RETURNING id,booking_code,status,total_price,created_at",
        [
          code,
          tourId,
          departureId,
          fullName,
          email,
          phone,
          participants,
          children,
          Number(departure.price) * participants,
          note || null,
        ],
      );
      await client.query(
        "UPDATE tour_departures SET booked_slots=booked_slots+$1,status=CASE WHEN booked_slots+$1>=total_slots THEN 'full' ELSE status END WHERE id=$2",
        [participants, departureId],
      );
      await client.query("COMMIT");
      const row = booking.rows[0];
      res.status(201).json({
        message: `Đăng ký thành công. Mã đặt tour của bạn là ${row.booking_code}.`,
        data: {
          id: Number(row.id),
          bookingCode: row.booking_code,
          status: row.status,
          totalPrice: Number(row.total_price),
          createdAt: row.created_at,
        },
      });
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }),
);

app.get(
  "/api/articles",
  asyncRoute(async (_req, res) => {
    const result = await pool.query(
      "SELECT a.id,a.title,a.slug,a.thumbnail,a.excerpt,a.content,a.published_at,a.created_at,ac.name AS category FROM articles a LEFT JOIN article_categories ac ON ac.id=a.category_id WHERE a.status='published' ORDER BY a.published_at DESC NULLS LAST,a.created_at DESC",
    );
    const data = result.rows.map((item, index) => ({
      id: Number(item.id),
      slug: item.slug,
      title: item.title,
      category: item.category,
      date: item.published_at || item.created_at,
      readTime: getArticleReadTime(item.content),
      excerpt: item.excerpt,
      thumbnail: item.thumbnail,
      featured: index === 0,
    }));
    res.json({ data, total: data.length });
  }),
);

app.get(
  "/api/articles/:slug",
  asyncRoute(async (req, res) => {
    const slug = String(req.params.slug || "").trim();
    if (!slug || slug.length > 200)
      return res
        .status(400)
        .json({ message: "Đường dẫn bài viết không hợp lệ." });

    const result = await pool.query(
      "SELECT a.id,a.title,a.slug,a.thumbnail,a.excerpt,a.content,a.published_at,a.created_at,ac.name AS category FROM articles a LEFT JOIN article_categories ac ON ac.id=a.category_id WHERE a.slug=$1 AND a.status='published' LIMIT 1",
      [slug],
    );
    if (!result.rowCount)
      return res.status(404).json({ message: "Không tìm thấy bài viết." });

    const item = result.rows[0];
    res.json({
      data: {
        id: Number(item.id),
        slug: item.slug,
        title: item.title,
        category: item.category,
        date: item.published_at || item.created_at,
        readTime: getArticleReadTime(item.content),
        excerpt: item.excerpt,
        content: item.content,
        thumbnail: item.thumbnail,
      },
    });
  }),
);

app.use((_req, res) => res.status(404).json({ message: "API không tồn tại." }));
app.use((error, _req, res, _next) => {
  console.error(error);
  if (error?.type === "entity.parse.failed")
    return res.status(400).json({ message: "Dữ liệu JSON không hợp lệ." });

  if (error?.code === "LIMIT_FILE_SIZE")
    return res
      .status(400)
      .json({ message: "Mỗi ảnh không được vượt quá 8 MB." });

  if (
    error?.code === "LIMIT_FILE_COUNT" ||
    error?.code === "LIMIT_UNEXPECTED_FILE"
  )
    return res
      .status(400)
      .json({ message: "Chỉ được tải tối đa 10 ảnh mỗi lần." });

  res.status(error.status || 500).json({
    message: error.message || "Máy chủ gặp sự cố khi truy cập cơ sở dữ liệu.",
  });
});

// Start a persistent HTTP server only when this file is run directly during
// local development. Vercel imports and invokes the exported Express app as a
// serverless function, so calling listen() there would prevent correct routing.
if (require.main === module) {
  const server = app.listen(port, () =>
    console.log(`LotusTours API running at http://localhost:${port}`),
  );
  const shutdown = () =>
    server.close(() => pool.end().finally(() => process.exit(0)));
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

module.exports = app;
