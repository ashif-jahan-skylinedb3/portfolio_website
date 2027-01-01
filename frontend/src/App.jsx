import "./App.css";
import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";
import { AdminLayout } from "./layouts/AdminLayout";
import { HomePage } from "./pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ProjectDetails } from "./pages/ProjectDetails";
import { ProjectsPage } from "./pages/ProjectsPage";
import { Login } from "./pages/admin/Login";
import { ManageProjects } from "./pages/admin/ManageProjects";
import { Settings } from "./pages/admin/Settings";

export default function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <Routes>
      <Route path={"/"} element={<HomePage />} />
      <Route path="/projects" element={<ProjectsPage />} />
      <Route path="/projects/:slug" element={<ProjectDetails />} />
      <Route path="/admin/login" element={<Login />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="projects" replace />} />
        <Route path="projects" element={<ManageProjects />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
