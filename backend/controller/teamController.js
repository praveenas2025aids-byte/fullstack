
const Team = require("../models/team");
const User = require("../models/user");

// Create Team
const createTeam = async (req, res) => {
    try {
        const { teamName, description, teamLeader, members } = req.body;

        if (!teamName || !description || !teamLeader || !members || members.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide all team details"
            });
        }

        if (!members.includes(teamLeader)) {
            return res.status(400).json({
                success: false,
                message: "Team leader must be one of the team members"
            });
        }

        const uniqueMembers = [...new Set(members)];

        if (uniqueMembers.length !== members.length) {
            return res.status(400).json({
                success: false,
                message: "Duplicate team members are not allowed"
            });
        }

        const users = await User.find({
            _id: { $in: uniqueMembers }
        }).select("_id");

        if (users.length !== uniqueMembers.length) {
            return res.status(400).json({
                success: false,
                message: "One or more users not found"
            });
        }

        const team = await Team.create({
            teamName,
            description,
            teamLeader,
            members: uniqueMembers,
            createdBy: req.user.id
        });

        return res.status(201).json({
            success: true,
            message: "Team created successfully",
            data: team
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get All Teams
const getAllTeams = async (req, res) => {
    try {
        const teams = await Team.find()
            .populate("teamLeader", "name email")
            .populate("members", "name email")
            .populate("createdBy", "name email");

        return res.status(200).json({
            success: true,
            count: teams.length,
            data: teams
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const updateTeam = async (req, res) => {
    try {
        const { teamName, description, members, teamLeader } = req.body;

        const team = await Team.findById(req.params.id);

        if (!team) {
            return res.status(404).json({ success: false, message: "Team not found" });
        }

        if (!teamName || !description || !Array.isArray(members) || members.length === 0 || !teamLeader) {
            return res.status(400).json({ success: false, message: "Please provide all team details" });
        }

        if (new Set(members).size !== members.length) {
            return res.status(400).json({ success: false, message: "Duplicate members are not allowed" });
        }

        if (!members.includes(teamLeader)) {
            return res.status(400).json({ success: false, message: "Team leader must be a team member" });
        }

        const users = await User.find({ _id: { $in: members } });

        if (users.length !== members.length) {
            return res.status(404).json({ success: false, message: "Some users were not found" });
        }

        team.teamName = teamName;
        team.description = description;
        team.members = members;
        team.teamLeader = teamLeader;

        await team.save();

        return res.status(200).json({ success: true, message: "Team updated successfully", data: team });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const deleteTeam = async (req, res) => {
    try {
        const team = await Team.findById(req.params.id);

        if (!team) {
            return res.status(404).json({ success: false, message: "Team not found" });
        }

        const Project = require("../models/project");
        const assignedProjects = await Project.findOne({ teamId: team._id });

        if (assignedProjects) {
            return res.status(400).json({ success: false, message: "This team has assigned projects. Reassign or delete those projects first." });
        }

        await Team.findByIdAndDelete(req.params.id);

        return res.status(200).json({ success: true, message: "Team deleted successfully" });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};


module.exports = {
    createTeam,
    getAllTeams,
    updateTeam,
    deleteTeam
};
