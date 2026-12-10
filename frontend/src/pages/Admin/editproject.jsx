
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../../components/api";

function EditProject() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [projectTitle, setProjectTitle] = useState("");
    const [description, setDescription] = useState("");
    const [assignmentType, setAssignmentType] = useState("Individual");
    const [assignedTo, setAssignedTo] = useState("");
    const [teamId, setTeamId] = useState("");
    const [startDate, setStartDate] = useState("");
    const [dueDate, setDueDate] = useState("");

    const [users, setUsers] = useState([]);
    const [teams, setTeams] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem("token");
                const config = { headers: { Authorization: `Bearer ${token}` } };

                const [projectResponse, userResponse, teamResponse] = await Promise.all([
                    API.get("/api/projects/all", config),
                    API.get("/api/users/getUsers", config),
                    API.get("/api/teams/all", config)
                ]);

                const project = projectResponse.data.data.find((item) => item._id === id);

                if (!project) {
                    alert("Project not found");
                    navigate("/admin/projects");
                    return;
                }

                setProjectTitle(project.projectTitle);
                setDescription(project.description);
                setAssignmentType(project.assignmentType);
                setStartDate(project.startDate?.slice(0, 10));
                setDueDate(project.dueDate?.slice(0, 10));

                if (project.assignmentType === "Individual") {
                    const assignedUser = project.assignedTo?.[0];
                    setAssignedTo(typeof assignedUser === "object" ? assignedUser?._id : assignedUser || "");
                }

                if (project.assignmentType === "Team") {
                    setTeamId(typeof project.teamId === "object" ? project.teamId?._id : project.teamId || "");
                }

                setUsers(userResponse.data.data.filter((user) => user.role !== "admin"));
                setTeams(teamResponse.data.data);

            } catch (error) {
                alert(error.response?.data?.message || "Unable to load project");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const token = localStorage.getItem("token");

            const projectData = {
                projectTitle,
                description,
                assignmentType,
                startDate,
                dueDate,
                assignedTo: assignmentType === "Individual" ? [assignedTo] : [],
                teamId: assignmentType === "Team" ? teamId : null
            };

            const response = await API.put(`/api/projects/update/${id}`, projectData, {
                headers: { Authorization: `Bearer ${token}` }
            });

            alert(response.data.message);
            navigate("/admin/projects");

        } catch (error) {
            alert(error.response?.data?.message || "Project update failed");
        }
    };

    if (loading) {
        return <p className="text-center mt-10">Loading project details...</p>;
    }

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <div className="max-w-xl mx-auto bg-white p-6 rounded-xl shadow-lg">
                <h2 className="text-2xl font-bold text-center mb-6">Edit Project</h2>

                <form onSubmit={handleSubmit} className="space-y-4">

                    <div>
                        <label className="block font-semibold mb-2">Project Title</label>
                        <input type="text" value={projectTitle} onChange={(e) => setProjectTitle(e.target.value)} required className="w-full border rounded-lg p-3" />
                    </div>

                    <div>
                        <label className="block font-semibold mb-2">Description</label>
                        <textarea value={description} onChange={(e) => setDescription(e.target.value)} required className="w-full border rounded-lg p-3" />
                    </div>

                    <div>
                        <label className="block font-semibold mb-2">Assignment Type</label>
                        <select value={assignmentType} onChange={(e) => { setAssignmentType(e.target.value); setAssignedTo(""); setTeamId(""); }} className="w-full border rounded-lg p-3">
                            <option value="Individual">Individual</option>
                            <option value="Team">Team</option>
                        </select>
                    </div>

                    {assignmentType === "Individual" && (
                        <div>
                            <label className="block font-semibold mb-2">Select Student</label>
                            <select value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} required className="w-full border rounded-lg p-3">
                                <option value="">Select Student</option>
                                {users.map((user) => (
                                    <option key={user._id} value={user._id}>{user.name} - {user.email}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {assignmentType === "Team" && (
                        <div>
                            <label className="block font-semibold mb-2">Select Team</label>
                            <select value={teamId} onChange={(e) => setTeamId(e.target.value)} required className="w-full border rounded-lg p-3">
                                <option value="">Select Team</option>
                                {teams.map((team) => (
                                    <option key={team._id} value={team._id}>{team.teamName}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    <div>
                        <label className="block font-semibold mb-2">Start Date</label>
                        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required className="w-full border rounded-lg p-3" />
                    </div>

                    <div>
                        <label className="block font-semibold mb-2">Due Date</label>
                        <input type="date" value={dueDate} min={startDate} onChange={(e) => setDueDate(e.target.value)} required className="w-full border rounded-lg p-3" />
                    </div>

                    <button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-lg">Update Project</button>

                </form>
            </div>
        </div>
    );
}

export default EditProject;
