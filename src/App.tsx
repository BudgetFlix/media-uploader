import UploadForm from "./pages/MovieForm";
import Layout from "./layout/layout";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { UploadProvider } from "@/context/UploadContext";

function App() {
  return (
    <BrowserRouter>
      <UploadProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<UploadForm />} />
          </Route>
        </Routes>
      </UploadProvider>
    </BrowserRouter>
  );
}

export default App;
