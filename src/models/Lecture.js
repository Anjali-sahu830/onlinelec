import mongoose from "mongoose";

const LectureSchema = new mongoose.Schema(
  {
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    instructorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Instructor",
      required: true,
    },
    batchName: { type: String, required: true },
    lectureDate: { type: Date, required: true },
  },
  { timestamps: true }
);

export default mongoose.models.Lecture ||
  mongoose.model("Lecture", LectureSchema);
