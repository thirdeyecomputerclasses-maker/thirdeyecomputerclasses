const express = require("express");
const router = express.Router();
const {
  getCareers,
  getCareer,
  createCareer,
  updateCareer,
  deleteCareer,
} = require("../controllers/careerController");
const { verifyClearanceToken, requireRole } = require("../middleware/authMiddleware");

// Public Career Endpoints
router.get("/careers", getCareers);
router.get("/careers/:idOrSlug", getCareer);

// Admin Panel CMS Career Endpoints (Managed by jobs_admin / global_admin)
router.post("/careers", verifyClearanceToken, requireRole("jobs_admin"), createCareer);
router.put("/careers/:id", verifyClearanceToken, requireRole("jobs_admin"), updateCareer);
router.delete("/careers/:id", verifyClearanceToken, requireRole("jobs_admin"), deleteCareer);

module.exports = router;
