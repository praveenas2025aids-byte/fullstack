
import { useEffect, useState } from "react";
import API from "../components/api";

function Dashboard() {
    const [userData, setUserdata] = useState({});
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const getdata = async () => {
            try {
                const token = localStorage.getItem("token");

                const response = await API.get("/api/users/getuserbyId", {
                    headers: { Authorization: `Bearer ${token}` }
                });

                if (response.data.success) {
                    setUserdata(response.data.data);
                }
            } catch (error) {
                console.error("Student details error:", error);
            }
        };

        const getTasks = async () => {
            try {
                const token = localStorage.getItem("token");

                const response = await API.get("/api/tasks/mytasks", {
                    headers: { Authorization: `Bearer ${token}` }
                });

                setTasks(response.data.data || []);
            } catch (error) {
                console.error("Task fetching error:", error);
            } finally {
                setLoading(false);
            }
        };

        getdata();
        getTasks();
    }, []);

    const handleStatusChange = async (taskId, newStatus) => {
        try {
            const token = localStorage.getItem("token");

            const response = await API.put(`/api/tasks/status/${taskId}`, {
                status: newStatus
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setTasks(prevTasks =>
                prevTasks.map(task => {
                    if (task._id !== taskId) return task;

                    if (task.assignmentType === "Team") {
                        return {
                            ...task,
                            individualWorks: task.individualWorks.map(work =>
                                work.assignedTo?._id === userData._id
                                    ? { ...work, status: newStatus }
                                    : work
                            )
                        };
                    }

                    return { ...task, status: newStatus };
                })
            );

            alert(response.data.message);

        } catch (error) {
            alert(error.response?.data?.message || "Status update failed");
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-6 md:p-10">
            <div className="max-w-6xl mx-auto">

                <div className="bg-white p-6 rounded-xl shadow-md mb-8">
                    <h2 className="text-2xl font-bold text-gray-800 mb-5">Student Details</h2>
                    <p className="mb-2 text-gray-700">Name: {userData.name}</p>
                    <p className="mb-2 text-gray-700">Email: {userData.email}</p>
                    <p className="mb-2 text-gray-700">Age: {userData.age}</p>
                    <p className="text-gray-700">Role: {userData.role}</p>
                </div>

                <h2 className="text-2xl font-bold text-gray-800 mb-6">My Assigned Tasks</h2>

                {loading ? (
                    <p className="text-gray-500">Loading tasks...</p>
                ) : tasks.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                        {tasks.map(task => (
                            <div key={task._id} className="bg-white p-6 rounded-xl shadow-md border border-gray-200">

                                <p className="text-sm text-purple-600 font-semibold mb-2">
                                    Project: {task.projectId?.projectTitle || "Project"}
                                </p>

                                <h3 className="text-xl font-semibold text-gray-800 mb-3">{task.title}</h3>

                                <p className="text-gray-600 mb-4">{task.description}</p>

                                <p className="text-sm text-gray-600 mb-2">Category: {task.category}</p>
                                <p className="text-sm text-gray-600 mb-2">Start Date: {new Date(task.startDate).toLocaleDateString()}</p>
                                <p className="text-sm text-gray-600 mb-4">Due Date: {new Date(task.dueDate).toLocaleDateString()}</p>

                                {task.assignmentType === "Team" ? (
                                    <div className="bg-purple-50 rounded-lg p-4 mb-4">
                                        <h4 className="font-semibold text-gray-800 mb-3">Team Members Work</h4>

                                        {task.individualWorks?.map(work => {
                                            const isMyWork = work.assignedTo?._id?.toString() === userData._id?.toString();

                                            return (
                                                <div key={work._id} className="border-b border-gray-200 py-3 last:border-0">
                                                    <p className="font-semibold text-gray-800">{work.assignedTo?.name}</p>
                                                    <p className="text-sm text-gray-600">Role: {work.assignedRole}</p>
                                                    <p className="text-sm text-gray-600">Status: {work.status}</p>

                                                    {isMyWork && (
                                                        <div className="mt-2">
                                                            <label className="block text-sm font-semibold text-gray-700 mb-1">Update My Status</label>
                                                            <select value={work.status} onChange={e => handleStatusChange(task._id, e.target.value)} className="w-full border border-purple-400 rounded-lg p-2 outline-none focus:ring-2 focus:ring-purple-500">
                                                                <option value="Pending">Pending</option>
                                                                <option value="In Progress">In Progress</option>
                                                                <option value="Completed">Completed</option>
                                                            </select>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="bg-purple-50 rounded-lg p-4 mb-4">
                                        <p className="font-semibold text-gray-800">My Assigned Role</p>
                                        <p className="text-sm text-gray-700 mb-3">{task.assignedRole}</p>
                                        <p className="text-sm text-gray-600 mb-2">Current Status: {task.status}</p>

                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Update My Status</label>
                                        <select value={task.status} onChange={e => handleStatusChange(task._id, e.target.value)} className="w-full border border-purple-400 rounded-lg p-2 outline-none focus:ring-2 focus:ring-purple-500">
                                            <option value="Pending">Pending</option>
                                            <option value="In Progress">In Progress</option>
                                            <option value="Completed">Completed</option>
                                        </select>
                                    </div>
                                )}

                            </div>
                        ))}

                    </div>
                ) : (
                    <div className="bg-white p-8 rounded-xl shadow text-center">
                        <p className="text-gray-500">No tasks assigned to you.</p>
                    </div>
                )}

            </div>
        </div>
    );
}

export default Dashboard;
