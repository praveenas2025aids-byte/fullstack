
const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema({
    projectTitle: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        required: true
    },

    assignmentType: {
        type: String,
        enum: ["Individual", "Team"],
        required: true
    },

    assignedTo: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],

    teamId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Team",
        default: null
    },

    status: {
        type: String,
        enum: ["Pending", "In Progress", "Completed"],
        default: "Pending"
    },

    startDate: {
        type: Date,
        required: true
    },

    dueDate: {
        type: Date,
        required: true
    },

    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
});

module.exports = mongoose.model("Project", projectSchema);
