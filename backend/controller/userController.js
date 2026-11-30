const user = require("../models/user")
const User = require("../models/user")
const registerUser = async(req, res) =>{
    try{
        const { name, email, password, age} = req.body
        if(!name || !email || !password || !age){
            message:"all fields must be filled"
        }
        const existinguser=await User.findOne({email})
        console.log(existinguser)
        if(existinguser){
            return res.status(409).json({
                success:false,
                message:"user already exists",
                data:email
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
        }catch(error){
        res.status(500).json({
            success: false,
            message: "Registraiton failed",
            data: error
        })
    }
}

const loginUser = async(req,res)=>{
    try{
        if(!user){
            return res.status(200).json({
                success:false,
                message:"Not found"
            })
        }if(user.password!=password){
            return res.status(200).json({
                success:false,
                message:"password incorrect"
            })
        }

    }catch(error){
        console.log(error.response.data)
    }
}


module.exports = {registerUser,loginUser}