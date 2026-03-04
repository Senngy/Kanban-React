import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

export default function Layout() {
  return (
    <div className="h-screen flex flex-col overflow-hidden bg-transparent">
      <Navbar />
      <main className="flex-1 pt-20 flex flex-col min-h-0 overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}
