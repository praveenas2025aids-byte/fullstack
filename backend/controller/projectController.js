
const Project = require("../models/project");
const User = require("../models/user");
const Team = require("../models/team");

// Create Project - Admin
const createProject = async (req, res) => {
    try {
        const { projectTitle, assignmentType, assignedTo, teamId } = req.body;

        if (!projectTitle || !assignmentType) {
            return res.status(400).json({
                success: false,
                message: "Project name and assignment type are required"
            });
        }

        if (!["Individual", "Team"].includes(assignmentType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid assignment type"
            });
        }

        let projectData = {
            projectTitle,
            assignmentType,
            createdBy: req.user.id
        };

        if (assignmentType === "Individual") {
            if (!assignedTo) {
                return res.status(400).json({
                    success: false,
                    message: "Please select a user"
                });
            }

            const user = await User.findById(assignedTo);

            if (!user || user.role === "admin") {
                return res.status(404).json({
                    success: false,
                    message: "Valid student not found"
                });
            }

            projectData.assignedTo = assignedTo;
            projectData.teamId = null;
        }

        if (assignmentType === "Team") {
            if (!teamId) {
                return res.status(400).json({
                    success: false,
                    message: "Please select a team"
                });
            }

            const team = await Team.findById(teamId);

            if (!team) {
                return res.status(404).json({
                    success: false,
                    message: "Team not found"
                });
            }

            projectData.teamId = teamId;
            projectData.assignedTo = null;
        }

        const project = await Project.create(projectData);

        return res.status(201).json({
            success: true,
            message: "Project created successfully",
            data: project
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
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

        return res.status(200).json({
            success: true,
            count: projects.length,
            data: projects
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Get My Projects - User
const getMyProjects = async (req, res) => {
    try {
        const projects = await Project.find({
            $or: [
                { assignedTo: req.user.id },
                { teamId: { $in: await Team.find({ members: req.user.id }).distinct("_id") } }
            ]
        })
            .populate("assignedTo", "name email")
            .populate({
                path: "teamId",
                populate: [
                    { path: "members", select: "name email" },
                    { path: "teamLeader", select: "name email" }
                ]
            })
            .populate("createdBy", "name email");

        return res.status(200).json({
            success: true,
            count: projects.length,
            data: projects
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Update Project - Admin
const updateProject = async (req, res) => {
    try {
        const { projectTitle, assignmentType, assignedTo, teamId } = req.body;

        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        if (!projectTitle || !["Individual", "Team"].includes(assignmentType)) {
            return res.status(400).json({
                success: false,
                message: "Valid project name and assignment type are required"
            });
        }

        project.projectTitle = projectTitle;
        project.assignmentType = assignmentType;

        if (assignmentType === "Individual") {
            if (!assignedTo) {
                return res.status(400).json({
                    success: false,
                    message: "Please select a user"
                });
            }

            const user = await User.findById(assignedTo);

            if (!user || user.role === "admin") {
                return res.status(404).json({
                    success: false,
                    message: "Valid student not found"
                });
            }

            project.assignedTo = assignedTo;
            project.teamId = null;
        }

        if (assignmentType === "Team") {
            if (!teamId) {
                return res.status(400).json({
                    success: false,
                    message: "Please select a team"
                });
            }

            const team = await Team.findById(teamId);

            if (!team) {
                return res.status(404).json({
                    success: false,
                    message: "Team not found"
                });
            }

            project.teamId = teamId;
            project.assignedTo = null;
        }

        await project.save();

        return res.status(200).json({
            success: true,
            message: "Project updated successfully",
            data: project
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Delete Project - Admin
const deleteProject = async (req, res) => {
    try {
        const project = await Project.findByIdAndDelete(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Project deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    createProject,
    getAllProjects,
    getMyProjects,
    updateProject,
    deleteProject
};
