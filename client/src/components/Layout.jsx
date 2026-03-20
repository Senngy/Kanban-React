import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import BoardToolbar from "./BoardToolbar";

export default function Layout() {
  return (
    <div className="h-screen flex flex-col overflow-hidden bg-transparent">
      <Navbar />
      <BoardToolbar />
      <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}

