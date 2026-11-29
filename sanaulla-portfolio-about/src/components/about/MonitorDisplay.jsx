import { useState } from "react";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Clock,
  Code2,
  Download,
  Gauge,
  Mail,
  Network,
  Sparkles,
} from "lucide-react";
import { ABOUT_DATA } from "../../data/aboutData";
import SocialRail from "./SocialRail";

const STAT_ICONS = [Clock, Briefcase, Gauge, Network];

export default function MonitorDisplay({ lastPressedKey }) {
  const [activeTab, setActiveTab] = useState("overview"); // "overview" | "about"
  const { heading, personal, intro, stats, whatIDo, closing, socials } =
    ABOUT_DATA;

  return (
    <div className="relative mx-auto w-full max-w-5xl">
      {/* Monitor Outer Bezel (No Navbar) */}
      <div className="relative rounded-[30px] border-[12px] border-pine-teal bg-screen-bg p-7 shadow-2xl sm:p-10 md:p-12">
        {/* Subtle Webcam Indicator */}
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-[-8px] h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-dry-sage/50"
        />

        {/* Screen Top Status & Tab Switcher Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-dry-sage/35 pb-4 font-mono text-xs">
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

          {/* Quick Screen Tabs */}
          <div className="flex items-center gap-1.5 rounded-full border border-dry-sage/50 bg-dust-grey/30 p-1">
            <button
              type="button"
              onClick={() => setActiveTab("overview")}
              className={[
                "rounded-full px-3 py-1 font-mono text-xs font-medium transition-colors duration-150",
                activeTab === "overview"
                  ? "bg-pine-teal text-screen-bg shadow-xs"
                  : "text-pine-teal/80 hover:text-pine-teal",
              ].join(" ")}
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("about")}
              className={[
                "rounded-full px-3 py-1 font-mono text-xs font-medium transition-colors duration-150",
                activeTab === "about"
                  ? "bg-pine-teal text-screen-bg shadow-xs"
                  : "text-pine-teal/80 hover:text-pine-teal",
              ].join(" ")}
            >
              About & Stats
            </button>
          </div>
        </div>

        {/* --- VIEW 1: ORIGINAL MAIN SCREEN (OVERVIEW) --- */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 items-center gap-9 md:grid-cols-[260px_1fr_auto] md:gap-12 animate-fadeIn">
            {/* Left: Original Portrait with Dry Sage Backdrop */}
            <div className="relative mx-auto flex items-center justify-center">
              <div
                aria-hidden="true"
                className="absolute -inset-3.5 rounded-[42%_58%_60%_40%/46%_44%_56%_54%] bg-dry-sage/45"
              />
              <div className="relative h-56 w-56 overflow-hidden rounded-full border-4 border-screen-bg bg-dust-grey shadow-md sm:h-64 sm:w-64">
                <img
                  src={personal.avatarUrl}
                  alt={personal.name}
                  className="h-full w-full object-cover"
                />
              </div>

              <div
                aria-hidden="true"
                className="absolute bottom-2 right-1 flex h-11 w-11 items-center justify-center rounded-xl border border-dry-sage/40 bg-screen-bg text-pine-teal shadow-sm"
              >
                <Code2 className="h-5 w-5" />
              </div>
            </div>

            {/* Center: Bio & CTAs */}
            <div className="text-center md:text-left">
              <p className="text-lg font-medium text-hunter-green sm:text-xl">
                {personal.greeting}
              </p>

              <h1 className="mt-1.5 text-4xl font-bold tracking-tight text-pine-teal sm:text-5xl lg:text-6xl">
                {personal.name}
              </h1>

              <p className="mt-2.5 font-mono text-lg font-medium text-fern sm:text-2xl">
                &#123; {personal.role} &#125;
              </p>

              <p className="mt-4 max-w-lg text-sm leading-relaxed text-pine-teal/80 sm:text-base">
                {personal.bio}
              </p>

              {/* Primary & Secondary CTAs */}
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5 md:justify-start">
                <a
                  href={personal.resumeUrl}
                  download
                  className="inline-flex items-center gap-2 rounded-full bg-fern px-6 py-3 text-sm font-medium text-screen-bg transition-colors duration-200 hover:bg-hunter-green focus:outline-none focus-visible:ring-2 focus-visible:ring-pine-teal focus-visible:ring-offset-2"
                >
                  <Download className="h-4 w-4" />
                  Download Resume
                </a>

                <button
                  type="button"
                  onClick={() => setActiveTab("about")}
                  className="inline-flex items-center gap-2 rounded-full border border-pine-teal px-6 py-3 text-sm font-medium text-pine-teal transition-colors duration-200 hover:bg-pine-teal hover:text-screen-bg focus:outline-none focus-visible:ring-2 focus-visible:ring-pine-teal focus-visible:ring-offset-2"
                >
                  About Me & Stats
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Right: Vertical Option & Social Rail */}
            <SocialRail
              socials={socials}
              activeTab={activeTab}
              onSelectTab={setActiveTab}
            />
          </div>
        )}

        {/* --- VIEW 2: ABOUT ME & STATS SCREEN --- */}
        {activeTab === "about" && (
          <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-[1fr_auto] md:gap-10 animate-fadeIn">
            {/* Main Content Area */}
            <div className="flex flex-col gap-6">
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dry-sage/35 pb-3">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-pine-teal sm:text-3xl">
                    {heading.title}
                  </h2>
                  <p className="mt-1 text-sm font-medium text-fern sm:text-base">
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

              {/* Grid: 3 Paragraphs (Left) + Stat Cards (Right) */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
                {/* 3 Intro Paragraphs */}
                <div className="space-y-3.5 rounded-2xl border border-dry-sage/40 bg-dust-grey/25 p-5 text-sm leading-relaxed text-pine-teal/90 sm:p-6 lg:col-span-7">
                  {intro.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </div>

                {/* 4 Stat Cards in 2x2 Grid (Next to Intro) */}
                <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:col-span-5">
                  {stats.map((stat, idx) => {
                    const Icon = STAT_ICONS[idx % STAT_ICONS.length];
                    return (
                      <div
                        key={idx}
                        className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-dry-sage/50 bg-screen-bg p-4 shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-fern hover:shadow-sm sm:p-5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-2xl font-bold tracking-tight text-pine-teal group-hover:text-fern sm:text-3xl">
                            {stat.value}
                          </span>
                          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-dry-sage/40 bg-dust-grey/30 text-pine-teal group-hover:bg-fern group-hover:text-screen-bg transition-colors duration-150">
                            <Icon className="h-4 w-4" />
                          </div>
                        </div>

                        <p className="mt-3 font-mono text-[11px] font-medium uppercase tracking-wider text-hunter-green/85 sm:text-xs">
                          {stat.label}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* "What I do" Tags */}
              <div className="rounded-2xl border border-dry-sage/40 bg-dust-grey/20 p-4 sm:p-5">
                <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-hunter-green">
                  <Sparkles className="h-4 w-4 text-fern" />
                  <span>What I Do</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {whatIDo.map((tag, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-dry-sage/60 bg-screen-bg px-3 py-1.5 font-mono text-xs font-medium text-pine-teal shadow-xs transition-colors hover:border-fern hover:text-fern"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-fern shrink-0" />
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Closing Line with Buttons */}
              <div className="flex flex-col gap-3 rounded-2xl border border-dry-sage/40 bg-dust-grey/25 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <p className="font-mono text-sm font-semibold text-pine-teal">
                  {closing.prompt}
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={closing.letsTalk.href}
                    className="inline-flex items-center gap-1.5 rounded-full bg-fern px-4 py-2 text-xs font-medium text-screen-bg transition-colors duration-150 hover:bg-hunter-green focus:outline-none focus-visible:ring-2 focus-visible:ring-pine-teal sm:text-sm sm:px-5 sm:py-2.5"
                  >
                    <Mail className="h-4 w-4" />
                    {closing.letsTalk.label}
                  </a>

                  <a
                    href={closing.downloadResume.href}
                    download
                    className="inline-flex items-center gap-1.5 rounded-full border border-pine-teal bg-screen-bg px-4 py-2 text-xs font-medium text-pine-teal transition-colors duration-150 hover:bg-pine-teal hover:text-screen-bg focus:outline-none focus-visible:ring-2 focus-visible:ring-pine-teal sm:text-sm sm:px-5 sm:py-2.5"
                  >
                    <Download className="h-4 w-4" />
                    {closing.downloadResume.label}
                  </a>
                </div>
              </div>
            </div>

            {/* Right: Vertical Option & Social Rail */}
            <SocialRail
              socials={socials}
              activeTab={activeTab}
              onSelectTab={setActiveTab}
            />
          </div>
        )}

        {/* Minimal Keyboard Input Readout */}
        <div className="mt-8 flex items-center justify-between border-t border-dry-sage/35 pt-4 font-mono text-xs text-pine-teal/70">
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
