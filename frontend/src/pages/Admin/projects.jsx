
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../components/api";

function Projects() {
    const [projects, setProjects] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            const token = localStorage.getItem("token");

            const response = await API.get("/api/projects/all", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setProjects(response.data.data);

        } catch (error) {
            console.error(error.response?.data || error.message);
        }
    };

    // Project Status Counts
    const pendingCount = projects.filter(
        (project) => project.status === "Pending"
    ).length;

    const progressCount = projects.filter(
        (project) => project.status === "In Progress"
    ).length;

    const completedCount = projects.filter(
        (project) => project.status === "Completed"
    ).length;

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <div className="max-w-6xl mx-auto">

                {/* Heading */}
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">All Projects</h2>

                    <button onClick={() => navigate("/admin/createproject")} className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2 rounded-lg">
                        + Create Project
                    </button>
                </div>

                {/* Project Status Summary */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">

                    <div className="bg-white p-5 rounded-xl shadow">
                        <h3 className="text-gray-500">Pending Projects</h3>
                        <p className="text-3xl font-bold text-yellow-600">
                            {pendingCount}
                        </p>
                    </div>

                    <div className="bg-white p-5 rounded-xl shadow">
                        <h3 className="text-gray-500">In Progress Projects</h3>
                        <p className="text-3xl font-bold text-blue-600">
                            {progressCount}
                        </p>
                    </div>

                    <div className="bg-white p-5 rounded-xl shadow">
                        <h3 className="text-gray-500">Completed Projects</h3>
                        <p className="text-3xl font-bold text-green-600">
                            {completedCount}
                        </p>
                    </div>

                </div>

                {/* All Projects */}
                {projects.length > 0 ? (

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">

                        {projects.map((project) => (

                            <div key={project._id} className="bg-white rounded-xl shadow-md p-5 border">

                                <h3 className="text-xl font-bold mb-2">
                                    {project.projectTitle}
                                </h3>

                                <p className="text-gray-600 mb-4">
                                    {project.description}
                                </p>

                                <p className="mb-3">
                                    <span className="font-semibold">Type:</span>{" "}
                                    {project.assignmentType}
                                </p>

                                {/* Individual Project */}
                                {project.assignmentType === "Individual" && (
                                    <div className="mb-3">

                                        <p className="font-semibold">Assigned Student:</p>

                                        {project.assignedTo?.map((user) => (
                                            <div key={user._id} className="bg-gray-100 p-2 rounded-lg mt-2">
                                                <p className="font-medium">{user.name}</p>
                                                <p className="text-sm text-gray-500">{user.email}</p>
                                            </div>
                                        ))}

                                    </div>
                                )}

                                {/* Team Project */}
                                {project.assignmentType === "Team" && (
                                    <div className="mb-3">

                                        <p className="font-semibold">Team:</p>

                                        <p className="text-gray-600">
                                            {project.teamId?.teamName || "Team not found"}
                                        </p>

                                        <p className="font-semibold mt-3">Team Leader:</p>

                                        <p className="text-gray-600">
                                            {project.teamId?.teamLeader?.name || "Not available"}
                                        </p>

                                        <p className="font-semibold mt-3">
                                            Team Members:
                                        </p>

                                        {project.teamId?.members?.map((member) => (
                                            <div key={member._id} className="bg-gray-100 p-2 rounded-lg mt-2">
                                                <p className="font-medium">{member.name}</p>
                                                <p className="text-sm text-gray-500">{member.email}</p>
                                            </div>
                                        ))}

                                    </div>
                                )}

                                {/* Dates */}
                                <p className="mb-2">
                                    <span className="font-semibold">Start Date:</span>{" "}
                                    {new Date(project.startDate).toLocaleDateString()}
                                </p>

                                <p className="mb-3">
                                    <span className="font-semibold">Due Date:</span>{" "}
                                    {new Date(project.dueDate).toLocaleDateString()}
                                </p>

                                {/* Status */}
                                <p className="font-semibold">
                                    Status:{" "}
                                    <span className="text-purple-600">
                                        {project.status}
                                    </span>
                                </p>

                            </div>

                        ))}

                    </div>

                ) : (

                    <p className="bg-white p-6 rounded-lg text-center text-gray-500">
                        No projects found.
                    </p>

                )}

            </div>
        </div>
    );
}

export default Projects;
