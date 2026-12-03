import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getContent();
  return { metadataBase: new URL(site.publicUrl), title: site.metaTitle, description: site.metaDescription };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi"><body>{children}</body></html>;
}
