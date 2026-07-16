// Vercel Serverless Function entry point.
// The rewrite in vercel.json forwards every /api/* request to this Express app
// while preserving the original URL for Express routing.
module.exports = require("../server/index");
