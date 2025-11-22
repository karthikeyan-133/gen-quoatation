import express from "express";
import {
  createExecutive,
  getExecutives,
  getExecutiveById,
  updateExecutive,
  deleteExecutive,
} from "../controller/executiveController.js";

const router = express.Router();

router.post("/", createExecutive);
router.get("/", getExecutives);
router.get("/:id", getExecutiveById);
router.put("/:id", updateExecutive);
router.delete("/:id", deleteExecutive);

export default router;
