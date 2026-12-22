import type {
  PublicProfileDTO,
  PublicSiteSettingsDTO,
  PublicSocialLinkDTO,
} from "@/types/portfolio";
import { BackToTopButton } from "./BackToTopButton";
import { SocialIcon } from "./SocialIcon";

interface FooterProps {
  profile: PublicProfileDTO;
  settings: PublicSiteSettingsDTO;
  navItems: readonly { id: string; label: string; href: string }[];
  footerSocials: PublicSocialLinkDTO[];
}

export function Footer({
  profile,
  settings,
  navItems,
  footerSocials,
}: FooterProps) {
  return (
    <footer className="relative z-10 border-t border-border-subtle px-5 py-10 sm:px-8 lg:px-12 theme-transition">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
        {/* Brand */}
        <div className="max-w-xs space-y-2">
          <p className="font-mono text-sm font-semibold text-fg-primary">
            {profile.fullName}
          </p>
          <p className="text-xs leading-relaxed text-fg-secondary">
            {profile.headline} based in {profile.location}. Built with Next.js,
            TypeScript, and Tailwind CSS.
          </p>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Footer navigation">
          <ul className="flex flex-wrap gap-x-6 gap-y-2.5">
            {navItems.map((item) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  className="text-xs text-fg-secondary transition-colors hover:text-fg-primary"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Socials + Back to Top */}
        <div className="flex flex-wrap items-center gap-2.5">
          {footerSocials.map((link) => {
            const isExternal = !link.url.startsWith("mailto:");
            return (
              <a
                key={link.id}
                href={link.url}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                aria-label={link.label}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-default bg-surface text-fg-secondary transition-colors hover:border-border-strong hover:text-fg-primary"
              >
                <SocialIcon iconKey={link.iconKey} className="h-4 w-4" />
              </a>
            );
          })}
          <BackToTopButton />
        </div>
      </div>

      <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-border-subtle pt-6 text-xs text-fg-muted sm:flex-row sm:items-center">
        <span className="font-mono">
          {settings.copyrightText || `© ${profile.fullName}`}
        </span>
        <span className="break-all font-mono">{profile.email}</span>
      </div>
    </footer>
  );
}
