import { forwardRef, useState } from "react";
import { CheckCircle2, Code2, Download, Mail } from "lucide-react";
import { ABOUT_DATA } from "../../data/aboutData";
import SocialRail from "./SocialRail";
import TypewriterParagraphs from "./TypewriterParagraphs";

const MonitorDisplay = forwardRef(function MonitorDisplay(
  { lastPressedKey },
  ref
) {
  const [activeTab, setActiveTab] = useState("overview"); // "overview" | "about"
  const [imgError, setImgError] = useState(false);
  const { heading, personal, intro, stats, whatIDo, closing, socials } =
    ABOUT_DATA;

  const initials = personal.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      ref={ref}
      className="relative mx-auto w-full max-w-4xl origin-center will-change-transform"
      style={{
        transform:
          "scale(calc(1 + (var(--max-scale, 1.18) - 1) * var(--p, 0)))",
      }}
    >
      {/* iMac-Style Unibody Monitor Frame (No Brand Logo) */}
      <div className="relative flex flex-col rounded-[22px] sm:rounded-[26px] bg-pine-teal p-2 pb-0 shadow-2xl sm:p-2.5 sm:pb-0">
        {/* Subtle Top Bezel Webcam Indicator */}
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-[3px] sm:top-[4px] h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-dry-sage/50"
        />

        {/* Inner Display Glass Panel - Luminous Daylight Screen with Glass Depth */}
        <div
          className="relative flex flex-col overflow-hidden rounded-[15px] sm:rounded-[18px] bg-[#FAF9F6] p-3.5 sm:p-4"
          style={{
            boxShadow:
              "inset 0 2px 12px rgba(20, 30, 25, 0.12), inset 0 0 0 1px rgba(255, 255, 255, 0.65)",
          }}
        >
          {/* Subtle Anti-Glare Diagonal Glass Reflection Sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10"
            style={{
              background:
                "linear-gradient(125deg, rgba(255, 255, 255, 0.42) 0%, rgba(255, 255, 255, 0.06) 34%, transparent 52%)",
            }}
          />

          {/* Screen Top Status Bar */}
          <div className="relative mb-2.5 flex items-center justify-between border-b border-[#141E19]/10 pb-2 font-mono text-[11px] shrink-0">
            <div className="flex items-center gap-2">
              <span className="flex gap-1.5" aria-hidden="true">
                <span className="h-2 w-2 rounded-full bg-dry-sage/85" />
                <span className="h-2 w-2 rounded-full bg-fern/80" />
                <span className="h-2 w-2 rounded-full bg-hunter-green/85" />
              </span>
              <span className="ml-1.5 font-medium text-[#5B6B62]">
                ~/portfolio/{activeTab === "overview" ? "index.tsx" : "about-me.tsx"}
              </span>
            </div>
          </div>

          {/* Screen Body Viewport - Fixed height locked across tabs, scaled cleanly as part of the whole iMac */}
          <div className="relative grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3 md:gap-5 items-stretch h-[290px] md:h-[clamp(275px,38dvh,340px)]">
            {/* Main Display Area */}
            <div className="h-full min-w-0 overflow-hidden">
              {/* VIEW 1: OVERVIEW */}
              {activeTab === "overview" && (
                <div className="h-full overflow-y-auto pr-1 custom-scrollbar flex flex-col justify-center gap-3.5 animate-fadeIn">
                  {/* Top Row: Portrait + Bio */}
                  <div className="grid grid-cols-1 items-center gap-4 sm:gap-5 md:grid-cols-[116px_1fr] lg:grid-cols-[128px_1fr]">
                    {/* Left: Portrait with Clean Fallback & Organic Backdrop */}
                    <div className="relative mx-auto flex items-center justify-center">
                      <div
                        aria-hidden="true"
                        className="absolute -inset-1.5 rounded-[42%_58%_60%_40%/46%_44%_56%_54%] bg-dry-sage/45"
                      />
                      <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-gradient-to-br from-[#E4E7DE] to-[#CFD6C6] shadow-md sm:h-24 sm:w-24">
                        {!imgError ? (
                          <img
                            src={personal.avatarUrl}
                            alt={personal.name}
                            onError={() => setImgError(true)}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="font-sans text-xl font-bold tracking-tight text-[#141E19] sm:text-2xl">
                            {initials}
                          </span>
                        )}
                      </div>

                      <div
                        aria-hidden="true"
                        className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-fern text-white shadow-sm"
                      >
                        <Code2 className="h-3.5 w-3.5" />
                      </div>
                    </div>

                    {/* Center: High-Contrast Ink Typography */}
                    <div className="text-center md:text-left">
                      <p className="font-sans text-xs font-medium text-fern">
                        {personal.greeting}
                      </p>

                      <h1 className="mt-0.5 font-sans text-xl font-bold tracking-tight text-[#141E19] sm:text-2xl lg:text-[28px]">
                        {personal.name}
                      </h1>

                      <p className="mt-0.5 font-mono text-xs font-medium text-hunter-green sm:text-sm">
                        &#123; {personal.role} &#125;
                      </p>

                      <p className="mt-1.5 max-w-xl font-sans text-xs leading-relaxed text-[#3D4C44] sm:text-[13px]">
                        {personal.bio}
                      </p>
                    </div>
                  </div>

                  {/* Middle Row: "What I Do" (Clean spacing, no redundant horizontal border) */}
                  <div className="pt-0.5">
                    <div className="font-sans text-[10px] font-semibold uppercase tracking-widest text-[#5B6B62]">
                      What I Do
                    </div>
                    <div className="mt-1.5 grid grid-cols-1 gap-x-5 gap-y-1 sm:grid-cols-2">
                      {whatIDo.map((tag, idx) => (
                        <div
                          key={idx}
                          className="inline-flex items-center gap-1.5 font-sans text-xs font-medium text-[#1D2923]"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-fern shrink-0" />
                          <span>{tag}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Bottom Row: Clean Tabular Stats with Hairline Dividers */}
                  <div className="grid grid-cols-2 gap-2.5 border-t border-[#141E19]/10 pt-2.5 sm:grid-cols-4 sm:divide-x sm:divide-[#141E19]/10">
                    {stats.map((stat, idx) => (
                      <div
                        key={idx}
                        className={`flex flex-col ${idx !== 0 ? "sm:pl-3.5" : ""}`}
                      >
                        <span className="font-sans text-lg font-bold tracking-tight tabular-nums text-[#141E19] sm:text-xl">
                          {stat.value}
                        </span>
                        <p className="mt-0.5 font-sans text-[10px] font-medium leading-snug text-[#5B6B62] sm:text-[11px]">
                          {stat.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* VIEW 2: ABOUT ME (WITH TYPING ANIMATION) */}
              {activeTab === "about" && (
                <div className="h-full overflow-y-auto pr-2 custom-scrollbar flex flex-col gap-3.5 animate-fadeIn">
                  {/* Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#141E19]/10 pb-2 shrink-0">
                    <div>
                      <h2 className="font-sans text-lg font-bold tracking-tight text-[#141E19] sm:text-xl">
                        {heading.title}
                      </h2>
                      <p className="font-sans text-xs font-medium text-fern sm:text-[13px]">
                        {heading.subtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab("overview")}
                      className="font-mono text-xs font-medium text-[#5B6B62] hover:text-fern transition-colors"
                    >
                      ← Back to Overview
                    </button>
                  </div>

                  {/* 1. Letter-by-Letter Typewriter Paragraphs */}
                  <TypewriterParagraphs paragraphs={intro} speed={13} />

                  {/* 2. Closing Line with Buttons */}
                  <div className="flex flex-col gap-3 rounded-2xl border border-[#141E19]/10 bg-[#F4F2EC]/80 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="font-sans text-xs font-semibold text-[#141E19] sm:text-sm">
                      {closing.prompt}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={closing.letsTalk.href}
                        className="inline-flex items-center gap-1.5 rounded-full bg-fern px-4 py-1.5 font-sans text-xs font-medium text-[#FAF9F6] transition-colors duration-150 hover:bg-hunter-green focus:outline-none focus-visible:ring-2 focus-visible:ring-pine-teal"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        {closing.letsTalk.label}
                      </a>

                      <a
                        href={closing.downloadResume.href}
                        download
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#141E19]/20 bg-white px-4 py-1.5 font-sans text-xs font-medium text-[#141E19] transition-colors duration-150 hover:border-pine-teal hover:bg-pine-teal hover:text-[#FAF9F6] focus:outline-none focus-visible:ring-2 focus-visible:ring-pine-teal"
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
                resumeUrl={personal.resumeUrl}
                activeTab={activeTab}
                onSelectTab={setActiveTab}
              />
            </div>
          </div>

          {/* Mobile Option & Social Rail (below content on small screens) */}
          <div className="relative mt-2 flex md:hidden justify-center border-t border-[#141E19]/10 pt-2">
            <SocialRail
              socials={socials}
              resumeUrl={personal.resumeUrl}
              activeTab={activeTab}
              onSelectTab={setActiveTab}
            />
          </div>

          {/* Minimal Keyboard Input Readout */}
          <div className="relative mt-2 flex items-center justify-between border-t border-[#141E19]/10 pt-1.5 font-mono text-[10px] text-[#5B6B62] shrink-0 sm:text-[11px]">
            <span>
              HIGHLIGHTED:{" "}
              <strong className="text-hunter-green">
                F · R · O · N · T · E · N · D
              </strong>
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

      {/* iMac Tapered Stand Neck, Flat Foot & Soft Shadow */}
      <div className="mx-auto flex flex-col items-center">
        <div
          className="h-7 w-28 bg-gradient-to-b from-pine-teal via-hunter-green to-pine-teal sm:h-8 sm:w-32"
          style={{ clipPath: "polygon(14% 0%, 86% 0%, 100% 100%, 0% 100%)" }}
        />
        <div className="h-1.5 w-44 rounded-full border-t border-dry-sage/40 bg-pine-teal shadow-sm sm:w-48" />
        <div className="mt-0.5 h-2 w-52 rounded-full bg-pine-teal/20 blur-[2px]" />
      </div>
    </div>
  );
});

export default MonitorDisplay;
