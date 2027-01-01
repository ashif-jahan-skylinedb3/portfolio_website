import { About } from "../components/About";
import { Blogs } from "../components/Blogs";
import { HeroSection } from "../components/HeroSection";
import { Projects } from "../components/Projects";

export const HomePage = () => {
  return (
    <main>
      <HeroSection />
      <About />
      <Projects featured />
      <Blogs latest />
    </main>
  );
};
