import type { Metadata } from "next";
import { Suspense } from "react";

import { Heading, Skeleton, Text } from "@/components/atoms";
import { LoginForm } from "@/components/organisms";
import { NEXT_PARAM, toSafePath } from "@/lib/auth/routes";

export const metadata: Metadata = {
  title: "Entrar",
  robots: { index: false },
};

type SearchParams = PageProps<"/admin/login">["searchParams"];

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <>
      <Heading size="2xl">Entrar</Heading>
      <Text muted className="mt-1.5">
        Acesso à administração do Guia Sim Racing.
      </Text>
      <Suspense fallback={<Skeleton className="mt-6 h-[212px] rounded-lg" />}>
        <LoginFormWithNext searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function LoginFormWithNext({ searchParams }: { searchParams: SearchParams }) {
  return <LoginForm next={toSafePath((await searchParams)[NEXT_PARAM])} />;
}
