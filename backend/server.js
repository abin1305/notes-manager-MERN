// server.js

require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");

connectDB();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", require("./routes/authroutes"));
app.use("/api/notes", require("./routes/noteroutes"));

app.listen(5000, () => {
  console.log("Server Running on Port 5000");
});