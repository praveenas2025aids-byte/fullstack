
import { useEffect, useState } from "react";
import API from "../components/api";

function Dashboard() {

    const [userData, setUserdata] = useState("");

    useEffect(() => {

        const getdata = async () => {
            try {
                const token = localStorage.getItem("token");

                const response = await API.get(
                    "/api/users/getuserbyId",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (response.data.success === true) {
                    setUserdata(response.data.data);
                } else {
                    console.log(response.data.message);
                }

            } catch (error) {
                console.error(error.response?.data || error.message);
            }
        };

        getdata();

    }, []);


    
return (
    <div>
        <button>Button1</button>

        <h2>Student Details</h2>

      
            <div>
                <p>Name: {userData.name}</p>
                <p>Email: {userData.email}</p>
                <p>Age: {userData.age}</p>
                <p>Role: {userData.role}</p>
            </div>
        
        
    </div>
);
}

export default Dashboard;