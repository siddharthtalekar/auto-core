import { Desktop } from "@/components/os/desktop";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <Desktop>{children}</Desktop>;
}
