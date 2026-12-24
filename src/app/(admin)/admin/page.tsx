import { redirect } from "next/navigation";

// O painel virou a página inicial; links antigos para /admin continuam funcionando.
export default function AdminIndexPage() {
  redirect("/");
}
