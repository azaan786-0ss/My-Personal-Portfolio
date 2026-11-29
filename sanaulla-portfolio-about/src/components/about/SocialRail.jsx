import { FileText, Github, Linkedin, Mail, User } from "lucide-react";

const ICON_MAP = {
  github: Github,
  linkedin: Linkedin,
  email: Mail,
};

export default function SocialRail({
  socials,
  activeTab = "overview",
  onSelectTab,
}) {
  return (
    <aside
      aria-label="Navigation options and social links"
      className="flex flex-row items-center justify-center gap-2.5 md:flex-col md:border-l md:border-dry-sage/40 md:pl-7"
    >
      {/* Option switchers on the right side */}
      {onSelectTab && (
        <>
          <div className="flex flex-row gap-2 md:flex-col">
            <button
              type="button"
              onClick={() => onSelectTab("overview")}
              title="Overview (Main Screen)"
              aria-label="Overview Screen"
              className={[
                "flex h-11 w-11 items-center justify-center rounded-xl border transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-pine-teal",
                activeTab === "overview"
                  ? "border-fern bg-fern text-screen-bg shadow-sm"
                  : "border-dry-sage/50 bg-dust-grey/40 text-pine-teal hover:border-fern hover:text-fern",
              ].join(" ")}
            >
              <User className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => onSelectTab("about")}
              title="About Me & Stats"
              aria-label="About Me & Stats Screen"
              className={[
                "flex h-11 w-11 items-center justify-center rounded-xl border transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-pine-teal",
                activeTab === "about"
                  ? "border-fern bg-fern text-screen-bg shadow-sm"
                  : "border-dry-sage/50 bg-dust-grey/40 text-pine-teal hover:border-fern hover:text-fern",
              ].join(" ")}
            >
              <FileText className="h-5 w-5" />
            </button>
          </div>

          <div
            aria-hidden="true"
            className="h-6 w-px bg-dry-sage/40 md:h-px md:w-8 my-1"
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
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-dry-sage/50 bg-dust-grey/40 text-pine-teal transition-all duration-200 hover:-translate-y-0.5 hover:border-fern hover:bg-fern hover:text-screen-bg focus:outline-none focus-visible:ring-2 focus-visible:ring-pine-teal"
          >
            <Icon className="h-5 w-5" />
          </a>
        );
      })}
    </aside>
  );
}
