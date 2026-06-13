import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import Instructor from "../src/models/Instructor.js";
import Course from "../src/models/Course.js";
import Lecture from "../src/models/Lecture.js";

const MONGODB_URI = (process.env.MONGODB_URI ).trim();

if (!MONGODB_URI) {
  throw new Error("MONGODB_URI is missing");
}

const seed = async () => {
  await mongoose.connect(MONGODB_URI);

  await Promise.all([
    Instructor.deleteMany(),
    Course.deleteMany(),
    Lecture.deleteMany(),
  ]);

  const password = await bcrypt.hash("instructor123", 10);

  const instructors = await Instructor.insertMany([
    { name: "Aniket", email: "aniket@gmail.com", password },
    { name: "Sneha Verma", email: "sneha@gmail.com", password },
  ]);

  const courses = await Course.insertMany([
    {
      name: "Web Dev",
      level: "Beginner",
      description: "HTML, CSS, and JavaScript fundamentals",
      image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c",
      batches: ["Morning Batch A", "Evening Batch"],
    },
    {
      name: "React Essentials",
      level: "Intermediate",
      description: "Component-driven UI and state basics",
      image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c",
      batches: ["Weekend Batch"],
    },
  ]);

  const lectureDate = new Date();
  lectureDate.setDate(lectureDate.getDate() + 1);

  await Lecture.create({
    courseId: courses[0]._id,
    instructorId: instructors[0]._id,
    batchName: "Morning Batch A",
    lectureDate,
  });

  await mongoose.connection.close();
};

seed()
  .then(() => {
    console.log("Seed completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
