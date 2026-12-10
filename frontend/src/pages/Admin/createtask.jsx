
import { useState, useEffect } from "react";
import API from "../../components/api";

function CreateTask() {

    const [users, setUsers] = useState([]);

    const [formData, setFormData] = useState({
        assignedTo: "",
        title: "",
        description: "",
        category: "",
        startDate: "",
        dueDate: "",
        createdAt: "",
        updatedAt: ""
    });

    useEffect(() => {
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

        fetchUsers();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const token = localStorage.getItem("token");

            const response = await API.post("/api/tasks/create", formData, {
                headers: { Authorization: `Bearer ${token}` }
            });

            alert(response.data.message);

            setFormData({
                assignedTo: "",
                title: "",
                description: "",
                category: "",
                startDate: "",
                dueDate: "",
                createdAt: "",
                updatedAt: ""
            });

        } catch (error) {
            alert(error.response?.data?.message || "Task creation failed");
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-6 md:p-10">
            <div className="max-w-3xl mx-auto bg-white p-6 md:p-8 rounded-xl shadow-lg">

                <h2 className="text-2xl font-bold text-gray-800 text-center mb-8">
                    Create Task
                </h2>

                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Assign To</label>
                        <select name="assignedTo" value={formData.assignedTo} onChange={handleChange} required className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-purple-500">
                            <option value="">Select User</option>
                            {users.map((user) => (
                                <option key={user._id} value={user._id}>{user.name} ({user.email})</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Task Title</label>
                        <input type="text" name="title" value={formData.title} onChange={handleChange} required placeholder="Enter task title" className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-purple-500" />
                    </div>

                    <div className="md:col-span-2">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                        <textarea name="description" value={formData.description} onChange={handleChange} required placeholder="Enter task description" rows="3" className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-purple-500" />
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
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Created At</label>
                        <input type="date" name="createdAt" value={formData.createdAt} onChange={handleChange} required className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-purple-500" />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Updated At</label>
                        <input type="date" name="updatedAt" value={formData.updatedAt} onChange={handleChange} required className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-purple-500" />
                    </div>

                    <button type="submit" className="md:col-span-2 w-full bg-purple-600 text-white font-semibold py-3 rounded-lg hover:bg-purple-700 transition">
                        Create Task
                    </button>

                </form>
            </div>
        </div>
    );
}

export default CreateTask;
