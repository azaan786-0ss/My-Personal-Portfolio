import { Github, Linkedin, Mail } from "lucide-react";

const ICON_MAP = {
  github: Github,
  linkedin: Linkedin,
  email: Mail,
};

export default function SocialRail({ socials }) {
  return (
    <aside
      aria-label="Social links"
      className="flex flex-row items-center justify-center gap-3 md:flex-col md:border-l md:border-dry-sage/40 md:pl-7"
    >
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
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-dry-sage/50 bg-dust-grey/40 text-pine-teal transition-all duration-200 hover:-translate-y-0.5 hover:border-fern hover:bg-fern hover:text-screen-bg focus:outline-none focus-visible:ring-2 focus-visible:ring-pine-teal"
          >
            <Icon className="h-5 w-5" />
          </a>
        );
      })}
    </aside>
  );
}
