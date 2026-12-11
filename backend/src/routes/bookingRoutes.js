const express = require("express");
const {
  getMyBookings,
  getBookingById,
  cancelBooking,
  getAdminStats,
} = require("../controllers/bookingController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.get("/me", protect, getMyBookings);
router.get("/admin/stats", protect, authorize("admin"), getAdminStats);
router.get("/:id", protect, getBookingById);
router.post("/:id/cancel", protect, cancelBooking);

module.exports = router;
