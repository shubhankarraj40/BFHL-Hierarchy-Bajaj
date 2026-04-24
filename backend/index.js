const express = require("express");
const cors = require("cors");
const { processBfhl } = require("./utils/parser");

const app = express();

// Permissive CORS — evaluator calls from a different origin.
app.use(cors());
app.use(express.json({ limit: "1mb" }));

const IDENTITY = {
  user_id: process.env.USER_ID || "shubhankar_raj_03122205",
  email_id: process.env.EMAIL_ID || "rajshubhankar606@gmail.com",
  college_roll_number: process.env.COLLEGE_ROLL_NUMBER || "355",
};

app.get("/", (_req, res) => {
  res.json({
    status: "ok",
    message: "BFHL API. POST /bfhl with { data: string[] }",
    identity: IDENTITY,
  });
});

app.get("/bfhl", (_req, res) => {
  // Some hosts probe with GET — return a friendly hint.
  res.json({
    operation_code: 1,
    message: "Use POST with { data: string[] }",
  });
});

app.post("/bfhl", (req, res) => {
  try {
    const body = req.body || {};
    const data = Array.isArray(body.data) ? body.data : [];
    const result = processBfhl(data, IDENTITY);
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({
      is_success: false,
      error: err && err.message ? err.message : "Internal Server Error",
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`BFHL API listening on port ${PORT}`);
});

module.exports = app;
