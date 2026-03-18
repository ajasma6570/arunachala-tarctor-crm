import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import ConfirmDeleteDialog from "@/components/custom/ConfirmDeleteDialog";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Arunachala Tractor Company | CRM",
    template: "%s | Arunachala Tractor Company CRM",
  },
  description:
    "Arunachala Tractor Company CRM system for managing customers, technicians, service records, and business operations efficiently.",
  applicationName: "Arunachala Tractor CRM",
  keywords: [
    "Arunachala Tractor",
    "Tractor CRM",
    "Service Management",
    "Customer Management System",
    "Technician Management",
    "Business CRM",
  ],
  authors: [{ name: "Arunachala Tractor Company" }],
  creator: "Arunachala Tractor Company",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession(authOptions);

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AuthProvider session={session}>
          <Toaster position="top-right" />
          <ConfirmDeleteDialog />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
