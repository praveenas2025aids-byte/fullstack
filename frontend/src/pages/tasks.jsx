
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

                if (response.data.success === true) {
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

                setTasks(response.data.data);

            } catch (error) {
                console.error("Task fetching error:", error);
            } finally {
                setLoading(false);
            }
        };

        getdata();
        getTasks();

    }, []);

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

                        {tasks.map((task) => (

                            <div key={task._id} className="bg-white p-6 rounded-xl shadow-md border border-gray-200">

                                <h3 className="text-xl font-semibold text-gray-800 mb-3">{task.title}</h3>

                                <p className="text-gray-600 mb-4">{task.description}</p>

                                <p className="text-sm text-gray-600 mb-2">Category: {task.category}</p>

                                <p className="text-sm text-gray-600 mb-2">Start Date: {new Date(task.startDate).toLocaleDateString()}</p>

                                <p className="text-sm text-gray-600 mb-4">Due Date: {new Date(task.dueDate).toLocaleDateString()}</p>

                                <div className="mt-4">

                                    <label className="block text-sm font-bold text-gray-800 mb-2">Update Task Status</label>

                                    <select name="status" value={task.status} onChange={(e) => handleStatusChange(task._id, e.target.value)} className="block w-full border-2 border-purple-400 bg-purple-50 text-gray-800 rounded-lg p-3 cursor-pointer outline-none focus:ring-2 focus:ring-purple-500">

                                        <option value="Pending">Pending</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Completed">Completed</option>

                                    </select>

                                    <p className="text-sm text-gray-500 mt-2">Current Status: {task.status}</p>

                                </div>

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
