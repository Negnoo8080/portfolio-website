import type { Link } from "@/content";

const look = {
  light: "bg-paper text-ink hover:bg-gold",
  dark: "border border-line bg-plum text-paper hover:border-gold",
};

export function Action({ link, kind, className = "" }: { link: Link; kind: keyof typeof look; className?: string }) {
  const away = link.href.startsWith("http");
  return (
    <a
      href={link.href}
      download={link.download || undefined}
      {...(away && { target: "_blank", rel: "noopener noreferrer" })}
      className={`inline-flex min-h-12 items-center justify-center rounded-full px-6 text-[15px] font-semibold whitespace-nowrap transition-colors duration-200 ${look[kind]} ${className}`}
    >
      {link.label}
      {away && <span className="sr-only"> (opens GitHub in a new tab)</span>}
    </a>
  );
}
