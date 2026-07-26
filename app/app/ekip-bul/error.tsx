"use client";

import TeamErrorState from "@/components/team/TeamErrorState";

export default function TeamRolesError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <TeamErrorState title="Ekip ilanları yüklenemedi" reset={reset} />;
}

