import mongoose from "mongoose";
import validator from "validator";
//unique means username should be unique
// chat/server/models/User.js
const userSchema = new mongoose.Schema({
    email:{type:String,required:true,unique:true},
    fullName:{type:String,required:true},
    password:{type:String,required:true,minlength:6},
    profilePic: { type: String, default: " " },
    bio:{type:String}, 
},{timestamps:true});


const User=mongoose.model("User",userSchema);

export default User;