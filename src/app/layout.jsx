import { AuthProvider } from "@/context/AuthContext";
import "./globals.css";
export const metadata = {
    title: "Campusmate — Sahyadri Integrated Student Campus Assistance Platform",
    description: "One Campus. One Platform. A Connected Community. Academic resources, announcements, deadline reminders, lost & found, smart campus navigation, faculty directory & hostel assistance for Sahyadri College of Engineering and Management.",
};
export default function RootLayout({ children, }) {
    return (<html lang="en">
      <body className="antialiased bg-[#f4f6fa] text-slate-900 overflow-x-hidden" style={{
            fontFamily: 'Inter, "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", Arial, sans-serif',
        }}>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>);
}
