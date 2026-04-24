const express = require("express");
const { processBfhl } = require("../utils/parser");

const router = express.Router();

const IDENTITY = {
  user_id: process.env.USER_ID || "shubhankar_raj_03122205",
  email_id: process.env.EMAIL_ID || "rajshubhankar606@gmail.com",
  college_roll_number: process.env.COLLEGE_ROLL_NUMBER || "355",
};

router.post("/", (req, res) => {
  const body = req.body || {};
  const data = Array.isArray(body.data) ? body.data : [];
  res.status(200).json(processBfhl(data, IDENTITY));
});

module.exports = router;
