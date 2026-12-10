import { Link, Outlet } from "react-router-dom";
function Admin() {
    return ( 
        <div>
        <nav>
            <Link to ={"/admin/dashboard"}>Admin Page </Link>
            <Link to ={"/admin/userdetails"}>User details </Link>
            <Link to ={"/admin/settings"}>settings </Link>
            <Link to="/admin/createtask">Create Task</Link>
            <Link to="/admin/alltasks">All Tasks</Link>
            <Link to="/admin/createteam">Create Team</Link>
            <Link to="/admin/teams">All Teams</Link>
            <Link to="/admin/createproject">Create Project</Link>
            <Link to="/admin/projects">All Projects</Link>
        </nav>
        <Outlet/>
        </div>
        
     );
}

export default Admin;