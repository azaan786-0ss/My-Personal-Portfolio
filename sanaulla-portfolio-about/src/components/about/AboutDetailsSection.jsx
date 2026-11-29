import {
  Briefcase,
  CheckCircle2,
  Clock,
  Download,
  Gauge,
  Mail,
  Network,
  Sparkles,
} from "lucide-react";
import { ABOUT_DATA } from "../../data/aboutData";

const STAT_ICONS = [Clock, Briefcase, Gauge, Network];

export default function AboutDetailsSection() {
  const { heading, intro, stats, whatIDo, closing } = ABOUT_DATA;

  return (
    <section
      id="about-me"
      className="relative w-full border-t border-dry-sage/40 bg-dust-grey/60 px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <div className="mb-12 text-center md:text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-pine-teal/20 bg-screen-bg/80 px-3.5 py-1 font-mono text-xs font-medium text-pine-teal">
            <span className="h-1.5 w-1.5 rounded-full bg-fern animate-pulse" />
            SECTION 02 // PROFILE
          </div>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-pine-teal sm:text-4xl lg:text-5xl">
            {heading.title}
          </h2>
          <p className="mt-2 text-lg font-medium text-fern sm:text-xl">
            {heading.subtitle}
          </p>
        </div>

        {/* Content Grid: Left Intro + Right Stat Cards */}
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: 3 Paragraphs + Tags + CTA (7 cols on lg) */}
          <div className="flex flex-col gap-8 lg:col-span-7">
            {/* 3 Intro Paragraphs */}
            <div className="space-y-4 rounded-2xl border border-dry-sage/50 bg-screen-bg/90 p-6 text-base leading-relaxed text-pine-teal/90 shadow-sm sm:p-8">
              {intro.map((para, idx) => (
                <p key={idx} className="text-sm sm:text-base">
                  {para}
                </p>
              ))}
            </div>

            {/* "What I do" Tags */}
            <div className="rounded-2xl border border-dry-sage/50 bg-screen-bg/70 p-6 shadow-sm sm:p-7">
              <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-hunter-green">
                <Sparkles className="h-4 w-4 text-fern" />
                <span>What I Do</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {whatIDo.map((tag, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-dry-sage/60 bg-screen-bg px-3.5 py-2 font-mono text-xs font-medium text-pine-teal shadow-xs transition-colors hover:border-fern hover:text-fern"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-fern shrink-0" />
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Closing Line with Buttons */}
            <div className="flex flex-col gap-4 rounded-2xl border border-dry-sage/50 bg-screen-bg/90 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
              <p className="font-mono text-sm font-semibold text-pine-teal sm:text-base">
                {closing.prompt}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={closing.letsTalk.href}
                  className="inline-flex items-center gap-2 rounded-full bg-fern px-5 py-2.5 text-sm font-medium text-screen-bg transition-all duration-200 hover:bg-hunter-green hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-pine-teal"
                >
                  <Mail className="h-4 w-4" />
                  {closing.letsTalk.label}
                </a>

                <a
                  href={closing.downloadResume.href}
                  download
                  className="inline-flex items-center gap-2 rounded-full border border-pine-teal bg-transparent px-5 py-2.5 text-sm font-medium text-pine-teal transition-all duration-200 hover:bg-pine-teal hover:text-screen-bg hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-pine-teal"
                >
                  <Download className="h-4 w-4" />
                  {closing.downloadResume.label}
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Stat Cards (5 cols on lg) */}
          <div className="grid grid-cols-2 gap-4 lg:col-span-5 sm:gap-5">
            {stats.map((stat, idx) => {
              const Icon = STAT_ICONS[idx % STAT_ICONS.length];
              return (
                <div
                  key={idx}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-dry-sage/50 bg-screen-bg/95 p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-fern hover:shadow-md sm:p-6"
                >
                  {/* Subtle top background highlight */}
                  <div
                    aria-hidden="true"
                    className="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-dry-sage/20 transition-transform duration-300 group-hover:scale-125"
                  />

                  <div className="flex items-center justify-between">
                    <span className="font-mono text-3xl font-bold tracking-tight text-pine-teal group-hover:text-fern sm:text-4xl">
                      {stat.value}
                    </span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-dry-sage/40 bg-dust-grey/30 text-pine-teal group-hover:bg-fern group-hover:text-screen-bg transition-colors duration-200">
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>

                  <p className="mt-4 font-mono text-xs font-medium uppercase tracking-wider text-hunter-green/80 sm:text-sm">
                    {stat.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
