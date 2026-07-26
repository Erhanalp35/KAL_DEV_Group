"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";

type MediaKind = "audio" | "camera" | "screen";

export type RemoteVoiceMedia = {
  audio: MediaStream | null;
  camera: MediaStream | null;
  screen: MediaStream | null;
};

type SignalMessage = {
  id: string;
  fromUserId: string;
  type: "offer" | "answer" | "ice";
  payload: RTCSessionDescriptionInit | RTCIceCandidateInit;
  createdAt: string;
};

type PeerBundle = {
  connection: RTCPeerConnection;
  senders: Record<MediaKind, RTCRtpSender>;
  transceivers: Record<MediaKind, RTCRtpTransceiver>;
  pendingCandidates: RTCIceCandidateInit[];
};

const SIGNAL_POLL_INTERVAL_MS = 800;
const ICE_SERVERS: RTCIceServer[] = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
];

function emptyRemoteMedia(): RemoteVoiceMedia {
  return { audio: null, camera: null, screen: null };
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
  const seenSignalIdsRef = useRef(new Set<string>());
  const signalCursorRef = useRef("1970-01-01T00:00:00.000Z");
  const [remoteMedia, setRemoteMedia] = useState<
    Record<string, RemoteVoiceMedia>
  >({});

  const sendSignal = useCallback(
    async (
      toUserId: string,
      type: SignalMessage["type"],
      payload: SignalMessage["payload"],
    ) => {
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

  const setRemoteTrack = useCallback(
    (userId: string, kind: MediaKind, track: MediaStreamTrack | null) => {
      setRemoteMedia((current) => {
        const previous = current[userId] ?? emptyRemoteMedia();
        return {
          ...current,
          [userId]: {
            ...previous,
            [kind]: track ? new MediaStream([track]) : null,
          },
        };
      });
    },
    [],
  );

  const createPeer = useCallback(
    async (remoteUserId: string, shouldCreateOffer: boolean) => {
      const existing = peersRef.current.get(remoteUserId);
      if (existing) return existing;

      const connection = new RTCPeerConnection({ iceServers: ICE_SERVERS });
      const audio = connection.addTransceiver("audio", {
        direction: "sendrecv",
      });
      const camera = connection.addTransceiver("video", {
        direction: "sendrecv",
      });
      const screen = connection.addTransceiver("video", {
        direction: "sendrecv",
      });
      const bundle: PeerBundle = {
        connection,
        senders: {
          audio: audio.sender,
          camera: camera.sender,
          screen: screen.sender,
        },
        transceivers: { audio, camera, screen },
        pendingCandidates: [],
      };

      peersRef.current.set(remoteUserId, bundle);

      await Promise.all([
        audio.sender.replaceTrack(
          microphoneStreamRef.current?.getAudioTracks()[0] ?? null,
        ),
        camera.sender.replaceTrack(
          cameraStreamRef.current?.getVideoTracks()[0] ?? null,
        ),
        screen.sender.replaceTrack(
          screenStreamRef.current?.getVideoTracks()[0] ?? null,
        ),
      ]);

      connection.addEventListener("icecandidate", (event) => {
        if (event.candidate) {
          void sendSignal(remoteUserId, "ice", event.candidate.toJSON()).catch(
            () => onConnectionError("Ses bağlantısı yenilenemedi."),
          );
        }
      });

      connection.addEventListener("track", (event) => {
        const kind: MediaKind =
          event.transceiver === bundle.transceivers.audio
            ? "audio"
            : event.transceiver === bundle.transceivers.screen
              ? "screen"
              : "camera";

        setRemoteTrack(remoteUserId, kind, event.track);
        event.track.addEventListener(
          "ended",
          () => setRemoteTrack(remoteUserId, kind, null),
          { once: true },
        );
      });

      connection.addEventListener("connectionstatechange", () => {
        if (
          connection.connectionState === "failed" ||
          connection.connectionState === "closed"
        ) {
          onConnectionError(
            "Bir katılımcıyla ses bağlantısı kesildi. Bağlantı yeniden deneniyor.",
          );
        }
      });

      if (shouldCreateOffer) {
        const offer = await connection.createOffer();
        await connection.setLocalDescription(offer);
        await sendSignal(remoteUserId, "offer", offer);
      }

      return bundle;
    },
    [
      cameraStreamRef,
      microphoneStreamRef,
      onConnectionError,
      screenStreamRef,
      sendSignal,
      setRemoteTrack,
    ],
  );

  const processSignal = useCallback(
    async (signal: SignalMessage) => {
      let bundle = peersRef.current.get(signal.fromUserId);

      if (signal.type === "offer") {
        bundle ??= await createPeer(signal.fromUserId, false);
        await bundle.connection.setRemoteDescription(
          signal.payload as RTCSessionDescriptionInit,
        );
        for (const candidate of bundle.pendingCandidates.splice(0)) {
          await bundle.connection.addIceCandidate(candidate);
        }
        const answer = await bundle.connection.createAnswer();
        await bundle.connection.setLocalDescription(answer);
        await sendSignal(signal.fromUserId, "answer", answer);
        return;
      }

      if (!bundle) {
        bundle = await createPeer(signal.fromUserId, false);
      }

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
      seenSignalIdsRef.current.add(signal.id);
      signalCursorRef.current = signal.createdAt;
      try {
        await processSignal(signal);
      } catch {
        onConnectionError(
          "Ses bağlantısı kurulurken bir sorun oluştu. Bağlantı yeniden denenecek.",
        );
      }
    }

    if (seenSignalIdsRef.current.size > 600) {
      seenSignalIdsRef.current = new Set(
        [...seenSignalIdsRef.current].slice(-300),
      );
    }
  }, [onConnectionError, processSignal, roomId]);

  const replaceLocalTrack = useCallback(
    async (kind: MediaKind, track: MediaStreamTrack | null) => {
      await Promise.all(
        [...peersRef.current.values()].map((peer) =>
          peer.senders[kind].replaceTrack(track),
        ),
      );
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
        const shouldCreateOffer =
          currentUserId.localeCompare(remoteUserId) < 0;
        void createPeer(remoteUserId, shouldCreateOffer).catch(() =>
          onConnectionError("Ses bağlantısı başlatılamadı."),
        );
      }
    }

    for (const [remoteUserId, peer] of peersRef.current) {
      if (!remoteIds.has(remoteUserId)) {
        peer.connection.close();
        peersRef.current.delete(remoteUserId);
        setRemoteMedia((current) => {
          const next = { ...current };
          delete next[remoteUserId];
          return next;
        });
      }
    }
  }, [
    createPeer,
    currentUserId,
    onConnectionError,
    participantIds,
  ]);

  return { remoteMedia, replaceLocalTrack };
}
