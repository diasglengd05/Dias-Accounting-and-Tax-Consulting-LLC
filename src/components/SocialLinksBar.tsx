import React from "react";
import {
  Award,
  Facebook,
  Instagram,
  Linkedin,
  MessageCircle,
  Youtube,
} from "lucide-react";

export const SOCIAL_URLS = {
  instagram: "https://www.instagram.com/diasuae.ae/",
  youtube: "https://www.youtube.com/@diasuae",
  linkedin: "https://ae.linkedin.com/company/diasaccounting",
  facebook: "https://www.facebook.com/diasuae",
  x: "https://x.com/DiasUAE",
  threads: "https://www.threads.com/@diasuae.ae",
  clutch: "https://clutch.co/profile/dias-accounting-tax-consulting",
  whatsapp: "https://wa.me/971529226958",
} as const;

export const XIcon: React.FC<{ className?: string }> = ({ className = "w-3.5 h-3.5" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

export const ThreadsIcon: React.FC<{ className?: string }> = ({ className = "w-3.5 h-3.5" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.59 12c.025 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32L7.734 7.847c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65Zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221z" />
  </svg>
);

interface SocialLinksBarProps {
  includeWhatsApp?: boolean;
  includeClutch?: boolean;
  className?: string;
}

const PILL_CLASS =
  "group inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-white hover:border-[#C5A059] text-[#0D1B2A] hover:text-[#1B4332] text-xs font-medium transition-colors shadow-xs";

const ICON_CLASS =
  "w-3.5 h-3.5 text-[#856422] group-hover:text-[#C5A059] transition-colors shrink-0";

export const SocialLinksBar: React.FC<SocialLinksBarProps> = ({
  includeWhatsApp = false,
  includeClutch = true,
  className = "",
}) => (
  <div className={`flex flex-wrap items-center gap-2 ${className}`}>
    <a
      href={SOCIAL_URLS.instagram}
      target="_blank"
      rel="noopener noreferrer"
      className={PILL_CLASS}
      aria-label="Follow DiasUAE on Instagram (@diasuae.ae)"
    >
      <Instagram className={ICON_CLASS} aria-hidden="true" />
      <span>@diasuae.ae</span>
    </a>
    <a
      href={SOCIAL_URLS.youtube}
      target="_blank"
      rel="noopener noreferrer"
      className={PILL_CLASS}
      aria-label="Follow DiasUAE on YouTube (@diasuae)"
    >
      <Youtube className={ICON_CLASS} aria-hidden="true" />
      <span>@diasuae</span>
    </a>
    <a
      href={SOCIAL_URLS.linkedin}
      target="_blank"
      rel="noopener noreferrer"
      className={PILL_CLASS}
      aria-label="Follow DiasUAE on LinkedIn"
    >
      <Linkedin className={ICON_CLASS} aria-hidden="true" />
      <span>LinkedIn</span>
    </a>
    <a
      href={SOCIAL_URLS.facebook}
      target="_blank"
      rel="noopener noreferrer"
      className={PILL_CLASS}
      aria-label="Follow DiasUAE on Facebook"
    >
      <Facebook className={ICON_CLASS} aria-hidden="true" />
      <span>Facebook</span>
    </a>
    <a
      href={SOCIAL_URLS.x}
      target="_blank"
      rel="noopener noreferrer"
      className={PILL_CLASS}
      aria-label="Follow DiasUAE on X"
    >
      <XIcon className={ICON_CLASS} />
      <span>@DiasUAE</span>
    </a>
    <a
      href={SOCIAL_URLS.threads}
      target="_blank"
      rel="noopener noreferrer"
      className={PILL_CLASS}
      aria-label="Follow DiasUAE on Threads"
    >
      <ThreadsIcon className={ICON_CLASS} />
      <span>Threads</span>
    </a>
    {includeWhatsApp && (
      <a
        href={SOCIAL_URLS.whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        className={PILL_CLASS}
        aria-label="Message DiasUAE on WhatsApp"
      >
        <MessageCircle className={ICON_CLASS} aria-hidden="true" />
        <span>WhatsApp</span>
      </a>
    )}
    {includeClutch && (
      <a
        href={SOCIAL_URLS.clutch}
        target="_blank"
        rel="noopener noreferrer"
        className={PILL_CLASS}
        aria-label="DiasUAE Verified Clutch Profile"
      >
        <Award className={ICON_CLASS} aria-hidden="true" />
        <span>Clutch</span>
      </a>
    )}
  </div>
);

export default SocialLinksBar;
