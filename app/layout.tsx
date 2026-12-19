import "./globals.css";
import localFont from "next/font/local";

const sora = localFont({
  src: "../public/assets/sora.woff2",
  weight: "100 800",
  display: "swap",
});

export const metadata = {
  title: "Syed Osama Ali | Developer & Digital Entrepreneur",
  description: "Selected websites, digital resumes, SEO case studies, and digital marketing work by Syed Osama Ali.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={sora.className}>
        {children}
      </body>
    </html>
  );
}