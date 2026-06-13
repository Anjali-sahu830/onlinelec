import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import Course from "@/models/Course";

export async function GET(request) {
  const user = requireAuth(request);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDb();
  const courses = await Course.find().sort({ createdAt: -1 });
  return NextResponse.json({ courses });
}

export async function POST(request) {
  const user = requireAuth(request);
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { name, level, description, image } = body || {};

  if (!name || !level || !description || !image) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  await connectDb();
  const course = await Course.create({ name, level, description, image });
  return NextResponse.json({ course }, { status: 201 });
}
