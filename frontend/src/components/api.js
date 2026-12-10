import axios from "axios"
const API = axios.create({
    // baseURL:"https://fullstack-rqb1.vercel.app"
     baseURL:"http://localhost:5001"
})
export default API;