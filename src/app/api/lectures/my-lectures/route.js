import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import Lecture from "@/models/Lecture";

export async function GET(request) {
  const user = requireAuth(request);
  if (!user || user.role !== "instructor") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDb();
  const lectures = await Lecture.find({ instructorId: user.id })
    .populate("courseId", "name level")
    .sort({ lectureDate: -1 });

  return NextResponse.json({ lectures });
}
