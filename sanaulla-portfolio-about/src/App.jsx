import AboutSection from "./components/about/AboutSection";
import AboutDetailsSection from "./components/about/AboutDetailsSection";

export default function App() {
  return (
    <main className="min-h-screen w-full bg-dust-grey text-pine-teal">
      {/* Section 1: Interactive Workstation (Monitor + 3D Keyboard) */}
      <AboutSection />

      {/* Section 2: Detailed About Me & Experience Profile */}
      <AboutDetailsSection />
    </main>
  );
}
