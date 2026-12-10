
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../components/api";

function Teams() {
    const navigate = useNavigate();
    const [teams, setTeams] = useState([]);

    const fetchTeams = async () => {
        try {
            const token = localStorage.getItem("token");
            const response = await API.get("/api/teams/all", {
                headers: { Authorization: `Bearer ${token}` }
            });

            setTeams(response.data.data);
        } catch (error) {
            console.log(error.response?.data || error.message);
        }
    };

    useEffect(() => {
        fetchTeams();
    }, []);

    const handleDelete = async (id) => {
        const confirmDelete = window.confirm("Are you sure you want to delete this team?");

        if (!confirmDelete) return;

        try {
            const token = localStorage.getItem("token");
            const response = await API.delete(`/api/teams/delete/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            alert(response.data.message);
            fetchTeams();
        } catch (error) {
            alert(error.response?.data?.message || "Team deletion failed");
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <div className="max-w-6xl mx-auto">

                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">All Teams</h2>
                    <button onClick={() => navigate("/admin/createteam")} className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2 rounded-lg">Create Team</button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {teams.map((team) => (
                        <div key={team._id} className="bg-white p-5 rounded-xl shadow-md">

                            <h3 className="text-xl font-bold mb-2">{team.teamName}</h3>
                            <p className="text-gray-600 mb-3">{team.description}</p>

                            <p className="font-semibold">Team Leader: <span className="font-normal">{team.teamLeader?.name}</span></p>

                            <p className="font-semibold mt-2">Members:</p>
                            <ul className="list-disc ml-6 text-gray-600">
                                {team.members?.map((member) => (
                                    <li key={member._id}>{member.name} - {member.email}</li>
                                ))}
                            </ul>

                            <div className="flex gap-3 mt-5">
                                <button onClick={() => navigate(`/admin/editteam/${team._id}`)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">Edit</button>
                                <button onClick={() => handleDelete(team._id)} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg">Delete</button>
                            </div>

                        </div>
                    ))}
                </div>

                {teams.length === 0 && (
                    <p className="text-center text-gray-500 mt-10">No teams found</p>
                )}

            </div>
        </div>
    );
}

export default Teams;
