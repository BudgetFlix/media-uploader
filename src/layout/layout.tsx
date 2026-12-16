import SideBar from "@/components/SideBar";
import UploadStatus from "@/components/UploadStatus";
import { Outlet } from "react-router-dom";

export default function Layout() {
  return (
    <div className="min-h-screen bg-base-200 text-base-content">
      <SideBar>
        <UploadStatus />
        <Outlet />
      </SideBar>
    </div>
  );
}
