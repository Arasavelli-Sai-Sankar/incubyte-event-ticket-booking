const Booking = require("../models/Booking");
const Event = require("../models/Event");

async function bookEventTickets(req, res) {
  const tickets = Number(req.body.tickets);
  const eventId = req.params.id;
  const now = new Date();

  // Atomically reserve seats only if event is in the future and has enough seats
  const updatedEvent = await Event.findOneAndUpdate(
    {
      _id: eventId,
      dateTime: { $gt: now },
      availableSeats: { $gte: tickets },
    },
    { $inc: { availableSeats: -tickets } },
    { returnDocument: "after" }
  );

  if (!updatedEvent) {
    const existingEvent = await Event.findById(eventId);
    if (!existingEvent) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }
    if (new Date(existingEvent.dateTime) <= now) {
      return res.status(400).json({
        success: false,
        message: "Cannot book tickets for an event that has already started or passed",
      });
    }
    return res.status(400).json({
      success: false,
      message: `Only ${existingEvent.availableSeats} seat(s) available`,
    });
  }

  try {
    const totalPrice = Number((updatedEvent.ticketPrice * tickets).toFixed(2));
    const booking = await Booking.create({
      user: req.user._id,
      event: updatedEvent._id,
      tickets,
      pricePerTicket: updatedEvent.ticketPrice,
      totalPrice,
      bookingDate: new Date(),
      status: "confirmed",
    });

    const populatedBooking = await Booking.findById(booking._id).populate("event");

    return res.status(201).json({
      success: true,
      booking: populatedBooking,
    });
  } catch (error) {
    // Roll back seat decrement if booking record creation fails
    await Event.findByIdAndUpdate(updatedEvent._id, {
      $inc: { availableSeats: tickets },
    });
    throw error;
  }
}

async function getMyBookings(req, res) {
  const bookings = await Booking.find({ user: req.user._id })
    .populate("event")
    .sort({ bookingDate: -1 });

  return res.status(200).json({
    success: true,
    count: bookings.length,
    bookings,
  });
}

async function getBookingById(req, res) {
  const booking = await Booking.findById(req.params.id).populate("event");
  if (!booking) {
    return res.status(404).json({
      success: false,
      message: "Booking not found",
    });
  }

  if (
    booking.user.toString() !== req.user._id.toString() &&
    req.user.role !== "admin"
  ) {
    return res.status(403).json({
      success: false,
      message: "You do not have permission to view this booking",
    });
  }

  return res.status(200).json({
    success: true,
    booking,
  });
}

async function cancelBooking(req, res) {
  const existingBooking = await Booking.findById(req.params.id).populate("event");
  if (!existingBooking) {
    return res.status(404).json({
      success: false,
      message: "Booking not found",
    });
  }

  if (existingBooking.user.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: "You can only cancel your own bookings",
    });
  }

  if (!existingBooking.event) {
    return res.status(404).json({
      success: false,
      message: "Associated event no longer exists",
    });
  }

  if (new Date(existingBooking.event.dateTime) <= new Date()) {
    return res.status(400).json({
      success: false,
      message: "Cannot cancel a booking after the event has started",
    });
  }

  // Atomically mark as cancelled only if currently confirmed to prevent double seat restoration
  const cancelledBooking = await Booking.findOneAndUpdate(
    {
      _id: existingBooking._id,
      user: req.user._id,
      status: "confirmed",
    },
    {
      $set: {
        status: "cancelled",
        cancelledAt: new Date(),
      },
    },
    { returnDocument: "after" }
  ).populate("event");

  if (!cancelledBooking) {
    return res.status(400).json({
      success: false,
      message: "Booking has already been cancelled",
    });
  }

  await Event.findByIdAndUpdate(existingBooking.event._id, {
    $inc: { availableSeats: cancelledBooking.tickets },
  });

  const refreshedBooking = await Booking.findById(cancelledBooking._id).populate("event");

  return res.status(200).json({
    success: true,
    booking: refreshedBooking,
  });
}

async function getAdminStats(req, res) {
  const now = new Date();
  const [totalEvents, upcomingEvents, events, bookings] = await Promise.all([
    Event.countDocuments(),
    Event.countDocuments({ dateTime: { $gt: now } }),
    Event.find({}, "availableSeats"),
    Booking.find({}, "tickets totalPrice status"),
  ]);

  const totalSeatsAvailable = events.reduce(
    (sum, ev) => sum + (ev.availableSeats || 0),
    0
  );

  let confirmedBookings = 0;
  let cancelledBookings = 0;
  let totalTicketsSold = 0;
  let totalRevenue = 0;

  for (const b of bookings) {
    if (b.status === "confirmed") {
      confirmedBookings += 1;
      totalTicketsSold += b.tickets;
      totalRevenue += b.totalPrice;
    } else if (b.status === "cancelled") {
      cancelledBookings += 1;
    }
  }

  return res.status(200).json({
    success: true,
    stats: {
      totalEvents,
      upcomingEvents,
      totalBookings: bookings.length,
      confirmedBookings,
      cancelledBookings,
      totalTicketsSold,
      totalSeatsAvailable,
      totalRevenue: Number(totalRevenue.toFixed(2)),
    },
  });
}

module.exports = {
  bookEventTickets,
  getMyBookings,
  getBookingById,
  cancelBooking,
  getAdminStats,
};
