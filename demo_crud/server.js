const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const express = require("express");
const app = express();
const connectDb = require("./config/dbConfig");
const employeeRoutes=require("./routes/employeeRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const port= process.env.PORT || 5656;

app.use(express.json());
app.use("/api/employees",employeeRoutes);
app.use("/api/upload", uploadRoutes);

connectDb().then(() => {
    app.listen(port,() => {
        console.log(`Server is running on http://localhost:${port}`);
    });
});