import SideBar from "@/components/SideBar";
import { Outlet } from "react-router-dom";

export default function Layout() {
  return (
    <main className="min-h-screen bg-base-100 text-base-content">
      <SideBar>
        <Outlet />
      </SideBar>
    </main>
  );
}
