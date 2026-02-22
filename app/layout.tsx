import type { Metadata } from "next";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "Pulse",
  description: "Steam-like game discovery app",
};

/**
 * Root layout that wires global providers and base styles.
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          backgroundColor: '#1b102c',
          color: '#f5f2ff',
          fontFamily:
            "'Inter', system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif",
        }}
      >
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
