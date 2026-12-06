import { HeaderContainer } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh flex flex-col bg-transparent">
      <HeaderContainer />
      <main className="flex-grow">{children}</main>
      <Footer />
    </div>
  );
}