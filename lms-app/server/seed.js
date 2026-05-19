/**
 * SEED SCRIPT
 * Run this command to create demo users and sample courses:
 *
 *   node seed.js
 *
 * Make sure your server/.env is filled before running.
 */

const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

// Load .env from the server folder
dotenv.config({ path: path.join(__dirname, ".env") });

const User = require("./models/User");
const Course = require("./models/Course");

const seed = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in server/.env — please add it first.");
    }

    console.log("Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB successfully.\n");

    // Wipe existing data
    await User.deleteMany({});
    await Course.deleteMany({});
    console.log("Cleared old users and courses.\n");

    // Create admin
    const admin = await User.create({
      name: "Admin User",
      email: "admin@demo.com",
      password: "password123",
      role: "admin",
    });
    console.log("Admin created:   admin@demo.com  /  password123");

    // Create student
    await User.create({
      name: "Student User",
      email: "student@demo.com",
      password: "password123",
      role: "student",
    });
    console.log("Student created: student@demo.com  /  password123\n");

    // Create sample courses
    await Course.insertMany([
      {
        title: "Complete React Developer Course",
        description:
          "Learn React from scratch. Build real-world projects with hooks, context, and modern patterns.",
        category: "Web Development",
        level: "Beginner",
        isPremium: false,
        price: 0,
        instructor: admin._id,
        isPublished: true,
        enrollCount: 42,
        lessons: [
          { title: "Introduction to React", content: "What is React and why use it?", duration: 10, isFree: true, order: 0 },
          { title: "JSX Basics", content: "Writing JSX and rendering components", duration: 15, order: 1 },
          { title: "State and Props", content: "Managing component state", duration: 20, order: 2 },
          { title: "Hooks: useState and useEffect", content: "Modern React hooks", duration: 25, order: 3 },
        ],
      },
      {
        title: "Node.js and Express API Mastery",
        description:
          "Build production-ready REST APIs with Node.js, Express, and MongoDB. Includes authentication and deployment.",
        category: "Web Development",
        level: "Intermediate",
        isPremium: true,
        price: 29.99,
        instructor: admin._id,
        isPublished: true,
        enrollCount: 18,
        lessons: [
          { title: "Node.js Fundamentals", content: "Understanding the Node runtime", duration: 20, isFree: true, order: 0 },
          { title: "Express Setup", content: "Building your first Express server", duration: 15, order: 1 },
          { title: "REST API Design", content: "Routes, controllers, and best practices", duration: 30, order: 2 },
          { title: "JWT Authentication", content: "Securing your API with tokens", duration: 35, order: 3 },
          { title: "MongoDB with Mongoose", content: "Database modeling and queries", duration: 40, order: 4 },
        ],
      },
      {
        title: "Tailwind CSS from Zero to Hero",
        description:
          "Master utility-first CSS. Build beautiful, responsive interfaces without writing custom CSS.",
        category: "Design",
        level: "Beginner",
        isPremium: false,
        price: 0,
        instructor: admin._id,
        isPublished: true,
        enrollCount: 67,
        lessons: [
          { title: "What is Tailwind CSS?", content: "Utility-first approach explained", duration: 8, isFree: true, order: 0 },
          { title: "Setup and Configuration", content: "Installing Tailwind", duration: 12, order: 1 },
          { title: "Core Utilities", content: "Layout, spacing, colors, typography", duration: 25, order: 2 },
          { title: "Responsive Design", content: "Mobile-first breakpoints", duration: 20, order: 3 },
        ],
      },
      {
        title: "Python for Data Science",
        description:
          "Comprehensive data science covering pandas, numpy, matplotlib, and machine learning basics.",
        category: "Data Science",
        level: "Intermediate",
        isPremium: true,
        price: 49.99,
        instructor: admin._id,
        isPublished: true,
        enrollCount: 31,
        lessons: [
          { title: "Python Refresher", content: "Core Python concepts for data science", duration: 20, isFree: true, order: 0 },
          { title: "NumPy Arrays", content: "Numerical computing with NumPy", duration: 30, order: 1 },
          { title: "Pandas DataFrames", content: "Data manipulation and analysis", duration: 45, order: 2 },
          { title: "Data Visualization", content: "Matplotlib and Seaborn charts", duration: 35, order: 3 },
        ],
      },
    ]);

    console.log("4 sample courses created.\n");
    console.log("============================================");
    console.log("  Seeding complete! Login credentials:");
    console.log("  Admin:   admin@demo.com   / password123");
    console.log("  Student: student@demo.com / password123");
    console.log("============================================\n");

    process.exit(0);
  } catch (err) {
    console.error("\nSeed failed:", err.message);
    process.exit(1);
  }
};

seed();
