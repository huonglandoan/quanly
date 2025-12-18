const mongoose = require('mongoose')

const MONGO_URI = "mongodb+srv://landoanhuonglan_db_user:Mimi1234@cluster0.xixi2x3.mongodb.net/myDB?retryWrites=true&w=majority&appName=Cluster0";

const connectDB = async () => {
    try{
        await mongoose.connect(MONGO_URI);
        console.log("----------------------------");
        console.log("Ket noi MongoDB thanh cong!");
        console.log("----------------------------");
    } catch(err){
        console.log("----------------------------");
        console.log("Ket noi MongoDB that bai");
        console.log("----------------------------");
        process.exit(1);
    }
}
module.exports = connectDB;