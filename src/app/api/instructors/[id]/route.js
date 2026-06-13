import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import Instructor from "@/models/Instructor";
import Lecture from "@/models/Lecture";

export async function DELETE(request, { params }) {
  const user = requireAuth(request);
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDb();
  const instructor = await Instructor.findByIdAndDelete(params.id);
  if (!instructor) {
    return NextResponse.json({ error: "Instructor not found" }, { status: 404 });
  }

  await Lecture.deleteMany({ instructorId: params.id });
  return NextResponse.json({ success: true });
}
