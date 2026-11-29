import {
  Briefcase,
  CheckCircle2,
  Clock,
  Code2,
  Download,
  Gauge,
  Github,
  Linkedin,
  Mail,
  Network,
  Sparkles,
} from "lucide-react";
import { ABOUT_DATA } from "../../data/aboutData";

const STAT_ICONS = [Clock, Briefcase, Gauge, Network];

const SOCIAL_ICON_MAP = {
  github: Github,
  linkedin: Linkedin,
  email: Mail,
};

export default function MonitorDisplay({ lastPressedKey }) {
  const { heading, personal, intro, stats, whatIDo, closing, socials } =
    ABOUT_DATA;

  return (
    <div className="relative mx-auto w-full max-w-6xl">
      {/* Monitor Outer Bezel (No Navbar) */}
      <div className="relative rounded-[28px] border-[12px] border-pine-teal bg-screen-bg p-5 shadow-2xl sm:rounded-[36px] sm:border-[16px] sm:p-8 md:p-10 lg:p-12">
        {/* Subtle Webcam Indicator */}
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-[-10px] h-2 w-2 -translate-x-1/2 rounded-full bg-dry-sage/60 ring-2 ring-pine-teal"
        />

        {/* Monitor Screen Top OS Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-dry-sage/35 pb-4 font-mono text-xs">
          <div className="flex items-center gap-2">
            <span className="flex gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-dry-sage/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-fern/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-hunter-green/70" />
            </span>
            <span className="ml-2 font-medium text-pine-teal/80">
              ~/portfolio/about-me.tsx
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-dry-sage/50 bg-dust-grey/30 px-3 py-1 text-xs text-hunter-green">
              <span className="h-1.5 w-1.5 rounded-full bg-fern animate-pulse" />
              Open to Bangalore Roles
            </span>

            {/* Quick Social Links */}
            <div className="ml-2 flex items-center gap-1.5">
              {socials.map(({ id, label, href }) => {
                const Icon = SOCIAL_ICON_MAP[id] || Mail;
                return (
                  <a
                    key={id}
                    href={href}
                    target={id === "email" ? undefined : "_blank"}
                    rel={id === "email" ? undefined : "noreferrer"}
                    aria-label={label}
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-dry-sage/40 bg-screen-bg text-pine-teal transition-all duration-150 hover:bg-fern hover:text-screen-bg"
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Monitor Screen Header */}
        <div className="mb-6 text-left">
          <h1 className="text-3xl font-bold tracking-tight text-pine-teal sm:text-4xl lg:text-5xl">
            {heading.title}
          </h1>
          <p className="mt-1.5 text-base font-medium text-fern sm:text-lg">
            {heading.subtitle}
          </p>
        </div>

        {/* Monitor Main Screen Content: Intro on Left + Stat Cards & Portrait on Right */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: 3 Paragraphs + Tags + Closing CTA (7 cols on lg) */}
          <div className="flex flex-col gap-6 lg:col-span-7">
            {/* 3 Intro Paragraphs */}
            <div className="space-y-3.5 rounded-2xl border border-dry-sage/40 bg-dust-grey/25 p-5 text-sm leading-relaxed text-pine-teal/90 sm:p-6 sm:text-base">
              {intro.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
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

          {/* Right Column: Portrait Card + Stat Cards (5 cols on lg) */}
          <div className="flex flex-col gap-5 lg:col-span-5">
            {/* Compact Portrait Header Card */}
            <div className="flex items-center gap-4 rounded-2xl border border-dry-sage/40 bg-dust-grey/25 p-4 sm:p-5">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-screen-bg bg-dust-grey shadow-sm sm:h-24 sm:w-24">
                <img
                  src={personal.avatarUrl}
                  alt={personal.name}
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute bottom-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-screen-bg text-pine-teal shadow-xs"
                >
                  <Code2 className="h-3.5 w-3.5" />
                </div>
              </div>
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-hunter-green">
                  {personal.greeting}
                </p>
                <h3 className="text-xl font-bold text-pine-teal sm:text-2xl">
                  {personal.name}
                </h3>
                <p className="font-mono text-xs font-medium text-fern sm:text-sm">
                  &#123; {personal.role} &#125;
                </p>
              </div>
            </div>

            {/* Stat Cards (Next to Intro) - 2x2 Grid */}
            <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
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
        </div>

        {/* Minimal Keyboard Input Readout */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-dry-sage/35 pt-4 font-mono text-xs text-pine-teal/75">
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

      {/* Monitor Stand Neck & Base */}
      <div className="mx-auto flex flex-col items-center">
        <div className="h-7 w-32 bg-gradient-to-b from-pine-teal to-hunter-green" />
        <div className="h-3 w-56 rounded-full bg-pine-teal/20 blur-[2px]" />
      </div>
    </div>
  );
}
