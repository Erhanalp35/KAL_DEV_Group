"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  CameraOff,
  ChevronDown,
  Crown,
  Headphones,
  Mic,
  MicOff,
  MonitorUp,
  MoreHorizontal,
  PhoneOff,
  Pin,
  Settings2,
  Users,
  VolumeX,
} from "lucide-react";
import VoiceParticipantMenu from "./VoiceParticipantMenu";
import useVoicePeerConnections from "./useVoicePeerConnections";
import type {
  ParticipantMenuState,
  VoiceParticipant,
  VoiceRoomSnapshot,
} from "./types";

type MediaDeviceOption = {
  deviceId: string;
  label: string;
};

type StageItem = {
  id: string;
  participant: VoiceParticipant;
  kind: "screen" | "camera" | "participant";
};

const SNAPSHOT_INTERVAL_MS = 4_000;
const MAX_TOP_PARTICIPANTS = 6;
const RESUME_REMOTE_AUDIO_EVENT = "kaldev:resume-remote-audio";
const SPEAKING_RELEASE_DELAY_MS = 650;
const SPEAKING_UPDATE_INTERVAL_MS = 400;

export default function VoiceRoomExperience({
  roomId,
  title,
  capacity,
  ownerId,
  currentUserId,
  participants,
}: {
  roomId: string;
  title: string;
  capacity: number;
  ownerId: string;
  currentUserId: string;
  participants: VoiceParticipant[];
}) {
  const router = useRouter();
  const testOutputAudioRef = useRef<HTMLAudioElement>(null);
  const microphoneStreamRef = useRef<MediaStream | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const speakingStateRef = useRef(false);
  const speakingSilenceStartedAtRef = useRef<number | null>(null);
  const lastSpeakingUpdateAtRef = useRef(0);
  const screenStoppingRef = useRef(false);
  const [roomOwnerId, setRoomOwnerId] = useState(ownerId);
  const [roomParticipants, setRoomParticipants] = useState(participants);
  const [microphoneOn, setMicrophoneOn] = useState(false);
  const [localSpeaking, setLocalSpeaking] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [screenOn, setScreenOn] = useState(false);
  const [localCameraStream, setLocalCameraStream] =
    useState<MediaStream | null>(null);
  const [localScreenStream, setLocalScreenStream] =
    useState<MediaStream | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [mediaError, setMediaError] = useState("");
  const [inputs, setInputs] = useState<MediaDeviceOption[]>([]);
  const [outputs, setOutputs] = useState<MediaDeviceOption[]>([]);
  const [cameras, setCameras] = useState<MediaDeviceOption[]>([]);
  const [selectedInput, setSelectedInput] = useState("");
  const [selectedOutput, setSelectedOutput] = useState("");
  const [selectedCamera, setSelectedCamera] = useState("");
  const [pinnedUserIds, setPinnedUserIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [locallyMutedUserIds, setLocallyMutedUserIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [participantVolumes, setParticipantVolumes] = useState<
    Record<string, number>
  >({});
  const [blockedAudioUserIds, setBlockedAudioUserIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [menu, setMenu] = useState<ParticipantMenuState | null>(null);
  const participantUserIds = useMemo(
    () => roomParticipants.map((participant) => participant.userId),
    [roomParticipants],
  );
  const {
    connectionStates,
    iceProvider,
    mediaStats,
    remoteMedia,
    remoteSpeakingUserIds,
    replaceLocalTrack,
  } =
    useVoicePeerConnections({
    roomId,
    currentUserId,
    participantIds: participantUserIds,
    microphoneStreamRef,
    cameraStreamRef,
    screenStreamRef,
    onConnectionError: setMediaError,
    });

  const currentParticipant = roomParticipants.find(
    (participant) => participant.userId === currentUserId,
  );
  const isRoomOwner = roomOwnerId === currentUserId;
  const effectiveDeafened = Boolean(
    currentParticipant?.isDeafened || currentParticipant?.isServerDeafened,
  );
  const effectiveMicrophoneOn = Boolean(
    microphoneOn &&
      !currentParticipant?.isServerMuted &&
      !currentParticipant?.isServerDeafened,
  );
  const remoteParticipantIds = participantUserIds.filter(
    (userId) => userId !== currentUserId,
  );
  const remoteConnectionStates = remoteParticipantIds.map(
    (userId) => connectionStates[userId] ?? "new",
  );
  const remoteTransportTypes = remoteParticipantIds.map(
    (userId) => mediaStats[userId]?.transport ?? "unknown",
  );
  const totalAudioBytesSent = remoteParticipantIds.reduce(
    (total, userId) => total + (mediaStats[userId]?.audioBytesSent ?? 0),
    0,
  );
  const totalAudioBytesReceived = remoteParticipantIds.reduce(
    (total, userId) => total + (mediaStats[userId]?.audioBytesReceived ?? 0),
    0,
  );
  const selectedTransportLabel =
    remoteTransportTypes.some((transport) => transport === "relay")
      ? "TURN RELAY"
      : remoteTransportTypes.length > 0 &&
          remoteTransportTypes.every((transport) => transport === "direct")
        ? "DOĞRUDAN"
        : iceProvider === "cloudflare" || iceProvider === "static"
          ? "TURN HAZIR"
          : "DOĞRUDAN";
  const voiceConnectionStatus =
    remoteParticipantIds.length === 0
      ? "HAZIR"
      : remoteConnectionStates.some(
            (state) => state === "failed" || state === "disconnected",
          )
        ? "YENİDEN BAĞLANIYOR"
        : remoteConnectionStates.every((state) => state === "connected")
          ? "BAĞLI"
          : "BAĞLANIYOR";

  const markAudioPlaybackBlocked = useCallback((userId: string) => {
    setBlockedAudioUserIds((current) => {
      const next = new Set(current);
      next.add(userId);
      return next;
    });
  }, []);

  const markAudioPlaybackReady = useCallback((userId: string) => {
    setBlockedAudioUserIds((current) => {
      if (!current.has(userId)) return current;
      const next = new Set(current);
      next.delete(userId);
      return next;
    });
  }, []);

  const resumeRemoteAudio = () => {
    window.dispatchEvent(new Event(RESUME_REMOTE_AUDIO_EVENT));
  };

  const updateParticipantLocally = useCallback(
    (userId: string, update: Partial<VoiceParticipant>) => {
      setRoomParticipants((current) =>
        current.map((participant) =>
          participant.userId === userId
            ? { ...participant, ...update }
            : participant,
        ),
      );
    },
    [],
  );

  const updateVoiceState = useCallback(
    async (targetUserId: string, update: Partial<VoiceParticipant>) => {
      const response = await fetch(`/api/voice-rooms/${roomId}/state`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId, ...update }),
      });

      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as {
          message?: string;
        };
        setMediaError(
          body.message ?? "Sesli oda ayarı kaydedilemedi.",
        );
        return false;
      }
      updateParticipantLocally(targetUserId, update);
      return true;
    },
    [roomId, updateParticipantLocally],
  );

  const refreshSnapshot = useCallback(async () => {
    const response = await fetch(`/api/voice-rooms/${roomId}/heartbeat`, {
      method: "POST",
      keepalive: true,
    });
    if (!response.ok) return;
    const snapshot = (await response.json()) as VoiceRoomSnapshot;
    if (!snapshot.active) {
      router.replace("/app/sesli-odalar");
      return;
    }
    if (snapshot.ownerId) setRoomOwnerId(snapshot.ownerId);
    if (snapshot.participants) setRoomParticipants(snapshot.participants);
  }, [roomId, router]);

  const refreshDevices = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    const devices = await navigator.mediaDevices.enumerateDevices();
    const mapDevices = (kind: MediaDeviceKind, fallback: string) =>
      devices
        .filter((device) => device.kind === kind)
        .map((device, index) => ({
          deviceId: device.deviceId,
          label: device.label || `${fallback} ${index + 1}`,
        }));

    setInputs(mapDevices("audioinput", "Mikrofon"));
    setOutputs(mapDevices("audiooutput", "Hoparlör"));
    setCameras(mapDevices("videoinput", "Kamera"));
  }, []);

  const stopLocalMedia = useCallback(() => {
    microphoneStreamRef.current?.getTracks().forEach((track) => track.stop());
    cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
    screenStreamRef.current?.getTracks().forEach((track) => track.stop());
    microphoneStreamRef.current = null;
    cameraStreamRef.current = null;
    screenStreamRef.current = null;
  }, []);

  useEffect(() => {
    const initialRefresh = window.setTimeout(() => {
      void refreshDevices();
      void refreshSnapshot();
    }, 0);
    const snapshotTimer = window.setInterval(
      () => void refreshSnapshot(),
      SNAPSHOT_INTERVAL_MS,
    );
    const handleDeviceChange = () => void refreshDevices();
    const handlePageHide = () => {
      navigator.sendBeacon(`/api/voice-rooms/${roomId}/leave`);
    };
    const closeMenu = () => setMenu(null);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenu(null);
        setSettingsOpen(false);
      }
    };

    navigator.mediaDevices?.addEventListener("devicechange", handleDeviceChange);
    window.addEventListener("pagehide", handlePageHide);
    window.addEventListener("pointerdown", closeMenu);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(initialRefresh);
      window.clearInterval(snapshotTimer);
      navigator.mediaDevices?.removeEventListener(
        "devicechange",
        handleDeviceChange,
      );
      window.removeEventListener("pagehide", handlePageHide);
      window.removeEventListener("pointerdown", closeMenu);
      window.removeEventListener("keydown", handleKeyDown);
      stopLocalMedia();
    };
  }, [refreshDevices, refreshSnapshot, roomId, stopLocalMedia]);

  useEffect(() => {
    if (
      currentParticipant?.isServerMuted ||
      currentParticipant?.isServerDeafened
    ) {
      microphoneStreamRef.current?.getAudioTracks().forEach((track) => {
        track.enabled = false;
      });
    }
  }, [
    currentParticipant?.isServerDeafened,
    currentParticipant?.isServerMuted,
  ]);

  useEffect(() => {
    if (!effectiveMicrophoneOn || !microphoneStreamRef.current) return;

    const audioContext = new AudioContext();
    const analyser = audioContext.createAnalyser();
    const source = audioContext.createMediaStreamSource(
      microphoneStreamRef.current,
    );
    const samples = new Uint8Array(analyser.frequencyBinCount);
    analyser.fftSize = 512;
    source.connect(analyser);
    let frame = 0;

    const measure = () => {
      analyser.getByteFrequencyData(samples);
      const average =
        samples.reduce((total, value) => total + value, 0) / samples.length;
      const now = performance.now();
      const hasVoice = average > 16;

      if (hasVoice) {
        speakingSilenceStartedAtRef.current = null;

        if (
          !speakingStateRef.current &&
          now - lastSpeakingUpdateAtRef.current >=
            SPEAKING_UPDATE_INTERVAL_MS
        ) {
          speakingStateRef.current = true;
          lastSpeakingUpdateAtRef.current = now;
          setLocalSpeaking(true);
        }
      } else if (speakingStateRef.current) {
        speakingSilenceStartedAtRef.current ??= now;

        if (
          now - speakingSilenceStartedAtRef.current >=
            SPEAKING_RELEASE_DELAY_MS &&
          now - lastSpeakingUpdateAtRef.current >=
            SPEAKING_UPDATE_INTERVAL_MS
        ) {
          speakingStateRef.current = false;
          speakingSilenceStartedAtRef.current = null;
          lastSpeakingUpdateAtRef.current = now;
          setLocalSpeaking(false);
        }
      }
      frame = window.requestAnimationFrame(measure);
    };
    frame = window.requestAnimationFrame(measure);

    return () => {
      window.cancelAnimationFrame(frame);
      source.disconnect();
      void audioContext.close();
      if (speakingStateRef.current) {
        speakingStateRef.current = false;
        speakingSilenceStartedAtRef.current = null;
        setLocalSpeaking(false);
      }
    };
  }, [effectiveMicrophoneOn]);

  const ensureMicrophoneStream = async (inputDeviceId = selectedInput) => {
    if (microphoneStreamRef.current) return microphoneStreamRef.current;
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        ...(inputDeviceId
          ? { deviceId: { exact: inputDeviceId } }
          : {}),
        autoGainControl: true,
        channelCount: 1,
        echoCancellation: true,
        noiseSuppression: true,
        sampleRate: 48_000,
      },
      video: false,
    });
    const audioTrack = stream.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.contentHint = "speech";
    }
    microphoneStreamRef.current = stream;
    await refreshDevices();
    return stream;
  };

  const toggleMicrophone = async () => {
    if (currentParticipant?.isServerMuted) {
      setMediaError("Oda kurucusu mikrofonunu susturdu.");
      return;
    }

    try {
      setMediaError("");
      if (effectiveMicrophoneOn) {
        microphoneStreamRef.current?.getAudioTracks().forEach((track) => {
          track.enabled = false;
        });
        setMicrophoneOn(false);
        setLocalSpeaking(false);
        await updateVoiceState(currentUserId, {
          isMuted: true,
          isSpeaking: false,
        });
        return;
      }

      const stream = await ensureMicrophoneStream();
      stream.getAudioTracks().forEach((track) => {
        track.enabled = true;
      });
      await replaceLocalTrack("audio", stream);
      setMicrophoneOn(true);
      await updateVoiceState(currentUserId, {
        isMuted: false,
        isDeafened: false,
      });
    } catch {
      setMediaError(
        "Mikrofona erişilemedi. Tarayıcı izinlerini ve seçili cihazı kontrol et.",
      );
    }
  };

  const toggleSelfDeafen = async () => {
    const nextValue = !currentParticipant?.isDeafened;
    if (nextValue) {
      microphoneStreamRef.current?.getAudioTracks().forEach((track) => {
        track.enabled = false;
      });
      setMicrophoneOn(false);
      setLocalSpeaking(false);
    }
    await updateVoiceState(currentUserId, {
      isDeafened: nextValue,
      ...(nextValue ? { isMuted: true, isSpeaking: false } : {}),
    });
  };

  const toggleCamera = async () => {
    try {
      setMediaError("");
      if (cameraOn) {
        await replaceLocalTrack("camera", null);
        cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
        cameraStreamRef.current = null;
        setLocalCameraStream(null);
        setCameraOn(false);
        await updateVoiceState(currentUserId, { cameraOn: false });
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          ...(selectedCamera
            ? { deviceId: { exact: selectedCamera } }
            : {}),
          width: { ideal: 640, max: 960 },
          height: { ideal: 360, max: 540 },
          frameRate: { ideal: 18, max: 20 },
        },
        audio: false,
      });
      const cameraTrack = stream.getVideoTracks()[0];
      if (cameraTrack) {
        cameraTrack.contentHint = "motion";
      }
      cameraStreamRef.current = stream;
      setLocalCameraStream(stream);
      await replaceLocalTrack("camera", stream);
      setCameraOn(true);
      await updateVoiceState(currentUserId, { cameraOn: true });
      await refreshDevices();
    } catch {
      setMediaError(
        "Kameraya erişilemedi. Tarayıcı izinlerini ve seçili cihazı kontrol et.",
      );
    }
  };

  const stopScreenShare = useCallback(async () => {
    if (screenStoppingRef.current) {
      return;
    }

    screenStoppingRef.current = true;
    const stream = screenStreamRef.current;
    screenStreamRef.current = null;

    try {
      await replaceLocalTrack("screen", null);
      stream?.getTracks().forEach((track) => track.stop());
      setLocalScreenStream(null);
      setScreenOn(false);
      await updateVoiceState(currentUserId, { screenOn: false });
    } finally {
      screenStoppingRef.current = false;
    }
  }, [currentUserId, replaceLocalTrack, updateVoiceState]);

  const toggleScreenShare = async () => {
    try {
      setMediaError("");
      if (screenOn) {
        await stopScreenShare();
        return;
      }

      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          width: { max: 1920 },
          height: { max: 1080 },
          frameRate: { ideal: 15, max: 20 },
        },
        audio: false,
      });
      const screenTrack = stream.getVideoTracks()[0];
      if (!screenTrack) {
        stream.getTracks().forEach((track) => track.stop());
        throw new Error("Ekran görüntüsü alınamadı.");
      }
      screenTrack.contentHint = "detail";

      const shareAccepted = await updateVoiceState(currentUserId, {
        screenOn: true,
      });
      if (!shareAccepted) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      try {
        screenStreamRef.current = stream;
        setLocalScreenStream(stream);
        await replaceLocalTrack("screen", stream);
        screenTrack.addEventListener(
          "ended",
          () => void stopScreenShare(),
          { once: true },
        );
        setScreenOn(true);
      } catch (error) {
        screenStreamRef.current = null;
        setLocalScreenStream(null);
        stream.getTracks().forEach((track) => track.stop());
        await updateVoiceState(currentUserId, { screenOn: false });
        throw error;
      }
    } catch {
      setMediaError("Ekran paylaşımı başlatılamadı.");
    }
  };

  const changeInput = async (event: ChangeEvent<HTMLSelectElement>) => {
    const deviceId = event.target.value;
    setSelectedInput(deviceId);
    const wasEnabled = effectiveMicrophoneOn;
    microphoneStreamRef.current?.getTracks().forEach((track) => track.stop());
    microphoneStreamRef.current = null;
    setMicrophoneOn(false);
    if (wasEnabled) {
      try {
        const stream = await ensureMicrophoneStream(deviceId);
        stream.getAudioTracks().forEach((track) => {
          track.enabled = true;
        });
        await replaceLocalTrack("audio", stream);
        setMicrophoneOn(true);
        await updateVoiceState(currentUserId, {
          isMuted: false,
          isDeafened: false,
        });
      } catch {
        setMediaError("Seçilen mikrofona geçilemedi.");
      }
    }
  };

  const changeOutput = (event: ChangeEvent<HTMLSelectElement>) => {
    const deviceId = event.target.value;
    setSelectedOutput(deviceId);
  };

  const testOutput = async () => {
    try {
      setMediaError("");
      const audioContext = new AudioContext();
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const destination = audioContext.createMediaStreamDestination();
      gain.gain.value = 0.08;
      oscillator.frequency.value = 440;
      oscillator.connect(gain);
      gain.connect(destination);
      if (testOutputAudioRef.current) {
        testOutputAudioRef.current.srcObject = destination.stream;
        await testOutputAudioRef.current.play();
      }
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.25);
      oscillator.addEventListener("ended", () => void audioContext.close(), {
        once: true,
      });
    } catch {
      setMediaError("Ses çıkışı sınaması başlatılamadı.");
    }
  };

  const leaveRoom = () => {
    if (isLeaving) return;
    setIsLeaving(true);
    stopLocalMedia();
    const leaveRequest = fetch(`/api/voice-rooms/${roomId}/leave`, {
      method: "POST",
      keepalive: true,
    });
    router.replace(`/app/sesli-odalar?ayrilan=${encodeURIComponent(roomId)}`);
    void leaveRequest.then((response) => {
      if (response.ok) {
        router.replace("/app/sesli-odalar");
        router.refresh();
      }
    });
  };

  const orderMap = useMemo(
    () =>
      new Map(
        roomParticipants.map((participant, index) => [
          participant.userId,
          index,
        ]),
      ),
    [roomParticipants],
  );

  const displayedParticipants = useMemo(
    () =>
      roomParticipants.map((participant) => ({
        ...participant,
        isSpeaking:
          participant.userId === currentUserId
            ? localSpeaking
            : remoteSpeakingUserIds.has(participant.userId),
      })),
    [
      currentUserId,
      localSpeaking,
      remoteSpeakingUserIds,
      roomParticipants,
    ],
  );

  const sortedParticipants = useMemo(
    () =>
      [...displayedParticipants].sort((left, right) => {
        const score = (participant: VoiceParticipant) =>
          Number(participant.screenOn) * 100 +
          Number(participant.cameraOn) * 50 +
          Number(participant.isSpeaking) * 20;
        return (
          score(right) -
          score(left) +
          ((orderMap.get(left.userId) ?? 0) -
            (orderMap.get(right.userId) ?? 0)) /
            100
        );
      }),
    [displayedParticipants, orderMap],
  );

  const stageItems = useMemo(() => {
    const activeScreen = sortedParticipants.find(
      (participant) => participant.screenOn,
    );

    if (activeScreen) {
      return [
        {
          id: `screen-${activeScreen.userId}`,
          participant: activeScreen,
          kind: "screen" as const,
        },
      ];
    }

    const items: StageItem[] = [];
    for (const participant of sortedParticipants) {
      if (pinnedUserIds.has(participant.userId)) {
        items.push({
          id: `pinned-${participant.userId}`,
          participant,
          kind: participant.cameraOn ? "camera" : "participant",
        });
      }
    }
    return items.slice(0, 4);
  }, [pinnedUserIds, sortedParticipants]);

  const topParticipants = sortedParticipants
    .filter((participant) => !pinnedUserIds.has(participant.userId))
    .slice(0, MAX_TOP_PARTICIPANTS);

  const openParticipantMenu = (
    event: React.MouseEvent,
    participantId: string,
  ) => {
    event.preventDefault();
    event.stopPropagation();
    const width = 288;
    const height = 350;
    setMenu({
      participantId,
      x: Math.max(8, Math.min(event.clientX, window.innerWidth - width - 8)),
      y: Math.max(8, Math.min(event.clientY, window.innerHeight - height - 8)),
    });
  };

  const toggleLocalMute = (userId: string) => {
    setLocallyMutedUserIds((current) => {
      const next = new Set(current);
      if (next.has(userId)) next.delete(userId);
      else next.add(userId);
      return next;
    });
    setMenu(null);
  };

  const togglePin = (userId: string) => {
    setPinnedUserIds((current) => {
      const next = new Set(current);
      if (next.has(userId)) next.delete(userId);
      else next.add(userId);
      return next;
    });
    setMenu(null);
  };

  const menuParticipant = menu
    ? roomParticipants.find(
        (participant) => participant.id === menu.participantId,
      )
    : undefined;

  return (
    <div className="-m-4 flex min-h-[calc(100dvh-72px)] flex-col overflow-hidden bg-[#08090d] sm:-m-6 lg:-m-8">
      <audio ref={testOutputAudioRef} autoPlay className="hidden" />
      {roomParticipants
        .filter((participant) => participant.userId !== currentUserId)
        .map((participant) => (
          <RemoteAudio
            key={participant.id}
            participantUserId={participant.userId}
            stream={remoteMedia[participant.userId]?.audio ?? null}
            muted={
              effectiveDeafened ||
              locallyMutedUserIds.has(participant.userId)
            }
            volume={participantVolumes[participant.userId] ?? 100}
            outputDeviceId={selectedOutput}
            onPlaybackBlocked={markAudioPlaybackBlocked}
            onPlaybackReady={markAudioPlaybackReady}
          />
        ))}

      <header className="flex min-h-16 items-center gap-3 border-b border-white/[0.07] px-4 sm:px-6">
        <span className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-violet-500/[0.12] text-violet-300">
          <Users aria-hidden="true" size={18} />
        </span>
        <div className="min-w-0">
          <h1 className="truncate font-semibold text-white">{title}</h1>
          <p className="text-xs text-zinc-500">
            {roomParticipants.length}/{capacity} kişi odada
          </p>
        </div>
        {isRoomOwner ? (
          <span className="hidden items-center gap-1.5 rounded-full border border-amber-400/15 bg-amber-500/[0.07] px-3 py-1.5 text-[10px] font-bold text-amber-200 sm:inline-flex">
            <Crown aria-hidden="true" size={12} />
            ODA KURUCUSU
          </span>
        ) : null}
        <span
          data-testid="voice-connection-status"
          data-audio-bytes-sent={totalAudioBytesSent}
          data-audio-bytes-received={totalAudioBytesReceived}
          className={`ml-auto inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-bold ${
            voiceConnectionStatus === "BAĞLI"
              ? "border-emerald-400/15 bg-emerald-500/[0.08] text-emerald-300"
              : voiceConnectionStatus === "YENİDEN BAĞLANIYOR"
                ? "border-amber-400/15 bg-amber-500/[0.08] text-amber-200"
                : "border-violet-400/15 bg-violet-500/[0.08] text-violet-200"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              voiceConnectionStatus === "BAĞLI"
                ? "bg-emerald-400"
                : voiceConnectionStatus === "YENİDEN BAĞLANIYOR"
                  ? "bg-amber-300"
                  : "bg-violet-300"
            }`}
          />
          {voiceConnectionStatus}
          {remoteParticipantIds.length > 0
            ? ` · ${selectedTransportLabel}`
            : ""}
        </span>
      </header>

      {blockedAudioUserIds.size > 0 ? (
        <button
          type="button"
          onClick={resumeRemoteAudio}
          className="mx-4 mt-3 flex min-h-11 items-center justify-center gap-2 rounded-[14px] border border-violet-400/20 bg-violet-500/[0.1] px-4 text-xs font-semibold text-violet-100 transition-colors hover:bg-violet-500/[0.16] sm:mx-6"
        >
          <Headphones aria-hidden="true" size={15} />
          Katılımcı Seslerini Etkinleştir
        </button>
      ) : null}

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_290px]">
        <section className="flex min-h-[620px] min-w-0 flex-col">
          <section
            aria-label="Katılımcı şeridi"
            className="border-b border-white/[0.06] bg-white/[0.015] p-3 sm:p-4"
          >
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
              {topParticipants.map((participant) => (
                <ParticipantTile
                  key={participant.id}
                  participant={participant}
                  currentUserId={currentUserId}
                  ownerId={roomOwnerId}
                  compact
                  mediaStream={
                    participant.userId === currentUserId
                      ? localCameraStream
                      : remoteMedia[participant.userId]?.camera
                  }
                  isLocallyMuted={locallyMutedUserIds.has(participant.userId)}
                  onContextMenu={openParticipantMenu}
                />
              ))}
            </div>
            {sortedParticipants.length > MAX_TOP_PARTICIPANTS ? (
              <p className="mt-2 text-right text-[10px] text-zinc-600">
                +{sortedParticipants.length - MAX_TOP_PARTICIPANTS} katılımcı
              </p>
            ) : null}
          </section>

          <section className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-4 sm:p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(124,58,237,0.09),transparent_52%)]"
            />
            {stageItems.length ? (
              <div
                className={`relative grid h-full max-h-[720px] w-full max-w-6xl gap-3 ${
                  stageItems.length === 1
                    ? "grid-cols-1"
                    : "grid-cols-1 md:grid-cols-2"
                }`}
              >
                {stageItems.map((item) => (
                  <ParticipantTile
                    key={item.id}
                    participant={item.participant}
                    currentUserId={currentUserId}
                    ownerId={roomOwnerId}
                    stageKind={item.kind}
                    mediaStream={
                      item.kind === "screen"
                        ? item.participant.userId === currentUserId
                          ? localScreenStream
                          : remoteMedia[item.participant.userId]?.screen
                        : item.participant.userId === currentUserId
                          ? localCameraStream
                          : remoteMedia[item.participant.userId]?.camera
                    }
                    isLocallyMuted={locallyMutedUserIds.has(
                      item.participant.userId,
                    )}
                    onContextMenu={openParticipantMenu}
                  />
                ))}
              </div>
            ) : (
              <div className="relative max-w-md text-center">
                <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-[24px] border border-violet-400/15 bg-violet-500/[0.08] text-violet-300">
                  <MonitorUp aria-hidden="true" size={30} />
                </span>
                <h2 className="mt-5 text-lg font-semibold text-white">
                  Ana sahne hazır
                </h2>
                <p className="mt-2 text-sm leading-6 text-zinc-500">
                  Bir ekran paylaşımı başladığında burada otomatik açılır. Bir
                  katılımcıya sağ tıklayarak görüntüsünü sabitleyebilirsin.
                </p>
              </div>
            )}
          </section>

          {mediaError ? (
            <p
              role="alert"
              className="mx-4 mb-3 rounded-xl border border-rose-400/20 bg-rose-500/[0.08] px-4 py-2 text-xs text-rose-200 sm:mx-6"
            >
              {mediaError}
            </p>
          ) : null}

          <VoiceControls
            microphoneOn={effectiveMicrophoneOn}
            cameraOn={cameraOn}
            screenOn={screenOn}
            deafened={effectiveDeafened}
            settingsOpen={settingsOpen}
            isLeaving={isLeaving}
            inputs={inputs}
            outputs={outputs}
            cameras={cameras}
            selectedInput={selectedInput}
            selectedOutput={selectedOutput}
            selectedCamera={selectedCamera}
            onToggleMicrophone={() => void toggleMicrophone()}
            onToggleCamera={() => void toggleCamera()}
            onToggleScreen={() => void toggleScreenShare()}
            onToggleDeafen={() => void toggleSelfDeafen()}
            onToggleSettings={() => setSettingsOpen((current) => !current)}
            onLeave={leaveRoom}
            onInputChange={changeInput}
            onOutputChange={changeOutput}
            onCameraChange={(event) => setSelectedCamera(event.target.value)}
            onTestOutput={() => void testOutput()}
          />
        </section>

        <aside className="border-t border-white/[0.07] bg-white/[0.02] p-4 lg:border-l lg:border-t-0">
          <h2 className="px-1 font-semibold text-white">Odadaki kişiler</h2>
          <p className="mt-1 px-1 text-[10px] text-zinc-600">
            Seçenekler için kişiye sağ tıkla.
          </p>
          <div className="mt-4 space-y-1.5">
            {sortedParticipants.map((participant) => (
              <button
                key={participant.id}
                type="button"
                onContextMenu={(event) =>
                  openParticipantMenu(event, participant.id)
                }
                onClick={(event) =>
                  openParticipantMenu(event, participant.id)
                }
                className="flex w-full items-center gap-3 rounded-[13px] p-2.5 text-left transition-colors hover:bg-white/[0.045]"
              >
                <ParticipantAvatar participant={participant} size="small" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5">
                    <span className="truncate text-sm text-zinc-200">
                      {participant.displayName}
                    </span>
                    {participant.userId === roomOwnerId ? (
                      <Crown
                        aria-label="Oda kurucusu"
                        size={11}
                        className="shrink-0 text-amber-300"
                      />
                    ) : null}
                  </span>
                  <span className="block text-[9px] text-zinc-600">
                    {participant.screenOn
                      ? "Ekran paylaşıyor"
                      : participant.cameraOn
                        ? "Kamera açık"
                        : participant.isSpeaking
                          ? "Konuşuyor"
                          : participant.kalCode}
                  </span>
                </span>
                <ParticipantStatus
                  participant={participant}
                  locallyMuted={locallyMutedUserIds.has(participant.userId)}
                />
                <MoreHorizontal
                  aria-hidden="true"
                  size={15}
                  className="text-zinc-600"
                />
              </button>
            ))}
          </div>
        </aside>
      </div>

      {menu && menuParticipant ? (
        <div onPointerDown={(event) => event.stopPropagation()}>
          <VoiceParticipantMenu
            participant={menuParticipant}
            currentUserId={currentUserId}
            isRoomOwner={isRoomOwner}
            isLocallyMuted={locallyMutedUserIds.has(menuParticipant.userId)}
            isPinned={pinnedUserIds.has(menuParticipant.userId)}
            volume={participantVolumes[menuParticipant.userId] ?? 100}
            position={{ x: menu.x, y: menu.y }}
            onToggleLocalMute={() =>
              toggleLocalMute(menuParticipant.userId)
            }
            onVolumeChange={(volume) =>
              setParticipantVolumes((current) => ({
                ...current,
                [menuParticipant.userId]: volume,
              }))
            }
            onTogglePin={() => togglePin(menuParticipant.userId)}
            onToggleSelfMute={() => {
              setMenu(null);
              void toggleMicrophone();
            }}
            onToggleSelfDeafen={() => {
              setMenu(null);
              void toggleSelfDeafen();
            }}
            onToggleServerMute={() => {
              setMenu(null);
              void updateVoiceState(menuParticipant.userId, {
                isServerMuted: !menuParticipant.isServerMuted,
              });
            }}
            onToggleServerDeafen={() => {
              setMenu(null);
              void updateVoiceState(menuParticipant.userId, {
                isServerDeafened: !menuParticipant.isServerDeafened,
                ...(!menuParticipant.isServerDeafened
                  ? { isServerMuted: true }
                  : {}),
              });
            }}
          />
        </div>
      ) : null}
    </div>
  );
}

function RemoteAudio({
  participantUserId,
  stream,
  muted,
  volume,
  outputDeviceId,
  onPlaybackBlocked,
  onPlaybackReady,
}: {
  participantUserId: string;
  stream: MediaStream | null;
  muted: boolean;
  volume: number;
  outputDeviceId: string;
  onPlaybackBlocked: (userId: string) => void;
  onPlaybackReady: (userId: string) => void;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const audioTrack = stream?.getAudioTracks()[0] ?? null;

    audio.srcObject = stream;
    audio.muted = muted;
    audio.volume = Math.min(1, Math.max(0, volume / 100));

    const output = audio as HTMLAudioElement & {
      setSinkId?: (sinkId: string) => Promise<void>;
    };
    if (outputDeviceId) {
      void output.setSinkId?.(outputDeviceId).catch(() => undefined);
    }

    const attemptPlayback = async () => {
      if (!stream || muted) {
        onPlaybackReady(participantUserId);
        return;
      }

      try {
        await audio.play();
        onPlaybackReady(participantUserId);
      } catch {
        onPlaybackBlocked(participantUserId);
      }
    };
    const resumeOnInteraction = () => void attemptPlayback();

    if (stream && !muted) {
      void attemptPlayback();
      audioTrack?.addEventListener("unmute", resumeOnInteraction);
      window.addEventListener(
        RESUME_REMOTE_AUDIO_EVENT,
        resumeOnInteraction,
      );
      window.addEventListener("pointerdown", resumeOnInteraction, {
        once: true,
      });
    } else {
      onPlaybackReady(participantUserId);
    }

    return () => {
      audioTrack?.removeEventListener("unmute", resumeOnInteraction);
      window.removeEventListener(
        RESUME_REMOTE_AUDIO_EVENT,
        resumeOnInteraction,
      );
      window.removeEventListener("pointerdown", resumeOnInteraction);
    };
  }, [
    muted,
    onPlaybackBlocked,
    onPlaybackReady,
    outputDeviceId,
    participantUserId,
    stream,
    volume,
  ]);

  return <audio ref={audioRef} autoPlay playsInline className="hidden" />;
}

function MediaVideo({
  stream,
  contain,
}: {
  stream: MediaStream | null;
  contain: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.srcObject = stream;
    if (stream) {
      void video.play().catch(() => undefined);
    }
  }, [stream]);

  return (
    <video
      ref={videoRef}
      muted
      autoPlay
      playsInline
      className={`absolute inset-0 h-full w-full bg-black ${
        contain ? "object-contain" : "object-cover"
      }`}
    />
  );
}

function ParticipantTile({
  participant,
  currentUserId,
  ownerId,
  compact = false,
  stageKind = "participant",
  mediaStream,
  isLocallyMuted,
  onContextMenu,
}: {
  participant: VoiceParticipant;
  currentUserId: string;
  ownerId: string;
  compact?: boolean;
  stageKind?: StageItem["kind"];
  mediaStream?: MediaStream | null;
  isLocallyMuted: boolean;
  onContextMenu: (event: React.MouseEvent, participantId: string) => void;
}) {
  const isCurrent = participant.userId === currentUserId;
  const hasCamera = stageKind === "camera" || (compact && participant.cameraOn);
  const isScreen = stageKind === "screen";
  const hasVideo = Boolean(mediaStream && (hasCamera || isScreen));

  return (
    <article
      onContextMenu={(event) => onContextMenu(event, participant.id)}
      className={`group relative isolate flex overflow-hidden border bg-[#11121a] transition-colors ${
        compact
          ? "aspect-video min-h-24 rounded-[16px]"
          : "min-h-[260px] rounded-[22px]"
      } ${
        participant.isSpeaking
          ? "border-emerald-400/55 shadow-[0_0_24px_rgba(52,211,153,0.1)]"
          : "border-white/[0.08]"
      }`}
    >
      {hasVideo ? (
        <MediaVideo stream={mediaStream ?? null} contain={isScreen} />
      ) : isScreen ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,rgba(124,58,237,.16),#090a10_68%)]">
          <MonitorUp aria-hidden="true" size={compact ? 22 : 38} className="text-violet-300" />
          {!compact ? (
            <p className="mt-3 text-sm font-medium text-zinc-300">
              {participant.displayName} ekran paylaşıyor
            </p>
          ) : null}
        </div>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_center,rgba(124,58,237,.1),transparent_64%)]">
          <ParticipantAvatar
            participant={participant}
            size={compact ? "medium" : "large"}
          />
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-black/75 to-transparent p-2.5 pt-10 sm:p-3">
        <p className="min-w-0 truncate text-xs font-semibold text-white">
          {participant.displayName}
          {isCurrent ? " (Sen)" : ""}
        </p>
        <span className="flex items-center gap-1.5">
          {participant.userId === ownerId ? (
            <Crown aria-label="Oda kurucusu" size={12} className="text-amber-300" />
          ) : null}
          {isScreen ? (
            <MonitorUp aria-label="Ekran paylaşıyor" size={13} className="text-violet-300" />
          ) : null}
          <ParticipantStatus
            participant={participant}
            locallyMuted={isLocallyMuted}
          />
        </span>
      </div>

      {!compact && stageKind !== "participant" ? (
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-black/45 px-2.5 py-1 text-[9px] font-bold text-zinc-200 backdrop-blur-md">
          {isScreen ? <MonitorUp aria-hidden="true" size={11} /> : <Pin aria-hidden="true" size={11} />}
          {isScreen ? "EKRAN PAYLAŞIMI" : "SABİTLENDİ"}
        </span>
      ) : null}
    </article>
  );
}

function ParticipantAvatar({
  participant,
  size,
}: {
  participant: VoiceParticipant;
  size: "small" | "medium" | "large";
}) {
  const classes = {
    small: "h-9 w-9 rounded-[12px] text-xs",
    medium: "h-12 w-12 rounded-[16px] text-sm",
    large: "h-24 w-24 rounded-[28px] text-2xl",
  }[size];

  return (
    <span
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-violet-300/15 bg-violet-600 font-bold text-white ${classes}`}
    >
      {participant.avatarUrl ? (
        <Image
          src={participant.avatarUrl}
          alt=""
          fill
          sizes={size === "large" ? "96px" : "48px"}
          unoptimized
          className="object-cover"
        />
      ) : (
        participant.displayName.slice(0, 1).toLocaleUpperCase("tr-TR")
      )}
    </span>
  );
}

function ParticipantStatus({
  participant,
  locallyMuted,
}: {
  participant: VoiceParticipant;
  locallyMuted: boolean;
}) {
  if (participant.isServerDeafened || participant.isDeafened) {
    return <Headphones aria-label="Sağırlaştırıldı" size={13} className="text-rose-300" />;
  }
  if (
    participant.isServerMuted ||
    participant.isMuted ||
    locallyMuted
  ) {
    return <MicOff aria-label="Susturuldu" size={13} className="text-rose-300" />;
  }
  return <Mic aria-label="Mikrofon açık" size={13} className="text-emerald-400" />;
}

function VoiceControls({
  microphoneOn,
  cameraOn,
  screenOn,
  deafened,
  settingsOpen,
  isLeaving,
  inputs,
  outputs,
  cameras,
  selectedInput,
  selectedOutput,
  selectedCamera,
  onToggleMicrophone,
  onToggleCamera,
  onToggleScreen,
  onToggleDeafen,
  onToggleSettings,
  onLeave,
  onInputChange,
  onOutputChange,
  onCameraChange,
  onTestOutput,
}: {
  microphoneOn: boolean;
  cameraOn: boolean;
  screenOn: boolean;
  deafened: boolean;
  settingsOpen: boolean;
  isLeaving: boolean;
  inputs: MediaDeviceOption[];
  outputs: MediaDeviceOption[];
  cameras: MediaDeviceOption[];
  selectedInput: string;
  selectedOutput: string;
  selectedCamera: string;
  onToggleMicrophone: () => void;
  onToggleCamera: () => void;
  onToggleScreen: () => void;
  onToggleDeafen: () => void;
  onToggleSettings: () => void;
  onLeave: () => void;
  onInputChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  onOutputChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  onCameraChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  onTestOutput: () => void;
}) {
  return (
    <div className="relative z-20 flex justify-center border-t border-white/[0.06] bg-[#0d0e14]/90 px-3 py-3 backdrop-blur-xl">
      {settingsOpen ? (
        <div className="absolute bottom-[calc(100%+10px)] left-1/2 w-[min(360px,calc(100vw-24px))] -translate-x-1/2 rounded-[18px] border border-white/[0.09] bg-[#11121a]/98 p-4 shadow-2xl backdrop-blur-xl">
          <h2 className="text-sm font-semibold text-white">
            Ses ve görüntü ayarları
          </h2>
          <DeviceSelect
            label="Mikrofon"
            value={selectedInput}
            devices={inputs}
            onChange={onInputChange}
          />
          <DeviceSelect
            label="Hoparlör / kulaklık"
            value={selectedOutput}
            devices={outputs}
            onChange={onOutputChange}
          />
          <button
            type="button"
            onClick={onTestOutput}
            className="mt-2 inline-flex h-9 items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 text-[11px] font-semibold text-zinc-300 hover:bg-white/[0.07]"
          >
            <Headphones aria-hidden="true" size={14} />
            Ses çıkışını sına
          </button>
          <DeviceSelect
            label="Kamera"
            value={selectedCamera}
            devices={cameras}
            onChange={onCameraChange}
          />
        </div>
      ) : null}

      <div className="flex items-center gap-2 rounded-[20px] border border-white/[0.08] bg-[#11121a] p-2 shadow-2xl sm:p-3">
        <ControlButton
          label={microphoneOn ? "Mikrofonu kapat" : "Mikrofonu aç"}
          active={microphoneOn}
          onClick={onToggleMicrophone}
          icon={microphoneOn ? Mic : MicOff}
        />
        <ControlButton
          label={deafened ? "Sesleri yeniden duy" : "Kendimi sağırlaştır"}
          active={deafened}
          onClick={onToggleDeafen}
          icon={deafened ? VolumeX : Headphones}
        />
        <ControlButton
          label={cameraOn ? "Kamerayı kapat" : "Kamerayı aç"}
          active={cameraOn}
          onClick={onToggleCamera}
          icon={cameraOn ? Camera : CameraOff}
        />
        <ControlButton
          label={screenOn ? "Ekran paylaşımını durdur" : "Ekranını paylaş"}
          active={screenOn}
          onClick={onToggleScreen}
          icon={MonitorUp}
        />
        <ControlButton
          label="Ses ve görüntü ayarları"
          active={settingsOpen}
          onClick={onToggleSettings}
          icon={Settings2}
        />
        <button
          type="button"
          onClick={onLeave}
          disabled={isLeaving}
          aria-label="Odadan ayrıl"
          className="flex h-11 min-w-11 items-center justify-center rounded-[14px] bg-rose-600 px-3 text-white transition-colors hover:bg-rose-500 disabled:opacity-60 sm:h-12 sm:min-w-12 sm:rounded-[15px]"
        >
          <PhoneOff aria-hidden="true" size={19} />
        </button>
      </div>
    </div>
  );
}

function ControlButton({
  label,
  active,
  onClick,
  icon: Icon,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  icon: typeof Mic;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={`flex h-11 w-11 items-center justify-center rounded-[14px] transition-colors sm:h-12 sm:w-12 sm:rounded-[15px] ${
        active
          ? "bg-violet-600 text-white"
          : "bg-white/[0.06] text-zinc-300 hover:bg-white/[0.1]"
      }`}
    >
      <Icon aria-hidden="true" size={19} />
    </button>
  );
}

function DeviceSelect({
  label,
  value,
  devices,
  onChange,
}: {
  label: string;
  value: string;
  devices: MediaDeviceOption[];
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void;
}) {
  return (
    <label className="mt-3 block text-[11px] font-medium text-zinc-400">
      {label}
      <span className="relative mt-1.5 block">
        <select
          value={value}
          onChange={onChange}
          className="h-10 w-full appearance-none rounded-xl border border-white/[0.08] bg-[#0b0c12] px-3 pr-9 text-xs text-zinc-200 outline-none focus:border-violet-400/40"
        >
          <option value="">Sistem varsayılanı</option>
          {devices.map((device) => (
            <option key={device.deviceId} value={device.deviceId}>
              {device.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          size={14}
          className="pointer-events-none absolute right-3 top-3 text-zinc-600"
        />
      </span>
    </label>
  );
}
