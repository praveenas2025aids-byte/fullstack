const express = require("express");
const router = express.Router();

const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");

const {
    createTask,
    getAllTasks,
    getMyTasks,
    getTaskById,
    updateTask,
    updateTaskStatus,
    deleteTask
} = require("../controller/taskController");


// ADMIN ROUTES
router.post("/create", authmiddleware, authorizedrole("admin"), createTask);

router.get("/all", authmiddleware, authorizedrole("admin"), getAllTasks);

router.put("/update/:id", authmiddleware, authorizedrole("admin"), updateTask);

router.delete("/delete/:id", authmiddleware, authorizedrole("admin"), deleteTask);


// USER ROUTES
router.get("/mytasks", authmiddleware, getMyTasks);

router.put("/status/:id", authmiddleware, updateTaskStatus);


// COMMON ROUTE
router.get("/:id", authmiddleware, getTaskById);


module.exports = router;