const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const express = require("express");
const app = express();
const connectDb = require("./config/dbConfig");
const corsConfig = require("./config/corsConig");
const employeeRoutes = require("./routes/employeeRoutes");
const taskRoutes = require("./routes/taskRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const port = process.env.PORT || 5656;

app.use(corsConfig);
app.use(express.json());
app.get("/api/health", (_req, res) => {
  res.status(200).json({ ok: true, service: "demo_crud" });
});
app.use("/api/employees", employeeRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/upload", uploadRoutes);

connectDb().then(() => {
    app.listen(port,() => {
        console.log(`Server is running on http://localhost:${port}`);
    });
});