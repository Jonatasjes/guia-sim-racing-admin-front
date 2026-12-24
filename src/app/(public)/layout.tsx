import { PublicTemplate } from "@/components/templates";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <PublicTemplate>{children}</PublicTemplate>;
}
