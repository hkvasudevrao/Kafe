const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Employee = require("../models/Employee");

require("dotenv").config({ path: __dirname + "/../.env" });

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected for seeding.");

    const adminPassword = await bcrypt.hash("Password#123", 10);
    const staffPassword = await bcrypt.hash("Password#123", 10);

    await Employee.deleteMany({});

    await Employee.create([
      {
        E_id: "1",
        Emp_fname: "Admin",
        Emp_lname: "User",
        Emp_email: "admin@admin.com",
        Emp_password: adminPassword,
        is_admin: true,
      },
      {
        E_id: "2",
        Emp_fname: "Staff",
        Emp_lname: "User",
        Emp_email: "staff@staff.com",
        Emp_password: staffPassword,
        is_admin: false,
      },
    ]);

    console.log("Employees seeded successfully.");
    console.log("Admin: admin@admin.com / Password#123");
    console.log("Staff: staff@staff.com / Password#123");

    process.exit();
  } catch (err) {
    console.error("Error seeding employees:", err);
    process.exit(1);
  }
}

seed();
