const express = require("express");
const app = express();
const employeeRoutes=require("./routes/employeeRoutes");
const port= process.env.PORT || 5656;

app.use("/api/employees",employeeRoutes);

app.listen(port,() => {
    console.log(`Server is running on http://localhost:${port}`);
})