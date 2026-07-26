"use client";

import TeamErrorState from "@/components/team/TeamErrorState";

export default function MyApplicationsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <TeamErrorState title="Başvurular yüklenemedi" reset={reset} />;
}

