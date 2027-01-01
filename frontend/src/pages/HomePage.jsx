import { Blogs } from "../components/Blogs";
import { HeroSection } from "../components/HeroSection";
import { Projects } from "../components/Projects";

export const HomePage = () => {
  return (
    <main>
      <HeroSection />
      <Projects featured />
      <Blogs latest />
    </main>
  );
};
