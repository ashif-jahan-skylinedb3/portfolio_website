import { HeroSection } from "../components/HeroSection";
import { Projects } from "../components/Projects";

export const HomePage = () => {
  return (
    <main>
      <HeroSection />
      <Projects featured />
    </main>
  );
};
