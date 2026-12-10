
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../components/api";

function Teams() {
    const [teams, setTeams] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchTeams = async () => {
            try {
                const token = localStorage.getItem("token");

                const response = await API.get("/api/teams/all", {
                    headers: { Authorization: `Bearer ${token}` }
                });

                setTeams(response.data.data);

            } catch (error) {
                console.error(error.response?.data || error.message);
            }
        };

        fetchTeams();
    }, []);

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">All Teams</h2>
                    <button onClick={() => navigate("/admin/createteam")} className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2 rounded-lg">+ Create Team</button>
                </div>

                {teams.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {teams.map((team) => (
                            <div key={team._id} className="bg-white rounded-xl shadow-md p-5 border">
                                <h3 className="text-xl font-bold mb-2">{team.teamName}</h3>
                                <p className="text-gray-600 mb-4">{team.description}</p>

                                <p className="font-semibold mb-2">Team Leader</p>
                                <p className="text-gray-700 mb-4">{team.teamLeader?.name}</p>

                                <p className="font-semibold mb-2">Team Members ({team.members?.length || 0})</p>

                                <div className="space-y-2">
                                    {team.members?.map((member) => (
                                        <div key={member._id} className="bg-gray-100 rounded-lg p-2">
                                            <p className="font-medium">{member.name}</p>
                                            <p className="text-sm text-gray-500">{member.email}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="bg-white p-6 rounded-lg text-center text-gray-500">No teams found.</p>
                )}
            </div>
        </div>
    );
}

export default Teams;
