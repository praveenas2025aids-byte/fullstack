
import { useState, useEffect } from "react";
import API from "../../components/api";

function CreateTask() {
    const [projects, setProjects] = useState([]);
    const [formData, setFormData] = useState({
        projectId: "",
        assignedRole: "",
        title: "",
        description: "",
        category: "",
        startDate: "",
        dueDate: "",
        individualWorks: []
    });

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const token = localStorage.getItem("token");

                const response = await API.get("/api/projects/all", {
                    headers: { Authorization: `Bearer ${token}` }
                });

                setProjects(response.data.data || []);
            } catch (error) {
                console.log(error);
                alert(error.response?.data?.message || "Failed to load projects");
            }
        };

        fetchProjects();
    }, []);

    const selectedProject = projects.find(
        project => project._id === formData.projectId
    );

    const selectedTeam = selectedProject?.assignmentType === "Team"
        ? selectedProject.teamId
        : null;

    const selectedUser = selectedProject?.assignmentType === "Individual"
        ? selectedProject.assignedTo
        : null;

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === "projectId") {
            const project = projects.find(item => item._id === value);

            setFormData(prev => ({
                ...prev,
                projectId: value,
                assignedRole: "",
                individualWorks: project?.assignmentType === "Team"
                    ? (project.teamId?.members || []).map(member => ({
                        assignedTo: member._id,
                        assignedRole: "",
                        workDescription: ""
                    }))
                    : []
            }));

            return;
        }

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleWorkChange = (userId, value) => {
        setFormData(prev => ({
            ...prev,
            individualWorks: prev.individualWorks.map(work =>
                work.assignedTo === userId
                    ? {
                        ...work,
                        assignedRole: value,
                        workDescription: value
                    }
                    : work
            )
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!selectedProject) {
            alert("Please select a project");
            return;
        }

        if (
            selectedProject.assignmentType === "Individual" &&
            !formData.assignedRole.trim()
        ) {
            alert("Please enter the assigned role");
            return;
        }

        if (
            selectedProject.assignmentType === "Team" &&
            formData.individualWorks.some(work => !work.assignedRole.trim())
        ) {
            alert("Please assign a role to every team member");
            return;
        }

        try {
            const token = localStorage.getItem("token");

            const payload = {
                projectId: formData.projectId,
                title: formData.title,
                description: formData.description,
                category: formData.category,
                startDate: formData.startDate,
                dueDate: formData.dueDate
            };

            if (selectedProject.assignmentType === "Individual") {
                payload.assignedRole = formData.assignedRole;
            } else {
                payload.individualWorks = formData.individualWorks;
            }

            const response = await API.post("/api/tasks/create", payload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            alert(response.data.message);

            setFormData({
                projectId: "",
                assignedRole: "",
                title: "",
                description: "",
                category: "",
                startDate: "",
                dueDate: "",
                individualWorks: []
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

                    <div className="md:col-span-2">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Select Project</label>
                        <select name="projectId" value={formData.projectId} onChange={handleChange} required className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-purple-500">
                            <option value="">Select Project</option>
                            {projects.map(project => (
                                <option key={project._id} value={project._id}>
                                    {project.projectTitle} ({project.assignmentType})
                                </option>
                            ))}
                        </select>
                    </div>

                    {selectedProject?.assignmentType === "Individual" && (
                        <div className="md:col-span-2 border border-gray-200 rounded-lg p-4">
                            <h3 className="font-semibold text-gray-800 mb-3">Assigned User</h3>

                            {selectedUser ? (
                                <>
                                    <p className="font-medium text-gray-800">{selectedUser.name}</p>
                                    <p className="text-sm text-gray-500">{selectedUser.email}</p>
                                </>
                            ) : (
                                <p className="text-sm text-red-500">No user assigned to this project.</p>
                            )}

                            <label className="block text-sm font-semibold text-gray-700 mt-4 mb-2">Assign Role / Work</label>
                            <input type="text" name="assignedRole" value={formData.assignedRole} onChange={handleChange} required placeholder="Example: Frontend Developer" className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-purple-500" />
                        </div>
                    )}

                    {selectedProject?.assignmentType === "Team" && (
                        <div className="md:col-span-2 space-y-4">
                            <h3 className="font-semibold text-gray-800">Team Members - Assign Individual Roles</h3>

                            {selectedTeam?.members?.length > 0 ? (
                                selectedTeam.members.map(member => (
                                    <div key={member._id} className="border border-gray-200 rounded-lg p-4">
                                        <p className="font-semibold text-gray-800">{member.name}</p>
                                        <p className="text-sm text-gray-500 mb-3">{member.email}</p>

                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Assigned Role / Work</label>
                                        <input type="text" value={formData.individualWorks.find(work => work.assignedTo === member._id)?.assignedRole || ""} onChange={e => handleWorkChange(member._id, e.target.value)} required placeholder={`Enter role for ${member.name}`} className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-purple-500" />
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-red-500">No members found in this team.</p>
                            )}
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Task Title</label>
                        <input type="text" name="title" value={formData.title} onChange={handleChange} required placeholder="Enter task title" className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-purple-500" />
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

                    <div className="md:col-span-2">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Task Description</label>
                        <textarea name="description" value={formData.description} onChange={handleChange} required placeholder="Enter common task description" rows="3" className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-purple-500" />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Start Date</label>
                        <input type="date" name="startDate" value={formData.startDate} onChange={handleChange} required className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-purple-500" />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Due Date</label>
                        <input type="date" name="dueDate" value={formData.dueDate} onChange={handleChange} min={formData.startDate} required className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-purple-500" />
                    </div>

                    <button type="submit" disabled={!selectedProject} className="md:col-span-2 w-full bg-purple-600 text-white font-semibold py-3 rounded-lg hover:bg-purple-700 transition disabled:bg-gray-400">
                        Create Task
                    </button>

                </form>
            </div>
        </div>
    );
}

export default CreateTask;
