
const express = require("express");
const router = express.Router();

const { createTeam, getAllTeams, updateTeam, deleteTeam } = require("../controller/teamController");

const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");

router.post("/create", authmiddleware, authorizedrole("admin"), createTeam);

router.get("/all", authmiddleware, authorizedrole("admin"), getAllTeams);

router.put("/update/:id", authmiddleware, authorizedrole("admin"), updateTeam);

router.delete("/delete/:id", authmiddleware, authorizedrole("admin"), deleteTeam);

module.exports = router;
