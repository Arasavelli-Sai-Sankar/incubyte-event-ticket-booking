const express = require("express");
const { body } = require("express-validator");
const {
  createEvent,
  getEvents,
  searchEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  addSeats,
} = require("../controllers/eventController");
const { bookEventTickets } = require("../controllers/bookingController");
const { protect, optionalAuth, authorize } = require("../middleware/auth");
const { validateRequest } = require("../middleware/validate");

const router = express.Router();

const createEventValidation = [
  body("eventCode").trim().notEmpty().withMessage("Event code is required"),
  body("name").trim().notEmpty().withMessage("Event name is required"),
  body("venue").trim().notEmpty().withMessage("Venue is required"),
  body("category").trim().notEmpty().withMessage("Category is required"),
  body("dateTime").isISO8601().withMessage("Valid event date and time is required"),
  body("ticketPrice")
    .isFloat({ min: 0 })
    .withMessage("Ticket price must be a non-negative number"),
  body("availableSeats")
    .isInt({ min: 0 })
    .withMessage("Available seats must be a non-negative integer"),
];

const updateEventValidation = [
  body("eventCode").optional().trim().notEmpty().withMessage("Event code cannot be empty"),
  body("name").optional().trim().notEmpty().withMessage("Event name cannot be empty"),
  body("venue").optional().trim().notEmpty().withMessage("Venue cannot be empty"),
  body("category").optional().trim().notEmpty().withMessage("Category cannot be empty"),
  body("dateTime").optional().isISO8601().withMessage("Valid date and time is required"),
  body("ticketPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Ticket price must be a non-negative number"),
  body("availableSeats")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Available seats must be a non-negative integer"),
];

router.get("/", optionalAuth, getEvents);
router.get("/search", optionalAuth, searchEvents);
router.get("/:id", getEventById);

router.post(
  "/",
  protect,
  authorize("admin"),
  createEventValidation,
  validateRequest,
  createEvent
);

router.put(
  "/:id",
  protect,
  authorize("admin"),
  updateEventValidation,
  validateRequest,
  updateEvent
);

router.delete("/:id", protect, authorize("admin"), deleteEvent);

router.post(
  "/:id/book",
  protect,
  [
    body("tickets")
      .isInt({ min: 1 })
      .withMessage("Number of tickets must be a whole number of at least 1"),
  ],
  validateRequest,
  bookEventTickets
);

router.post(
  "/:id/add-seats",
  protect,
  authorize("admin"),
  [
    body("seats")
      .isInt({ min: 1 })
      .withMessage("Seats to add must be an integer of at least 1"),
  ],
  validateRequest,
  addSeats
);

module.exports = router;
