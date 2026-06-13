"use client"

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getRole, getToken } from "@/lib/client-auth";

export default function AddLecturePage() {
  const router = useRouter();
  const [courses, setCourses] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [courseId, setCourseId] = useState("");
  const [instructorId, setInstructorId] = useState("");
  const [batchName, setBatchName] = useState("");
  const [lectureDate, setLectureDate] = useState("");
  const [loading, setLoading] = useState(false);
  const selectedCourse = courses.find((course) => course._id === courseId);

  useEffect(() => {
    const role = getRole();
    const token = getToken();
    if (!token || role !== "admin") {
      router.push("/login");
      return;
    }

    const load = async () => {
      try {
        const [coursesRes, instructorsRes] = await Promise.all([
          fetch("/api/courses", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("/api/instructors", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);
        const coursesData = await coursesRes.json();
        const instructorsData = await instructorsRes.json();
        setCourses(coursesData.courses || []);
        setInstructors(instructorsData.instructors || []);
      } catch (error) {
        toast.error("Failed to load options");
      }
    };

    load();
  }, [router]);

  useEffect(() => {
    setBatchName("");
  }, [courseId]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const token = getToken();
    if (!token) return;

    if (!courseId || !instructorId || !batchName || !lectureDate) {
      toast.error("Select all fields");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/lectures", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          courseId,
          instructorId,
          batchName,
          lectureDate: lectureDate,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to assign lecture");

      toast.success("Lecture scheduled");
      setCourseId("");
      setInstructorId("");
      setBatchName("");
      setLectureDate("");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen px-4 py-10 md:px-10">
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-zinc-400">Admin</p>
            <h1 className="text-3xl font-semibold">Assign lecture</h1>
          </div>
          <Button variant="outline" onClick={() => router.push("/admin")}>
            Back
          </Button>
        </div>

        <Card className="bg-zinc-900/70 border-zinc-800">
          <CardHeader>
            <CardTitle>Lecture details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm text-zinc-300">Course</label>
                <select
                  value={courseId}
                  onChange={(event) => setCourseId(event.target.value)}
                  className="h-8 w-full rounded-lg border border-input bg-zinc-950/60 px-2.5 text-sm text-zinc-100 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <option value="">Select a course</option>
                  {courses.map((course) => (
                    <option key={course._id} value={course._id}>
                      {course.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm text-zinc-300">Instructor</label>
                <select
                  value={instructorId}
                  onChange={(event) => setInstructorId(event.target.value)}
                  className="h-8 w-full rounded-lg border border-input bg-zinc-950/60 px-2.5 text-sm text-zinc-100 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <option value="">Select an instructor</option>
                  {instructors.map((instructor) => (
                    <option key={instructor._id} value={instructor._id}>
                      {instructor.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm text-zinc-300">Batch name</label>
                <select
                  value={batchName}
                  onChange={(event) => setBatchName(event.target.value)}
                  className="h-8 w-full rounded-lg border border-input bg-zinc-950/60 px-2.5 text-sm text-zinc-100 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <option value="">Select batch</option>
                  {(selectedCourse?.batches || []).map((batch) => (
                    <option key={batch} value={batch}>
                      {batch}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm text-zinc-300">Date</label>
                <Input
                  type="date"
                  value={lectureDate}
                  onChange={(event) => setLectureDate(event.target.value)}
                  className="bg-zinc-950/60"
                />
              </div>
              <Button type="submit" disabled={loading}>
                {loading ? "Scheduling..." : "Assign lecture"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
