
const express = require("express");
const router = express.Router();

const { createTeam, getAllTeams, updateTeam, deleteTeam } = require("../controller/teamController");

const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");

// Create Team
router.post("/create", authmiddleware, authorizedrole("admin"), createTeam);

// Get All Teams
router.get("/all", authmiddleware, authorizedrole("admin"), getAllTeams);

// Update Team
router.put("/update/:id", authmiddleware, authorizedrole("admin"), updateTeam);

// Delete Team
router.delete("/delete/:id", authmiddleware, authorizedrole("admin"), deleteTeam);

module.exports = router;
