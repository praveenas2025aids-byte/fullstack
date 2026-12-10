
const Project = require("../models/project");
const User = require("../models/user");
const Team = require("../models/team");

// Create Project
const createProject = async (req, res) => {
    try {
        const { projectTitle, description, assignmentType, assignedTo, teamId, startDate, dueDate } = req.body;

        if (!projectTitle || !description || !assignmentType || !startDate || !dueDate) {
            return res.status(400).json({ success: false, message: "Please provide all project details" });
        }

        if (!["Individual", "Team"].includes(assignmentType)) {
            return res.status(400).json({ success: false, message: "Invalid assignment type" });
        }

        if (new Date(dueDate) < new Date(startDate)) {
            return res.status(400).json({ success: false, message: "Due date cannot be before start date" });
        }

        let projectData = {
            projectTitle,
            description,
            assignmentType,
            startDate,
            dueDate,
            createdBy: req.user.id
        };

        if (assignmentType === "Individual") {
            if (!Array.isArray(assignedTo) || assignedTo.length !== 1) {
                return res.status(400).json({ success: false, message: "Select exactly one student" });
            }

            const user = await User.findById(assignedTo[0]);

            if (!user) {
                return res.status(404).json({ success: false, message: "Student not found" });
            }

            projectData.assignedTo = assignedTo;
            projectData.teamId = null;
        }

        if (assignmentType === "Team") {
            if (!teamId) {
                return res.status(400).json({ success: false, message: "Please select a team" });
            }

            const team = await Team.findById(teamId);

            if (!team) {
                return res.status(404).json({ success: false, message: "Team not found" });
            }

            projectData.teamId = teamId;
            projectData.assignedTo = team.members;
        }

        const project = await Project.create(projectData);

        return res.status(201).json({ success: true, message: "Project created successfully", data: project });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};


// Get All Projects - Admin
const getAllProjects = async (req, res) => {
    try {
        const projects = await Project.find()
            .populate("assignedTo", "name email")
            .populate({
                path: "teamId",
                populate: [
                    { path: "members", select: "name email" },
                    { path: "teamLeader", select: "name email" }
                ]
            })
            .populate("createdBy", "name email");

        return res.status(200).json({ success: true, count: projects.length, data: projects });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};


// Get My Projects - Student
const getMyProjects = async (req, res) => {
    try {
        const projects = await Project.find({ assignedTo: req.user.id })
            .populate("assignedTo", "name email")
            .populate({
                path: "teamId",
                populate: [
                    { path: "members", select: "name email" },
                    { path: "teamLeader", select: "name email" }
                ]
            })
            .populate("createdBy", "name email");

        return res.status(200).json({ success: true, count: projects.length, data: projects });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};


// Update Project Status - Assigned Members
const updateProjectStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!["Pending", "In Progress", "Completed"].includes(status)) {
            return res.status(400).json({ success: false, message: "Invalid project status" });
        }

        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ success: false, message: "Project not found" });
        }

        const isAssigned = project.assignedTo.some(
            id => id.toString() === req.user.id.toString()
        );

        if (!isAssigned) {
            return res.status(403).json({ success: false, message: "You are not assigned to this project" });
        }

        project.status = status;
        await project.save();

        return res.status(200).json({ success: true, message: "Project status updated successfully", data: project });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};


// Update Project - Admin
const updateProject = async (req, res) => {
    try {
        const { projectTitle, description, assignmentType, assignedTo, teamId, startDate, dueDate } = req.body;

        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ success: false, message: "Project not found" });
        }

        if (!projectTitle || !description || !assignmentType || !startDate || !dueDate) {
            return res.status(400).json({ success: false, message: "Please provide all project details" });
        }

        if (!["Individual", "Team"].includes(assignmentType)) {
            return res.status(400).json({ success: false, message: "Invalid assignment type" });
        }

        if (new Date(dueDate) < new Date(startDate)) {
            return res.status(400).json({ success: false, message: "Due date cannot be before start date" });
        }

        project.projectTitle = projectTitle;
        project.description = description;
        project.assignmentType = assignmentType;
        project.startDate = startDate;
        project.dueDate = dueDate;

        if (assignmentType === "Individual") {
            if (!Array.isArray(assignedTo) || assignedTo.length !== 1) {
                return res.status(400).json({ success: false, message: "Select exactly one student" });
            }

            const user = await User.findById(assignedTo[0]);

            if (!user) {
                return res.status(404).json({ success: false, message: "Student not found" });
            }

            project.assignedTo = assignedTo;
            project.teamId = null;
        }

        if (assignmentType === "Team") {
            if (!teamId) {
                return res.status(400).json({ success: false, message: "Please select a team" });
            }

            const team = await Team.findById(teamId);

            if (!team) {
                return res.status(404).json({ success: false, message: "Team not found" });
            }

            project.teamId = teamId;
            project.assignedTo = team.members;
        }

        await project.save();

        return res.status(200).json({ success: true, message: "Project updated successfully", data: project });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};


// Delete Project - Admin
const deleteProject = async (req, res) => {
    try {
        const project = await Project.findByIdAndDelete(req.params.id);

        if (!project) {
            return res.status(404).json({ success: false, message: "Project not found" });
        }

        return res.status(200).json({ success: true, message: "Project deleted successfully" });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};


module.exports = {
    createProject,
    getAllProjects,
    getMyProjects,
    updateProjectStatus,
    updateProject,
    deleteProject
};
