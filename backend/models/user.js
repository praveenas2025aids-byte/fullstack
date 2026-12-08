const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: {
        type : String,
        required : true,
        minlength : [3,"Name must be 3 characters"]
    },
    email: {
        type : String,
        required : true,
        lowercase : true,
        trim : true
    },
    password: {
        type : String,
        required : true,
        min : [8,"password must be 8 characters"]
    },
    age: {
        type : Number,
        required : true ,
        min : 18
    },
    role: {
        type : String,
        default:"user"
    
     },
    profilePhotoKey:{
        type: String,
        default: null
    }
})

module.exports = mongoose.model("User", userSchema); 