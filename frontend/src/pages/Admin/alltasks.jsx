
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

            setTasks(response.data.data || []);

        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    const handleDelete = async (id) => {
        const confirmDelete = window.confirm("Are you sure you want to delete this task?");

        if (!confirmDelete) return;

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

    const getStatusStyle = (status) => {
        if (status === "Completed") return "bg-green-100 text-green-700";
        if (status === "In Progress") return "bg-blue-100 text-blue-700";
        return "bg-yellow-100 text-yellow-700";
    };

    const individualTasks = tasks.filter(
        task => task.assignmentType !== "Team"
    );

    const teamTasks = tasks.filter(
        task => task.assignmentType === "Team"
    );

    const groupedTeams = teamTasks.reduce((groups, task) => {
        const teamId = task.teamId?._id || task.teamId || "unknown";

        if (!groups[teamId]) {
            groups[teamId] = {
                teamName: task.teamId?.teamName || "Team",
                tasks: []
            };
        }

        groups[teamId].tasks.push(task);
        return groups;
    }, {});

    return (
        <div className="min-h-screen bg-gray-100 p-6 md:p-10">
            <div className="max-w-7xl mx-auto">

                <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
                    <h2 className="text-2xl font-bold text-gray-800">All Tasks</h2>

                    <button onClick={() => navigate("/admin/createtask")} className="bg-purple-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-purple-700 transition">
                        + Create Task
                    </button>
                </div>

                {/* INDIVIDUAL TASKS */}
                <section className="mb-12">
                    <div className="flex items-center justify-between mb-5">
                        <h3 className="text-xl font-bold text-gray-800">Individual Tasks</h3>
                        <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-semibold">
                            {individualTasks.length} Tasks
                        </span>
                    </div>

                    {individualTasks.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                            {individualTasks.map(task => (
                                <div key={task._id} className="bg-white rounded-xl shadow-md border-t-4 border-purple-500 p-5">

                                    <div className="flex justify-between items-start gap-2 mb-4">
                                        <div>
                                            <p className="text-sm text-purple-600 font-semibold mb-2">
                                                Project: {task.projectId?.projectTitle || "Project"}
                                            </p>
                                            <h4 className="text-lg font-bold text-gray-800">{task.title}</h4>
                                        </div>

                                        <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs font-semibold">
                                            Individual
                                        </span>
                                    </div>

                                    <p className="text-sm text-gray-600 mb-4">{task.description}</p>

                                    <div className="space-y-2 text-sm text-gray-700">
                                        <p><span className="font-semibold">Assigned To:</span> {task.assignedTo?.name || "User"}</p>
                                        <p><span className="font-semibold">Email:</span> {task.assignedTo?.email || "N/A"}</p>
                                        <p><span className="font-semibold">Category:</span> {task.category}</p>
                                        <p><span className="font-semibold">Start Date:</span> {new Date(task.startDate).toLocaleDateString()}</p>
                                        <p><span className="font-semibold">Due Date:</span> {new Date(task.dueDate).toLocaleDateString()}</p>
                                    </div>

                                    <div className="mt-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(task.status)}`}>
                                            {task.status}
                                        </span>
                                    </div>

                                    <div className="flex gap-3 mt-5">
                                        <button onClick={() => navigate(`/admin/edittask/${task._id}`)} className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">
                                            Edit
                                        </button>

                                        <button onClick={() => handleDelete(task._id)} className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700">
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white rounded-xl p-8 text-center text-gray-500 shadow-sm">
                            No individual tasks found
                        </div>
                    )}
                </section>

                {/* TEAM TASKS */}
                <section>
                    <div className="flex items-center justify-between mb-5">
                        <h3 className="text-xl font-bold text-gray-800">Team Tasks</h3>
                        <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm font-semibold">
                            {Object.keys(groupedTeams).length} Teams
                        </span>
                    </div>

                    {Object.keys(groupedTeams).length > 0 ? (
                        <div className="space-y-8">
                            {Object.entries(groupedTeams).map(([teamId, team]) => (
                                <div key={teamId} className="bg-white rounded-xl shadow-md border-t-4 border-indigo-500 p-5 md:p-6">

                                    <div className="flex flex-col sm:flex-row justify-between gap-3 mb-5">
                                        <div>
                                            <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-semibold">
                                                Team Assignment
                                            </span>
                                            <h4 className="text-xl font-bold text-gray-800 mt-3">{team.teamName}</h4>
                                        </div>

                                        <span className="text-sm text-gray-500">
                                            {team.tasks.length} Task(s)
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                                        {team.tasks.map(task => (
                                            <div key={task._id} className="border border-gray-200 rounded-lg p-4">

                                                <p className="text-sm text-purple-600 font-semibold mb-2">
                                                    Project: {task.projectId?.projectTitle || "Project"}
                                                </p>

                                                <h5 className="text-lg font-bold text-gray-800 mb-2">{task.title}</h5>

                                                <p className="text-sm text-gray-600 mb-4">
                                                    {task.description}
                                                </p>

                                                <div className="grid grid-cols-2 gap-3 text-sm text-gray-700 mb-4">
                                                    <p><span className="font-semibold">Category:</span> {task.category}</p>
                                                    <p><span className="font-semibold">Start:</span> {new Date(task.startDate).toLocaleDateString()}</p>
                                                    <p><span className="font-semibold">Due:</span> {new Date(task.dueDate).toLocaleDateString()}</p>
                                                </div>

                                                <div className="border-t border-gray-200 pt-4">
                                                    <h6 className="font-bold text-gray-800 mb-3">Member Work Allocation</h6>

                                                    <div className="space-y-3">
                                                        {task.individualWorks?.length > 0 ? (
                                                            task.individualWorks.map(work => (
                                                                <div key={work._id} className="bg-gray-50 rounded-lg p-3">
                                                                    <p className="font-semibold text-gray-800">
                                                                        {work.assignedTo?.name || "Member"}
                                                                    </p>

                                                                    <p className="text-xs text-gray-500 mb-2">
                                                                        {work.assignedTo?.email || "N/A"}
                                                                    </p>

                                                                    <p className="text-sm text-gray-600 mb-2">
                                                                        {work.workDescription}
                                                                    </p>

                                                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(work.status)}`}>
                                                                        {work.status}
                                                                    </span>
                                                                </div>
                                                            ))
                                                        ) : (
                                                            <p className="text-sm text-gray-500">No member allocations found</p>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="flex gap-3 mt-5">
                                                    <button onClick={() => navigate(`/admin/edittask/${task._id}`)} className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">
                                                        Edit
                                                    </button>

                                                    <button onClick={() => handleDelete(task._id)} className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700">
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white rounded-xl p-8 text-center text-gray-500 shadow-sm">
                            No team tasks found
                        </div>
                    )}
                </section>

            </div>
        </div>
    );
}

export default AllTasks;
