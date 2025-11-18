import "./globals.css";
import { ThemeProvider } from "next-themes";

export const metadata = {
  title: "BTC Tracker CRUD - Next.js",
  description: "CRUD simple de transacciones BTC",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className="min-h-screen bg-gray-900 text-gray-100">
        <ThemeProvider attribute="class" defaultTheme="dark">
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
