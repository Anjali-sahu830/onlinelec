import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import Course from "@/models/Course";

export async function POST(request, { params }) {
  const user = requireAuth(request);
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { batchName } = body || {};
  if (!batchName) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  await connectDb();
  const course = await Course.findById(params.id);
  if (!course) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  const name = batchName.trim();
  if (!name) {
    return NextResponse.json({ error: "Invalid batch name" }, { status: 400 });
  }

  if (course.batches.includes(name)) {
    return NextResponse.json({ error: "Batch already exists" }, { status: 409 });
  }

  course.batches.push(name);
  await course.save();

  return NextResponse.json({ course });
}
