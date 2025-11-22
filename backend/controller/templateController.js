import Template from "../models/template.js";

// Upload Template
export const createTemplate = async (req, res) => {
  try {
    if (!req.file)
      return res
        .status(400)
        .json({ success: false, message: "PDF file is required" });

    const template = await Template.create({
      name: req.body.name,
      fileUrl: `/uploads/templates/${req.file.filename}`,
      layout: {},
    });

    res.status(201).json({ success: true, data: template });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error uploading template",
    });
  }
};

// Get All
export const getTemplates = async (req, res) => {
  const list = await Template.find().sort({ createdAt: -1 });
  res.json({ success: true, data: list });
};

// Get One
export const getTemplateById = async (req, res) => {
  const temp = await Template.findById(req.params.id);
  res.json({ success: true, data: temp });
};

// Delete
export const deleteTemplate = async (req, res) => {
  await Template.findByIdAndDelete(req.params.id);
  res.json({ success: true });
};

// Save Layout
export const saveLayout = async (req, res) => {
  const temp = await Template.findByIdAndUpdate(
    req.params.id,
    { layout: req.body.layout },
    { new: true }
  );
  res.json({ success: true, data: temp });
};
