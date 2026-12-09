import axios from "axios"
const API = axios.create({
    baseURL:"https://fullstack-rqb1.vercel.app"
})
export default API;