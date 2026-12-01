import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from "../components/api";

function Login() {

    const navigate = useNavigate();

    const [logindata, setLogindata] = useState({
        email: "",
        password: ""
    });

    function print() {
    console.log("Printing inside print function");
    console.log(logindata);
  }
  function handlechange(e){
    setLogindata({
      ...logindata,
      [e.target.name]:e.target.value
    });
  }
 const handleSubmit = async(e)=>{
    //const registerdata=location.state
    e.preventDefault();
    try{
      const response=await API.post("/api/users/login",logindata)
      if(response.data.success===true){
      alert("Login successful");
      navigate("/dashboard",{state:response.data.user})
      }
    }
    catch(error){
      console.log(error)
    }
  }
 return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100 px-4">

        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-lg w-full max-w-xs border border-black">
        <h2 className="text-2xl font-bold text-center mb-6">Login</h2>
            <label htmlFor="username" className="block mb-2 font-semibold">Username</label>
            <input type="email" id="username" name="email" required placeholder="Enter your username" onChange={handlechange} className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500" />

            <label htmlFor="password" className="block mb-2 font-semibold">Password</label>
            <input type="password" id="password" name="password" required placeholder="Enter your password" onChange={handlechange} className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500" />

            <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition">Submit</button>
        

        </form>

    </div>
);
}
export default Login;