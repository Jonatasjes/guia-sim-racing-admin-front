import { AdminTemplate } from "@/components/templates";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <AdminTemplate>{children}</AdminTemplate>;
}
