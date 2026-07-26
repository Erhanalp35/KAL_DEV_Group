"use client";

import {
  Headphones,
  Mic,
  MicOff,
  Pin,
  PinOff,
  ShieldCheck,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { VoiceParticipant } from "./types";

export default function VoiceParticipantMenu({
  participant,
  currentUserId,
  isRoomOwner,
  isLocallyMuted,
  isPinned,
  volume,
  position,
  onToggleLocalMute,
  onVolumeChange,
  onTogglePin,
  onToggleSelfMute,
  onToggleSelfDeafen,
  onToggleServerMute,
  onToggleServerDeafen,
}: {
  participant: VoiceParticipant;
  currentUserId: string;
  isRoomOwner: boolean;
  isLocallyMuted: boolean;
  isPinned: boolean;
  volume: number;
  position: { x: number; y: number };
  onToggleLocalMute: () => void;
  onVolumeChange: (volume: number) => void;
  onTogglePin: () => void;
  onToggleSelfMute: () => void;
  onToggleSelfDeafen: () => void;
  onToggleServerMute: () => void;
  onToggleServerDeafen: () => void;
}) {
  const isCurrentUser = participant.userId === currentUserId;

  return (
    <div
      role="menu"
      aria-label={`${participant.displayName} için sesli oda seçenekleri`}
      className="fixed z-[100] w-72 rounded-[18px] border border-white/[0.1] bg-[#12131b]/98 p-2 shadow-[0_24px_70px_rgba(0,0,0,0.55)] backdrop-blur-2xl"
      style={{ left: position.x, top: position.y }}
      onContextMenu={(event) => event.preventDefault()}
    >
      <div className="border-b border-white/[0.07] px-2.5 pb-2.5 pt-1.5">
        <p className="truncate text-sm font-semibold text-white">
          {participant.displayName}
          {isCurrentUser ? " (Sen)" : ""}
        </p>
        <p className="mt-0.5 text-[10px] text-zinc-500">{participant.kalCode}</p>
      </div>

      {isCurrentUser ? (
        <div className="mt-1.5 space-y-1">
          <MenuButton
            icon={participant.isMuted || participant.isServerMuted ? Mic : MicOff}
            label={
              participant.isMuted || participant.isServerMuted
                ? "Mikrofonumu aç"
                : "Mikrofonumu kapat"
            }
            onClick={onToggleSelfMute}
            disabled={participant.isServerMuted}
          />
          <MenuButton
            icon={participant.isDeafened ? Volume2 : Headphones}
            label={
              participant.isDeafened
                ? "Sesleri yeniden duy"
                : "Kendimi sağırlaştır"
            }
            onClick={onToggleSelfDeafen}
          />
        </div>
      ) : (
        <>
          <div className="mt-1.5 space-y-1">
            <MenuButton
              icon={isLocallyMuted ? Volume2 : VolumeX}
              label={isLocallyMuted ? "Bende sesini aç" : "Yalnız bende sustur"}
              onClick={onToggleLocalMute}
            />
            <MenuButton
              icon={isPinned ? PinOff : Pin}
              label={isPinned ? "Sabitlemeyi kaldır" : "Görüntüyü sabitle"}
              onClick={onTogglePin}
            />
          </div>
          <label className="mt-2 block rounded-xl bg-white/[0.035] px-3 py-2.5">
            <span className="flex items-center justify-between text-[11px] font-medium text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <Volume2 aria-hidden="true" size={13} />
                Kişisel ses düzeyi
              </span>
              <span>{volume}%</span>
            </span>
            <input
              type="range"
              min={0}
              max={200}
              step={5}
              value={volume}
              onChange={(event) => onVolumeChange(Number(event.target.value))}
              className="mt-2 w-full accent-violet-500"
            />
          </label>
        </>
      )}

      {isRoomOwner && !isCurrentUser ? (
        <div className="mt-2 border-t border-white/[0.07] pt-2">
          <p className="mb-1 px-2.5 text-[9px] font-bold uppercase tracking-[0.12em] text-violet-400">
            Oda Kurucusu
          </p>
          <MenuButton
            icon={participant.isServerMuted ? Mic : MicOff}
            label={
              participant.isServerMuted
                ? "Herkes için susturmayı kaldır"
                : "Herkes için sustur"
            }
            onClick={onToggleServerMute}
            accent
          />
          <MenuButton
            icon={participant.isServerDeafened ? Volume2 : ShieldCheck}
            label={
              participant.isServerDeafened
                ? "Genel sağırlaştırmayı kaldır"
                : "Herkes için sağırlaştır"
            }
            onClick={onToggleServerDeafen}
            accent
          />
        </div>
      ) : null}
    </div>
  );
}

function MenuButton({
  icon: Icon,
  label,
  onClick,
  disabled = false,
  accent = false,
}: {
  icon: typeof Mic;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  accent?: boolean;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      onClick={onClick}
      className={`flex h-10 w-full items-center gap-2.5 rounded-xl px-2.5 text-left text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        accent
          ? "text-violet-200 hover:bg-violet-500/[0.1]"
          : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
      }`}
    >
      <Icon aria-hidden="true" size={15} />
      {label}
    </button>
  );
}
