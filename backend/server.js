const express = require("express")
const cors = require("cors")
const connectDB = require("./config/db")
const dotenv = require("dotenv")
const errormiddleware = require("./middleware/errorhanlingmiddleware")
dotenv.config()
connectDB()

const userRoutes = require("./routes/userRoutes")
const authRoutes = require("./routes/authRoutes")

const app = express()
app.use(cors())
app.use(express.json())
app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);
app.use(errormiddleware)
app.listen(5001,()=>{
    console.log("Server is running on port 5001")
})