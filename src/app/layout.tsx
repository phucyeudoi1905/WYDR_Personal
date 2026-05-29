import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Routine Tracker",
  description: "Cyberpunk task and expense manager with Supabase",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <div className="flex-1">{children}</div>
        <footer className="relative z-20 border-t border-border bg-card/70 px-4 py-3 text-center text-xs text-muted-foreground">
          design by Hoàng Phúc
        </footer>
      </body>
    </html>
  );
}
