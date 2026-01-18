import mongoose from "mongoose";
import dotenv from "dotenv";
export  const connectDb= async()=>{
    mongoose.connect(process.env.MONGODB_URL,{
        dbName:"campus_project_portal"
    }).then(()=>{
        console.log("DataBase Connected Successfully");
    }).catch((err)=>{
        console.log("DataBase Connection Failed");
        console.log(err);
    });
}