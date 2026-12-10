
const express = require("express");
const router = express.Router();

const { createTeam, getAllTeams } = require("../controller/teamController");

const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");

// Create Team
router.post("/create", authmiddleware, authorizedrole("admin"), createTeam);

// Get All Teams
router.get("/all", authmiddleware, authorizedrole("admin"), getAllTeams);

module.exports = router;
