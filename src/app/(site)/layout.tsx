import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

// The public website. Staff pages sit outside this folder, so they get their own header
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      {children}
      <SiteFooter />
    </>
  );
}