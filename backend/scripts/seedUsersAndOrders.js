require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Admin = require("../models/Admin");
const Customer = require("../models/Customer");
const Order = require("../models/Order");
const Item = require("../models/Item");

const seedUsersAndOrders = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected for seeding Users and Orders");

    // Clear existing
    await Admin.deleteMany({});
    await Customer.deleteMany({});
    await Order.deleteMany({});
    console.log("Cleared existing Admins, Customers, and Orders");

    // 1. Seed Admins
    // Admin schema has a pre('save') hook to hash passwords
    const admin1 = new Admin({ username: "admin", password: "password123" });
    const admin2 = new Admin({ username: "manager", password: "password123" });
    await admin1.save();
    await admin2.save();
    console.log("Seeded 2 Admins");

    // 2. Seed Customers
    // Customer schema doesn't have a pre('save') hook, so hash manually
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("password123", salt);

    const customersData = [
      { C_fname: "John", C_lname: "Doe", C_email: "john@example.com", C_password: hashedPassword },
      { C_fname: "Jane", C_lname: "Smith", C_email: "jane@example.com", C_password: hashedPassword },
      { C_fname: "Alice", C_lname: "Johnson", C_email: "alice@example.com", C_password: hashedPassword },
      { C_fname: "Bob", C_lname: "Brown", C_email: "bob@example.com", C_password: hashedPassword },
      { C_fname: "Charlie", C_lname: "Davis", C_email: "charlie@example.com", C_password: hashedPassword },
    ];
    
    const createdCustomers = await Customer.insertMany(customersData);
    console.log(`Seeded ${createdCustomers.length} Customers`);

    // 3. Seed Orders
    const allItems = await Item.find({});
    if (allItems.length === 0) {
      console.log("No items found. Please run seedData.js first.");
      process.exit(1);
    }

    const statuses = ["Pending", "In-Progress", "Ready", "Completed"];
    const ordersData = [];

    // Create 15 random orders
    for (let i = 0; i < 15; i++) {
      const randomCustomer = createdCustomers[Math.floor(Math.random() * createdCustomers.length)];
      
      // Randomly pick 1 to 3 items for this order
      const orderItemsCount = Math.floor(Math.random() * 3) + 1;
      const orderItems = [];
      
      for (let j = 0; j < orderItemsCount; j++) {
        const randomItem = allItems[Math.floor(Math.random() * allItems.length)];
        orderItems.push({
          id: randomItem._id,
          It_name: randomItem.It_name,
          qty: Math.floor(Math.random() * 3) + 1,
          price: randomItem.Price,
          offer: randomItem.Offer,
          img: randomItem.FaceImage
        });
      }

      const orderStatus = statuses[Math.floor(Math.random() * statuses.length)];
      
      ordersData.push({
        C_id: randomCustomer._id,
        items: orderItems,
        O_status: orderStatus,
        Time_in: new Date(Date.now() - Math.floor(Math.random() * 100000000)), // Random time in the past
      });
    }

    await Order.insertMany(ordersData);
    console.log(`Seeded ${ordersData.length} Orders`);

    process.exit();
  } catch (err) {
    console.error("Error seeding users and orders:", err);
    process.exit(1);
  }
};

seedUsersAndOrders();
