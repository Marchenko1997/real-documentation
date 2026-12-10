import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";

import { Inter as FontSans } from "next/font/google";
import { dark } from "@clerk/ui/themes";
import "./globals.css";
import { cn } from "@/lib/utils";
import Provider from "../components/Provider";
import { Toaster } from "sonner";

const fontSans = FontSans({
  subsets: ["latin"],
  variable: "--font-sans",
});


export const metadata: Metadata = {
  title: "LiveDocs",
  description: "LiveDocs is a go-to collaborative docs editor for teams.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      appearance={{
        theme: dark,
        variables: { colorPrimary: "#3371FF", fontSize: "16px" },
      }}
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      afterSignOutUrl="/sign-in"
    >
      <html lang="en" suppressHydrationWarning>
        <body
          className={cn(
            "min-h-screen font-sans antialiased",
            fontSans.variable
          )}
        >
          <Toaster richColors position="top-right" />
          <Provider>{children}</Provider>
        </body>
      </html>
    </ClerkProvider>
  );
}



