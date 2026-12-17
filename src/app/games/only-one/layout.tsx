import type { Metadata } from "next";

// Link-only for now: keep search engines from listing the page.
export const metadata: Metadata = {
  title: "Only One | GamesHut",
  robots: { index: false, follow: false },
};

export default function OnlyOneLayout({ children }: { children: React.ReactNode }) {
  return children;
}
