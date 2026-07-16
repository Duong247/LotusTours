const jwt = require("jsonwebtoken");

const COOKIE_NAME = "lotus_admin_session";
const isProduction = process.env.NODE_ENV === "production";
const jwtSecret =
  process.env.JWT_SECRET || "development-only-change-this-lotus-secret";

if (!process.env.JWT_SECRET) {
  console.warn(
    "JWT_SECRET is not configured. Using a development-only secret; set JWT_SECRET before deploying.",
  );
}

const parseCookies = (header = "") =>
  header.split(";").reduce((cookies, item) => {
    const separator = item.indexOf("=");
    if (separator < 0) return cookies;
    const key = item.slice(0, separator).trim();
    const value = item.slice(separator + 1).trim();
    if (key) cookies[key] = decodeURIComponent(value);
    return cookies;
  }, {});

const createToken = (admin) =>
  jwt.sign(
    {
      sub: String(admin.id),
      username: String(admin.username).trim(),
      role: admin.role,
    },
    jwtSecret,
    { expiresIn: "8h", issuer: "lotus-tours-admin" },
  );

const setSessionCookie = (res, token) => {
  const secure = isProduction ? "; Secure" : "";
  res.setHeader(
    "Set-Cookie",
    `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Strict; Max-Age=28800${secure}`,
  );
};

const clearSessionCookie = (res) => {
  const secure = isProduction ? "; Secure" : "";
  res.setHeader(
    "Set-Cookie",
    `${COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Strict; Max-Age=0${secure}`,
  );
};

const requireAdmin = (req, res, next) => {
  const token = parseCookies(req.headers.cookie)[COOKIE_NAME];
  if (!token)
    return res.status(401).json({ message: "Vui lòng đăng nhập quản trị." });
  try {
    const payload = jwt.verify(token, jwtSecret, {
      issuer: "lotus-tours-admin",
    });
    req.admin = {
      id: Number(payload.sub),
      username: payload.username,
      role: payload.role,
    };
    next();
  } catch (_error) {
    clearSessionCookie(res);
    return res
      .status(401)
      .json({ message: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại." });
  }
};

module.exports = {
  clearSessionCookie,
  createToken,
  requireAdmin,
  setSessionCookie,
};
