const User = require("../models/user")

const registerUser = async (req, res) => {
    try {
        const { name, email, password, age } = req.body

        // if(!name || !email || !password || !age){
        //  return res.status(400).json({
        // success:false,
        // message:"All fields must be filled"
        // })
        //  }

        const existinguser = await User.findOne({ email })

        if (existinguser) {
            return res.status(409).json({
                success: false,
                message: "User Already Exist",
                data: email
            })
        }

        const data = new User({
            name,
            email,
            password,
            age
        })

        await data.save()

        res.status(200).json({
            success: true,
            message: "Data stored successfully",
            data: data
        })

    } catch (error) {
        if(error.message === "ValidationError"){
            res.status(409).json({
                success : false,
                message : "validation error",
                data : error.message
            })
        }
        if(error.code===110000){
            res.status(409).json({
                success:false,
                message:"email already exists"
            })
        }
        res.status(500).json({
            success : false,
            message : "Registration failed",
            data : error
        })
    }
}


const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            })
        }

        if (user.password != password) {
            return res.status(401).json({
                success: false,
                message: "Password incorrect"
            })
        }

        res.status(200).json({
            success: true,
            message: "Login successful",
            data: user
        })

    } catch (error) {
        console.log(error)

        res.status(500).json({
            success: false,
            message: "Login failed"
        })
    }
}


module.exports = { registerUser, loginUser }