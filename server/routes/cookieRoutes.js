const express = require("express");
const { getCookieByName } = require("../controllers/cookieController");

const router = express.Router();

router.get("/cookie/:name", getCookieByName);

module.exports = router;
