import UploadForm from "./pages/MovieForm";
import Jobs from "./pages/Jobs";
import Layout from "./layout/layout";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { UploadProvider } from "@/context/UploadContext";

function App() {
  return (
    <BrowserRouter>
      <UploadProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<UploadForm />} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </UploadProvider>
    </BrowserRouter>
  );
}

export default App;
