const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const Item = require("../models/Item"); // Correct import
const jwt = require("jsonwebtoken");

// @desc    Get sales report for a date range
// @route   GET /api/orders/report?from=YYYY-MM-DD&to=YYYY-MM-DD
// @access  Admin
router.get("/report", async (req, res) => {
  try {
    const { from, to } = req.query;
    if (!from || !to) return res.status(400).json({ message: "Missing from/to date" });
    const fromDate = new Date(from);
    const toDate = new Date(to);
    toDate.setHours(23, 59, 59, 999);

    // Get all orders in range, populate customer details
    const orders = await Order.find({
      Time_in: { $gte: fromDate, $lte: toDate }
    })
      .populate("C_id", "C_fname C_lname C_email")
      .lean();

    // Item sales summary
    const itemSales = {};
    orders.forEach(order => {
      (order.items || []).forEach(item => {
        if (!itemSales[item.It_name]) itemSales[item.It_name] = 0;
        itemSales[item.It_name] += item.qty;
      });
    });

    // Per-hour breakdown (date-hour: {item: qty})
    const perHour = {};
    orders.forEach(order => {
      const d = new Date(order.Time_in);
      const key = d.toISOString().slice(0, 13); // YYYY-MM-DDTHH
      if (!perHour[key]) perHour[key] = {};
      (order.items || []).forEach(item => {
        if (!perHour[key][item.It_name]) perHour[key][item.It_name] = 0;
        perHour[key][item.It_name] += item.qty;
      });
    });

    res.json({
      itemSales,
      perHour,
      orders
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});



// @desc    Get all orders for a specific customer
// @route   GET /api/orders/customer/:id
// @access  Private (customer)
router.get("/customer/:id", async (req, res) => {
  try {
    const orders = await Order.find({ C_id: req.params.id }).sort({ Time_in: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// @desc    Get a single order by ID
// @route   GET /api/orders/:id
// @access  Public (should be protected in production)
router.get("/:id", async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate("C_id");
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// @desc    Get all orders (admin)
// @route   GET /api/orders
// @access  Public (should be protected in production)
router.get("/", async (req, res) => {
  try {
    const orders = await Order.find().populate("C_id");
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Middleware to protect routes
const protect = (req, res, next) => {
  try {
    const token = req.headers.authorization.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.id;
    next();
  } catch (err) {
    res.status(401).json({ message: "Not authorized, token failed" });
  }
};

// @desc    Add a new order
// @route   POST /api/orders
// @access  Private
router.post("/", protect, async (req, res) => {
  const { items } = req.body;
  if (items && items.length === 0) {
    return res.status(400).json({ message: "No order items" });
  }
  try {
    const order = new Order({
      C_id: req.user,
      items,
    });
    const createdOrder = await order.save();
    // Emit newOrder event
    req.app.get("io").emit("newOrder", createdOrder);
    res.status(201).json(createdOrder);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});


// @desc    Update order status
// @route   PATCH /api/orders/:id
// @access  Public (should be protected in production)
router.patch('/:id', async (req, res) => {
  try {
    let { O_status } = req.body;
    // Rename 'Ready' to 'Done' if sent from old clients
    if (O_status === 'Ready') O_status = 'Done';
    const update = { O_status };
    if (O_status === 'Done') update.Time_out = new Date();
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      update,
      { new: true }
    );
    if (!order) return res.status(404).json({ message: 'Order not found' });
    // Emit orderUpdated event
    req.app.get("io").emit("orderUpdated", order);
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;