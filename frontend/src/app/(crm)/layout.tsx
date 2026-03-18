import Layout from "@/components/custom/Layout";
import QueryProvider from "@/components/custom/QueryProvider";
import SessionGuard from "@/components/custom/SessionGuard";

export default function CRMLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <QueryProvider>
      <SessionGuard />
      <Layout>{children}</Layout>
    </QueryProvider>
  );
}
