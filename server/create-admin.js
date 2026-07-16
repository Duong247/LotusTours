require("dotenv").config();
const bcrypt = require("bcryptjs");
const pool = require("./db");

const [rawUsername, rawEmail, password, rawFullName = "Quản trị viên"] =
  process.argv.slice(2);
const username = String(rawUsername || "")
  .trim()
  .toLowerCase();
const email = String(rawEmail || "")
  .trim()
  .toLowerCase();
const fullName = String(rawFullName || "").trim();

if (
  !/^[a-z0-9._-]{3,50}$/.test(username) ||
  !/^\S+@\S+\.\S+$/.test(email) ||
  !password ||
  password.length < 8 ||
  password.length > 200
) {
  console.error(
    'Cách dùng: npm run admin:create -- <username> <email> <password-tối-thiểu-8-ký-tự> "<họ tên>"',
  );
  process.exit(1);
}

(async () => {
  const hash = await bcrypt.hash(password, 12);
  const existing = await pool.query(
    "SELECT id FROM admins WHERE lower(btrim(username, E' \\t\\n\\r'))=$1",
    [username],
  );
  const result = existing.rowCount
    ? await pool.query(
        "UPDATE admins SET username=$1,email=$2,password_hash=$3,full_name=$4,role='super_admin',updated_at=CURRENT_TIMESTAMP WHERE id=$5 RETURNING id,username,email,role",
        [username, email, hash, fullName, existing.rows[0].id],
      )
    : await pool.query(
        "INSERT INTO admins(username,email,password_hash,full_name,role) VALUES($1,$2,$3,$4,'super_admin') RETURNING id,username,email,role",
        [username, email, hash, fullName],
      );
  console.log("Đã tạo/cập nhật tài khoản:", result.rows[0]);
})()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
