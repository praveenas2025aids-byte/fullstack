
import { useEffect, useState } from "react";
import API from "../components/api";

function Dashboard() {

    const [userData, setUserdata] = useState({});
    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);

    useEffect(() => {

        const getdata = async () => {
            try {
                const token = localStorage.getItem("token");

                const response = await API.get("/api/users/getuserbyId", {
                    headers: { Authorization: `Bearer ${token}` }
                });

                if (response.data.success === true) {
                    setUserdata(response.data.data);
                }

            } catch (error) {
                console.error(error);
            }
        };

        const getTasks = async () => {
            try {
                const token = localStorage.getItem("token");

                const response = await API.get("/api/tasks/mytasks", {
                    headers: { Authorization: `Bearer ${token}` }
                });

                setTasks(response.data.data);

            } catch (error) {
                console.error(error);
            }
        };

        const getProjects = async () => {
            try {
                const token = localStorage.getItem("token");

                const response = await API.get("/api/projects/myprojects", {
                    headers: { Authorization: `Bearer ${token}` }
                });

                setProjects(response.data.data);

            } catch (error) {
                console.error(error);
            }
        };

        getdata();
        getTasks();
        getProjects();

    }, []);

    // Update Task Status
    const handleStatusChange = async (id, newStatus) => {
        try {
            const token = localStorage.getItem("token");

            const response = await API.put(`/api/tasks/status/${id}`, {
                status: newStatus,
                updatedAt: new Date().toISOString()
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setTasks((prevTasks) =>
                prevTasks.map((task) =>
                    task._id === id ? { ...task, status: newStatus } : task
                )
            );

            alert(response.data.message);

        } catch (error) {
            alert(error.response?.data?.message || "Status update failed");
        }
    };

    // Update Project Status
    const handleProjectStatusChange = async (id, newStatus) => {
        try {
            const token = localStorage.getItem("token");

            const response = await API.put(`/api/projects/status/${id}`, {
                status: newStatus
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setProjects((prevProjects) =>
                prevProjects.map((project) =>
                    project._id === id ? { ...project, status: newStatus } : project
                )
            );

            alert(response.data.message);

        } catch (error) {
            alert(error.response?.data?.message || "Project status update failed");
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-6">

            <div className="max-w-6xl mx-auto bg-white p-6 rounded-xl shadow-md">

                {/* Student Details */}
                <h2 className="text-2xl font-bold mb-5">Student Details</h2>

                <p>Name: {userData.name}</p>
                <p>Email: {userData.email}</p>
                <p>Age: {userData.age}</p>
                <p>Role: {userData.role}</p>

                <hr className="my-6" />

                {/* Assigned Tasks */}
                <h2 className="text-2xl font-bold mb-5">My Assigned Tasks</h2>

                {tasks.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                        {tasks.map((task) => (
                            <div key={task._id} className="border border-gray-200 rounded-lg p-5 shadow-sm">

                                <h3 className="text-xl font-semibold mb-2">{task.title}</h3>

                                <p className="text-gray-600 mb-3">{task.description}</p>

                                <p className="mb-2">Category: {task.category}</p>

                                <p className="mb-2">Start Date: {new Date(task.startDate).toLocaleDateString()}</p>

                                <p className="mb-4">Due Date: {new Date(task.dueDate).toLocaleDateString()}</p>

                                <label className="block font-semibold mb-2">Update Status</label>

                                <select value={task.status} onChange={(e) => handleStatusChange(task._id, e.target.value)} className="w-full border-2 border-purple-500 bg-purple-50 rounded-lg p-3 text-gray-800 cursor-pointer focus:ring-2 focus:ring-purple-400 outline-none">
                                    <option value="Pending">Pending</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Completed">Completed</option>
                                </select>

                            </div>
                        ))}

                    </div>
                ) : (
                    <p className="text-gray-500">No tasks assigned to you.</p>
                )}

                <hr className="my-6" />

                {/* My Projects */}
                <div className="flex justify-between items-center mb-5">
                    <h2 className="text-2xl font-bold">My Projects</h2>
                </div>

                {projects.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                        {projects.map((project) => (
                            <div key={project._id} className="border border-gray-200 rounded-lg p-5 shadow-sm">

                                <h3 className="text-xl font-semibold mb-2">{project.projectTitle}</h3>

                                <p className="text-gray-600 mb-3">{project.description}</p>

                                <p className="mb-2">Type: {project.assignmentType}</p>

                                {project.assignmentType === "Team" && (
                                    <div className="mb-3">
                                        <p className="font-semibold">Team: {project.teamId?.teamName}</p>

                                        <p className="font-semibold mt-2">Team Leader: {project.teamId?.teamLeader?.name}</p>

                                        <p className="font-semibold mt-2">Team Members:</p>

                                        {project.teamId?.members?.map((member) => (
                                            <div key={member._id} className="bg-gray-100 p-2 rounded-lg mt-2">
                                                <p>{member.name}</p>
                                                <p className="text-sm text-gray-500">{member.email}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <p className="mb-2">Start Date: {new Date(project.startDate).toLocaleDateString()}</p>

                                <p className="mb-4">Due Date: {new Date(project.dueDate).toLocaleDateString()}</p>

                                <label className="block font-semibold mb-2">Update Project Status</label>

                                <select value={project.status} onChange={(e) => handleProjectStatusChange(project._id, e.target.value)} className="w-full border-2 border-purple-500 bg-purple-50 rounded-lg p-3 text-gray-800 cursor-pointer focus:ring-2 focus:ring-purple-400 outline-none">
                                    <option value="Pending">Pending</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Completed">Completed</option>
                                </select>

                            </div>
                        ))}

                    </div>
                ) : (
                    <p className="text-gray-500">No projects assigned to you.</p>
                )}

            </div>
        </div>
    );
}

export default Dashboard;
