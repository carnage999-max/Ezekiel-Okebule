import type { Metadata } from "next";
import TimeMachine from "@/components/TimeMachine";
import { profile } from "@/data/resume";

const TITLE = "Go to the past | Ezekiel Okebule";
const DESCRIPTION =
  "Step into the time machine and visit the 1999 edition of ezekielokebule.com.";

// This is a transition page, not content: keep it out of search results, but
// give it its own social card so the link is worth sharing.
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  robots: { index: false, follow: true },
  alternates: { canonical: "/past" },
  openGraph: {
    title: "Go to the past",
    description: DESCRIPTION,
    url: "/past",
    type: "website",
    images: [
      {
        url: "/images/og-past.png",
        width: 1200,
        height: 630,
        alt: "Pixel art of a time machine flying through a tunnel of light",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Go to the past",
    description: DESCRIPTION,
    images: ["/images/og-past.png"],
  },
};

export default function PastPage() {
  return <TimeMachine destination={profile.retroUrl} />;
}
