import { Download, FileText, Github, Linkedin, Mail, User } from "lucide-react";

const ICON_MAP = {
  github: Github,
  linkedin: Linkedin,
  email: Mail,
};

const RAIL_BTN_BASE =
  "flex h-9 w-9 items-center justify-center rounded-xl border transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-pine-teal";

export default function SocialRail({
  socials,
  resumeUrl,
  activeTab = "overview",
  onSelectTab,
}) {
  return (
    <aside
      aria-label="Navigation options and social links"
      className="flex flex-row items-center justify-center gap-1.5 rounded-2xl border border-[#141E19]/10 bg-[#F3F1EB]/90 p-1.5 shadow-xs md:flex-col"
    >
      {/* Option switchers on the right side */}
      {onSelectTab && (
        <>
          <div className="flex flex-row gap-1.5 md:flex-col">
            <button
              type="button"
              onClick={() => onSelectTab("overview")}
              title="Overview (Main Screen)"
              aria-label="Overview Screen"
              className={[
                RAIL_BTN_BASE,
                activeTab === "overview"
                  ? "border-fern bg-fern text-[#FAF9F6] shadow-sm"
                  : "border-transparent bg-transparent text-[#3D4C44] hover:border-[#141E19]/12 hover:bg-white hover:text-[#141E19]",
              ].join(" ")}
            >
              <User className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onSelectTab("about")}
              title="About Me Story"
              aria-label="About Me Story"
              className={[
                RAIL_BTN_BASE,
                activeTab === "about"
                  ? "border-fern bg-fern text-[#FAF9F6] shadow-sm"
                  : "border-transparent bg-transparent text-[#3D4C44] hover:border-[#141E19]/12 hover:bg-white hover:text-[#141E19]",
              ].join(" ")}
            >
              <FileText className="h-4 w-4" />
            </button>
          </div>

          <div
            aria-hidden="true"
            className="h-5 w-px bg-[#141E19]/12 md:h-px md:w-6 my-0.5"
          />
        </>
      )}

      {/* Social Links */}
      {socials.map(({ id, label, href }) => {
        const Icon = ICON_MAP[id];
        if (!Icon) return null;

        return (
          <a
            key={id}
            href={href}
            target={id === "email" ? undefined : "_blank"}
            rel={id === "email" ? undefined : "noreferrer"}
            aria-label={label}
            title={label}
            className={`${RAIL_BTN_BASE} border-transparent bg-transparent text-[#3D4C44] hover:-translate-y-0.5 hover:border-fern/40 hover:bg-fern hover:text-[#FAF9F6]`}
          >
            <Icon className="h-4 w-4" />
          </a>
        );
      })}

      {/* Download Resume Icon */}
      {resumeUrl && (
        <a
          href={resumeUrl}
          download
          aria-label="Download Resume"
          title="Download Resume"
          className={`${RAIL_BTN_BASE} border-transparent bg-transparent text-[#3D4C44] hover:-translate-y-0.5 hover:border-fern/40 hover:bg-fern hover:text-[#FAF9F6]`}
        >
          <Download className="h-4 w-4" />
        </a>
      )}
    </aside>
  );
}
