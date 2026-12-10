
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../../components/api";

function EditTeam() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [teamName, setTeamName] = useState("");
    const [description, setDescription] = useState("");
    const [memberCount, setMemberCount] = useState("");
    const [members, setMembers] = useState([]);
    const [teamLeader, setTeamLeader] = useState("");
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem("token");
                const config = { headers: { Authorization: `Bearer ${token}` } };

                const [teamResponse, userResponse] = await Promise.all([
                    API.get("/api/teams/all", config),
                    API.get("/api/users/getUsers", config)
                ]);

                const team = teamResponse.data.data.find((item) => item._id === id);

                if (!team) {
                    alert("Team not found");
                    navigate("/admin/teams");
                    return;
                }

                setTeamName(team.teamName);
                setDescription(team.description);

                const memberIds = team.members.map((member) =>
                    typeof member === "object" ? member._id : member
                );

                setMembers(memberIds);
                setMemberCount(String(memberIds.length));
                setTeamLeader(typeof team.teamLeader === "object" ? team.teamLeader._id : team.teamLeader);

                setUsers(userResponse.data.data.filter((user) => user.role !== "admin"));

            } catch (error) {
                alert(error.response?.data?.message || "Unable to load team");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id, navigate]);

    const handleMemberCount = (e) => {
        const count = Number(e.target.value);
        setMemberCount(e.target.value);
        setMembers((previous) => Array.from({ length: count }, (_, index) => previous[index] || ""));
        setTeamLeader("");
    };

    const handleMemberChange = (index, value) => {
        const updatedMembers = [...members];
        updatedMembers[index] = value;
        setMembers(updatedMembers);
        setTeamLeader("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (members.some((member) => !member)) {
            alert("Please select all team members");
            return;
        }

        if (new Set(members).size !== members.length) {
            alert("Please select different students");
            return;
        }

        if (!members.includes(teamLeader)) {
            alert("Select a team leader from the team members");
            return;
        }

        try {
            const token = localStorage.getItem("token");

            const response = await API.put(`/api/teams/update/${id}`, {
                teamName,
                description,
                members,
                teamLeader
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            alert(response.data.message);
            navigate("/admin/teams");

        } catch (error) {
            alert(error.response?.data?.message || "Team update failed");
        }
    };

    if (loading) {
        return <p className="text-center mt-10">Loading team details...</p>;
    }

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <div className="max-w-xl mx-auto bg-white p-6 rounded-xl shadow-lg">
                <h2 className="text-2xl font-bold text-center mb-6">Edit Team</h2>

                <form onSubmit={handleSubmit} className="space-y-4">

                    <div>
                        <label className="block font-semibold mb-2">Team Name</label>
                        <input type="text" value={teamName} onChange={(e) => setTeamName(e.target.value)} required className="w-full border rounded-lg p-3" />
                    </div>

                    <div>
                        <label className="block font-semibold mb-2">Description</label>
                        <textarea value={description} onChange={(e) => setDescription(e.target.value)} required className="w-full border rounded-lg p-3" />
                    </div>

                    <div>
                        <label className="block font-semibold mb-2">How Many Members?</label>
                        <input type="number" min="1" max={users.length} value={memberCount} onChange={handleMemberCount} required className="w-full border rounded-lg p-3" />
                    </div>

                    {members.map((member, index) => (
                        <div key={index}>
                            <label className="block font-semibold mb-2">Member {index + 1}</label>
                            <select value={member} onChange={(e) => handleMemberChange(index, e.target.value)} required className="w-full border rounded-lg p-3">
                                <option value="">Select Student</option>
                                {users.filter((user) => !members.includes(user._id) || user._id === member).map((user) => (
                                    <option key={user._id} value={user._id}>{user.name} - {user.email}</option>
                                ))}
                            </select>
                        </div>
                    ))}

                    <div>
                        <label className="block font-semibold mb-2">Team Leader</label>
                        <select value={teamLeader} onChange={(e) => setTeamLeader(e.target.value)} required className="w-full border rounded-lg p-3">
                            <option value="">Select Team Leader</option>
                            {users.filter((user) => members.includes(user._id)).map((user) => (
                                <option key={user._id} value={user._id}>{user.name}</option>
                            ))}
                        </select>
                    </div>

                    <button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-lg">Update Team</button>

                </form>
            </div>
        </div>
    );
}

export default EditTeam;
