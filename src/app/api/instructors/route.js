import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDb } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import Instructor from "@/models/Instructor";

export async function GET(request) {
  const user = requireAuth(request);
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDb();
  const instructors = await Instructor.find().select("name email");
  return NextResponse.json({ instructors });
}

export async function POST(request) {
  const user = requireAuth(request);
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { name, email, password } = body || {};
  if (!name || !email || !password) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  await connectDb();
  const exists = await Instructor.findOne({ email: email.toLowerCase() });
  if (exists) {
    return NextResponse.json({ error: "Email already exists" }, { status: 409 });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const instructor = await Instructor.create({
    name,
    email: email.toLowerCase(),
    password: hashedPassword,
  });

  return NextResponse.json({ instructor }, { status: 201 });
}
