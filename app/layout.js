import "./globals.css";

export const metadata = {
  title: "Simple Chat",
  description: "A very simple chat app",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
