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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { clearAuth, getName, getRole, getToken } from "@/lib/client-auth";

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState({ courses: 0, instructors: 0, lectures: 0 });
  const [recentLectures, setRecentLectures] = useState([]);
  const [loading, setLoading] = useState(true);
  const name = getName() || "Admin";

  useEffect(() => {
    const role = getRole();
    const token = getToken();
    if (!token || role !== "admin") {
      router.push("/login");
      return;
    }

    const load = async () => {
      try {
        const [coursesRes, instructorsRes, lecturesRes] = await Promise.all([
          fetch("/api/courses", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("/api/instructors", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("/api/lectures", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const coursesData = await coursesRes.json();
        const instructorsData = await instructorsRes.json();
        const lecturesData = await lecturesRes.json();

        setStats({
          courses: coursesData.courses?.length || 0,
          instructors: instructorsData.instructors?.length || 0,
          lectures: lecturesData.lectures?.length || 0,
        });
        setRecentLectures((lecturesData.lectures || []).slice(0, 5));
      } catch (error) {
        toast.error("Failed to load dashboard data");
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
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-zinc-400">Welcome</p>
            <h1 className="text-3xl font-semibold">{name}</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => router.push("/admin/add-course")}
              >Add Course</Button>
            <Button variant="secondary" onClick={() => router.push("/admin/add-batch")}
              >Add Batch</Button>
            <Button variant="secondary" onClick={() => router.push("/admin/add-instructor")}
              >Add Instructor</Button>
            <Button variant="secondary" onClick={() => router.push("/admin/add-lecture")}
              >Assign Lecture</Button>
            <Button variant="outline" onClick={handleLogout}>Logout</Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {[
            { label: "Courses", value: stats.courses },
            { label: "Instructors", value: stats.instructors },
            { label: "Lectures", value: stats.lectures },
          ].map((item) => (
            <Card key={item.label} className="bg-zinc-900/70 border-zinc-800">
              <CardHeader>
                <CardDescription>{item.label}</CardDescription>
                <CardTitle className="text-3xl">{item.value}</CardTitle>
              </CardHeader>
            </Card>
          ))}
        </div>

        <Card className="bg-zinc-900/70 border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent lectures</CardTitle>
              <CardDescription>Latest scheduled sessions</CardDescription>
            </div>
            <Button variant="ghost" onClick={() => router.push("/admin/instructors")}
              >View instructors</Button>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-sm text-zinc-400">Loading...</p>
            ) : recentLectures.length === 0 ? (
              <p className="text-sm text-zinc-400">No lectures scheduled yet.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Course</TableHead>
                    <TableHead>Instructor</TableHead>
                    <TableHead>Batch</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentLectures.map((lecture) => (
                    <TableRow key={lecture._id}>
                      <TableCell>{lecture.courseId?.name}</TableCell>
                      <TableCell>{lecture.instructorId?.name}</TableCell>
                      <TableCell>{lecture.batchName}</TableCell>
                      <TableCell>
                        {new Date(lecture.lectureDate).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
