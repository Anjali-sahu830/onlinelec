import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

export const metadata = {
  title: "Online Lecture Scheduling",
  description: "Simple lecture scheduling for admins and instructors",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-zinc-950 text-zinc-100 antialiased">
        {children}
        <Toaster richColors />
      </body>
    </html>
  );
}
