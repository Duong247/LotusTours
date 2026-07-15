const express = require("express");
const cors = require("cors");

const app = express();
const port = process.env.PORT || 5000;
app.use(cors());
app.use(express.json());

const tours = [
  {
    id: 1,
    title: "Chạm vào miền đá Hà Giang",
    location: "Hà Giang",
    region: "Miền Bắc",
    duration: "4 ngày 3 đêm",
    group: "8 - 12 khách",
    price: 4890000,
    rating: 4.9,
    badge: "Bán chạy",
  },
  {
    id: 2,
    title: "Kỳ quan Vịnh Hạ Long",
    location: "Quảng Ninh",
    region: "Miền Bắc",
    duration: "3 ngày 2 đêm",
    group: "10 - 18 khách",
    price: 3950000,
    rating: 4.8,
    badge: "Yêu thích",
  },
  {
    id: 3,
    title: "Hội An — miền di sản",
    location: "Quảng Nam",
    region: "Miền Trung",
    duration: "3 ngày 2 đêm",
    group: "6 - 12 khách",
    price: 3290000,
    rating: 4.9,
    badge: "Mới",
  },
  {
    id: 4,
    title: "Phú Quốc biển gọi",
    location: "Kiên Giang",
    region: "Miền Nam",
    duration: "4 ngày 3 đêm",
    group: "10 - 20 khách",
    price: 5450000,
    rating: 4.8,
    badge: "Ưu đãi",
  },
  {
    id: 5,
    title: "Đà Lạt những mùa hoa",
    location: "Lâm Đồng",
    region: "Miền Nam",
    duration: "3 ngày 2 đêm",
    group: "8 - 15 khách",
    price: 2990000,
    rating: 4.7,
    badge: "Thư giãn",
  },
  {
    id: 6,
    title: "Săn mây trên đỉnh Tà Xùa",
    location: "Sơn La",
    region: "Miền Bắc",
    duration: "2 ngày 1 đêm",
    group: "6 - 10 khách",
    price: 2190000,
    rating: 4.9,
    badge: "Phiêu lưu",
  },
];

const articles = [
  {
    id: 1,
    category: "Kinh nghiệm",
    title: "Hà Giang mùa nào đẹp nhất?",
    excerpt:
      "Gợi ý thời điểm, cung đường và những điều cần chuẩn bị cho chuyến đi đến miền đá nở hoa.",
    date: "12.07.2026",
    readTime: "6 phút đọc",
  },
  {
    id: 2,
    category: "Ẩm thực",
    title: "10 món ngon phải thử khi đến Hội An",
    excerpt:
      "Một vòng phố cổ qua cao lầu, cơm gà và những món ăn mang hương vị xứ Quảng.",
    date: "08.07.2026",
    readTime: "5 phút đọc",
  },
  {
    id: 3,
    category: "Cảm hứng",
    title: "Bình minh trên Vịnh Hạ Long",
    excerpt:
      "Khoảnh khắc mặt trời thức giấc giữa hàng nghìn đảo đá là ký ức khó quên.",
    date: "02.07.2026",
    readTime: "4 phút đọc",
  },
  {
    id: 4,
    category: "Bí kíp",
    title: "Hành lý gọn nhẹ cho chuyến đi dài",
    excerpt:
      "Danh sách những món đồ thiết yếu giúp bạn thoải mái trên mọi hành trình.",
    date: "26.06.2026",
    readTime: "7 phút đọc",
  },
  {
    id: 5,
    category: "Khám phá",
    title: "Phú Quốc ngoài những bãi biển",
    excerpt:
      "Khám phá làng chài, rừng nguyên sinh và nhịp sống bình dị của đảo ngọc.",
    date: "20.06.2026",
    readTime: "5 phút đọc",
  },
  {
    id: 6,
    category: "Văn hóa",
    title: "Sắc màu chợ phiên vùng cao",
    excerpt:
      "Nơi những bộ trang phục rực rỡ và câu chuyện bản địa cùng hội tụ.",
    date: "14.06.2026",
    readTime: "6 phút đọc",
  },
];

const registrations = [];

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.get("/api/tours", (req, res) => {
  const region = req.query.region;
  const data = region ? tours.filter((tour) => tour.region === region) : tours;
  res.json({ data, total: data.length });
});
app.get("/api/tours/:id", (req, res) => {
  const tour = tours.find((item) => item.id === Number(req.params.id));
  if (!tour) return res.status(404).json({ message: "Không tìm thấy tour" });
  res.json({ data: tour });
});
app.post("/api/tours/:id/registrations", (req, res) => {
  const tour = tours.find((item) => item.id === Number(req.params.id));
  if (!tour) return res.status(404).json({ message: "Không tìm thấy tour" });

  const { fullName, email, participants, children } = req.body;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!fullName?.trim() || !emailPattern.test(email || "")) {
    return res.status(400).json({ message: "Họ tên hoặc email không hợp lệ." });
  }
  if (
    !Number.isInteger(participants) ||
    participants < 1 ||
    participants > 50
  ) {
    return res
      .status(400)
      .json({ message: "Số người tham gia phải từ 1 đến 50." });
  }
  if (!Number.isInteger(children) || children < 0 || children > participants) {
    return res.status(400).json({ message: "Số trẻ em không hợp lệ." });
  }

  const registration = {
    id: registrations.length + 1,
    tourId: tour.id,
    fullName: fullName.trim(),
    email: email.trim().toLowerCase(),
    participants,
    children,
    createdAt: new Date().toISOString(),
  };
  registrations.push(registration);
  return res.status(201).json({
    message: "Đăng ký thành công! LostusTours sẽ sớm liên hệ với bạn.",
    data: registration,
  });
});
app.get("/api/articles", (_req, res) =>
  res.json({ data: articles, total: articles.length }),
);
app.use((_req, res) => res.status(404).json({ message: "API không tồn tại" }));

app.listen(port, () =>
  console.log(`LostusTours API running at http://localhost:${port}`),
);
