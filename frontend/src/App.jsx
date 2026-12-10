
import { BrowserRouter, Routes, Route} from "react-router-dom";
import CreateTeam from "./pages/Admin/createteam";
import Teams from "./pages/Admin/teams";
import Login from "./pages/login";
import Projects from "./pages/projects";
import Tasks from "./pages/tasks";

import Clients from "./pages/clients";
import Dashboard from "./pages/dashboard";
import Calender from "./pages/calender";
import Settings from "./pages/settings";
import Register from "./pages/register";
import Admin from "./pages/Admin/adminlayout";
import Userdetails from "./pages/Admin/userdetails";
import AdminDashboard from "./pages/Admin/dashboard";
import AdminSettings from "./pages/Admin/settings";
import CreateTask from "./pages/Admin/createtask";
import AllTasks from "./pages/Admin/alltasks";
import EditTask from "./pages/Admin/edittask";
import CreateProject from "./pages/Admin/createproject";
import AdminProjects from "./pages/Admin/projects";
import MyProjects from "./pages/myprojects";
import EditTeam from "./pages/Admin/editteam";
import EditProject from "./pages/Admin/editproject";




function App() {
  return (
    <BrowserRouter>
      <Routes>
         <Route path="/" element={<Login/>} />
        <Route path="/projects" element={<Projects/>} />
        <Route path="/tasks" element={<Tasks/>} />
        
        <Route path="/clients" element={<Clients/>} />
        <Route path="/dashboard" element={<Dashboard/>} />
        <Route path="/calender" element={<Calender/>} />
        <Route path="/settings" element={<Settings/>} />
        <Route path="/myprojects" element={<MyProjects />} />
        <Route path="/register" element={<Register/>}/>
        <Route path="/admin" element={<Admin/>}>
          <Route path="dashboard" element={<AdminDashboard/>}/>
          <Route path="settings" element={<AdminSettings/>}/>
          <Route path="userdetails" element={<Userdetails/>}/>
          <Route path="createtask" element={<CreateTask />} />
          <Route path="alltasks" element={<AllTasks />} />
          <Route path="edittask/:id" element={<EditTask />} />
          <Route path="createteam" element={<CreateTeam />} />
          <Route path="teams" element={<Teams/>} />
          <Route path="createproject" element={<CreateProject />} />
          <Route path="projects" element={<AdminProjects />} />
          <Route path="editteam/:id" element={<EditTeam />} />
          <Route path="editproject/:id" element={<EditProject />} />


        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
