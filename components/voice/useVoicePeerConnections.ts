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

type SignalMessage = {
  id: string;
  fromUserId: string;
  type: SignalType;
  payload: SignalPayload;
  createdAt: string;
};

type PeerBundle = {
  connection: RTCPeerConnection;
  senders: Record<MediaKind, RTCRtpSender>;
  transceivers: Record<MediaKind, RTCRtpTransceiver>;
  pendingCandidates: RTCIceCandidateInit[];
  isOfferer: boolean;
  restartTimer: number | null;
  renegotiationTimer: number | null;
  restartConnection: () => Promise<void>;
  scheduleRenegotiation: () => void;
};

const SIGNAL_POLL_INTERVAL_MS = 800;
const DISCONNECTED_RESTART_DELAY_MS = 2_500;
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

async function bindSenderStream(
  sender: RTCRtpSender,
  kind: MediaKind,
  stream: MediaStream | null,
) {
  sender.setStreams(...(stream ? [stream] : []));
  await sender.replaceTrack(getTrack(kind, stream));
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
  const iceServersPromiseRef = useRef<Promise<RTCIceServer[]> | null>(null);
  const seenSignalIdsRef = useRef(new Set<string>());
  const signalCursorRef = useRef("1970-01-01T00:00:00.000Z");
  const pollingSignalsRef = useRef(false);
  const [remoteMedia, setRemoteMedia] = useState<
    Record<string, RemoteVoiceMedia>
  >({});
  const [connectionStates, setConnectionStates] = useState<
    Record<string, VoicePeerConnectionState>
  >({});
  const [iceProvider, setIceProvider] =
    useState<VoiceIceProvider>("stun");

  const loadIceServers = useCallback(() => {
    iceServersPromiseRef.current ??= fetch(
      `/api/voice-rooms/${roomId}/ice-servers`,
      { cache: "no-store" },
    )
      .then(async (response) => {
        if (!response.ok) return FALLBACK_ICE_SERVERS;

        const body = (await response.json()) as {
          iceServers?: RTCIceServer[];
          provider?: VoiceIceProvider;
        };

        setIceProvider(body.provider ?? "stun");
        return body.iceServers?.length
          ? body.iceServers
          : FALLBACK_ICE_SERVERS;
      })
      .catch(() => {
        setIceProvider("stun");
        return FALLBACK_ICE_SERVERS;
      });

    return iceServersPromiseRef.current;
  }, [roomId]);

  const sendSignal = useCallback(
    async (toUserId: string, type: SignalType, payload: SignalPayload) => {
      const response = await fetch(`/api/voice-rooms/${roomId}/signals`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ toUserId, type, payload }),
      });

      if (!response.ok && response.status !== 404) {
        throw new Error("Ses bağlantısı kurulamadı.");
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
      if (existing) return existing;

      const iceServers = await loadIceServers();
      const peerCreatedWhileLoading = peersRef.current.get(remoteUserId);
      if (peerCreatedWhileLoading) return peerCreatedWhileLoading;

      const connection = new RTCPeerConnection({ iceServers });
      const audio = connection.addTransceiver("audio", {
        direction: "sendrecv",
      });
      const camera = connection.addTransceiver("video", {
        direction: "sendrecv",
      });
      const screen = connection.addTransceiver("video", {
        direction: "sendrecv",
      });
      const isOfferer = currentUserId < remoteUserId;
      let restartInProgress = false;

      const restartConnection = async () => {
        if (restartInProgress || connection.connectionState === "closed") {
          return;
        }

        restartInProgress = true;

        try {
          if (!isOfferer) {
            await sendSignal(remoteUserId, "restart-request", {});
            return;
          }

          connection.restartIce();
          const offer = await connection.createOffer({ iceRestart: true });
          await connection.setLocalDescription(offer);
          await sendSignal(
            remoteUserId,
            "offer",
            connection.localDescription ?? offer,
          );
        } finally {
          window.setTimeout(() => {
            restartInProgress = false;
          }, 1_500);
        }
      };

      const scheduleRenegotiation = () => {
        if (
          bundle.renegotiationTimer !== null ||
          connection.connectionState === "closed"
        ) {
          return;
        }

        const negotiateWhenStable = async () => {
          bundle.renegotiationTimer = null;

          if (connection.connectionState === "closed") {
            return;
          }

          if (connection.signalingState !== "stable") {
            bundle.renegotiationTimer = window.setTimeout(
              () => void negotiateWhenStable(),
              250,
            );
            return;
          }

          try {
            await restartConnection();
          } catch {
            onConnectionError("Medya bağlantısı yenilenemedi.");
          }
        };

        bundle.renegotiationTimer = window.setTimeout(
          () => void negotiateWhenStable(),
          0,
        );
      };

      const bundle: PeerBundle = {
        connection,
        senders: {
          audio: audio.sender,
          camera: camera.sender,
          screen: screen.sender,
        },
        transceivers: { audio, camera, screen },
        pendingCandidates: [],
        isOfferer,
        restartTimer: null,
        renegotiationTimer: null,
        restartConnection,
        scheduleRenegotiation,
      };

      peersRef.current.set(remoteUserId, bundle);
      setConnectionStates((current) => ({
        ...current,
        [remoteUserId]: "new",
      }));

      await Promise.all([
        bindSenderStream(
          audio.sender,
          "audio",
          microphoneStreamRef.current,
        ),
        bindSenderStream(camera.sender, "camera", cameraStreamRef.current),
        bindSenderStream(screen.sender, "screen", screenStreamRef.current),
      ]);

      connection.addEventListener("icecandidate", (event) => {
        if (!event.candidate) return;

        void sendSignal(
          remoteUserId,
          "ice",
          event.candidate.toJSON(),
        ).catch(() =>
          onConnectionError("Ses bağlantısı yenilenemedi."),
        );
      });

      connection.addEventListener("track", (event) => {
        const kind: MediaKind =
          event.transceiver === bundle.transceivers.audio
            ? "audio"
            : event.transceiver === bundle.transceivers.screen
              ? "screen"
              : "camera";
        const remoteStream =
          event.streams[0] ?? new MediaStream([event.track]);

        setRemoteStream(remoteUserId, kind, remoteStream);
        event.track.addEventListener(
          "ended",
          () => setRemoteStream(remoteUserId, kind, null),
          { once: true },
        );
      });

      const updateConnectionState = () => {
        const state = connection.connectionState;
        setConnectionStates((current) => ({
          ...current,
          [remoteUserId]: state,
        }));

        if (state === "connected") {
          if (bundle.restartTimer !== null) {
            window.clearTimeout(bundle.restartTimer);
            bundle.restartTimer = null;
          }
          return;
        }

        if (state === "failed") {
          onConnectionError(
            "Bir katılımcıyla ses bağlantısı kesildi. Bağlantı yeniden kuruluyor.",
          );
          void restartConnection().catch(() =>
            onConnectionError("Ses bağlantısı yeniden kurulamadı."),
          );
          return;
        }

        if (state === "disconnected" && bundle.restartTimer === null) {
          bundle.restartTimer = window.setTimeout(() => {
            bundle.restartTimer = null;

            if (connection.connectionState === "disconnected") {
              void restartConnection().catch(() =>
                onConnectionError("Ses bağlantısı yeniden kurulamadı."),
              );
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
          void restartConnection().catch(() =>
            onConnectionError("Ses bağlantısı yeniden kurulamadı."),
          );
        }
      });

      if (initiateOffer && isOfferer) {
        const offer = await connection.createOffer();
        await connection.setLocalDescription(offer);
        await sendSignal(
          remoteUserId,
          "offer",
          connection.localDescription ?? offer,
        );
      }

      return bundle;
    },
    [
      cameraStreamRef,
      currentUserId,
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
      let bundle = peersRef.current.get(signal.fromUserId);

      if (signal.type === "restart-request") {
        bundle ??= await createPeer(signal.fromUserId, false);

        if (bundle.isOfferer) {
          await bundle.restartConnection();
        }
        return;
      }

      if (signal.type === "offer") {
        bundle ??= await createPeer(signal.fromUserId, false);

        if (bundle.connection.signalingState === "have-local-offer") {
          await bundle.connection.setLocalDescription({ type: "rollback" });
        }

        await bundle.connection.setRemoteDescription(
          signal.payload as RTCSessionDescriptionInit,
        );

        for (const candidate of bundle.pendingCandidates.splice(0)) {
          await bundle.connection.addIceCandidate(candidate);
        }

        const answer = await bundle.connection.createAnswer();
        await bundle.connection.setLocalDescription(answer);
        await sendSignal(
          signal.fromUserId,
          "answer",
          bundle.connection.localDescription ?? answer,
        );
        return;
      }

      bundle ??= await createPeer(signal.fromUserId, false);

      if (signal.type === "answer") {
        if (bundle.connection.signalingState === "have-local-offer") {
          await bundle.connection.setRemoteDescription(
            signal.payload as RTCSessionDescriptionInit,
          );

          for (const candidate of bundle.pendingCandidates.splice(0)) {
            await bundle.connection.addIceCandidate(candidate);
          }
        }
        return;
      }

      const candidate = signal.payload as RTCIceCandidateInit;

      if (bundle.connection.remoteDescription) {
        await bundle.connection.addIceCandidate(candidate);
      } else {
        bundle.pendingCandidates.push(candidate);
      }
    },
    [createPeer, sendSignal],
  );

  const pollSignals = useCallback(async () => {
    if (pollingSignalsRef.current) return;
    pollingSignalsRef.current = true;

    try {
      const response = await fetch(
        `/api/voice-rooms/${roomId}/signals?after=${encodeURIComponent(
          signalCursorRef.current,
        )}`,
        { cache: "no-store" },
      );
      if (!response.ok) return;

      const body = (await response.json()) as { signals?: SignalMessage[] };

      for (const signal of body.signals ?? []) {
        if (seenSignalIdsRef.current.has(signal.id)) continue;

        try {
          await processSignal(signal);
          seenSignalIdsRef.current.add(signal.id);
          signalCursorRef.current = signal.createdAt;
        } catch {
          onConnectionError(
            "Ses bağlantısı kurulurken bir sorun oluştu. Bağlantı yeniden denenecek.",
          );
          break;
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

      await Promise.all(
        peers.map(async (peer) => {
          peer.transceivers[kind].direction = "sendrecv";
          await bindSenderStream(peer.senders[kind], kind, stream);
        }),
      );

      // Bazı tarayıcılar boş bir göndericiyle kurulan ilk SDP sonrasında
      // replaceTrack çağrısını medya akışına taşımıyor. İz değişikliğinden sonra
      // iki tarafı yeniden pazarlığa zorlamak bu tek yönlü ses durumunu giderir.
      peers.forEach((peer) => peer.scheduleRenegotiation());
    },
    [],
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
        if (peer.restartTimer !== null) {
          window.clearTimeout(peer.restartTimer);
        }
        if (peer.renegotiationTimer !== null) {
          window.clearTimeout(peer.renegotiationTimer);
        }
        peer.connection.close();
      }
      peers.clear();
    };
  }, [pollSignals]);

  useEffect(() => {
    const remoteIds = new Set(
      participantIds.filter((userId) => userId !== currentUserId),
    );

    for (const remoteUserId of remoteIds) {
      if (!peersRef.current.has(remoteUserId)) {
        void createPeer(remoteUserId, true).catch(() =>
          onConnectionError("Ses bağlantısı başlatılamadı."),
        );
      }
    }

    for (const [remoteUserId, peer] of peersRef.current) {
      if (remoteIds.has(remoteUserId)) continue;

      if (peer.restartTimer !== null) {
        window.clearTimeout(peer.restartTimer);
      }
      if (peer.renegotiationTimer !== null) {
        window.clearTimeout(peer.renegotiationTimer);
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
    remoteMedia,
    replaceLocalTrack,
  };
}
