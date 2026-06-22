const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Admin = require("../models/Admin");

require("dotenv").config({ path: __dirname + "/../.env" });

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected for seeding.");

    const adminPassword = await bcrypt.hash("Password#123", 10);

    await Admin.deleteMany({});

    await Admin.create({
      username: "adminuser",
      password: adminPassword,
    });

    console.log("Admin user seeded successfully.");
    console.log("Username: adminuser / Password: Password#123");

    process.exit();
  } catch (err) {
    console.error("Error seeding admins:", err);
    process.exit(1);
  }
}

seed();
