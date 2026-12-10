
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../components/api";

function AllTasks() {

    const [tasks, setTasks] = useState([]);
    const navigate = useNavigate();

    const fetchTasks = async () => {
        try {
            const token = localStorage.getItem("token");

            const response = await API.get("/api/tasks/all", {
                headers: { Authorization: `Bearer ${token}` }
            });

            setTasks(response.data.data);

        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    const handleDelete = async (id) => {

        const confirmDelete = window.confirm("Are you sure you want to delete this task?");

        if (!confirmDelete) {
            return;
        }

        try {
            const token = localStorage.getItem("token");

            const response = await API.delete(`/api/tasks/delete/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            alert(response.data.message);
            fetchTasks();

        } catch (error) {
            alert(error.response?.data?.message || "Delete failed");
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-6 md:p-10">
            <div className="max-w-7xl mx-auto">

                <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
                    <h2 className="text-2xl font-bold text-gray-800">All Tasks</h2>

                    <button onClick={() => navigate("/admin/createtask")} className="bg-purple-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-purple-700 transition">
                        + Create Task
                    </button>
                </div>

                <div className="bg-white rounded-xl shadow-md overflow-x-auto">

                    <table className="w-full text-sm text-left text-gray-600">

                        <thead className="bg-purple-100 text-gray-800 uppercase text-xs">
                            <tr>
                                <th className="px-5 py-4">Title</th>
                                <th className="px-5 py-4">Description</th>
                                <th className="px-5 py-4">Assigned To</th>
                                <th className="px-5 py-4">Category</th>
                                <th className="px-5 py-4">Status</th>
                                <th className="px-5 py-4">Start Date</th>
                                <th className="px-5 py-4">Due Date</th>
                                <th className="px-5 py-4 text-center">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-200">

                            {tasks.length > 0 ? (
                                tasks.map((task) => (
                                    <tr key={task._id} className="hover:bg-gray-50">

                                        <td className="px-5 py-4 font-semibold text-gray-800">{task.title}</td>

                                        <td className="px-5 py-4 max-w-xs">{task.description}</td>

                                        <td className="px-5 py-4">{task.assignedTo?.name || "User"}</td>

                                        <td className="px-5 py-4">{task.category}</td>

                                        <td className="px-5 py-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${task.status === "Completed" ? "bg-green-100 text-green-700" : task.status === "In Progress" ? "bg-blue-100 text-blue-700" : "bg-yellow-100 text-yellow-700"}`}>
                                                {task.status}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 whitespace-nowrap">{new Date(task.startDate).toLocaleDateString()}</td>

                                        <td className="px-5 py-4 whitespace-nowrap">{new Date(task.dueDate).toLocaleDateString()}</td>

                                        <td className="px-5 py-4">
                                            <div className="flex gap-2 justify-center">
                                                <button onClick={() => navigate(`/admin/edittask/${task._id}`)} className="bg-blue-600 text-white px-3 py-1.5 rounded-md hover:bg-blue-700 transition">
                                                    Edit
                                                </button>

                                                <button onClick={() => handleDelete(task._id)} className="bg-red-600 text-white px-3 py-1.5 rounded-md hover:bg-red-700 transition">
                                                    Delete
                                                </button>
                                            </div>
                                        </td>

                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="8" className="text-center py-10 text-gray-500">
                                        No tasks found
                                    </td>
                                </tr>
                            )}

                        </tbody>
                    </table>

                </div>
            </div>
        </div>
    );
}

export default AllTasks;
