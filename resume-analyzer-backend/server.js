const express = require("express");
const cors = require("cors");
require("dotenv").config();

const resumeRouter = require("./routes/resume");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/resume", resumeRouter);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));
