import "./globals.css";

export const metadata = {
  title: "StudyOS",
  description: "Your personal study operating system",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}