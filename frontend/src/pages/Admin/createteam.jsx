
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../components/api";

function CreateTeam() {
    const navigate = useNavigate();

    const [teamName, setTeamName] = useState("");
    const [description, setDescription] = useState("");
    const [memberCount, setMemberCount] = useState("");
    const [members, setMembers] = useState([]);
    const [teamLeader, setTeamLeader] = useState("");
    const [users, setUsers] = useState([]);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const token = localStorage.getItem("token");
                const response = await API.get("/api/users/getUsers", {
                    headers: { Authorization: `Bearer ${token}` }
                });

                setUsers(response.data.data.filter((user) => user.role !== "admin"));
            } catch (error) {
                console.log(error.response?.data || error.message);
            }
        };

        fetchUsers();
    }, []);

    const handleMemberCount = (e) => {
        const count = Number(e.target.value);
        setMemberCount(e.target.value);
        setMembers(Array(count).fill(""));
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

        if (!teamLeader) {
            alert("Please select a team leader");
            return;
        }

        try {
            const token = localStorage.getItem("token");

            const response = await API.post("/api/teams/create", {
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
            alert(error.response?.data?.message || "Team creation failed");
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <div className="max-w-xl mx-auto bg-white p-6 rounded-xl shadow-lg">
                <h2 className="text-2xl font-bold text-center mb-6">Create Team</h2>

                <form onSubmit={handleSubmit} className="space-y-4">

                    <div>
                        <label className="block font-semibold mb-2">Team Name</label>
                        <input type="text" value={teamName} onChange={(e) => setTeamName(e.target.value)} placeholder="Enter team name" required className="w-full border rounded-lg p-3" />
                    </div>

                    <div>
                        <label className="block font-semibold mb-2">Description</label>
                        <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Enter team description" required className="w-full border rounded-lg p-3" />
                    </div>

                    <div>
                        <label className="block font-semibold mb-2">How Many Members?</label>
                        <input type="number" min="1" max={users.length} value={memberCount} onChange={handleMemberCount} placeholder="Enter number of members" required className="w-full border rounded-lg p-3" />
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

                    {members.length > 0 && (
                        <div>
                            <label className="block font-semibold mb-2">Team Leader</label>
                            <select value={teamLeader} onChange={(e) => setTeamLeader(e.target.value)} required className="w-full border rounded-lg p-3">
                                <option value="">Select Team Leader</option>
                                {users.filter((user) => members.includes(user._id)).map((user) => (
                                    <option key={user._id} value={user._id}>{user.name} - {user.email}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    <button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-lg">Create Team</button>

                </form>
            </div>
        </div>
    );
}

export default CreateTeam;
