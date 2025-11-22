import express from "express";
import uploadTemplate from "../middleware/uploadTemplate.js";
import {
  createTemplate,
  getTemplates,
  getTemplateById,
  deleteTemplate,
  saveLayout,
} from "../controller/templateController.js";

const router = express.Router();

router.post("/", uploadTemplate.single("file"), createTemplate);
router.get("/", getTemplates);
router.get("/:id", getTemplateById);
router.delete("/:id", deleteTemplate);
router.put("/:id/layout", saveLayout);

export default router;
