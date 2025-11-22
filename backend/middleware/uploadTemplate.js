import multer from "multer";
import path from "path";
import fs from "fs";

// Ensure folder exists
const folderPath = "uploads/templates";

if (!fs.existsSync(folderPath)) {
  fs.mkdirSync(folderPath, { recursive: true });
}

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, folderPath); // store in uploads/templates/
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname); // .pdf
    const name = file.originalname.replace(ext, "").replace(/\s+/g, "_");
    cb(null, `${name}_${Date.now()}${ext}`);
  },
});

// Allow only PDFs
const fileFilter = (req, file, cb) => {
  if (file.mimetype === "application/pdf") cb(null, true);
  else cb(new Error("Only PDF files are allowed"), false);
};

const uploadTemplate = multer({ storage, fileFilter });

export default uploadTemplate;
