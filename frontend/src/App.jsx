import "./App.css";
import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";
import { Footer } from "./components/Footer";
import { AdminLayout } from "./layouts/AdminLayout";
import { BlogDetails } from "./pages/BlogDetails";
import { BlogPage } from "./pages/BlogPage";
import { HomePage } from "./pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ProjectDetails } from "./pages/ProjectDetails";
import { ProjectsPage } from "./pages/ProjectsPage";
import { Login } from "./pages/admin/Login";
import { ManageHomepage } from "./pages/admin/ManageHomepage";
import { ManageProjects } from "./pages/admin/ManageProjects";
import { Settings } from "./pages/admin/Settings";

// Loaded on demand so the editor never ships to public visitors
const ManageBlogs = lazy(() =>
  import("./pages/admin/ManageBlogs").then((module) => ({ default: module.ManageBlogs })),
);

export default function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Routes>
        <Route path={"/"} element={<HomePage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:slug" element={<ProjectDetails />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:slug" element={<BlogDetails />} />
        <Route path="/admin/login" element={<Login />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="projects" replace />} />
          <Route path="homepage" element={<ManageHomepage />} />
          <Route path="projects" element={<ManageProjects />} />
          <Route
            path="blogs"
            element={
              <Suspense fallback={<p className="status">Loading editor…</p>}>
                <ManageBlogs />
              </Suspense>
            }
          />
          <Route path="settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      {!pathname.startsWith("/admin") && <Footer />}
    </>
  );
}
