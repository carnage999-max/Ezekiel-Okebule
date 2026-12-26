import { profile } from "@/data/resume";

export default function Footer() {
  return (
    <footer className="p-6 text-center text-subtle text-sm border-t border-border print:hidden">
      Built by {profile.name}
      <span aria-hidden className="mx-2">
        ·
      </span>
      <a
        href={profile.retroUrl}
        className="underline decoration-dotted underline-offset-4 hover:text-accent transition-colors"
      >
        See the 1999 version
      </a>
    </footer>
  );
}
