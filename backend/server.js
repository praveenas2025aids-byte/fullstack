const express = require("express")
const cors = require("cors")
const connectDB = require("./config/db")
const dotenv = require("dotenv")
const teamRoutes = require("./routes/teamRoutes");
const userRoutes = require("./routes/userRoutes")
const authRoutes = require("./routes/authRoutes")
const errormiddleware = require("./middleware/errorhanlingmiddleware")
const limiter = require("./middleware/ratelimitmiddleware")
const taskRoutes = require("./routes/taskRoutes");
const projectRoutes = require("./routes/projectRoutes");
dotenv.config()

connectDB()
const app = express()

const allowedorigins = [
    "http://localhost:5173","https://fullstack-qfjl.vercel.app"
]

const corsOptions = {
    origin: function(origin, callback) {
        if (!origin || allowedorigins.includes(origin)) {
            callback(null, true)
        } else {
            callback(new Error("Not allowed by CORS"))
        }
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}

app.use(cors(corsOptions))

app.use(express.json())
app.use(limiter)
app.use("/api/auth", authRoutes)
app.use("/api/users",userRoutes)
app.use("/api/teams", teamRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);

app.use(errormiddleware)

app.listen(5001, () => {
    console.log("Server is running on port 5001")
})