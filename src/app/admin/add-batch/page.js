"use client"

import { useEffect, useMemo, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getRole, getToken } from "@/lib/client-auth";

function AddBatchContent() {
  const router = useRouter();
  const params = useSearchParams();
  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState("");
  const [batchName, setBatchName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const role = getRole();
    const token = getToken();
    if (!token || role !== "admin") {
      router.push("/login");
      return;
    }

    const courseFromQuery = params.get("courseId") || "";
    setCourseId(courseFromQuery);

    const load = async () => {
      try {
        const res = await fetch("/api/courses", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load courses");
        setCourses(data.courses || []);
      } catch (error) {
        toast.error(error.message);
      }
    };

    load();
  }, [params, router]);

  const selectedCourse = useMemo(
    () => courses.find((course) => course._id === courseId),
    [courses, courseId]
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    const token = getToken();
    if (!token) return;

    if (!courseId || !batchName) {
      toast.error("Select course and batch name");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/courses/${courseId}/batches`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ batchName }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add batch");

      toast.success("Batch added");
      setBatchName("");
      setCourses((prev) =>
        prev.map((course) =>
          course._id === courseId ? data.course : course
        )
      );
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
            <h1 className="text-3xl font-semibold">Add batch</h1>
          </div>
          <Button variant="outline" onClick={() => router.push("/admin")}>Back</Button>
        </div>

        <Card className="bg-zinc-900/70 border-zinc-800">
          <CardHeader>
            <CardTitle>Batch details</CardTitle>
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
                <label className="text-sm text-zinc-300">Batch name</label>
                <Input
                  value={batchName}
                  onChange={(event) => setBatchName(event.target.value)}
                  placeholder="Batch A"
                  className="bg-zinc-950/60"
                />
              </div>
              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : "Add batch"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {selectedCourse && selectedCourse.batches?.length > 0 && (
          <Card className="bg-zinc-900/70 border-zinc-800">
            <CardHeader>
              <CardTitle>Existing batches</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {selectedCourse.batches.map((batch) => (
                  <span
                    key={batch}
                    className="rounded-full border border-zinc-800 bg-zinc-950/60 px-3 py-1 text-xs"
                  >
                    {batch}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

export default function AddBatchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <AddBatchContent />
    </Suspense>
  );
}
