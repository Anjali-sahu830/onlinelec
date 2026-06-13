import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import Lecture from "@/models/Lecture";
import Course from "@/models/Course";

export async function GET(request) {
  const user = requireAuth(request);
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDb();
  const lectures = await Lecture.find()
    .populate("courseId", "name level")
    .populate("instructorId", "name email")
    .sort({ lectureDate: -1 });

  return NextResponse.json({ lectures });
}

export async function POST(request) {
  const user = requireAuth(request);
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { courseId, instructorId, lectureDate, batchName } = body || {};

  if (!courseId || !instructorId || !lectureDate || !batchName) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  await connectDb();
  const course = await Course.findById(courseId);
  if (!course) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  if (!course.batches.includes(batchName)) {
    return NextResponse.json(
      { error: "Batch not found for this course" },
      { status: 400 }
    );
  }

  const date = new Date(lectureDate);
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);

  const existingLecture = await Lecture.findOne({
    instructorId,
    lectureDate: { $gte: start, $lte: end },
  });

  if (existingLecture) {
    return NextResponse.json(
      { error: "Instructor already has a lecture on this date" },
      { status: 409 }
    );
  }

  const lecture = await Lecture.create({
    courseId,
    instructorId,
    batchName,
    lectureDate: date,
  });

  return NextResponse.json({ lecture }, { status: 201 });
}
