import { ArrowRight, Code2, Download } from "lucide-react";
import { ABOUT_CONTENT } from "../../data/aboutData";
import SocialRail from "./SocialRail";

export default function MonitorDisplay({ lastPressedKey }) {
  return (
    <div className="relative mx-auto w-full max-w-5xl">
      {/* Monitor Outer Bezel (No Navbar) */}
      <div className="relative rounded-[30px] border-[12px] border-pine-teal bg-screen-bg p-7 shadow-2xl sm:p-11 md:p-14">
        {/* Subtle Webcam Indicator */}
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-[-8px] h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-dry-sage/50"
        />

        {/* Monitor Inner Content */}
        <div className="grid grid-cols-1 items-center gap-9 md:grid-cols-[260px_1fr_auto] md:gap-12">
          {/* Left: Portrait with Dry Sage Backdrop */}
          <div className="relative mx-auto flex items-center justify-center">
            <div
              aria-hidden="true"
              className="absolute -inset-3.5 rounded-[42%_58%_60%_40%/46%_44%_56%_54%] bg-dry-sage/45"
            />
            <div className="relative h-56 w-56 overflow-hidden rounded-full border-4 border-screen-bg bg-dust-grey shadow-md sm:h-64 sm:w-64">
              <img
                src={ABOUT_CONTENT.avatarUrl}
                alt={ABOUT_CONTENT.name}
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
              {ABOUT_CONTENT.greeting}
            </p>

            <h1 className="mt-1.5 text-4xl font-bold tracking-tight text-pine-teal sm:text-5xl lg:text-6xl">
              {ABOUT_CONTENT.name}
            </h1>

            <p className="mt-2.5 font-mono text-lg font-medium text-fern sm:text-2xl">
              &#123; {ABOUT_CONTENT.role} &#125;
            </p>

            <p className="mt-4 max-w-lg text-sm leading-relaxed text-pine-teal/80 sm:text-base">
              {ABOUT_CONTENT.bio}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5 md:justify-start">
              <a
                href={ABOUT_CONTENT.resumeUrl}
                download
                className="inline-flex items-center gap-2 rounded-full bg-fern px-6 py-3 text-sm font-medium text-screen-bg transition-colors duration-200 hover:bg-hunter-green focus:outline-none focus-visible:ring-2 focus-visible:ring-pine-teal focus-visible:ring-offset-2"
              >
                <Download className="h-4 w-4" />
                Download Resume
              </a>

              <a
                href={ABOUT_CONTENT.projectsAnchor}
                className="inline-flex items-center gap-2 rounded-full border border-pine-teal px-6 py-3 text-sm font-medium text-pine-teal transition-colors duration-200 hover:bg-pine-teal hover:text-screen-bg focus:outline-none focus-visible:ring-2 focus-visible:ring-pine-teal focus-visible:ring-offset-2"
              >
                View Projects
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Right: Vertical Social Rail */}
          <SocialRail socials={ABOUT_CONTENT.socials} />
        </div>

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
