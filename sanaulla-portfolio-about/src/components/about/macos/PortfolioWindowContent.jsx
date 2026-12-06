import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Code2,
  Download,
  FileText,
  FolderOpen,
  Github,
  Linkedin,
  Mail,
  Send,
  User,
} from "lucide-react";
import { ABOUT_DATA } from "../../../data/aboutData";
import TypewriterParagraphs from "../TypewriterParagraphs";

const SOCIAL_ICON_MAP = {
  github: Github,
  linkedin: Linkedin,
  email: Mail,
};

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SS";
  return parts
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export default function PortfolioWindowContent({
  activeTab = "overview",
  onSelectTab,
  lastPressedKey,
  data = ABOUT_DATA,
}) {
  const [avatarError, setAvatarError] = useState(false);

  const {
    personal = {},
    heading = {},
    intro = [],
    stats = [],
    whatIDo = [],
    closing = {},
    socials = [],
  } = data;

  const initials = getInitials(personal.name);

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-[#FDF2F0] text-[#231934] md:flex-row">
      {/* Single Responsive Finder Sidebar / Compact Mobile Tab Strip */}
      <nav
        aria-label="Portfolio sections and links"
        className="flex shrink-0 flex-row items-center justify-between gap-2 border-b border-[#EBD0D8] bg-[#F1DBF7]/80 px-2.5 py-1.5 md:w-[152px] md:flex-col md:items-stretch md:justify-start md:gap-3 md:border-b-0 md:border-r md:px-2 md:py-2.5"
      >
        {/* Group: Portfolio */}
        <div className="flex min-w-0 items-center gap-1 md:flex-col md:items-stretch md:gap-0.5">
          <span className="hidden px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[#AF95B5] md:block">
            Portfolio
          </span>

          <button
            type="button"
            data-testid="nav-overview"
            aria-label="Overview"
            aria-current={activeTab === "overview" ? "page" : undefined}
            onClick={() => onSelectTab?.("overview")}
            className={[
              "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-left text-[11px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9A75BA] md:w-full md:px-2 md:py-1.5 md:text-xs",
              activeTab === "overview"
                ? "bg-[#D7B8EC]/65 font-semibold text-[#231934] ring-1 ring-[#9A75BA]/40"
                : "text-[#231934]/80 hover:bg-[#D7B8EC]/30",
            ].join(" ")}
          >
            <FolderOpen
              aria-hidden="true"
              className={[
                "h-3.5 w-3.5 shrink-0",
                activeTab === "overview" ? "text-[#9A75BA]" : "text-[#AF95B5]",
              ].join(" ")}
            />
            <span>Overview</span>
          </button>

          <button
            type="button"
            data-testid="nav-about"
            aria-label="About Me"
            aria-current={activeTab === "about" ? "page" : undefined}
            onClick={() => onSelectTab?.("about")}
            className={[
              "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-left text-[11px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9A75BA] md:w-full md:px-2 md:py-1.5 md:text-xs",
              activeTab === "about"
                ? "bg-[#D7B8EC]/65 font-semibold text-[#231934] ring-1 ring-[#9A75BA]/40"
                : "text-[#231934]/80 hover:bg-[#D7B8EC]/30",
            ].join(" ")}
          >
            <User
              aria-hidden="true"
              className={[
                "h-3.5 w-3.5 shrink-0",
                activeTab === "about" ? "text-[#9A75BA]" : "text-[#AF95B5]",
              ].join(" ")}
            />
            <span>About Me</span>
          </button>
        </div>

        {/* Group: Links */}
        <div className="flex shrink-0 items-center gap-0.5 md:flex-col md:items-stretch md:gap-0.5 md:border-t md:border-[#EBD0D8] md:pt-2.5">
          <span className="hidden px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[#AF95B5] md:block">
            Links
          </span>

          {socials.map(({ id, label, href }) => {
            const Icon = SOCIAL_ICON_MAP[id] || Mail;
            const isEmail = id === "email" || href?.startsWith("mailto:");
            return (
              <a
                key={id}
                href={href}
                target={isEmail ? undefined : "_blank"}
                rel={isEmail ? undefined : "noreferrer"}
                aria-label={label}
                title={label}
                className="inline-flex items-center gap-2 rounded-md p-1.5 text-xs font-medium text-[#231934]/80 transition-colors hover:bg-[#D7B8EC]/30 hover:text-[#231934] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9A75BA] md:px-2 md:py-1.5"
              >
                <Icon
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 text-[#9A75BA]"
                />
                <span className="hidden truncate md:inline">{label}</span>
              </a>
            );
          })}

          {personal.resumeUrl && (
            <a
              href={personal.resumeUrl}
              download
              aria-label="Resume.pdf"
              title="Download Resume.pdf"
              className="inline-flex items-center gap-2 rounded-md p-1.5 text-xs font-medium text-[#231934]/80 transition-colors hover:bg-[#D7B8EC]/30 hover:text-[#231934] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9A75BA] md:px-2 md:py-1.5"
            >
              <FileText
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 text-[#9A75BA]"
              />
              <span className="hidden truncate md:inline">Resume.pdf</span>
            </a>
          )}
        </div>
      </nav>

      {/* Main Scrollable Content Pane */}
      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto bg-[#FDF2F0] p-3.5 sm:p-4 macos-scrollbar">
        {activeTab === "overview" ? (
          <div className="space-y-4">
            {/* Hero Profile Card */}
            <div className="flex flex-col gap-3 rounded-xl border border-[#EBD0D8] bg-gradient-to-br from-[#F1DBF7]/55 to-[#FBCEBE]/25 p-3.5 sm:flex-row sm:items-start sm:gap-4">
              {/* Portrait / Initials Fallback */}
              <div className="relative h-14 w-14 shrink-0 sm:h-16 sm:w-16">
                {!avatarError && personal.avatarUrl ? (
                  <img
                    src={personal.avatarUrl}
                    alt={personal.name || "Profile portrait"}
                    onError={() => setAvatarError(true)}
                    className="h-full w-full rounded-2xl border border-[#EBD0D8] object-cover shadow-sm"
                  />
                ) : (
                  <div
                    aria-label={personal.name || "Profile initials"}
                    className="flex h-full w-full items-center justify-center rounded-2xl border border-[#D7B8EC] bg-gradient-to-br from-[#9A75BA] to-[#231934] text-base font-bold tracking-tight text-[#FDF2F0] shadow-sm sm:text-lg"
                  >
                    {initials}
                  </div>
                )}
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border border-[#FDF2F0] bg-[#9A75BA] text-[#FDF2F0] shadow-sm"
                >
                  <Code2 className="h-3 w-3" />
                </span>
              </div>

              {/* Bio Summary */}
              <div className="min-w-0 flex-1">
                {personal.greeting && (
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#9A75BA]">
                    {personal.greeting}
                  </p>
                )}
                <div className="mt-0.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <h1 className="text-base font-bold tracking-tight text-[#231934] sm:text-lg">
                    {personal.name}
                  </h1>
                  <span className="text-xs font-semibold text-[#9A75BA]">
                    {personal.role}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#231934]/80">
                  {personal.bio}
                </p>

                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectTab?.("about")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#D7B8EC]/60 px-2.5 py-1 text-xs font-semibold text-[#231934] ring-1 ring-[#9A75BA]/35 transition-colors hover:bg-[#D7B8EC] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9A75BA]"
                  >
                    <span>Read About Me</span>
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-[#9A75BA]" />
                  </button>

                  {lastPressedKey && (
                    <span className="rounded-md border border-[#EBD0D8] bg-[#FDF2F0] px-2 py-0.5 font-mono text-[10px] font-medium text-[#AF95B5]">
                      Key: {lastPressedKey}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* What I Do */}
            <section aria-labelledby="macos-what-i-do-heading">
              <h2
                id="macos-what-i-do-heading"
                className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#AF95B5]"
              >
                What I Do
              </h2>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {whatIDo.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 rounded-lg border border-[#EBD0D8] bg-[#F1DBF7]/45 px-3 py-2 text-xs font-medium text-[#231934]"
                  >
                    <CheckCircle2
                      aria-hidden="true"
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A75BA]"
                    />
                    <span className="min-w-0 break-words">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Key Metrics / Stats */}
            <section aria-label="Portfolio highlights">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-[#EBD0D8] bg-gradient-to-b from-[#FDF2F0] to-[#F1DBF7]/35 px-3 py-2.5 shadow-[0_1px_2px_rgba(35,25,52,0.04)]"
                  >
                    <div className="text-base font-bold tracking-tight text-[#9A75BA] tabular-nums sm:text-lg">
                      {stat.value}
                    </div>
                    <div className="mt-0.5 text-[11px] leading-snug text-[#231934]/75">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : (
          <div className="space-y-3.5">
            {/* About Header + Back Button */}
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#EBD0D8] pb-2.5">
              <div className="min-w-0">
                <h2 className="text-base font-bold tracking-tight text-[#231934] sm:text-lg">
                  {heading.title}
                </h2>
                <p className="mt-0.5 text-xs text-[#AF95B5]">
                  {heading.subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onSelectTab?.("overview")}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#EBD0D8] bg-[#F1DBF7]/60 px-2.5 py-1 text-xs font-medium text-[#231934] transition-colors hover:bg-[#D7B8EC]/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9A75BA]"
              >
                <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5 text-[#9A75BA]" />
                <span>Back to Overview</span>
              </button>
            </div>

            {/* Typewriter Biography */}
            <TypewriterParagraphs
              paragraphs={intro}
              speed={13}
              variant="macos"
            />

            {/* Closing CTA Card */}
            <div className="flex flex-col gap-2.5 rounded-xl border border-[#EBD0D8] bg-gradient-to-r from-[#F1DBF7]/60 to-[#FBCEBE]/35 p-3.5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs font-semibold text-[#231934] sm:text-[13px]">
                {closing.prompt}
              </p>

              <div className="flex flex-wrap items-center gap-2">
                {closing.letsTalk?.href && (
                  <a
                    href={closing.letsTalk.href}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#9A75BA] px-3 py-1.5 text-xs font-semibold text-[#FDF2F0] shadow-sm transition-colors hover:bg-[#231934] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9A75BA]"
                  >
                    <Send aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>{closing.letsTalk.label}</span>
                  </a>
                )}

                {closing.downloadResume?.href && (
                  <a
                    href={closing.downloadResume.href}
                    download
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#EBD0D8] bg-[#FDF2F0] px-3 py-1.5 text-xs font-semibold text-[#231934] shadow-sm transition-colors hover:bg-[#F1DBF7] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9A75BA]"
                  >
                    <Download
                      aria-hidden="true"
                      className="h-3.5 w-3.5 text-[#9A75BA]"
                    />
                    <span>{closing.downloadResume.label}</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
