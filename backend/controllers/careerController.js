const CareerStore = require("../storage/careerStore");

exports.getCareers = async (req, res) => {
  try {
    const careers = await CareerStore.getAll(req.query);
    res.status(200).json({
      success: true,
      count: careers.length,
      data: careers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch career openings",
    });
  }
};

exports.getCareer = async (req, res) => {
  try {
    const { idOrSlug } = req.params;
    const career = await CareerStore.getBySlugOrId(idOrSlug);

    if (!career) {
      return res.status(404).json({
        success: false,
        message: "Career opening not found",
      });
    }

    res.status(200).json({
      success: true,
      data: career,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Error retrieving career opening",
    });
  }
};

exports.createCareer = async (req, res) => {
  try {
    const { title, department, branchLocation, salary, description } = req.body;
    if (!title || !department || !branchLocation || !salary || !description) {
      return res.status(400).json({
        success: false,
        message: "Title, department, branch location, salary, and description are required.",
      });
    }

    const created = await CareerStore.create(req.body);
    res.status(201).json({
      success: true,
      message: "ThirdEye career opening created successfully",
      data: created,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to create career opening",
    });
  }
};

exports.updateCareer = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await CareerStore.update(id, req.body);

    res.status(200).json({
      success: true,
      message: "ThirdEye career opening updated successfully",
      data: updated,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to update career opening",
    });
  }
};

exports.deleteCareer = async (req, res) => {
  try {
    const { id } = req.params;
    await CareerStore.delete(id);

    res.status(200).json({
      success: true,
      message: "ThirdEye career opening permanently deleted",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to delete career opening",
    });
  }
};
