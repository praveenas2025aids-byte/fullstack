
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../components/api";

function Projects() {
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);

    const fetchProjects = async () => {
        try {
            const token = localStorage.getItem("token");
            const response = await API.get("/api/projects/all", {
                headers: { Authorization: `Bearer ${token}` }
            });

            setProjects(response.data.data);
        } catch (error) {
            console.log(error.response?.data || error.message);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    const handleDelete = async (id) => {
        const confirmDelete = window.confirm("Are you sure you want to delete this project?");

        if (!confirmDelete) return;

        try {
            const token = localStorage.getItem("token");
            const response = await API.delete(`/api/projects/delete/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            alert(response.data.message);
            fetchProjects();
        } catch (error) {
            alert(error.response?.data?.message || "Project deletion failed");
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <div className="max-w-6xl mx-auto">

                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">All Projects</h2>
                    <button onClick={() => navigate("/admin/createproject")} className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2 rounded-lg">Create Project</button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {projects.map((project) => (
                        <div key={project._id} className="bg-white p-5 rounded-xl shadow-md">

                            <h3 className="text-xl font-bold mb-2">{project.projectTitle}</h3>

                            <p className="text-gray-600 mb-3">{project.description}</p>

                            <p className="font-semibold">Assignment Type: <span className="font-normal">{project.assignmentType}</span></p>

                            {project.assignmentType === "Individual" && (
                                <div className="mt-2">
                                    <p className="font-semibold">Assigned Student:</p>
                                    {project.assignedTo?.map((user) => (
                                        <p key={user._id} className="text-gray-600">{user.name} - {user.email}</p>
                                    ))}
                                </div>
                            )}

                            {project.assignmentType === "Team" && (
                                <div className="mt-2">
                                    <p className="font-semibold">Team: <span className="font-normal">{project.teamId?.teamName}</span></p>
                                    <p className="font-semibold mt-2">Team Leader: <span className="font-normal">{project.teamId?.teamLeader?.name}</span></p>
                                    <p className="font-semibold mt-2">Team Members:</p>
                                    <ul className="list-disc ml-6 text-gray-600">
                                        {project.teamId?.members?.map((member) => (
                                            <li key={member._id}>{member.name} - {member.email}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            <p className="font-semibold mt-3">Start Date: <span className="font-normal">{project.startDate?.slice(0, 10)}</span></p>
                            <p className="font-semibold">Due Date: <span className="font-normal">{project.dueDate?.slice(0, 10)}</span></p>
                            <p className="font-semibold mt-2">Status: <span className="font-normal">{project.status}</span></p>

                            <div className="flex gap-3 mt-5">
                                <button onClick={() => navigate(`/admin/editproject/${project._id}`)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">Edit</button>
                                <button onClick={() => handleDelete(project._id)} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg">Delete</button>
                            </div>

                        </div>
                    ))}
                </div>

                {projects.length === 0 && (
                    <p className="text-center text-gray-500 mt-10">No projects found</p>
                )}

            </div>
        </div>
    );
}

export default Projects;
