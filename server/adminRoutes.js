const bcrypt = require("bcryptjs");
const express = require("express");
const pool = require("./db");
const {
  clearSessionCookie,
  createToken,
  requireAdmin,
  setSessionCookie,
} = require("./auth");
const { upload, uploadImages } = require("./upload");

const router = express.Router();
const asyncRoute = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);
const loginAttempts = new Map();
const bookingStatuses = ["pending", "confirmed", "cancelled"];
const tourStatuses = ["draft", "published", "closed"];
const articleStatuses = ["draft", "published"];
const departureStatuses = ["open", "full", "cancelled"];
const text = (value) => String(value ?? "").trim();
const nullableText = (value) => text(value) || null;
const integer = (value, fallback = null) => {
  const result = Number(value);
  return Number.isInteger(result) ? result : fallback;
};
const numeric = (value, fallback = null) => {
  const result = Number(value);
  return Number.isFinite(result) ? result : fallback;
};
const validSlug = (value) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
const dateOnly = (value) => {
  const result = text(value);
  return /^\d{4}-\d{2}-\d{2}$/.test(result) ? result : null;
};
const isValidDateOnly = (value) => {
  if (!dateOnly(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
};
const mapAdmin = (row) => ({
  id: Number(row.id),
  username: text(row.username),
  email: row.email,
  fullName: row.full_name,
  role: row.role,
});

router.post(
  "/auth/login",
  asyncRoute(async (req, res) => {
    const key = req.ip || "unknown";
    const attempt = loginAttempts.get(key);
    if (attempt?.blockedUntil > Date.now())
      return res.status(429).json({
        message: "Bạn đã thử quá nhiều lần. Vui lòng đợi 5 phút.",
      });

    const username = text(req.body.username).toLowerCase();
    const password = String(req.body.password || "");
    if (!username || password.length < 6 || password.length > 200)
      return res
        .status(400)
        .json({ message: "Tên đăng nhập hoặc mật khẩu không hợp lệ." });

    const found = await pool.query(
      "SELECT id,username,email,full_name,role,password_hash FROM admins WHERE lower(btrim(username, E' \\t\\n\\r'))=$1 OR lower(btrim(email, E' \\t\\n\\r'))=$1 LIMIT 1",
      [username],
    );
    const admin = found.rows[0];
    let matches = false;
    if (admin) {
      matches = /^\$2[aby]\$/.test(admin.password_hash)
        ? await bcrypt.compare(password, admin.password_hash)
        : password === admin.password_hash;
    }
    if (!matches) {
      const failures = (attempt?.failures || 0) + 1;
      loginAttempts.set(key, {
        failures: failures >= 5 ? 0 : failures,
        blockedUntil: failures >= 5 ? Date.now() + 5 * 60_000 : 0,
      });
      return res
        .status(401)
        .json({ message: "Tên đăng nhập hoặc mật khẩu không đúng." });
    }

    loginAttempts.delete(key);
    if (!/^\$2[aby]\$/.test(admin.password_hash)) {
      await pool.query(
        "UPDATE admins SET password_hash=$1,username=btrim(username, E' \\t\\n\\r'),email=btrim(email, E' \\t\\n\\r'),updated_at=CURRENT_TIMESTAMP WHERE id=$2",
        [await bcrypt.hash(password, 12), admin.id],
      );
      admin.username = text(admin.username);
    }
    setSessionCookie(res, createToken(admin));
    res.json({ data: mapAdmin(admin) });
  }),
);

router.post("/auth/logout", (_req, res) => {
  clearSessionCookie(res);
  res.json({ message: "Đã đăng xuất." });
});

router.use(requireAdmin);

router.get(
  "/auth/me",
  asyncRoute(async (req, res) => {
    const result = await pool.query(
      "SELECT id,username,email,full_name,role FROM admins WHERE id=$1",
      [req.admin.id],
    );
    if (!result.rowCount) {
      clearSessionCookie(res);
      return res.status(401).json({ message: "Tài khoản không còn tồn tại." });
    }
    res.json({ data: mapAdmin(result.rows[0]) });
  }),
);

router.post(
  "/uploads/images",
  upload.array("images", 10),
  asyncRoute(async (req, res) => {
    const files = req.files || [];
    if (!files.length)
      return res.status(400).json({
        message: "Vui lòng chọn ít nhất một ảnh.",
      });

    const images = await uploadImages(files);
    res.status(201).json({ data: images });
  }),
);

router.get(
  "/dashboard",
  asyncRoute(async (_req, res) => {
    const [stats, recent] = await Promise.all([
      pool.query(`SELECT
        (SELECT count(*) FROM bookings)::int AS bookings,
        (SELECT count(*) FROM bookings WHERE status='pending')::int AS pending_bookings,
        (SELECT count(*) FROM tours)::int AS tours,
        (SELECT count(*) FROM articles WHERE status='published')::int AS published_articles`),
      pool.query(`SELECT b.id,b.booking_code,b.full_name,b.num_participants,b.total_price,b.status,b.created_at,t.name AS tour_name
        FROM bookings b JOIN tours t ON t.id=b.tour_id
        ORDER BY b.created_at DESC,b.id DESC LIMIT 6`),
    ]);
    res.json({ data: { stats: stats.rows[0], recentBookings: recent.rows } });
  }),
);

router.get(
  "/metadata",
  asyncRoute(async (_req, res) => {
    const [tourCategories, articleCategories] = await Promise.all([
      pool.query("SELECT id,name,slug FROM tour_categories ORDER BY name"),
      pool.query("SELECT id,name,slug FROM article_categories ORDER BY name"),
    ]);
    res.json({
      data: {
        tourCategories: tourCategories.rows,
        articleCategories: articleCategories.rows,
      },
    });
  }),
);

router.get(
  "/bookings",
  asyncRoute(async (req, res) => {
    const search = text(req.query.search);
    const status = text(req.query.status);
    const values = [];
    const conditions = [];
    if (search) {
      values.push(`%${search}%`);
      conditions.push(
        `(b.booking_code ILIKE $${values.length} OR b.full_name ILIKE $${values.length} OR b.email ILIKE $${values.length} OR b.phone ILIKE $${values.length})`,
      );
    }
    if (bookingStatuses.includes(status)) {
      values.push(status);
      conditions.push(`b.status=$${values.length}`);
    }
    const result = await pool.query(
      `SELECT b.*,t.name AS tour_name,d.departure_date,d.return_date
       FROM bookings b JOIN tours t ON t.id=b.tour_id JOIN tour_departures d ON d.id=b.departure_id
       ${conditions.length ? `WHERE ${conditions.join(" AND ")}` : ""}
       ORDER BY b.created_at DESC,b.id DESC`,
      values,
    );
    res.json({ data: result.rows, total: result.rowCount });
  }),
);

router.patch(
  "/bookings/:id/status",
  asyncRoute(async (req, res) => {
    const id = integer(req.params.id);
    const status = text(req.body.status);
    if (!id || !bookingStatuses.includes(status))
      return res
        .status(400)
        .json({ message: "Dữ liệu trạng thái không hợp lệ." });
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const found = await client.query(
        "SELECT b.*,d.total_slots,d.booked_slots,d.status AS departure_status FROM bookings b JOIN tour_departures d ON d.id=b.departure_id WHERE b.id=$1 FOR UPDATE OF b,d",
        [id],
      );
      if (!found.rowCount) {
        await client.query("ROLLBACK");
        return res.status(404).json({ message: "Không tìm thấy booking." });
      }
      const booking = found.rows[0];
      const wasCancelled = booking.status === "cancelled";
      const willCancel = status === "cancelled";
      if (wasCancelled && !willCancel) {
        if (booking.departure_status === "cancelled") {
          await client.query("ROLLBACK");
          return res.status(409).json({ message: "Lịch khởi hành đã bị hủy." });
        }
        if (
          Number(booking.booked_slots) + Number(booking.num_participants) >
          Number(booking.total_slots)
        ) {
          await client.query("ROLLBACK");
          return res
            .status(409)
            .json({ message: "Lịch khởi hành không còn đủ chỗ." });
        }
        await client.query(
          "UPDATE tour_departures SET booked_slots=booked_slots+$1,status=CASE WHEN booked_slots+$1>=total_slots THEN 'full' ELSE 'open' END WHERE id=$2",
          [booking.num_participants, booking.departure_id],
        );
      } else if (!wasCancelled && willCancel) {
        await client.query(
          "UPDATE tour_departures SET booked_slots=GREATEST(booked_slots-$1,0),status=CASE WHEN status='cancelled' THEN status ELSE 'open' END WHERE id=$2",
          [booking.num_participants, booking.departure_id],
        );
      }
      const updated = await client.query(
        "UPDATE bookings SET status=$1,updated_at=CURRENT_TIMESTAMP WHERE id=$2 RETURNING *",
        [status, id],
      );
      await client.query("COMMIT");
      res.json({ message: "Đã cập nhật booking.", data: updated.rows[0] });
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }),
);

router.get(
  "/tours",
  asyncRoute(async (req, res) => {
    const search = text(req.query.search);
    const status = text(req.query.status);
    const values = [];
    const conditions = [];
    if (search) {
      values.push(`%${search}%`);
      conditions.push(
        `(t.name ILIKE $${values.length} OR t.destination ILIKE $${values.length})`,
      );
    }
    if (tourStatuses.includes(status)) {
      values.push(status);
      conditions.push(`t.status=$${values.length}`);
    }
    const result = await pool.query(
      `SELECT t.id,t.name,t.slug,t.destination,t.base_price,t.discount_price,t.status,t.updated_at,tc.name AS category_name,
       (SELECT count(*) FROM tour_departures d WHERE d.tour_id=t.id)::int AS departure_count
       FROM tours t LEFT JOIN tour_categories tc ON tc.id=t.category_id
       ${conditions.length ? `WHERE ${conditions.join(" AND ")}` : ""}
       ORDER BY t.updated_at DESC NULLS LAST,t.id DESC`,
      values,
    );
    res.json({ data: result.rows, total: result.rowCount });
  }),
);

router.get(
  "/tours/:id",
  asyncRoute(async (req, res) => {
    const id = integer(req.params.id);
    if (!id) return res.status(400).json({ message: "Mã tour không hợp lệ." });
    const [tour, highlights, itinerary, departures, images] = await Promise.all(
      [
        pool.query("SELECT * FROM tours WHERE id=$1", [id]),
        pool.query(
          "SELECT id,content,sort_order FROM tour_highlights WHERE tour_id=$1 ORDER BY sort_order,id",
          [id],
        ),
        pool.query(
          "SELECT id,day_number,day_label,title,description,sort_order FROM tour_itinerary WHERE tour_id=$1 ORDER BY sort_order,day_number,id",
          [id],
        ),
        pool.query(
          "SELECT id,departure_date,return_date,price,total_slots,booked_slots,status FROM tour_departures WHERE tour_id=$1 ORDER BY departure_date,id",
          [id],
        ),
        pool.query(
          "SELECT id,image_url,sort_order FROM tour_images WHERE tour_id=$1 ORDER BY sort_order,id",
          [id],
        ),
      ],
    );
    if (!tour.rowCount)
      return res.status(404).json({ message: "Không tìm thấy tour." });
    res.json({
      data: {
        ...tour.rows[0],
        highlights: highlights.rows,
        itinerary: itinerary.rows,
        departures: departures.rows,
        images: images.rows,
      },
    });
  }),
);

const parseTour = (body) => ({
  categoryId: integer(body.categoryId),
  name: text(body.name),
  slug: text(body.slug).toLowerCase(),
  thumbnail: nullableText(body.thumbnail),
  description: nullableText(body.description),
  overview: nullableText(body.overview),
  content: nullableText(body.content),
  departureLocation: nullableText(body.departureLocation),
  destination: nullableText(body.destination),
  durationDays: integer(body.durationDays, 0),
  durationNights: integer(body.durationNights, 0),
  basePrice: numeric(body.basePrice),
  discountPrice:
    body.discountPrice === "" || body.discountPrice == null
      ? null
      : numeric(body.discountPrice),
  minParticipants: integer(body.minParticipants, 1),
  maxParticipants: integer(body.maxParticipants),
  status: text(body.status),
  highlights: Array.isArray(body.highlights) ? body.highlights : [],
  itinerary: Array.isArray(body.itinerary) ? body.itinerary : [],
  departures: Array.isArray(body.departures) ? body.departures : [],
  images: Array.isArray(body.images) ? body.images : [],
});

const tourIsValid = (tour) =>
  tour.name.length >= 2 &&
  validSlug(tour.slug) &&
  tour.categoryId != null &&
  Boolean(tour.departureLocation) &&
  Boolean(tour.destination) &&
  tour.basePrice != null &&
  tour.basePrice >= 0 &&
  (tour.discountPrice == null || tour.discountPrice >= 0) &&
  tour.durationDays >= 0 &&
  tour.durationNights >= 0 &&
  tour.minParticipants >= 1 &&
  tour.maxParticipants != null &&
  tour.maxParticipants >= tour.minParticipants &&
  tourStatuses.includes(tour.status);

const saveTourChildren = async (client, tourId, tour, updating) => {
  const retainedDepartureIds = tour.departures
    .map((item) => integer(item.id))
    .filter(Boolean);
  if (updating) {
    const existing = retainedDepartureIds.length
      ? await client.query(
          "SELECT id FROM tour_departures WHERE tour_id=$1 AND NOT (id=ANY($2::bigint[]))",
          [tourId, retainedDepartureIds],
        )
      : await client.query("SELECT id FROM tour_departures WHERE tour_id=$1", [
          tourId,
        ]);
    if (existing.rowCount) {
      const removable = existing.rows.map((row) => Number(row.id));
      const used = await client.query(
        "SELECT 1 FROM bookings WHERE departure_id=ANY($1::bigint[]) LIMIT 1",
        [removable],
      );
      if (used.rowCount)
        throw Object.assign(
          new Error("Không thể xóa lịch khởi hành đã có booking."),
          { status: 409 },
        );
    }
  }

  await client.query("DELETE FROM tour_highlights WHERE tour_id=$1", [tourId]);
  for (let index = 0; index < tour.highlights.length; index += 1) {
    const content = text(
      tour.highlights[index]?.content ?? tour.highlights[index],
    );
    if (content)
      await client.query(
        "INSERT INTO tour_highlights(tour_id,content,sort_order) VALUES($1,$2,$3)",
        [tourId, content, index],
      );
  }
  await client.query("DELETE FROM tour_itinerary WHERE tour_id=$1", [tourId]);
  for (let index = 0; index < tour.itinerary.length; index += 1) {
    const item = tour.itinerary[index];
    const dayNumber = integer(item.dayNumber, index + 1);
    if (!text(item.description) || dayNumber < 1)
      throw Object.assign(new Error("Lịch trình tour không hợp lệ."), {
        status: 400,
      });
    await client.query(
      "INSERT INTO tour_itinerary(tour_id,day_number,day_label,title,description,sort_order) VALUES($1,$2,$3,$4,$5,$6)",
      [
        tourId,
        dayNumber,
        text(item.dayLabel) || `Ngày ${dayNumber}`,
        nullableText(item.title),
        text(item.description),
        index,
      ],
    );
  }

  await client.query("DELETE FROM tour_images WHERE tour_id=$1", [tourId]);
  for (let index = 0; index < tour.images.length; index += 1) {
    const item = tour.images[index];
    const imageUrl = text(item?.imageUrl ?? item?.image_url ?? item);
    if (imageUrl)
      await client.query(
        "INSERT INTO tour_images(tour_id,image_url,sort_order) VALUES($1,$2,$3)",
        [tourId, imageUrl, index],
      );
  }

  const retainedIds = [];
  for (const item of tour.departures) {
    const id = integer(item.id);
    const price = numeric(item.price);
    const totalSlots = integer(item.totalSlots);
    const status = text(item.status) || "open";
    const departureDate = dateOnly(item.departureDate);
    const returnDate = item.returnDate ? dateOnly(item.returnDate) : null;
    if (
      !departureDate ||
      !isValidDateOnly(departureDate) ||
      (item.returnDate && (!returnDate || !isValidDateOnly(returnDate))) ||
      (returnDate && returnDate < departureDate) ||
      price == null ||
      price < 0 ||
      !totalSlots ||
      !departureStatuses.includes(status)
    )
      throw Object.assign(new Error("Thông tin lịch khởi hành không hợp lệ."), {
        status: 400,
      });
    if (updating && id) {
      const updated = await client.query(
        `UPDATE tour_departures SET departure_date=$1,return_date=$2,price=$3,total_slots=$4,status=$5
         WHERE id=$6 AND tour_id=$7 AND booked_slots<=$4 RETURNING id`,
        [departureDate, returnDate, price, totalSlots, status, id, tourId],
      );
      if (!updated.rowCount)
        throw Object.assign(
          new Error("Không thể giảm tổng chỗ thấp hơn số chỗ đã đặt."),
          { status: 409 },
        );
      retainedIds.push(id);
    } else {
      const inserted = await client.query(
        "INSERT INTO tour_departures(tour_id,departure_date,return_date,price,total_slots,booked_slots,status) VALUES($1,$2,$3,$4,$5,0,$6) RETURNING id",
        [tourId, departureDate, returnDate, price, totalSlots, status],
      );
      retainedIds.push(Number(inserted.rows[0].id));
    }
  }
  if (updating) {
    if (retainedIds.length)
      await client.query(
        "DELETE FROM tour_departures WHERE tour_id=$1 AND NOT (id=ANY($2::bigint[]))",
        [tourId, retainedIds],
      );
    else
      await client.query("DELETE FROM tour_departures WHERE tour_id=$1", [
        tourId,
      ]);
  }
};

const writeTour = async (req, res, updating) => {
  const tour = parseTour(req.body);
  if (!tourIsValid(tour))
    return res.status(400).json({
      message: "Vui lòng kiểm tra các trường bắt buộc và giá trị của tour.",
    });
  const id = updating ? integer(req.params.id) : null;
  if (updating && !id)
    return res.status(400).json({ message: "Mã tour không hợp lệ." });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    let tourId = id;
    if (updating) {
      const updated = await client.query(
        `UPDATE tours SET category_id=$1,name=$2,slug=$3,thumbnail=$4,description=$5,overview=$6,content=$7,departure_location=$8,destination=$9,duration_days=$10,duration_nights=$11,base_price=$12,discount_price=$13,min_participants=$14,max_participants=$15,status=$16,updated_at=CURRENT_TIMESTAMP WHERE id=$17 RETURNING id`,
        [
          tour.categoryId,
          tour.name,
          tour.slug,
          tour.thumbnail,
          tour.description,
          tour.overview,
          tour.content,
          tour.departureLocation,
          tour.destination,
          tour.durationDays,
          tour.durationNights,
          tour.basePrice,
          tour.discountPrice,
          tour.minParticipants,
          tour.maxParticipants,
          tour.status,
          id,
        ],
      );
      if (!updated.rowCount) {
        await client.query("ROLLBACK");
        return res.status(404).json({ message: "Không tìm thấy tour." });
      }
    } else {
      const inserted = await client.query(
        `INSERT INTO tours(admin_id,category_id,name,slug,thumbnail,description,overview,content,departure_location,destination,duration_days,duration_nights,base_price,discount_price,min_participants,max_participants,status) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17) RETURNING id`,
        [
          req.admin.id,
          tour.categoryId,
          tour.name,
          tour.slug,
          tour.thumbnail,
          tour.description,
          tour.overview,
          tour.content,
          tour.departureLocation,
          tour.destination,
          tour.durationDays,
          tour.durationNights,
          tour.basePrice,
          tour.discountPrice,
          tour.minParticipants,
          tour.maxParticipants,
          tour.status,
        ],
      );
      tourId = Number(inserted.rows[0].id);
    }
    await saveTourChildren(client, tourId, tour, updating);
    await client.query("COMMIT");
    res.status(updating ? 200 : 201).json({
      message: updating ? "Đã cập nhật tour." : "Đã tạo tour.",
      data: { id: tourId },
    });
  } catch (error) {
    await client.query("ROLLBACK");
    if (error.code === "23505")
      return res.status(409).json({ message: "Slug tour đã tồn tại." });
    if (error.status)
      return res.status(error.status).json({ message: error.message });
    throw error;
  } finally {
    client.release();
  }
};

router.post(
  "/tours",
  asyncRoute((req, res) => writeTour(req, res, false)),
);
router.put(
  "/tours/:id",
  asyncRoute((req, res) => writeTour(req, res, true)),
);
router.delete(
  "/tours/:id",
  asyncRoute(async (req, res) => {
    const id = integer(req.params.id);
    if (!id) return res.status(400).json({ message: "Mã tour không hợp lệ." });
    const used = await pool.query(
      "SELECT 1 FROM bookings WHERE tour_id=$1 LIMIT 1",
      [id],
    );
    if (used.rowCount)
      return res.status(409).json({
        message:
          "Tour đã có booking. Hãy chuyển trạng thái sang Đã đóng thay vì xóa.",
      });
    const deleted = await pool.query(
      "DELETE FROM tours WHERE id=$1 RETURNING id",
      [id],
    );
    if (!deleted.rowCount)
      return res.status(404).json({ message: "Không tìm thấy tour." });
    res.json({ message: "Đã xóa tour." });
  }),
);

router.get(
  "/articles",
  asyncRoute(async (req, res) => {
    const search = text(req.query.search);
    const status = text(req.query.status);
    const values = [];
    const conditions = [];
    if (search) {
      values.push(`%${search}%`);
      conditions.push(`a.title ILIKE $${values.length}`);
    }
    if (articleStatuses.includes(status)) {
      values.push(status);
      conditions.push(`a.status=$${values.length}`);
    }
    const result = await pool.query(
      `SELECT a.id,a.title,a.slug,a.thumbnail,a.status,a.views,a.published_at,a.updated_at,ac.name AS category_name,ad.full_name AS author_name
       FROM articles a LEFT JOIN article_categories ac ON ac.id=a.category_id LEFT JOIN admins ad ON ad.id=a.admin_id
       ${conditions.length ? `WHERE ${conditions.join(" AND ")}` : ""} ORDER BY a.updated_at DESC NULLS LAST,a.id DESC`,
      values,
    );
    res.json({ data: result.rows, total: result.rowCount });
  }),
);

router.get(
  "/articles/:id",
  asyncRoute(async (req, res) => {
    const id = integer(req.params.id);
    if (!id)
      return res.status(400).json({ message: "Mã bài viết không hợp lệ." });
    const result = await pool.query("SELECT * FROM articles WHERE id=$1", [id]);
    if (!result.rowCount)
      return res.status(404).json({ message: "Không tìm thấy bài viết." });
    res.json({ data: result.rows[0] });
  }),
);

const parseArticle = (body) => ({
  categoryId: integer(body.categoryId),
  title: text(body.title),
  slug: text(body.slug).toLowerCase(),
  thumbnail: nullableText(body.thumbnail),
  excerpt: nullableText(body.excerpt),
  content: text(body.content),
  status: text(body.status),
});

const writeArticle = async (req, res, updating) => {
  const article = parseArticle(req.body);
  if (
    article.title.length < 2 ||
    !validSlug(article.slug) ||
    !article.content ||
    !articleStatuses.includes(article.status)
  )
    return res.status(400).json({
      message: "Vui lòng nhập đủ tiêu đề, slug, nội dung và trạng thái.",
    });
  const id = updating ? integer(req.params.id) : null;
  if (updating && !id)
    return res.status(400).json({ message: "Mã bài viết không hợp lệ." });
  try {
    const result = updating
      ? await pool.query(
          `UPDATE articles SET category_id=$1,title=$2,slug=$3,thumbnail=$4,excerpt=$5,content=$6,status=$7,published_at=CASE WHEN $7='published' THEN COALESCE(published_at,CURRENT_TIMESTAMP) ELSE NULL END,updated_at=CURRENT_TIMESTAMP WHERE id=$8 RETURNING id`,
          [
            article.categoryId,
            article.title,
            article.slug,
            article.thumbnail,
            article.excerpt,
            article.content,
            article.status,
            id,
          ],
        )
      : await pool.query(
          `INSERT INTO articles(admin_id,category_id,title,slug,thumbnail,excerpt,content,status,published_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8,CASE WHEN $8='published' THEN CURRENT_TIMESTAMP ELSE NULL END) RETURNING id`,
          [
            req.admin.id,
            article.categoryId,
            article.title,
            article.slug,
            article.thumbnail,
            article.excerpt,
            article.content,
            article.status,
          ],
        );
    if (!result.rowCount)
      return res.status(404).json({ message: "Không tìm thấy bài viết." });
    res.status(updating ? 200 : 201).json({
      message: updating ? "Đã cập nhật bài viết." : "Đã tạo bài viết.",
      data: { id: Number(result.rows[0].id) },
    });
  } catch (error) {
    if (error.code === "23505")
      return res.status(409).json({ message: "Slug bài viết đã tồn tại." });
    throw error;
  }
};

router.post(
  "/articles",
  asyncRoute((req, res) => writeArticle(req, res, false)),
);
router.put(
  "/articles/:id",
  asyncRoute((req, res) => writeArticle(req, res, true)),
);
router.delete(
  "/articles/:id",
  asyncRoute(async (req, res) => {
    const id = integer(req.params.id);
    if (!id)
      return res.status(400).json({ message: "Mã bài viết không hợp lệ." });
    const result = await pool.query(
      "DELETE FROM articles WHERE id=$1 RETURNING id",
      [id],
    );
    if (!result.rowCount)
      return res.status(404).json({ message: "Không tìm thấy bài viết." });
    res.json({ message: "Đã xóa bài viết." });
  }),
);

module.exports = router;
