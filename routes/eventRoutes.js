const express = require("express");
const router = express.Router();
const Event = require("../models/Event");
const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// CREATE EVENT (Organizer only)
router.post(
  "/create",
  protect,
  authorizeRoles("organizer"),
  async (req, res) => {
    try {
      const { title, description, category, date, time, venue, capacity } =
        req.body;

      const event = await Event.create({
        title,
        description,
        category,
        date,
        time,
        venue,
        capacity,
        organizer: req.user.id,
      });

      res.status(201).json(event);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

// GET ALL EVENTS (public)
router.get("/", async (req, res) => {
  try {
    const events = await Event.find().populate("organizer", "name email");
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// REGISTER FOR EVENT
router.post("/:id/register", protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // ❌ Prevent duplicate registration
    if (event.attendees.includes(req.user.id)) {
      return res.status(400).json({ message: "Already registered" });
    }

    // ❌ Check capacity
    if (event.attendees.length >= event.capacity) {
      return res.status(400).json({ message: "Event full" });
    }

    event.attendees.push(req.user.id);
    await event.save();

    res.json({ message: "Registered successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET ATTENDEES (Organizer)
router.get("/:id/attendees", protect, authorizeRoles("organizer"), async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate("attendees", "name email");

    res.json(event.attendees);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;