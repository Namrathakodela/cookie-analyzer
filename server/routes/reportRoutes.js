const express = require("express");
const { generateReport } = require("../controllers/reportController");

const router = express.Router();

router.post("/report", generateReport);

module.exports = router;
