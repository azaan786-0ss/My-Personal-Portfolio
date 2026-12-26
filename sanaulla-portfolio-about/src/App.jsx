// Temporarily commented out to run dev-workspace-3d-portfolio
//
// import { useCallback, useState } from "react";
// import AboutSection from "./components/about/AboutSection";
// import GreetingIntro from "./components/about/GreetingIntro";
//
// export default function App() {
//   const [introStage, setIntroStage] = useState("intro"); // "intro" | "revealing" | "done"
//
//   const handleStartReveal = useCallback(() => {
//     setIntroStage("revealing");
//   }, []);
//
//   const handleComplete = useCallback(() => {
//     setIntroStage("done");
//   }, []);
//
//   return (
//     <main className="relative min-h-screen w-full overflow-x-clip bg-dust-grey text-pine-teal">
//       {introStage !== "done" && (
//         <GreetingIntro
//           onStartReveal={handleStartReveal}
//           onComplete={handleComplete}
//         />
//       )}
//
//       <AboutSection
//         isVisible={introStage !== "intro"}
//         isInteractive={introStage === "done"}
//       />
//     </main>
//   );
// }

export default function App() {
  return null;
}
