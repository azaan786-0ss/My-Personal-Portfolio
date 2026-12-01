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
    <div
      className="relative mx-auto w-full will-change-[width]"
      style={{
        width: "min(100%, calc(896px + 360px * var(--p, 0)))",
      }}
    >
      {/* iMac-Style Unibody Monitor Frame (No Brand Logo) */}
      <div className="relative flex flex-col rounded-[22px] sm:rounded-[26px] bg-pine-teal p-2 pb-0 shadow-2xl sm:p-2.5 sm:pb-0">
        {/* Subtle Top Bezel Webcam Indicator */}
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-[3px] sm:top-[4px] h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-dry-sage/50"
        />

        {/* Inner Display Glass Panel */}
        <div
          className="flex flex-col rounded-[15px] sm:rounded-[18px] bg-screen-bg"
          style={{
            padding: "calc(16px + 12px * var(--p, 0))",
          }}
        >
          {/* Screen Top Status Bar */}
          <div className="mb-2.5 flex items-center justify-between border-b border-dry-sage/35 pb-2 font-mono text-xs shrink-0">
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

          {/* Screen Body Viewport - Smoothly maximizes on scroll while locked across tab switches */}
          <div
            className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-4 md:gap-5 items-stretch"
            style={{
              height:
                "calc(clamp(270px, 38dvh, 350px) + 32dvh * var(--p, 0))",
            }}
          >
          {/* Main Display Area */}
          <div className="h-full min-w-0 overflow-hidden">
            {/* VIEW 1: OVERVIEW (PORTRAIT + BIO + WHAT I DO + STATS) */}
            {activeTab === "overview" && (
              <div
                className="h-full overflow-y-auto pr-1 custom-scrollbar flex flex-col justify-center animate-fadeIn"
                style={{
                  gap: "calc(10px + 16px * var(--p, 0))",
                }}
              >
                {/* Top Row: Portrait + Bio & CTAs */}
                <div className="grid grid-cols-1 items-center gap-4 sm:gap-6 md:grid-cols-[140px_1fr] lg:grid-cols-[160px_1fr]">
                  {/* Left: Original Portrait with Dry Sage Backdrop */}
                  <div className="relative mx-auto flex items-center justify-center">
                    <div
                      aria-hidden="true"
                      className="absolute -inset-2 rounded-[42%_58%_60%_40%/46%_44%_56%_54%] bg-dry-sage/45"
                    />
                    <div className="relative h-24 w-24 overflow-hidden rounded-full border-4 border-screen-bg bg-dust-grey shadow-md sm:h-28 sm:w-28 lg:h-32 lg:w-32">
                      <img
                        src={personal.avatarUrl}
                        alt={personal.name}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div
                      aria-hidden="true"
                      className="absolute bottom-0.5 right-0.5 flex h-7 w-7 items-center justify-center rounded-lg border border-dry-sage/40 bg-screen-bg text-pine-teal shadow-sm sm:h-8 sm:w-8"
                    >
                      <Code2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    </div>
                  </div>

                  {/* Center: Bio & CTAs */}
                  <div className="text-center md:text-left">
                    <p className="text-xs font-medium text-hunter-green">
                      {personal.greeting}
                    </p>

                    <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-pine-teal sm:text-3xl">
                      {personal.name}
                    </h1>

                    <p className="mt-0.5 font-mono text-xs font-medium text-fern sm:text-base">
                      &#123; {personal.role} &#125;
                    </p>

                    <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-pine-teal/80 sm:text-sm">
                      {personal.bio}
                    </p>

                    {/* Primary & Secondary CTAs */}
                    <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2 md:justify-start">
                      <a
                        href={personal.resumeUrl}
                        download
                        className="inline-flex items-center gap-1.5 rounded-full bg-fern px-4 py-1.5 text-xs font-medium text-screen-bg transition-colors duration-150 hover:bg-hunter-green focus:outline-none focus-visible:ring-2 focus-visible:ring-pine-teal sm:px-4 sm:py-2"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download Resume
                      </a>

                      <button
                        type="button"
                        onClick={() => setActiveTab("about")}
                        className="inline-flex items-center gap-1.5 rounded-full border border-pine-teal px-4 py-1.5 text-xs font-medium text-pine-teal transition-colors duration-150 hover:bg-pine-teal hover:text-screen-bg focus:outline-none focus-visible:ring-2 focus-visible:ring-pine-teal sm:px-4 sm:py-2"
                      >
                        About Me Story
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Middle Row: "What I Do" (Card-Free & Pill-Free) */}
                <div className="border-t border-dry-sage/35 pt-2.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider text-hunter-green">
                    <Sparkles className="h-3.5 w-3.5 text-fern" />
                    <span>What I Do</span>
                  </div>
                  <div className="mt-1.5 grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-2">
                    {whatIDo.map((tag, idx) => (
                      <div
                        key={idx}
                        className="inline-flex items-center gap-2 font-mono text-xs font-medium text-pine-teal"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-fern shrink-0" />
                        <span>{tag}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom Row: Clean Card-Free Stats (Directly connected, no large empty gap) */}
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:divide-x sm:divide-dry-sage/35 border-t border-dry-sage/35 pt-2.5">
                  {stats.map((stat, idx) => (
                    <div
                      key={idx}
                      className={`flex flex-col ${idx !== 0 ? "sm:pl-4" : ""}`}
                    >
                      <span className="font-mono text-xl sm:text-2xl font-bold tracking-tight text-pine-teal">
                        {stat.value}
                      </span>
                      <p className="mt-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-hunter-green/85 leading-snug">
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

                {/* 2. Closing Line with Buttons */}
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
        <div className="mt-2.5 flex md:hidden justify-center border-t border-dry-sage/35 pt-2">
          <SocialRail
            socials={socials}
            activeTab={activeTab}
            onSelectTab={setActiveTab}
          />
        </div>

          {/* Minimal Keyboard Input Readout */}
          <div className="mt-2.5 flex items-center justify-between border-t border-dry-sage/35 pt-2 font-mono text-xs text-pine-teal/70 shrink-0">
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

        {/* Signature iMac Lower Chin (Clean, No Brand Logo) */}
        <div
          aria-hidden="true"
          className="flex h-7 items-center justify-end px-4 sm:h-8"
        >
          <span className="h-1 w-1 rounded-full bg-dry-sage/45" />
        </div>
      </div>

      {/* iMac Tapered Stand Neck, Flat Foot & Soft Shadow (Recedes gently on focus) */}
      <div
        className="mx-auto flex flex-col items-center origin-top will-change-transform"
        style={{
          opacity: "clamp(0, calc(1 - var(--p, 0) * 1.4), 1)",
          transform: "scaleY(calc(1 - var(--p, 0) * 0.7))",
          marginBottom: "calc(-42px * var(--p, 0))",
        }}
      >
        <div
          className="h-7 w-28 bg-gradient-to-b from-pine-teal via-hunter-green to-pine-teal sm:h-8 sm:w-32"
          style={{ clipPath: "polygon(14% 0%, 86% 0%, 100% 100%, 0% 100%)" }}
        />
        <div className="h-1.5 w-44 rounded-full border-t border-dry-sage/40 bg-pine-teal shadow-sm sm:w-48" />
        <div className="mt-0.5 h-2 w-52 rounded-full bg-pine-teal/20 blur-[2px]" />
      </div>
    </div>
  );
}
