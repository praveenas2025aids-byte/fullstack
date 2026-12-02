const User = require("../models/user")
const bcrypt=require("bcrypt")
const jwt =require("jsonwebtoken")
const registerUser = async(req, res) =>{
    try{
        const { name, email, password, age} = req.body
        
       // if(!name || !email || !password || !age){
        //  return res.status(400).json({
        // success:false,
        // message:"All fields must be filled"
        // })
        //  }
        const existinguser = await User.findOne({email})
        if(existinguser){
            return res.status(409).json({
                success:false,
                message:"User Already Exist",
                data:email
            })
        }

        const hasedpassword = await bcrypt.hash(password,10)
        const data = new User({
            name,
            email,
            password : hasedpassword,
            age
        })

        await data.save()
        res.status(200).json({
            success: true,
            message: "Data stored successfully",
            data: data
        })

    }catch(error){

        if(error.message === "validationError"){
            res.status(409).json({
                success:false,
                message:"Validation Error",
                data: error.message
            })
        }
        if(error.code === 11000){
            res.status(409).json({
                success:false,
                message:"Email already exist error"
            })
        }



        res.status(500).json({
            success: false,
            message: "Registraiton failed",
            data: error
        })
    }
}
const loginUser = async(req,res)=>{
    try{
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if(!user){
            return res.status(404).json({
                success:false,
                message:"No email Exsit"
            });
        }

        
        const validpassword = await bcrypt.compare(
            password,user.password
        )

        if(!validpassword){
            return res.status(400).json({
                success:false,
                message :"password is wrong "
            })
        }

        const token =jwt.sign(
            {
                id : user._id,
                role : "admin"
                
            },
            process.env.JWT_SECRET,{
                expiresIn:"1d"
            }
        )
        console.log(token)
        res.status(200).json({
            success:true,
            message:"Login Successfull",
            tokenvar : token,
            user:({
                id:user._id,
                name:user.name,
                email:user.email,
                age:user.age
            })
        });

    }catch(error){
        console.log(response.data.user)
    }
}


const getusers = async(req,res)=>{
    try{
        const users =  await User.find().select("-password")
         res.status(200).json({
            success : true,
            message : "data fetched",
            data:users
        })
    }catch(error){
        res.status(500).json({
            success : false,
            message : "data not fetched"
        })
    }
}
module.exports = {registerUser , loginUser,getusers }