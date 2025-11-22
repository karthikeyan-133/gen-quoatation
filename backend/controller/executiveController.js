import Executive from "../models/executive.js";

// CREATE
export const createExecutive = async (req, res) => {
  try {
    console.log("EXEC BODY:", req.body);

    const executive = await Executive.create(req.body);

    res.status(201).json({
      success: true,
      message: "Executive created successfully",
      data: executive,
    });
  } catch (error) {
    console.error("CREATE EXEC ERROR:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL
export const getExecutives = async (req, res) => {
  try {
    const executives = await Executive.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: executives,
    });
  } catch (error) {
    console.error("GET EXEC ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch executives",
    });
  }
};

// GET ONE
export const getExecutiveById = async (req, res) => {
  try {
    const exec = await Executive.findById(req.params.id);

    if (!exec) {
      return res
        .status(404)
        .json({ success: false, message: "Executive not found" });
    }

    res.json({ success: true, data: exec });
  } catch (error) {
    console.error("GET ONE EXEC ERROR:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// UPDATE
export const updateExecutive = async (req, res) => {
  try {
    const updated = await Executive.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });

    if (!updated) {
      return res
        .status(404)
        .json({ success: false, message: "Executive not found" });
    }

    res.json({
      success: true,
      message: "Executive updated",
      data: updated,
    });
  } catch (error) {
    console.error("UPDATE EXEC ERROR:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE
export const deleteExecutive = async (req, res) => {
  try {
    const deleted = await Executive.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res
        .status(404)
        .json({ success: false, message: "Executive not found" });
    }

    res.json({ success: true, message: "Executive deleted" });
  } catch (error) {
    console.error("DELETE EXEC ERROR:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
