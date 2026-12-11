
const Task = require("../models/task");
const User = require("../models/user");
const Team = require("../models/team");
const Project = require("../models/project");

const validateTeamWorks = (members, individualWorks) => {
    if (!Array.isArray(individualWorks) || individualWorks.length !== members.length) {
        return false;
    }

    const memberIds = members.map(member => member.toString());
    const workIds = individualWorks.map(work => work.assignedTo?.toString());

    if (new Set(workIds).size !== workIds.length) {
        return false;
    }

    return memberIds.every(id => workIds.includes(id)) &&
        individualWorks.every(work => work.assignedRole?.trim());
};


// CREATE TASK
const createTask = async (req, res) => {
    try {
        const {
            projectId,
            title,
            description,
            category,
            assignedRole,
            individualWorks,
            startDate,
            dueDate
        } = req.body;

        if (!projectId || !title || !description || !category || !startDate || !dueDate) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required task details"
            });
        }

        if (!["Personal", "Work", "Study", "Other"].includes(category)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category"
            });
        }

        if (new Date(dueDate) < new Date(startDate)) {
            return res.status(400).json({
                success: false,
                message: "Due date cannot be before start date"
            });
        }

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        const taskData = {
            projectId,
            assignmentType: project.assignmentType,
            assignedBy: req.user.id,
            title,
            description,
            category,
            startDate,
            dueDate
        };

        if (project.assignmentType === "Individual") {
            const user = await User.findById(project.assignedTo);

            if (!user || user.role === "admin") {
                return res.status(404).json({
                    success: false,
                    message: "Project assigned user not found"
                });
            }

            if (!assignedRole?.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Please enter assigned role"
                });
            }

            taskData.assignedTo = project.assignedTo;
            taskData.assignedRole = assignedRole;
            taskData.teamId = null;
            taskData.individualWorks = [];
        }

        if (project.assignmentType === "Team") {
            const team = await Team.findById(project.teamId);

            if (!team) {
                return res.status(404).json({
                    success: false,
                    message: "Project team not found"
                });
            }

            if (!validateTeamWorks(team.members, individualWorks)) {
                return res.status(400).json({
                    success: false,
                    message: "Please assign a role to every team member"
                });
            }

            taskData.assignedTo = null;
            taskData.assignedRole = "";
            taskData.teamId = team._id;

            taskData.individualWorks = individualWorks.map(work => ({
                assignedTo: work.assignedTo,
                assignedRole: work.assignedRole,
                workDescription: work.workDescription || work.assignedRole,
                status: "Pending"
            }));
        }

        const task = await Task.create(taskData);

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


// GET ALL TASKS - ADMIN
const getAllTasks = async (req, res) => {
    try {
        const tasks = await Task.find()
            .populate("projectId", "projectTitle assignmentType")
            .populate("assignedTo", "name email")
            .populate("assignedBy", "name email")
            .populate("teamId", "teamName")
            .populate("individualWorks.assignedTo", "name email")
            .sort({ startDate: -1 });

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


// GET MY TASKS - USER
// Team members can see everyone's work and status in their team task.
const getMyTasks = async (req, res) => {
    try {
        const tasks = await Task.find({
            $or: [
                { assignedTo: req.user.id },
                { "individualWorks.assignedTo": req.user.id }
            ]
        })
            .populate("projectId", "projectTitle assignmentType")
            .populate("assignedTo", "name email")
            .populate("assignedBy", "name email")
            .populate("teamId", "teamName")
            .populate("individualWorks.assignedTo", "name email")
            .sort({ startDate: -1 });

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


// GET TASK BY ID
const getTaskById = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id)
            .populate("projectId", "projectTitle assignmentType")
            .populate("assignedTo", "name email")
            .populate("assignedBy", "name email")
            .populate("teamId", "teamName")
            .populate("individualWorks.assignedTo", "name email");

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        if (req.user.role !== "admin") {
            if (task.assignmentType === "Individual") {
                if (task.assignedTo?._id.toString() !== req.user.id.toString()) {
                    return res.status(403).json({
                        success: false,
                        message: "Access denied"
                    });
                }
            } else {
                const isMember = task.individualWorks.some(
                    work => work.assignedTo?._id.toString() === req.user.id.toString()
                );

                if (!isMember) {
                    return res.status(403).json({
                        success: false,
                        message: "Access denied"
                    });
                }
            }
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


// UPDATE TASK - ADMIN
const updateTask = async (req, res) => {
    try {
        const {
            projectId,
            title,
            description,
            category,
            assignedRole,
            individualWorks,
            startDate,
            dueDate
        } = req.body;

        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        const selectedProjectId = projectId || task.projectId;
        const project = await Project.findById(selectedProjectId);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        const newStartDate = startDate || task.startDate;
        const newDueDate = dueDate || task.dueDate;

        if (new Date(newDueDate) < new Date(newStartDate)) {
            return res.status(400).json({
                success: false,
                message: "Due date cannot be before start date"
            });
        }

        task.projectId = selectedProjectId;
        task.assignmentType = project.assignmentType;
        task.title = title ?? task.title;
        task.description = description ?? task.description;
        task.category = category ?? task.category;
        task.startDate = newStartDate;
        task.dueDate = newDueDate;

        if (project.assignmentType === "Individual") {
            const user = await User.findById(project.assignedTo);

            if (!user || user.role === "admin") {
                return res.status(404).json({
                    success: false,
                    message: "Project assigned user not found"
                });
            }

            const newRole = assignedRole ?? (
                task.assignmentType === "Individual" ? task.assignedRole : ""
            );

            if (!newRole?.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Please enter assigned role"
                });
            }

            task.assignedTo = project.assignedTo;
            task.assignedRole = newRole;
            task.teamId = null;
            task.individualWorks = [];
        }

        if (project.assignmentType === "Team") {
            const team = await Team.findById(project.teamId);

            if (!team) {
                return res.status(404).json({
                    success: false,
                    message: "Project team not found"
                });
            }

            let works = individualWorks;

            if (!works && task.teamId?.toString() === team._id.toString()) {
                works = task.individualWorks.map(work => ({
                    assignedTo: work.assignedTo,
                    assignedRole: work.assignedRole,
                    workDescription: work.workDescription,
                    status: work.status
                }));
            }

            if (!validateTeamWorks(team.members, works)) {
                return res.status(400).json({
                    success: false,
                    message: "Please assign a role to every team member"
                });
            }

            const oldWorks = task.individualWorks;

            task.assignedTo = null;
            task.assignedRole = "";
            task.teamId = team._id;

            task.individualWorks = works.map(work => {
                const oldWork = oldWorks.find(
                    item => item.assignedTo.toString() === work.assignedTo.toString()
                );

                return {
                    assignedTo: work.assignedTo,
                    assignedRole: work.assignedRole,
                    workDescription: work.workDescription || work.assignedRole,
                    status: work.status || oldWork?.status || "Pending"
                };
            });
        }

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


// UPDATE TASK STATUS - USER
// A team member can update only their own status.
const updateTaskStatus = async (req, res) => {
    try {
        const { status } = req.body;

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

        if (task.assignmentType === "Team") {
            const myWork = task.individualWorks.find(
                work => work.assignedTo.toString() === req.user.id.toString()
            );

            if (!myWork) {
                return res.status(403).json({
                    success: false,
                    message: "You cannot update this task"
                });
            }

            myWork.status = status;

        } else {
            if (task.assignedTo?.toString() !== req.user.id.toString()) {
                return res.status(403).json({
                    success: false,
                    message: "You cannot update this task"
                });
            }

            task.status = status;
        }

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


// DELETE TASK - ADMIN
const deleteTask = async (req, res) => {
    try {
        const task = await Task.findByIdAndDelete(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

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
