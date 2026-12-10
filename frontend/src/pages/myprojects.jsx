
import { useEffect, useState } from "react";
import API from "../components/api";

function MyProjects() {
    const [projects, setProjects] = useState([]);

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            const token = localStorage.getItem("token");

            const response = await API.get("/api/projects/myprojects", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setProjects(response.data.data);

        } catch (error) {
            console.error(error.response?.data || error.message);
        }
    };

    // Update Project Status
    const updateStatus = async (id, status) => {
        try {
            const token = localStorage.getItem("token");

            const response = await API.put(
                `/api/projects/status/${id}`,
                { status },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            alert(response.data.message);
            fetchProjects();

        } catch (error) {
            alert(error.response?.data?.message || "Status update failed");
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <div className="max-w-6xl mx-auto">

                <h2 className="text-2xl font-bold mb-6">My Projects</h2>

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

                                <p className="mb-2">
                                    <span className="font-semibold">Type:</span> {project.assignmentType}
                                </p>

                                {/* Individual Project */}
                                {project.assignmentType === "Individual" && (
                                    <div className="mb-3">
                                        <p className="font-semibold">Assigned Student:</p>

                                        {project.assignedTo?.map((user) => (
                                            <div key={user._id} className="bg-gray-100 p-2 rounded-lg mt-2">
                                                <p>{user.name}</p>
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
                                            {project.teamId?.teamName}
                                        </p>

                                        <p className="font-semibold mt-3">Team Leader:</p>

                                        <p className="text-gray-600">
                                            {project.teamId?.teamLeader?.name}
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

                                <p className="mb-2">
                                    <span className="font-semibold">Start Date:</span>{" "}
                                    {new Date(project.startDate).toLocaleDateString()}
                                </p>

                                <p className="mb-3">
                                    <span className="font-semibold">Due Date:</span>{" "}
                                    {new Date(project.dueDate).toLocaleDateString()}
                                </p>

                                {/* Project Status */}
                                <label className="block font-semibold mb-2">
                                    Project Status
                                </label>

                                <select
                                    value={project.status}
                                    onChange={(e) => updateStatus(project._id, e.target.value)}
                                    className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-purple-500 outline-none"
                                >
                                    <option value="Pending">Pending</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Completed">Completed</option>
                                </select>

                            </div>

                        ))}

                    </div>

                ) : (

                    <p className="bg-white p-6 rounded-lg text-center text-gray-500">
                        No projects assigned to you.
                    </p>

                )}

            </div>
        </div>
    );
}

export default MyProjects;
