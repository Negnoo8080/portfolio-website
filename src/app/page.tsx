import { About } from "@/components/About";
import { AiAutomation } from "@/components/AiAutomation";
import { Contact } from "@/components/Contact";
import { Dashboard } from "@/components/Dashboard";
import { Experience } from "@/components/Experience";
import { Hero } from "@/components/Hero";
import { Nav } from "@/components/Nav";
import { Projects } from "@/components/Projects";
import { Stage } from "@/components/Stage";

export default function Home() {
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Stage />
      <Nav />
      <main id="main" tabIndex={-1}>
        <Hero />
        <About />
        <Experience />
        <AiAutomation />
        <Projects />
        <Dashboard />
        <Contact />
      </main>
    </>
  );
}
