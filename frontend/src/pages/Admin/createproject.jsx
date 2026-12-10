
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../components/api";

function CreateProject() {
    const navigate = useNavigate();

    const [projectTitle, setProjectTitle] = useState("");
    const [description, setDescription] = useState("");
    const [assignmentType, setAssignmentType] = useState("Individual");
    const [assignedTo, setAssignedTo] = useState("");
    const [teamId, setTeamId] = useState("");
    const [startDate, setStartDate] = useState("");
    const [dueDate, setDueDate] = useState("");

    const [users, setUsers] = useState([]);
    const [teams, setTeams] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem("token");
                const config = { headers: { Authorization: `Bearer ${token}` } };

                const userResponse = await API.get("/api/users/getUsers", config);
                const teamResponse = await API.get("/api/teams/all", config);

                setUsers(userResponse.data.data);
                setTeams(teamResponse.data.data);
            } catch (error) {
                console.log(error.response?.data || error.message);
            }
        };

        fetchData();
    }, []);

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

            const response = await API.post("/api/projects/create", projectData, {
                headers: { Authorization: `Bearer ${token}` }
            });

            alert(response.data.message);
            navigate("/admin/projects");

        } catch (error) {
            alert(error.response?.data?.message || "Project creation failed");
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <div className="max-w-xl mx-auto bg-white p-6 rounded-xl shadow-lg">
                <h2 className="text-2xl font-bold text-center mb-6">Create Project</h2>

                <form onSubmit={handleSubmit} className="space-y-4">

                    <div>
                        <label className="block font-semibold mb-2">Project Title</label>
                        <input type="text" value={projectTitle} onChange={(e) => setProjectTitle(e.target.value)} placeholder="Enter project title" required className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-purple-500 outline-none" />
                    </div>

                    <div>
                        <label className="block font-semibold mb-2">Description</label>
                        <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Enter project description" required className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-purple-500 outline-none" />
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
                                <option value="">Select student</option>
                                {users.filter((user) => user.role !== "admin").map((user) => (
                                    <option key={user._id} value={user._id}>{user.name} - {user.email}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {assignmentType === "Team" && (
                        <div>
                            <label className="block font-semibold mb-2">Select Team</label>
                            <select value={teamId} onChange={(e) => setTeamId(e.target.value)} required className="w-full border rounded-lg p-3">
                                <option value="">Select team</option>
                                {teams.map((team) => (
                                    <option key={team._id} value={team._id}>{team.teamName} ({team.members?.length || 0} members)</option>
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

                    <button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-lg">Create Project</button>

                </form>
            </div>
        </div>
    );
}

export default CreateProject;
