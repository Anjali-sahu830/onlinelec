"use client"

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { clearAuth, getName, getRole, getToken } from "@/lib/client-auth";

export default function InstructorDashboard() {
  const router = useRouter();
  const [lectures, setLectures] = useState([]);
  const [loading, setLoading] = useState(true);
  const name = getName() || "Instructor";

  useEffect(() => {
    const role = getRole();
    const token = getToken();
    if (!token || role !== "instructor") {
      router.push("/login");
      return;
    }

    const load = async () => {
      try {
        const res = await fetch("/api/lectures/my-lectures", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load lectures");
        setLectures(data.lectures || []);
      } catch (error) {
        toast.error(error.message);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [router]);

  const handleLogout = () => {
    clearAuth();
    router.push("/login");
  };

  return (
    <div className="min-h-screen px-4 py-10 md:px-10">
      <div className="mx-auto w-full max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-zinc-400">Welcome</p>
            <h1 className="text-3xl font-semibold">{name}</h1>
          </div>
          <Button variant="outline" onClick={handleLogout}>
            Logout
          </Button>
        </div>

        <Card className="bg-zinc-900/70 border-zinc-800">
          <CardHeader>
            <CardTitle>Your lectures</CardTitle>
            <CardDescription>Upcoming and recent sessions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading ? (
              <p className="text-sm text-zinc-400">Loading...</p>
            ) : lectures.length === 0 ? (
              <p className="text-sm text-zinc-400">No lectures assigned yet.</p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {lectures.map((lecture) => (
                  <div
                    key={lecture._id}
                    className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-4"
                  >
                    <p className="text-sm text-zinc-400">Course</p>
                    <p className="text-lg font-semibold">
                      {lecture.courseId?.name}
                    </p>
                    <p className="mt-3 text-sm text-zinc-400">Batch</p>
                    <p className="text-base">{lecture.batchName}</p>
                    <p className="mt-3 text-sm text-zinc-400">Date</p>
                    <p className="text-base">
                      {new Date(lecture.lectureDate).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
