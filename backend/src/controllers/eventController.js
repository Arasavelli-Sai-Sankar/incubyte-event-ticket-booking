const Event = require("../models/Event");

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildSearchFilter(query, isAdmin = false) {
  const filter = {};
  const includePast = query.includePast === "true" && isAdmin;

  if (!includePast && query.includePast !== "all") {
    filter.dateTime = { $gte: new Date() };
  }

  if (query.q && query.q.trim()) {
    const pattern = new RegExp(escapeRegex(query.q.trim()), "i");
    filter.$or = [
      { name: pattern },
      { venue: pattern },
      { category: pattern },
      { eventCode: pattern },
    ];
  }

  if (query.name && query.name.trim()) {
    filter.name = new RegExp(escapeRegex(query.name.trim()), "i");
  }

  if (query.venue && query.venue.trim()) {
    filter.venue = new RegExp(escapeRegex(query.venue.trim()), "i");
  }

  if (query.category && query.category.trim() && query.category.toLowerCase() !== "all") {
    filter.category = query.category.trim().toLowerCase();
  }

  if (query.startDate || query.endDate) {
    filter.dateTime = filter.dateTime || {};
    if (query.startDate) {
      const start = new Date(query.startDate);
      if (!Number.isNaN(start.getTime())) {
        const currentMin = filter.dateTime.$gte;
        filter.dateTime.$gte = currentMin && currentMin > start ? currentMin : start;
      }
    }
    if (query.endDate) {
      const end = new Date(query.endDate);
      if (!Number.isNaN(end.getTime())) {
        // If date-only string YYYY-MM-DD was provided, include entire day
        if (/^\d{4}-\d{2}-\d{2}$/.test(query.endDate.trim())) {
          end.setUTCHours(23, 59, 59, 999);
        }
        filter.dateTime.$lte = end;
      }
    }
  }

  if (query.minPrice !== undefined && query.minPrice !== "") {
    const min = Number(query.minPrice);
    if (!Number.isNaN(min)) {
      filter.ticketPrice = { ...(filter.ticketPrice || {}), $gte: min };
    }
  }

  if (query.maxPrice !== undefined && query.maxPrice !== "") {
    const max = Number(query.maxPrice);
    if (!Number.isNaN(max)) {
      filter.ticketPrice = { ...(filter.ticketPrice || {}), $lte: max };
    }
  }

  return filter;
}

async function createEvent(req, res) {
  const normalizedCode = req.body.eventCode.trim().toUpperCase();
  const existing = await Event.findOne({ eventCode: normalizedCode });
  if (existing) {
    return res.status(409).json({
      success: false,
      message: `Event code "${normalizedCode}" already exists`,
    });
  }

  const event = await Event.create({
    eventCode: normalizedCode,
    name: req.body.name,
    venue: req.body.venue,
    category: req.body.category.trim().toLowerCase(),
    dateTime: req.body.dateTime,
    ticketPrice: Number(req.body.ticketPrice),
    availableSeats: Number(req.body.availableSeats),
    description: req.body.description || "",
    imageUrl: req.body.imageUrl || "",
    createdBy: req.user._id,
  });

  return res.status(201).json({
    success: true,
    event,
  });
}

async function getEvents(req, res) {
  const isAdmin = req.user?.role === "admin";
  const includePast = req.query.includePast === "true" && isAdmin;
  const filter = includePast ? {} : { dateTime: { $gte: new Date() } };

  const events = await Event.find(filter).sort({ dateTime: 1 });
  return res.status(200).json({
    success: true,
    count: events.length,
    events,
  });
}

async function searchEvents(req, res) {
  const isAdmin = req.user?.role === "admin";
  const filter = buildSearchFilter(req.query, isAdmin);
  const events = await Event.find(filter).sort({ dateTime: 1 });

  return res.status(200).json({
    success: true,
    count: events.length,
    events,
  });
}

async function getEventById(req, res) {
  const event = await Event.findById(req.params.id);
  if (!event) {
    return res.status(404).json({
      success: false,
      message: "Event not found",
    });
  }

  return res.status(200).json({
    success: true,
    event,
  });
}

async function updateEvent(req, res) {
  const event = await Event.findById(req.params.id);
  if (!event) {
    return res.status(404).json({
      success: false,
      message: "Event not found",
    });
  }

  if (req.body.eventCode !== undefined) {
    const normalizedCode = req.body.eventCode.trim().toUpperCase();
    const duplicate = await Event.findOne({
      eventCode: normalizedCode,
      _id: { $ne: event._id },
    });
    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: `Event code "${normalizedCode}" already exists`,
      });
    }
    event.eventCode = normalizedCode;
  }

  const updatableFields = [
    "name",
    "venue",
    "category",
    "dateTime",
    "ticketPrice",
    "availableSeats",
    "description",
    "imageUrl",
  ];

  for (const field of updatableFields) {
    if (req.body[field] !== undefined) {
      event[field] =
        field === "category"
          ? String(req.body[field]).trim().toLowerCase()
          : req.body[field];
    }
  }

  await event.save();

  return res.status(200).json({
    success: true,
    event,
  });
}

async function deleteEvent(req, res) {
  const event = await Event.findByIdAndDelete(req.params.id);
  if (!event) {
    return res.status(404).json({
      success: false,
      message: "Event not found",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Event deleted successfully",
  });
}

async function addSeats(req, res) {
  const seatsToAdd = Number(req.body.seats);
  const event = await Event.findByIdAndUpdate(
    req.params.id,
    { $inc: { availableSeats: seatsToAdd } },
    { returnDocument: "after", runValidators: true }
  );

  if (!event) {
    return res.status(404).json({
      success: false,
      message: "Event not found",
    });
  }

  return res.status(200).json({
    success: true,
    event,
  });
}

module.exports = {
  createEvent,
  getEvents,
  searchEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  addSeats,
};
