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
import { getRole, getToken } from "@/lib/client-auth";

export default function InstructorsPage() {
  const router = useRouter();
  const [instructors, setInstructors] = useState([]);
  const [lectures, setLectures] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const role = getRole();
    const token = getToken();
    if (!token || role !== "admin") {
      router.push("/login");
      return;
    }

    const load = async () => {
      try {
        const [instructorsRes, lecturesRes] = await Promise.all([
          fetch("/api/instructors", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("/api/lectures", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);
        const instructorsData = await instructorsRes.json();
        const lecturesData = await lecturesRes.json();
        if (!instructorsRes.ok) {
          throw new Error(instructorsData.error || "Failed to load instructors");
        }
        if (!lecturesRes.ok) {
          throw new Error(lecturesData.error || "Failed to load lectures");
        }
        setInstructors(instructorsData.instructors || []);
        setLectures(lecturesData.lectures || []);
      } catch (error) {
        toast.error(error.message);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [router]);

  const handleDeleteInstructor = async (id) => {
    const token = getToken();
    if (!token) return;

    try {
      const res = await fetch(`/api/instructors/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete instructor");
      setInstructors((prev) => prev.filter((item) => item._id !== id));
      setLectures((prev) => prev.filter((item) => item.instructorId?._id !== id));
      toast.success("Instructor deleted");
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleDeleteLecture = async (id) => {
    const token = getToken();
    if (!token) return;

    try {
      const res = await fetch(`/api/lectures/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete lecture");
      setLectures((prev) => prev.filter((item) => item._id !== id));
      toast.success("Lecture deleted");
    } catch (error) {
      toast.error(error.message);
    }
  };

  const lecturesByInstructor = lectures.reduce((acc, lecture) => {
    const id = lecture.instructorId?._id;
    if (!id) return acc;
    if (!acc[id]) acc[id] = [];
    acc[id].push(lecture);
    return acc;
  }, {});

  return (
    <div className="min-h-screen px-4 py-10 md:px-10">
      <div className="mx-auto w-full max-w-5xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-zinc-400">Admin</p>
            <h1 className="text-3xl font-semibold">Instructors</h1>
          </div>
          <Button variant="outline" onClick={() => router.push("/admin")}>
            Back
          </Button>
        </div>

        <Card className="bg-zinc-900/70 border-zinc-800">
          <CardHeader>
            <CardTitle>Instructors & lectures</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-sm text-zinc-400">Loading...</p>
            ) : instructors.length === 0 ? (
              <p className="text-sm text-zinc-400">No instructors found.</p>
            ) : (
              <div className="space-y-4">
                {instructors.map((instructor) => {
                  const list = lecturesByInstructor[instructor._id] || [];
                  return (
                    <div
                      key={instructor._id}
                      className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-base font-semibold">{instructor.name}</p>
                          <p className="text-sm text-zinc-400">{instructor.email}</p>
                        </div>
                        <Button
                          variant="outline"
                          onClick={() => handleDeleteInstructor(instructor._id)}
                        >
                          Delete instructor
                        </Button>
                      </div>
                      <div className="mt-4 space-y-2">
                        {list.length === 0 ? (
                          <p className="text-sm text-zinc-400">No lectures assigned.</p>
                        ) : (
                          list.map((lecture) => (
                            <div
                              key={lecture._id}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-zinc-800 bg-zinc-900/50 px-3 py-2"
                            >
                              <div className="text-sm">
                                <span className="font-medium">{lecture.courseId?.name}</span>
                                <span className="text-zinc-400">
                                  {" "}- {lecture.batchName} - {new Date(lecture.lectureDate).toLocaleDateString()}
                                </span>
                              </div>
                              <Button
                                variant="ghost"
                                onClick={() => handleDeleteLecture(lecture._id)}
                              >
                                Delete lecture
                              </Button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
