// src/routes/machine.routes.js — public machine info for the upload page
const express = require("express");
const router = express.Router();
const machine = require("../controllers/machine.controller");

router.get("/qr/:code", machine.resolveQr);
router.post("/session-status", machine.getSessionStatus);
router.get("/:machineId/status", machine.getStatus);

module.exports = router;
