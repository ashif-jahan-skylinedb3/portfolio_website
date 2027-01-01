import { Blogs } from "../components/Blogs";
import { Navbar } from "../components/Navbar";

export const BlogPage = () => {
  return (
    <main className="page">
      <title>Articles — Ashif Jahan</title>
      <Navbar />
      <Blogs />
    </main>
  );
};
