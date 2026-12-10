
const express = require("express");
const router = express.Router();

const {
    createProject,
    getAllProjects,
    getMyProjects,
    updateProjectStatus
} = require("../controller/projectController");

const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");

// Admin - Create Project
router.post("/create", authmiddleware, authorizedrole("admin"), createProject);

// Admin - Get All Projects
router.get("/all", authmiddleware, authorizedrole("admin"), getAllProjects);

// Student - Get Assigned Projects
router.get("/myprojects", authmiddleware, getMyProjects);

// Student - Update Project Status
router.put("/status/:id", authmiddleware, updateProjectStatus);

module.exports = router;
