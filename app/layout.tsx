import type { Metadata } from "next";
import { Be_Vietnam_Pro, Itim } from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";

const display = Itim({ variable: "--font-display", subsets: ["latin", "vietnamese"], weight: "400" });
const sans = Be_Vietnam_Pro({ variable: "--font-sans", subsets: ["latin", "vietnamese"], weight: ["400", "500", "600", "700"] });

export async function generateMetadata(): Promise<Metadata> {
  const incoming = await headers();
  const host = incoming.get("x-forwarded-host") ?? incoming.get("host") ?? "localhost:3000";
  const protocol = incoming.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const base = new URL(`${protocol}://${host}`);
  return {
    metadataBase: base,
    title: "Gửi em Thu Hào — Chúc mừng sinh nhật",
    description: "Một khu vườn sinh nhật của cẩm tú cầu, hoa hồng và những lời thật lòng dành riêng cho em.",
    icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
    openGraph: {
      title: "Một khu vườn nhỏ dành riêng cho em",
      description: "Một khu vườn nhỏ dành riêng cho em — nơi những lời chúc dịu dàng đang nở hoa.",
      images: [{ url: new URL("/og.png", base).toString(), width: 1200, height: 630, alt: "Một khu vườn hoa sinh nhật dành riêng cho em" }],
      type: "website",
      locale: "vi_VN",
    },
    twitter: { card: "summary_large_image", images: [new URL("/og.png", base).toString()] },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi"><body className={`${display.variable} ${sans.variable}`}>{children}</body></html>;
}
