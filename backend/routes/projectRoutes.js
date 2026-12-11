
const express = require("express");
const router = express.Router();

const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");

const {
    createProject,
    getAllProjects,
    getMyProjects,
    updateProject,
    deleteProject
} = require("../controller/projectController");

// ADMIN ROUTES
router.post("/create", authmiddleware, authorizedrole("admin"), createProject);
router.get("/all", authmiddleware, authorizedrole("admin"), getAllProjects);
router.put("/update/:id", authmiddleware, authorizedrole("admin"), updateProject);
router.delete("/delete/:id", authmiddleware, authorizedrole("admin"), deleteProject);

// USER ROUTE
router.get("/myprojects", authmiddleware, getMyProjects);

module.exports = router;
