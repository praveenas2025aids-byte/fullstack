
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../components/api";

function EditTask() {

    const { id } = useParams();
    const navigate = useNavigate();

    const [users, setUsers] = useState([]);

    const [formData, setFormData] = useState({
        assignedTo: "",
        title: "",
        description: "",
        category: "",
        startDate: "",
        dueDate: "",
        updatedAt: ""
    });

    useEffect(() => {
        const fetchTask = async () => {
            try {
                const token = localStorage.getItem("token");

                const response = await API.get(`/api/tasks/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                const task = response.data.data;

                setFormData({
                    assignedTo: task.assignedTo?._id || task.assignedTo,
                    title: task.title,
                    description: task.description,
                    category: task.category,
                    startDate: task.startDate.substring(0, 10),
                    dueDate: task.dueDate.substring(0, 10),
                    updatedAt: task.updatedAt.substring(0, 10)
                });

            } catch (error) {
                console.log(error);
            }
        };

        const fetchUsers = async () => {
            try {
                const token = localStorage.getItem("token");

                const response = await API.get("/api/users/getUsers", {
                    headers: { Authorization: `Bearer ${token}` }
                });

                setUsers(response.data.data);

            } catch (error) {
                console.log(error);
            }
        };

        fetchTask();
        fetchUsers();

    }, [id]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const token = localStorage.getItem("token");

            const response = await API.put(`/api/tasks/update/${id}`, formData, {
                headers: { Authorization: `Bearer ${token}` }
            });

            alert(response.data.message);
            navigate("/admin/alltasks");

        } catch (error) {
            alert(error.response?.data?.message || "Task update failed");
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-6 md:p-10">
            <div className="max-w-3xl mx-auto bg-white p-6 md:p-8 rounded-xl shadow-lg">

                <h2 className="text-2xl font-bold text-gray-800 text-center mb-8">Edit Task</h2>

                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Assign To</label>
                        <select name="assignedTo" value={formData.assignedTo} onChange={handleChange} required className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-purple-500">
                            <option value="">Select User</option>
                            {users.map((user) => (
                                <option key={user._id} value={user._id}>{user.name}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Task Title</label>
                        <input type="text" name="title" value={formData.title} onChange={handleChange} required className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-purple-500" />
                    </div>

                    <div className="md:col-span-2">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                        <textarea name="description" value={formData.description} onChange={handleChange} required rows="3" className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-purple-500" />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Category</label>
                        <select name="category" value={formData.category} onChange={handleChange} required className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-purple-500">
                            <option value="">Select Category</option>
                            <option value="Personal">Personal</option>
                            <option value="Work">Work</option>
                            <option value="Study">Study</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Start Date</label>
                        <input type="date" name="startDate" value={formData.startDate} onChange={handleChange} required className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-purple-500" />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Due Date</label>
                        <input type="date" name="dueDate" value={formData.dueDate} onChange={handleChange} required className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-purple-500" />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Updated At</label>
                        <input type="date" name="updatedAt" value={formData.updatedAt} onChange={handleChange} required className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-purple-500" />
                    </div>

                    <div className="md:col-span-2 flex gap-3">
                        <button type="submit" className="flex-1 bg-purple-600 text-white font-semibold py-3 rounded-lg hover:bg-purple-700 transition">Update Task</button>
                        <button type="button" onClick={() => navigate("/admin/alltasks")} className="flex-1 bg-gray-500 text-white font-semibold py-3 rounded-lg hover:bg-gray-600 transition">Cancel</button>
                    </div>

                </form>
            </div>
        </div>
    );
}

export default EditTask;
