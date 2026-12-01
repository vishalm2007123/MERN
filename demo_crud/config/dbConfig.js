
const mongoose = require('mongoose');

const connectDb = async () => {
    try {
        await mongoose.connect(
           "mongodb+srv://vishaltharun2011_db_user:q14UBQaMMjET6TKS@cluster0.pcfl1ry.mongodb.net"
        );
        console.log(
            `MongoDB Connected: ${mongoose.connection.name}`
        );
    } catch (error) {
        console.error(`MongoDB Connection Error: ${error.message}`);
        process.exit(1);
    }
};

module.exports = connectDb;
