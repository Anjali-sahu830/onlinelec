"use client"

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getRole, getToken } from "@/lib/client-auth";

export default function AddCoursePage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    level: "",
    description: "",
    image: "",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const role = getRole();
    const token = getToken();
    if (!token || role !== "admin") {
      router.push("/login");
    }
  }, [router]);

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const token = getToken();
    if (!token) return;

    setLoading(true);
    try {
      const res = await fetch("/api/courses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add course");

      toast.success("Course added");
      setForm({ name: "", level: "", description: "", image: "" });
      router.push(`/admin/add-batch?courseId=${data.course._id}`);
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
            <h1 className="text-3xl font-semibold">Add course</h1>
          </div>
          <Button variant="outline" onClick={() => router.push("/admin")}>
            Back
          </Button>
        </div>

        <Card className="bg-zinc-900/70 border-zinc-800">
          <CardHeader>
            <CardTitle>Course details</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-zinc-400">
              You can add batches after the course is saved.
            </p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm text-zinc-300">Name</label>
                <Input
                  value={form.name}
                  onChange={(event) => handleChange("name", event.target.value)}
                  placeholder="Web Development Basics"
                  className="bg-zinc-950/60"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-zinc-300">Level</label>
                <Input
                  value={form.level}
                  onChange={(event) => handleChange("level", event.target.value)}
                  placeholder="Beginner"
                  className="bg-zinc-950/60"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-zinc-300">Description</label>
                <Textarea
                  value={form.description}
                  onChange={(event) => handleChange("description", event.target.value)}
                  placeholder="Short description"
                  className="bg-zinc-950/60"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-zinc-300">Image URL</label>
                <Input
                  value={form.image}
                  onChange={(event) => handleChange("image", event.target.value)}
                  placeholder="https://"
                  className="bg-zinc-950/60"
                />
              </div>
              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : "Add course"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
