const express = require("express");
const app = express();
const connectDb = require("./config/dbConfig");
const employeeRoutes=require("./routes/employeeRoutes");
const port= process.env.PORT || 5656;

app.use(express.json());
app.use("/api/employees",employeeRoutes);

connectDb().then(() => {
    app.listen(port,() => {
        console.log(`Server is running on http://localhost:${port}`);
    });
});