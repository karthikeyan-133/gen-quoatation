import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import connectDB from "./config/db.js";

import quotationsRoute from "./routes/quotationsRoute.js";
import executiveRoutes from "./routes/executivesRoute.js";
import templateRoutes from "./routes/templateRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

connectDB();

// CORS
app.use(
  cors({
    origin: "http://localhost:5173",
    methods: "GET,POST,PUT,DELETE",
  })
);

app.use(express.json());

// Serve uploaded templates
app.use(
  "/uploads",
  (req, res, next) => {
    res.header("Accept-Ranges", "bytes");
    next();
  },
  express.static(path.join(__dirname, "uploads"))
);

app.use("/api/quotations", quotationsRoute);
app.use("/api/executives", executiveRoutes);
app.use("/api/templates", templateRoutes);

app.listen(PORT, () =>
  console.log(`Server running at http://localhost:${PORT}`)
);
