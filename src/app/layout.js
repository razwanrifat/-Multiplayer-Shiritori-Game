// app/layout.jsx
import "./globals.css";

export const metadata = {
  title: "Shiritori - Nyntax Assessment",
  description: "Two-player Shiritori built with Next.js (App Router) + Tailwind",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900">
        <main className="min-h-screen flex items-start justify-center p-6">
          <div className="w-full max-w-4xl">{children}</div>
        </main>
      </body>
    </html>
  );
}