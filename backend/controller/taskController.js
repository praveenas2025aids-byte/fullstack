
const Task = require("../models/task");
const User = require("../models/user");

// 1. CREATE TASK (ADMIN)
const createTask = async (req, res) => {
    try {
        const {
            assignedTo,
            title,
            description,
            category,
            startDate,
            dueDate,
            createdAt,
            updatedAt
        } = req.body;

        const user = await User.findById(assignedTo);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Assigned user not found"
            });
        }

        const task = await Task.create({
            assignedBy: req.user.id,
            assignedTo,
            title,
            description,
            category,
            startDate,
            dueDate,
            createdAt,
            updatedAt
        });

        return res.status(201).json({
            success: true,
            message: "Task created successfully",
            data: task
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 2. GET ALL TASKS (ADMIN)
const getAllTasks = async (req, res) => {
    try {
        const tasks = await Task.find()
            .populate("assignedTo", "name email")
            .populate("assignedBy", "name email");

        return res.status(200).json({
            success: true,
            count: tasks.length,
            data: tasks
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 3. GET MY TASKS (USER)
const getMyTasks = async (req, res) => {
    try {
        const tasks = await Task.find({
            assignedTo: req.user.id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: tasks.length,
            data: tasks
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 4. GET TASK BY ID
const getTaskById = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id)
            .populate("assignedTo", "name email")
            .populate("assignedBy", "name email");

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        if (
            req.user.role !== "admin" &&
            task.assignedTo._id.toString() !== req.user.id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        return res.status(200).json({
            success: true,
            data: task
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 5. UPDATE TASK DETAILS (ADMIN)
const updateTask = async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            startDate,
            dueDate,
            assignedTo,
            updatedAt
        } = req.body;

        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        if (assignedTo) {
            const user = await User.findById(assignedTo);

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "Assigned user not found"
                });
            }

            task.assignedTo = assignedTo;
        }

        task.title = title ?? task.title;
        task.description = description ?? task.description;
        task.category = category ?? task.category;
        task.startDate = startDate ?? task.startDate;
        task.dueDate = dueDate ?? task.dueDate;
        task.updatedAt = updatedAt ?? task.updatedAt;

        await task.save();

        return res.status(200).json({
            success: true,
            message: "Task updated successfully",
            data: task
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 6. UPDATE TASK STATUS (USER)

const updateTaskStatus = async (req, res) => {
    try {
        const { status, updatedAt } = req.body;

        if (!["Pending", "In Progress", "Completed"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid status"
            });
        }

        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        if (task.assignedTo.toString() !== req.user.id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You cannot update this task"
            });
        }

        task.status = status;
        task.updatedAt = updatedAt || new Date();

        await task.save();

        return res.status(200).json({
            success: true,
            message: "Task status updated successfully",
            data: task
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};



// 7. DELETE TASK (ADMIN)
const deleteTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        await Task.findByIdAndDelete(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    createTask,
    getAllTasks,
    getMyTasks,
    getTaskById,
    updateTask,
    updateTaskStatus,
    deleteTask
};
