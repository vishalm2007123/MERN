
const mongoose = require('mongoose');

const connectDb = async () => {
    try {
        await mongoose.connect(
           "mongodb://127.0.0.1:27017/pulseworks_ai"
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
