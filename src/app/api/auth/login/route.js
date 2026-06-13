import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDb } from "@/lib/db";
import { signToken } from "@/lib/auth";
import Instructor from "@/models/Instructor";

const ADMIN_EMAIL = "admin@gmail.com";
const ADMIN_PASSWORD = "admin123";

export async function POST(request) {
  const body = await request.json();
  const { role, email, password } = body || {};
  const cleanEmail = (email || "").trim().toLowerCase();

  if (!role || !cleanEmail || !password) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  if (role === "admin") {
    if (cleanEmail !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const token = signToken({ role: "admin", email: cleanEmail });
    return NextResponse.json({ token, role: "admin", name: "Admin" });
  }

  if (role !== "instructor") {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }

  await connectDb();
  const instructor = await Instructor.findOne({ email: cleanEmail });

  if (!instructor) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const isMatch = await bcrypt.compare(password, instructor.password);
  if (!isMatch) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const token = signToken({
    role: "instructor",
    id: instructor._id.toString(),
    email: instructor.email,
    name: instructor.name,
  });

  return NextResponse.json({
    token,
    role: "instructor",
    name: instructor.name,
  });
}
