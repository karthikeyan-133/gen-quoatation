import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import helmet from "helmet";
import connectDB from "./config/db.js";

import quotationsRoute from "./routes/quotationsRoute.js";
import executiveRoutes from "./routes/executivesRoute.js";
import templateRoutes from "./routes/templateRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* ------------------------------------------
   CONNECT DATABASE (with fail-safe)
------------------------------------------- */
connectDB()
  .then(() => console.log("MongoDB Connected ↗"))
  .catch((err) => {
    console.error("MongoDB Connection Error ❌", err);
    process.exit(1);
  });

/* ------------------------------------------
   SECURITY (Recommended for production)
------------------------------------------- */
app.use(helmet());

/* ------------------------------------------
   CORS (optimized)
------------------------------------------- */
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    exposedHeaders: ["Content-Length", "Accept-Ranges"],
  })
);

/* ------------------------------------------
   JSON BODY PARSING
------------------------------------------- */
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: false }));

/* -----------------------------------------------------
   SERVE UPLOADED FILES (required by pdf.js)
------------------------------------------------------ */
app.use(
  "/uploads",
  (req, res, next) => {
    res.header("Accept-Ranges", "bytes");
    res.header(
      "Access-Control-Expose-Headers",
      "Content-Length, Accept-Ranges"
    );
    next();
  },
  express.static(path.join(__dirname, "uploads"))
);

/* ------------------------------------------
   API ROUTES (versioned)
------------------------------------------- */
app.use("/api/v1/quotations", quotationsRoute);
app.use("/api/v1/executives", executiveRoutes);
app.use("/api/v1/templates", templateRoutes);

/* ------------------------------------------
   GLOBAL ERROR HANDLER
------------------------------------------- */
app.use((err, req, res, next) => {
  console.error("🔥 Server Error:", err);

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

/* ------------------------------------------
   START SERVER
------------------------------------------- */
app.listen(PORT, () =>
  console.log(`🔥 Server running at: http://localhost:${PORT}`)
);
