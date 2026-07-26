import { Crown, ShieldCheck } from "lucide-react";
import { removeTeamMemberAction } from "@/app/app/ekip-bul/actions";
import { formatTeamDate } from "@/lib/team/format";
import type { ProjectTeamManagementData } from "@/lib/team/queries";
import TeamConfirmDialog from "./TeamConfirmDialog";

type TeamMember =
  | {
      kind: "owner";
      id: string;
      displayName: string;
      username: string;
      kalCode: string;
      avatarUrl: string | null;
    }
  | {
      kind: "member";
      member: ProjectTeamManagementData["members"][number];
    };

export default function TeamMemberCard({
  item,
  projectSlug,
}: {
  item: TeamMember;
  projectSlug: string;
}) {
  const isOwner = item.kind === "owner";
  const user = isOwner ? item : item.member.user;
  const name = isOwner
    ? item.displayName || item.username
    : user.displayName || user.username;
  const avatarUrl = isOwner ? item.avatarUrl : user.avatarUrl;

  return (
    <article className="flex min-w-0 flex-col rounded-[18px] border border-white/[0.065] bg-white/[0.025] p-4">
      <div className="flex min-w-0 items-center gap-3">
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatarUrl}
            alt={`${name} profil görseli`}
            className="h-11 w-11 shrink-0 rounded-[14px] object-cover"
          />
        ) : (
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border border-violet-300/10 bg-violet-500/[0.11] text-sm font-bold text-violet-200">
            {name.charAt(0).toLocaleUpperCase("tr-TR")}
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="flex min-w-0 items-center gap-1.5">
            <span className="truncate text-sm font-semibold text-zinc-200">
              {name}
            </span>
            {isOwner ? (
              <Crown
                aria-label="Proje sahibi"
                size={13}
                className="shrink-0 text-amber-300"
              />
            ) : item.member.memberRole === "MANAGER" ? (
              <ShieldCheck
                aria-label="Proje yöneticisi"
                size={13}
                className="shrink-0 text-blue-300"
              />
            ) : null}
          </span>
          <span className="mt-0.5 block truncate text-[10px] text-zinc-600">
            @{user.username} · {user.kalCode}
          </span>
        </span>
      </div>

      <dl className="mt-4 space-y-2 border-t border-white/[0.055] pt-3">
        <Definition
          term="Projedeki rol"
          value={
            isOwner
              ? "Proje Sahibi"
              : item.member.displayRole || item.member.role?.title || "Takım Üyesi"
          }
        />
        <Definition
          term="Katılma tarihi"
          value={
            isOwner
              ? "Proje başlangıcı"
              : formatTeamDate(item.member.joinedAt)
          }
        />
        <Definition term="Durum" value="Aktif" />
      </dl>

      {!isOwner ? (
        <div className="mt-4">
          <TeamConfirmDialog
            id={`remove-member-${item.member.id}`}
            kind="remove"
            triggerLabel="Üyeyi Çıkar"
            title="Takım üyesini çıkarmak istiyor musun?"
            description={`${name} aktif takım listesinden çıkarılacak. Geçmiş üyelik kaydı korunacak.`}
            confirmLabel="Üyeyi Çıkar"
            pendingLabel="Çıkarılıyor..."
            action={removeTeamMemberAction}
            hiddenFields={{
              memberId: item.member.id,
              projectSlug,
            }}
            triggerClassName="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[12px] border border-rose-400/15 bg-rose-500/[0.055] px-3 text-xs font-semibold text-rose-300 transition-colors duration-200 hover:bg-rose-500/[0.1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/55"
          />
        </div>
      ) : null}
    </article>
  );
}

function Definition({ term, value }: { term: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="text-[10px] text-zinc-600">{term}</dt>
      <dd className="text-right text-[11px] font-medium text-zinc-300">
        {value}
      </dd>
    </div>
  );
}
