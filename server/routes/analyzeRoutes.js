const express = require("express");
const { analyzeWebsite } = require("../controllers/analyzeController");

const router = express.Router();

router.post("/analyze", analyzeWebsite);

module.exports = router;
