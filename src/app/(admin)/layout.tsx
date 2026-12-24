import { AdminTemplate } from "@/components/templates";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminTemplate>{children}</AdminTemplate>;
}
