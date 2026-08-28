import { Geist, Geist_Mono, DynaPuff, Fredoka } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";


const dynaPuff = DynaPuff({
  subsets: ["latin"],
  variable: "--font-dynapuff",
});

const fredoka = Fredoka({
  subsets: ["latin"],
  variable: "--font-fredoka",
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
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
      className={`${dynaPuff.variable} ${fredoka.variable} ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
