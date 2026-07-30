"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";

type MediaKind = "audio" | "camera" | "screen";
type SignalType = "offer" | "answer" | "ice" | "restart-request";
type SignalPayload =
  | RTCSessionDescriptionInit
  | RTCIceCandidateInit
  | Record<string, never>;

export type RemoteVoiceMedia = {
  audio: MediaStream | null;
  camera: MediaStream | null;
  screen: MediaStream | null;
};

export type VoicePeerConnectionState =
  | "new"
  | "connecting"
  | "connected"
  | "disconnected"
  | "failed"
  | "closed";

export type VoiceIceProvider = "cloudflare" | "static" | "stun";
export type VoiceTransportType = "relay" | "direct" | "unknown";

export type VoicePeerMediaStats = {
  audioBytesReceived: number;
  audioBytesSent: number;
  transport: VoiceTransportType;
};

type IceConfiguration = {
  iceServers: RTCIceServer[];
  iceTransportPolicy: RTCIceTransportPolicy;
  provider: VoiceIceProvider;
};

type SignalMessage = {
  id: string;
  fromUserId: string;
  type: SignalType;
  payload: SignalPayload;
  createdAt: string;
};

type PeerBundle = {
  connection: RTCPeerConnection;
  transceivers: Record<MediaKind, RTCRtpTransceiver>;
  publishedKinds: Set<MediaKind>;
  pendingCandidates: RTCIceCandidateInit[];
  polite: boolean;
  makingOffer: boolean;
  ignoreOffer: boolean;
  settingRemoteAnswer: boolean;
  negotiationTimer: number | null;
  restartTimer: number | null;
  negotiate: (iceRestart?: boolean) => Promise<void>;
  queueNegotiation: (iceRestart?: boolean) => void;
};

type StatsRecord = RTCStats & {
  bytesReceived?: number;
  bytesSent?: number;
  candidateType?: RTCIceCandidateType;
  kind?: string;
  localCandidateId?: string;
  mediaType?: string;
  nominated?: boolean;
  remoteCandidateId?: string;
  selectedCandidatePairId?: string;
  state?: string;
};

const SIGNAL_POLL_INTERVAL_MS = 650;
const STATS_POLL_INTERVAL_MS = 2_000;
const DISCONNECTED_RESTART_DELAY_MS = 2_500;
const AUDIO_MAX_BITRATE = 64_000;
const CAMERA_MAX_BITRATE = 420_000;
const CAMERA_MAX_FRAMERATE = 18;
const SCREEN_MAX_BITRATE = 1_600_000;
const SCREEN_MAX_FRAMERATE = 15;
const REMOTE_SPEAKING_POLL_INTERVAL_MS = 160;
const REMOTE_SPEAKING_RELEASE_MS = 420;
const REMOTE_SPEAKING_THRESHOLD = 0.012;
const FALLBACK_ICE_SERVERS: RTCIceServer[] = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
];

function emptyRemoteMedia(): RemoteVoiceMedia {
  return { audio: null, camera: null, screen: null };
}

function getTrack(kind: MediaKind, stream: MediaStream | null) {
  return kind === "audio"
    ? stream?.getAudioTracks()[0] ?? null
    : stream?.getVideoTracks()[0] ?? null;
}

function createPlaceholderVideoStream(
  width: number,
  height: number,
  frameRate: number,
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  context?.clearRect(0, 0, width, height);
  const stream = canvas.captureStream(frameRate);
  const track = stream.getVideoTracks()[0];

  if (track) {
    track.contentHint = "detail";
  }

  return stream;
}

async function configureSender(
  sender: RTCRtpSender,
  kind: MediaKind,
) {
  const parameters = sender.getParameters();
  const encoding = parameters.encodings?.[0];

  if (!encoding) {
    return;
  }

  if (kind === "audio") {
    encoding.maxBitrate = AUDIO_MAX_BITRATE;
    encoding.priority = "high";
  } else if (kind === "camera") {
    encoding.maxBitrate = CAMERA_MAX_BITRATE;
    encoding.maxFramerate = CAMERA_MAX_FRAMERATE;
    encoding.priority = "medium";
    parameters.degradationPreference = "maintain-framerate";
  } else {
    encoding.maxBitrate = SCREEN_MAX_BITRATE;
    encoding.maxFramerate = SCREEN_MAX_FRAMERATE;
    encoding.priority = "medium";
    parameters.degradationPreference = "maintain-resolution";
  }

  try {
    await sender.setParameters(parameters);
  } catch {
    // Bazı tarayıcılar SDP kurulmadan önce encoding ayarını kabul etmez.
  }
}

async function bindTransceiverStream(
  transceiver: RTCRtpTransceiver,
  kind: MediaKind,
  stream: MediaStream | null,
  publishStreamId = false,
) {
  if (transceiver.direction !== "sendrecv") {
    transceiver.direction = "sendrecv";
  }
  if (publishStreamId && stream) {
    transceiver.sender.setStreams(stream);
  }
  await transceiver.sender.replaceTrack(getTrack(kind, stream));
  await configureSender(transceiver.sender, kind);
}

function getMediaKind(
  event: RTCTrackEvent,
  transceivers: Record<MediaKind, RTCRtpTransceiver>,
  connection: RTCPeerConnection,
): MediaKind {
  if (event.track.kind === "audio") {
    return "audio";
  }

  if (event.transceiver === transceivers.screen) {
    return "screen";
  }

  const transceiverIndex = connection
    .getTransceivers()
    .indexOf(event.transceiver);

  return transceiverIndex >= 0 && transceiverIndex % 3 === 2
    ? "screen"
    : "camera";
}

function getSelectedTransport(stats: RTCStatsReport): VoiceTransportType {
  let selectedPair: StatsRecord | undefined;

  stats.forEach((rawReport) => {
    const report = rawReport as StatsRecord;

    if (
      report.type === "transport" &&
      report.selectedCandidatePairId
    ) {
      selectedPair = stats.get(
        report.selectedCandidatePairId,
      ) as StatsRecord | undefined;
    }

    if (
      !selectedPair &&
      report.type === "candidate-pair" &&
      report.state === "succeeded" &&
      report.nominated
    ) {
      selectedPair = report;
    }
  });

  if (!selectedPair) {
    return "unknown";
  }

  const localCandidate = stats.get(
    selectedPair.localCandidateId ?? "",
  ) as StatsRecord | undefined;
  const remoteCandidate = stats.get(
    selectedPair.remoteCandidateId ?? "",
  ) as StatsRecord | undefined;

  return localCandidate?.candidateType === "relay" ||
    remoteCandidate?.candidateType === "relay"
    ? "relay"
    : "direct";
}

function readAudioStats(stats: RTCStatsReport) {
  let audioBytesReceived = 0;
  let audioBytesSent = 0;

  stats.forEach((rawReport) => {
    const report = rawReport as StatsRecord;
    const mediaKind = report.kind ?? report.mediaType;

    if (mediaKind !== "audio") {
      return;
    }

    if (report.type === "inbound-rtp") {
      audioBytesReceived += report.bytesReceived ?? 0;
    } else if (report.type === "outbound-rtp") {
      audioBytesSent += report.bytesSent ?? 0;
    }
  });

  return { audioBytesReceived, audioBytesSent };
}

export default function useVoicePeerConnections({
  roomId,
  currentUserId,
  participantIds,
  microphoneStreamRef,
  cameraStreamRef,
  screenStreamRef,
  onConnectionError,
}: {
  roomId: string;
  currentUserId: string;
  participantIds: string[];
  microphoneStreamRef: RefObject<MediaStream | null>;
  cameraStreamRef: RefObject<MediaStream | null>;
  screenStreamRef: RefObject<MediaStream | null>;
  onConnectionError: (message: string) => void;
}) {
  const peersRef = useRef(new Map<string, PeerBundle>());
  const iceServersPromiseRef =
    useRef<Promise<IceConfiguration> | null>(null);
  const seenSignalIdsRef = useRef(new Set<string>());
  const signalCursorRef = useRef("1970-01-01T00:00:00.000Z");
  const pollingSignalsRef = useRef(false);
  const placeholderStreamsRef = useRef<{
    camera: MediaStream | null;
    screen: MediaStream | null;
  }>({ camera: null, screen: null });
  const lastRemoteVoiceAtRef = useRef(new Map<string, number>());
  const [remoteMedia, setRemoteMedia] = useState<
    Record<string, RemoteVoiceMedia>
  >({});
  const [connectionStates, setConnectionStates] = useState<
    Record<string, VoicePeerConnectionState>
  >({});
  const [mediaStats, setMediaStats] = useState<
    Record<string, VoicePeerMediaStats>
  >({});
  const [iceProvider, setIceProvider] =
    useState<VoiceIceProvider>("stun");
  const [remoteSpeakingUserIds, setRemoteSpeakingUserIds] = useState<
    Set<string>
  >(() => new Set());

  const getPlaceholderStream = useCallback(
    (kind: "camera" | "screen") => {
      const existing = placeholderStreamsRef.current[kind];
      if (existing) {
        return existing;
      }

      const stream =
        kind === "camera"
          ? createPlaceholderVideoStream(960, 540, CAMERA_MAX_FRAMERATE)
          : createPlaceholderVideoStream(
              1920,
              1080,
              SCREEN_MAX_FRAMERATE,
            );
      placeholderStreamsRef.current[kind] = stream;
      return stream;
    },
    [],
  );

  const loadIceServers = useCallback(() => {
    iceServersPromiseRef.current ??= fetch(
      `/api/voice-rooms/${roomId}/ice-servers`,
      { cache: "no-store" },
    )
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("ICE yapılandırması alınamadı.");
        }

        const body = (await response.json()) as {
          iceServers?: RTCIceServer[];
          provider?: VoiceIceProvider;
          warning?: string;
        };

        const provider = body.provider ?? "stun";
        setIceProvider(provider);
        if (body.warning) {
          onConnectionError(body.warning);
        }
        return {
          iceServers: body.iceServers?.length
            ? body.iceServers
            : FALLBACK_ICE_SERVERS,
          iceTransportPolicy:
            provider === "cloudflare" || provider === "static"
              ? "relay"
              : "all",
          provider,
        } satisfies IceConfiguration;
      })
      .catch(() => {
        setIceProvider("stun");
        onConnectionError(
          "TURN yapılandırması alınamadı. Doğrudan bağlantı deneniyor.",
        );
        return {
          iceServers: FALLBACK_ICE_SERVERS,
          iceTransportPolicy: "all",
          provider: "stun",
        } satisfies IceConfiguration;
      });

    return iceServersPromiseRef.current;
  }, [onConnectionError, roomId]);

  const sendSignal = useCallback(
    async (toUserId: string, type: SignalType, payload: SignalPayload) => {
      const response = await fetch(`/api/voice-rooms/${roomId}/signals`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ toUserId, type, payload }),
      });

      if (!response.ok && response.status !== 404) {
        throw new Error("Ses bağlantısı sinyali gönderilemedi.");
      }
    },
    [roomId],
  );

  const setRemoteStream = useCallback(
    (userId: string, kind: MediaKind, stream: MediaStream | null) => {
      setRemoteMedia((current) => {
        const previous = current[userId] ?? emptyRemoteMedia();

        return {
          ...current,
          [userId]: {
            ...previous,
            [kind]: stream,
          },
        };
      });
    },
    [],
  );

  const createPeer = useCallback(
    async (remoteUserId: string, initiateOffer: boolean) => {
      const existing = peersRef.current.get(remoteUserId);
      if (existing) {
        if (initiateOffer) {
          existing.queueNegotiation();
        }
        return existing;
      }

      const iceConfiguration = await loadIceServers();
      const peerCreatedWhileLoading = peersRef.current.get(remoteUserId);
      if (peerCreatedWhileLoading) {
        if (initiateOffer) {
          peerCreatedWhileLoading.queueNegotiation();
        }
        return peerCreatedWhileLoading;
      }

      const connection = new RTCPeerConnection({
        bundlePolicy: "max-bundle",
        iceCandidatePoolSize: 2,
        iceServers: iceConfiguration.iceServers,
        iceTransportPolicy: iceConfiguration.iceTransportPolicy,
        rtcpMuxPolicy: "require",
      });
      const audio = connection.addTransceiver("audio", {
        direction: "sendrecv",
      });
      const camera = connection.addTransceiver("video", {
        direction: "sendrecv",
      });
      const screen = connection.addTransceiver("video", {
        direction: "sendrecv",
      });
      const transceivers = { audio, camera, screen };
      const initialCameraStream =
        cameraStreamRef.current ?? getPlaceholderStream("camera");
      const initialScreenStream =
        screenStreamRef.current ?? getPlaceholderStream("screen");
      let pendingIceRestart = false;

      const bundle: PeerBundle = {
        connection,
        transceivers,
        publishedKinds: new Set(
          (
            [
              ["audio", microphoneStreamRef.current],
              ["camera", initialCameraStream],
              ["screen", initialScreenStream],
            ] as const
          )
            .filter(([, stream]) => Boolean(stream))
            .map(([kind]) => kind),
        ),
        pendingCandidates: [],
        polite: currentUserId > remoteUserId,
        makingOffer: false,
        ignoreOffer: false,
        settingRemoteAnswer: false,
        negotiationTimer: null,
        restartTimer: null,
        negotiate: async () => undefined,
        queueNegotiation: () => undefined,
      };

      const negotiate = async (iceRestart = false) => {
        if (connection.connectionState === "closed") {
          return;
        }

        pendingIceRestart ||= iceRestart;

        if (
          bundle.makingOffer ||
          connection.signalingState !== "stable"
        ) {
          bundle.queueNegotiation(pendingIceRestart);
          return;
        }

        bundle.makingOffer = true;
        const shouldRestartIce = pendingIceRestart;
        pendingIceRestart = false;

        try {
          const offer = await connection.createOffer({
            iceRestart: shouldRestartIce,
          });

          if (connection.signalingState !== "stable") {
            pendingIceRestart ||= shouldRestartIce;
            bundle.queueNegotiation(pendingIceRestart);
            return;
          }

          await connection.setLocalDescription(offer);
          await sendSignal(
            remoteUserId,
            "offer",
            connection.localDescription ?? offer,
          );
        } finally {
          bundle.makingOffer = false;
        }
      };

      const queueNegotiation = (iceRestart = false) => {
        pendingIceRestart ||= iceRestart;

        if (
          bundle.negotiationTimer !== null ||
          connection.connectionState === "closed"
        ) {
          return;
        }

        bundle.negotiationTimer = window.setTimeout(() => {
          bundle.negotiationTimer = null;
          void negotiate(pendingIceRestart).catch(() =>
            onConnectionError("Medya bağlantısı yeniden kurulamadı."),
          );
        }, 100);
      };

      bundle.negotiate = negotiate;
      bundle.queueNegotiation = queueNegotiation;
      peersRef.current.set(remoteUserId, bundle);
      setConnectionStates((current) => ({
        ...current,
        [remoteUserId]: "new",
      }));

      await Promise.all([
        bindTransceiverStream(
          audio,
          "audio",
          microphoneStreamRef.current,
          Boolean(microphoneStreamRef.current),
        ),
        bindTransceiverStream(
          camera,
          "camera",
          initialCameraStream,
          true,
        ),
        bindTransceiverStream(
          screen,
          "screen",
          initialScreenStream,
          true,
        ),
      ]);

      connection.addEventListener("icecandidate", (event) => {
        if (!event.candidate) {
          return;
        }

        void sendSignal(
          remoteUserId,
          "ice",
          event.candidate.toJSON(),
        ).catch(() =>
          onConnectionError("ICE adayı karşı tarafa gönderilemedi."),
        );
      });

      connection.addEventListener("track", (event) => {
        const kind = getMediaKind(event, transceivers, connection);
        const stream =
          event.streams[0] ?? new MediaStream([event.track]);

        setRemoteStream(remoteUserId, kind, stream);
        event.track.addEventListener(
          "ended",
          () => setRemoteStream(remoteUserId, kind, null),
          { once: true },
        );
      });

      connection.addEventListener("negotiationneeded", () => {
        bundle.queueNegotiation();
      });

      connection.addEventListener("signalingstatechange", () => {
        if (
          connection.signalingState === "stable" &&
          pendingIceRestart
        ) {
          bundle.queueNegotiation(pendingIceRestart);
        }
      });

      const updateConnectionState = () => {
        const state = connection.connectionState;
        setConnectionStates((current) => ({
          ...current,
          [remoteUserId]: state,
        }));

        if (state === "connected") {
          void Promise.all(
            (
              Object.entries(bundle.transceivers) as [
                MediaKind,
                RTCRtpTransceiver,
              ][]
            ).map(([kind, transceiver]) =>
              configureSender(transceiver.sender, kind),
            ),
          );

          if (bundle.restartTimer !== null) {
            window.clearTimeout(bundle.restartTimer);
            bundle.restartTimer = null;
          }
          return;
        }

        if (state === "failed") {
          onConnectionError(
            "Medya bağlantısı koptu. ICE bağlantısı yenileniyor.",
          );
          bundle.queueNegotiation(true);
          return;
        }

        if (state === "disconnected" && bundle.restartTimer === null) {
          bundle.restartTimer = window.setTimeout(() => {
            bundle.restartTimer = null;

            if (connection.connectionState === "disconnected") {
              bundle.queueNegotiation(true);
            }
          }, DISCONNECTED_RESTART_DELAY_MS);
        }
      };

      connection.addEventListener(
        "connectionstatechange",
        updateConnectionState,
      );
      connection.addEventListener("iceconnectionstatechange", () => {
        if (connection.iceConnectionState === "failed") {
          bundle.queueNegotiation(true);
        }
      });

      if (initiateOffer) {
        bundle.queueNegotiation();
      }

      return bundle;
    },
    [
      cameraStreamRef,
      currentUserId,
      getPlaceholderStream,
      loadIceServers,
      microphoneStreamRef,
      onConnectionError,
      screenStreamRef,
      sendSignal,
      setRemoteStream,
    ],
  );

  const processSignal = useCallback(
    async (signal: SignalMessage) => {
      const bundle =
        peersRef.current.get(signal.fromUserId) ??
        (await createPeer(signal.fromUserId, false));
      const connection = bundle.connection;

      if (signal.type === "restart-request") {
        bundle.queueNegotiation(true);
        return;
      }

      if (signal.type === "ice") {
        const candidate = signal.payload as RTCIceCandidateInit;

        if (bundle.ignoreOffer) {
          return;
        }

        if (connection.remoteDescription) {
          try {
            await connection.addIceCandidate(candidate);
          } catch {
            // Geçersiz veya eski bir ICE adayı diğer sinyalleri kilitlememeli.
          }
        } else {
          bundle.pendingCandidates.push(candidate);
        }
        return;
      }

      const description = signal.payload as RTCSessionDescriptionInit;
      const readyForOffer =
        !bundle.makingOffer &&
        (connection.signalingState === "stable" ||
          bundle.settingRemoteAnswer);
      const offerCollision =
        description.type === "offer" && !readyForOffer;

      bundle.ignoreOffer = !bundle.polite && offerCollision;
      if (bundle.ignoreOffer) {
        return;
      }

      bundle.settingRemoteAnswer = description.type === "answer";

      try {
        if (offerCollision && bundle.polite) {
          await connection.setLocalDescription({ type: "rollback" });
        }

        await connection.setRemoteDescription(description);
      } finally {
        bundle.settingRemoteAnswer = false;
      }

      for (const candidate of bundle.pendingCandidates.splice(0)) {
        try {
          await connection.addIceCandidate(candidate);
        } catch {
          // Aday eski bir SDP nesline aitse bağlantı yeni adaylarla devam eder.
        }
      }

      if (description.type === "offer") {
        const answer = await connection.createAnswer();
        await connection.setLocalDescription(answer);
        await sendSignal(
          signal.fromUserId,
          "answer",
          connection.localDescription ?? answer,
        );
      }
    },
    [createPeer, sendSignal],
  );

  const pollSignals = useCallback(async () => {
    if (pollingSignalsRef.current) {
      return;
    }
    pollingSignalsRef.current = true;

    try {
      const response = await fetch(
        `/api/voice-rooms/${roomId}/signals?after=${encodeURIComponent(
          signalCursorRef.current,
        )}`,
        { cache: "no-store" },
      );
      if (!response.ok) {
        return;
      }

      const body = (await response.json()) as {
        signals?: SignalMessage[];
      };

      for (const signal of body.signals ?? []) {
        if (seenSignalIdsRef.current.has(signal.id)) {
          continue;
        }

        try {
          await processSignal(signal);
        } catch {
          onConnectionError(
            "Bir WebRTC sinyali işlenemedi; bağlantı yenileniyor.",
          );
        } finally {
          // Tek bir bozuk sinyal kuyruğun tamamını sonsuza kadar kilitlememeli.
          seenSignalIdsRef.current.add(signal.id);
          signalCursorRef.current = signal.createdAt;
        }
      }

      if (seenSignalIdsRef.current.size > 600) {
        seenSignalIdsRef.current = new Set(
          [...seenSignalIdsRef.current].slice(-300),
        );
      }
    } finally {
      pollingSignalsRef.current = false;
    }
  }, [onConnectionError, processSignal, roomId]);

  const replaceLocalTrack = useCallback(
    async (kind: MediaKind, stream: MediaStream | null) => {
      const peers = [...peersRef.current.values()];
      const outgoingStream =
        stream ??
        (kind === "audio" ? null : getPlaceholderStream(kind));
      const nextTrack = getTrack(kind, outgoingStream);

      await Promise.all(
        peers.map(async (peer) => {
          const isFirstPublication =
            Boolean(nextTrack) && !peer.publishedKinds.has(kind);

          await bindTransceiverStream(
            peer.transceivers[kind],
            kind,
            outgoingStream,
            isFirstPublication,
          );

          if (isFirstPublication) {
            peer.publishedKinds.add(kind);
            peer.queueNegotiation();
          }
        }),
      );
    },
    [getPlaceholderStream],
  );

  useEffect(() => {
    const peers = peersRef.current;
    const startTimer = window.setTimeout(() => void pollSignals(), 0);
    const pollTimer = window.setInterval(
      () => void pollSignals(),
      SIGNAL_POLL_INTERVAL_MS,
    );

    return () => {
      window.clearTimeout(startTimer);
      window.clearInterval(pollTimer);

      for (const peer of peers.values()) {
        if (peer.negotiationTimer !== null) {
          window.clearTimeout(peer.negotiationTimer);
        }
        if (peer.restartTimer !== null) {
          window.clearTimeout(peer.restartTimer);
        }
        peer.connection.close();
      }
      peers.clear();
      placeholderStreamsRef.current.camera
        ?.getTracks()
        .forEach((track) => track.stop());
      placeholderStreamsRef.current.screen
        ?.getTracks()
        .forEach((track) => track.stop());
      placeholderStreamsRef.current = {
        camera: null,
        screen: null,
      };
    };
  }, [pollSignals]);

  useEffect(() => {
    const speakingTimer = window.setInterval(() => {
      const now = performance.now();
      const nextSpeakingUserIds = new Set<string>();

      for (const [remoteUserId, peer] of peersRef.current) {
        const hasVoice = peer.transceivers.audio.receiver
          .getSynchronizationSources()
          .some(
            (source) =>
              (source.audioLevel ?? 0) >= REMOTE_SPEAKING_THRESHOLD,
          );

        if (hasVoice) {
          lastRemoteVoiceAtRef.current.set(remoteUserId, now);
        }

        const lastVoiceAt =
          lastRemoteVoiceAtRef.current.get(remoteUserId) ?? 0;
        if (now - lastVoiceAt <= REMOTE_SPEAKING_RELEASE_MS) {
          nextSpeakingUserIds.add(remoteUserId);
        }
      }

      setRemoteSpeakingUserIds((current) => {
        if (
          current.size === nextSpeakingUserIds.size &&
          [...current].every((userId) =>
            nextSpeakingUserIds.has(userId),
          )
        ) {
          return current;
        }

        return nextSpeakingUserIds;
      });
    }, REMOTE_SPEAKING_POLL_INTERVAL_MS);

    return () => window.clearInterval(speakingTimer);
  }, []);

  useEffect(() => {
    const statsTimer = window.setInterval(() => {
      void Promise.all(
        [...peersRef.current.entries()].map(
          async ([remoteUserId, peer]) => {
            if (peer.connection.connectionState !== "connected") {
              return;
            }

            const stats = await peer.connection.getStats();
            const audioStats = readAudioStats(stats);
            const transport = getSelectedTransport(stats);

            setMediaStats((current) => ({
              ...current,
              [remoteUserId]: {
                ...audioStats,
                transport,
              },
            }));
          },
        ),
      );
    }, STATS_POLL_INTERVAL_MS);

    return () => window.clearInterval(statsTimer);
  }, []);

  useEffect(() => {
    const remoteIds = new Set(
      participantIds.filter((userId) => userId !== currentUserId),
    );

    for (const remoteUserId of remoteIds) {
      if (!peersRef.current.has(remoteUserId)) {
        void createPeer(remoteUserId, true).catch(() =>
          onConnectionError("WebRTC bağlantısı başlatılamadı."),
        );
      }
    }

    for (const [remoteUserId, peer] of peersRef.current) {
      if (remoteIds.has(remoteUserId)) {
        continue;
      }

      if (peer.negotiationTimer !== null) {
        window.clearTimeout(peer.negotiationTimer);
      }
      if (peer.restartTimer !== null) {
        window.clearTimeout(peer.restartTimer);
      }
      peer.connection.close();
      peersRef.current.delete(remoteUserId);
      setRemoteMedia((current) => {
        const next = { ...current };
        delete next[remoteUserId];
        return next;
      });
      setConnectionStates((current) => {
        const next = { ...current };
        delete next[remoteUserId];
        return next;
      });
      setMediaStats((current) => {
        const next = { ...current };
        delete next[remoteUserId];
        return next;
      });
    }
  }, [
    createPeer,
    currentUserId,
    onConnectionError,
    participantIds,
  ]);

  return {
    connectionStates,
    iceProvider,
    mediaStats,
    remoteMedia,
    remoteSpeakingUserIds,
    replaceLocalTrack,
  };
}
