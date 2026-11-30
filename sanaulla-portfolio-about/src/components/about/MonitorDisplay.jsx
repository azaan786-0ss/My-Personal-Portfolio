import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Download,
  Mail,
  Sparkles,
} from "lucide-react";
import { ABOUT_DATA } from "../../data/aboutData";
import SocialRail from "./SocialRail";
import TypewriterParagraphs from "./TypewriterParagraphs";

export default function MonitorDisplay({ lastPressedKey }) {
  const [activeTab, setActiveTab] = useState("overview"); // "overview" | "about"
  const { heading, personal, intro, stats, whatIDo, closing, socials } =
    ABOUT_DATA;

  return (
    <div className="relative mx-auto w-full max-w-6xl xl:max-w-7xl">
      {/* Monitor Outer Bezel (No Navbar) - FIXED DIMENSION BEZEL */}
      <div className="relative flex flex-col rounded-[30px] border-[12px] border-pine-teal bg-screen-bg p-6 shadow-2xl sm:p-8 md:p-10">
        {/* Subtle Webcam Indicator */}
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-[-8px] h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-dry-sage/50"
        />

        {/* Screen Top Status Bar */}
        <div className="mb-4 flex items-center justify-between border-b border-dry-sage/35 pb-3 font-mono text-xs shrink-0">
          <div className="flex items-center gap-2">
            <span className="flex gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-dry-sage/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-fern/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-hunter-green/70" />
            </span>
            <span className="ml-2 font-medium text-pine-teal/80">
              ~/portfolio/{activeTab === "overview" ? "index.tsx" : "about-me.tsx"}
            </span>
          </div>
        </div>

        {/* Screen Body Viewport - FIXED HEIGHT: NEVER SHIFTS OR CHANGES SIZE */}
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-6 md:gap-8 items-stretch h-[490px] sm:h-[510px] md:h-[530px]">
          {/* Main Display Area */}
          <div className="h-full min-w-0 overflow-hidden">
            {/* VIEW 1: OVERVIEW (TIGHT, COHESIVE GROUPING WITH NO GAP) */}
            {activeTab === "overview" && (
              <div className="h-full flex flex-col justify-center gap-5 sm:gap-6 animate-fadeIn">
                {/* Top Row: Portrait + Bio & CTAs */}
                <div className="grid grid-cols-1 items-center gap-5 sm:gap-7 md:grid-cols-[200px_1fr] lg:grid-cols-[220px_1fr]">
                  {/* Left: Original Portrait with Dry Sage Backdrop */}
                  <div className="relative mx-auto flex items-center justify-center">
                    <div
                      aria-hidden="true"
                      className="absolute -inset-3 rounded-[42%_58%_60%_40%/46%_44%_56%_54%] bg-dry-sage/45"
                    />
                    <div className="relative h-40 w-40 overflow-hidden rounded-full border-4 border-screen-bg bg-dust-grey shadow-md sm:h-48 sm:w-48 lg:h-52 lg:w-52">
                      <img
                        src={personal.avatarUrl}
                        alt={personal.name}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div
                      aria-hidden="true"
                      className="absolute bottom-1 right-1 flex h-9 w-9 items-center justify-center rounded-xl border border-dry-sage/40 bg-screen-bg text-pine-teal shadow-sm sm:h-10 sm:w-10"
                    >
                      <Code2 className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                  </div>

                  {/* Center: Bio & CTAs */}
                  <div className="text-center md:text-left">
                    <p className="text-xs font-medium text-hunter-green sm:text-sm">
                      {personal.greeting}
                    </p>

                    <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-pine-teal sm:text-3xl lg:text-4xl">
                      {personal.name}
                    </h1>

                    <p className="mt-1 font-mono text-xs font-medium text-fern sm:text-lg">
                      &#123; {personal.role} &#125;
                    </p>

                    <p className="mt-2 max-w-lg text-xs leading-relaxed text-pine-teal/80 sm:text-sm">
                      {personal.bio}
                    </p>

                    {/* Primary & Secondary CTAs */}
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 md:justify-start">
                      <a
                        href={personal.resumeUrl}
                        download
                        className="inline-flex items-center gap-1.5 rounded-full bg-fern px-4 py-2 text-xs font-medium text-screen-bg transition-colors duration-150 hover:bg-hunter-green focus:outline-none focus-visible:ring-2 focus-visible:ring-pine-teal sm:text-sm sm:px-5 sm:py-2.5"
                      >
                        <Download className="h-4 w-4" />
                        Download Resume
                      </a>

                      <button
                        type="button"
                        onClick={() => setActiveTab("about")}
                        className="inline-flex items-center gap-1.5 rounded-full border border-pine-teal px-4 py-2 text-xs font-medium text-pine-teal transition-colors duration-150 hover:bg-pine-teal hover:text-screen-bg focus:outline-none focus-visible:ring-2 focus-visible:ring-pine-teal sm:text-sm sm:px-5 sm:py-2.5"
                      >
                        About Me Story
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Bottom Row: Clean Card-Free Stats (Directly connected, no large empty gap) */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:divide-x sm:divide-dry-sage/35 border-t border-dry-sage/35 pt-4">
                  {stats.map((stat, idx) => (
                    <div
                      key={idx}
                      className={`flex flex-col ${idx !== 0 ? "sm:pl-4" : ""}`}
                    >
                      <span className="font-mono text-2xl sm:text-3xl font-bold tracking-tight text-pine-teal">
                        {stat.value}
                      </span>
                      <p className="mt-0.5 font-mono text-[10px] sm:text-[11px] font-medium uppercase tracking-wider text-hunter-green/85 leading-snug">
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* VIEW 2: ABOUT ME (WITH TYPING ANIMATION) */}
            {activeTab === "about" && (
              <div className="h-full overflow-y-auto pr-2 custom-scrollbar flex flex-col gap-4 animate-fadeIn">
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dry-sage/35 pb-2.5 shrink-0">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight text-pine-teal sm:text-2xl">
                      {heading.title}
                    </h2>
                    <p className="text-xs font-medium text-fern sm:text-sm">
                      {heading.subtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("overview")}
                    className="font-mono text-xs font-medium text-pine-teal/70 hover:text-fern transition-colors"
                  >
                    ← Back to Overview
                  </button>
                </div>

                {/* 1. Letter-by-Letter Typewriter Paragraphs */}
                <TypewriterParagraphs paragraphs={intro} speed={13} />

                {/* 2. "What I do" Tags */}
                <div className="rounded-2xl border border-dry-sage/40 bg-dust-grey/20 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-mono font-semibold uppercase tracking-wider text-hunter-green">
                    <Sparkles className="h-3.5 w-3.5 text-fern" />
                    <span>What I Do</span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {whatIDo.map((tag, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-dry-sage/60 bg-screen-bg px-3 py-1 font-mono text-xs font-medium text-pine-teal shadow-xs transition-colors hover:border-fern hover:text-fern"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-fern shrink-0" />
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* 3. Closing Line with Buttons */}
                <div className="flex flex-col gap-3 rounded-2xl border border-dry-sage/40 bg-dust-grey/25 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="font-mono text-xs font-semibold text-pine-teal sm:text-sm">
                    {closing.prompt}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={closing.letsTalk.href}
                      className="inline-flex items-center gap-1.5 rounded-full bg-fern px-4 py-1.5 text-xs font-medium text-screen-bg transition-colors duration-150 hover:bg-hunter-green focus:outline-none focus-visible:ring-2 focus-visible:ring-pine-teal"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      {closing.letsTalk.label}
                    </a>

                    <a
                      href={closing.downloadResume.href}
                      download
                      className="inline-flex items-center gap-1.5 rounded-full border border-pine-teal bg-screen-bg px-4 py-1.5 text-xs font-medium text-pine-teal transition-colors duration-150 hover:bg-pine-teal hover:text-screen-bg focus:outline-none focus-visible:ring-2 focus-visible:ring-pine-teal"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {closing.downloadResume.label}
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right: Vertical Option & Social Rail (Desktop) */}
          <div className="hidden md:flex items-center">
            <SocialRail
              socials={socials}
              activeTab={activeTab}
              onSelectTab={setActiveTab}
            />
          </div>
        </div>

        {/* Mobile Option & Social Rail (below content on small screens) */}
        <div className="mt-4 flex md:hidden justify-center border-t border-dry-sage/35 pt-3">
          <SocialRail
            socials={socials}
            activeTab={activeTab}
            onSelectTab={setActiveTab}
          />
        </div>

        {/* Minimal Keyboard Input Readout */}
        <div className="mt-4 flex items-center justify-between border-t border-dry-sage/35 pt-3 font-mono text-xs text-pine-teal/70 shrink-0">
          <span>
            HIGHLIGHTED:{" "}
            <strong className="text-fern">F · R · O · N · T · E · N · D</strong>
          </span>
          <span>
            {lastPressedKey
              ? `KEY PRESSED: [ ${lastPressedKey} ]`
              : "TYPE OR CLICK ANY 3D KEY"}
          </span>
        </div>
      </div>

      {/* Monitor Stand Neck & Shadow */}
      <div className="mx-auto flex flex-col items-center">
        <div className="h-8 w-32 bg-gradient-to-b from-pine-teal to-hunter-green" />
        <div className="h-3 w-56 rounded-full bg-pine-teal/20 blur-[2px]" />
      </div>
    </div>
  );
}
