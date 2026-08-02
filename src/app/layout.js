import { Geist, Geist_Mono, Sour_Gummy } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const sourGummy = Sour_Gummy({
  subsets: ["latin"],
  variable: "--font-sour-gummy",
});

export const metadata = {
  title: "koala bakez",
  description:
    "koalabakez koala's bakery koala cookie brownies homemade home made gilgit",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${sourGummy.variable} ${geistSans.variable} ${geistMono.variable}  h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
