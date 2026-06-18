require("dotenv").config();

const express = require("express");
const cors = require("cors");
const aiRoutes = require("./routes/ai.routes");
const automationRoutes = require("./routes/automation.routes");

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json({ limit: "10mb" }));

app.get("/", (req, res) => {
  res.json({
    status: true,
    message: "AI MQTT / Home Assistant Assistant API running",
  });
});

app.use("/api/ai", aiRoutes);
app.use("/api/automation", automationRoutes);
module.exports = app;
