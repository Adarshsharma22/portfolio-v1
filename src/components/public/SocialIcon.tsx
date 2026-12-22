import {
  Briefcase,
  Code2,
  Globe,
  Link2,
  Mail,
  Terminal,
} from "lucide-react";

interface SocialIconProps {
  iconKey: string;
  className?: string;
}

export function SocialIcon({ iconKey, className }: SocialIconProps) {
  switch (iconKey.toLowerCase()) {
    case "github":
      return <Code2 className={className} aria-hidden="true" />;
    case "linkedin":
      return <Briefcase className={className} aria-hidden="true" />;
    case "mail":
    case "email":
      return <Mail className={className} aria-hidden="true" />;
    case "globe":
    case "portfolio":
      return <Globe className={className} aria-hidden="true" />;
    case "terminal":
      return <Terminal className={className} aria-hidden="true" />;
    default:
      return <Link2 className={className} aria-hidden="true" />;
  }
}
