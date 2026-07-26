export type VoiceParticipant = {
  id: string;
  userId: string;
  displayName: string;
  kalCode: string;
  avatarUrl: string | null;
  isMuted: boolean;
  isDeafened: boolean;
  isServerMuted: boolean;
  isServerDeafened: boolean;
  isSpeaking: boolean;
  cameraOn: boolean;
  screenOn: boolean;
};

export type VoiceRoomSnapshot = {
  active: boolean;
  ownerId?: string;
  participants?: VoiceParticipant[];
};

export type ParticipantMenuState = {
  participantId: string;
  x: number;
  y: number;
};
