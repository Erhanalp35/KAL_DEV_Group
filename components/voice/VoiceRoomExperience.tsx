"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  CameraOff,
  ChevronDown,
  Headphones,
  Mic,
  MicOff,
  MonitorUp,
  PhoneOff,
  Settings2,
  Users,
} from "lucide-react";

type VoiceParticipant = {
  id: string;
  userId: string;
  displayName: string;
  kalCode: string;
  avatarUrl: string | null;
};

type MediaDeviceOption = {
  deviceId: string;
  label: string;
};

export default function VoiceRoomExperience({
  roomId,
  title,
  capacity,
  currentUserId,
  participants,
}: {
  roomId: string;
  title: string;
  capacity: number;
  currentUserId: string;
  participants: VoiceParticipant[];
}) {
  const router = useRouter();
  const previewRef = useRef<HTMLVideoElement>(null);
  const outputAudioRef = useRef<HTMLAudioElement>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const [microphoneOn, setMicrophoneOn] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [screenOn, setScreenOn] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [mediaError, setMediaError] = useState("");
  const [inputs, setInputs] = useState<MediaDeviceOption[]>([]);
  const [outputs, setOutputs] = useState<MediaDeviceOption[]>([]);
  const [cameras, setCameras] = useState<MediaDeviceOption[]>([]);
  const [selectedInput, setSelectedInput] = useState("");
  const [selectedOutput, setSelectedOutput] = useState("");
  const [selectedCamera, setSelectedCamera] = useState("");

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
    cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
    screenStreamRef.current?.getTracks().forEach((track) => track.stop());
    cameraStreamRef.current = null;
    screenStreamRef.current = null;
  }, []);

  useEffect(() => {
    const initialDeviceRefresh = window.setTimeout(() => {
      void refreshDevices();
    }, 0);
    const heartbeat = window.setInterval(() => {
      void fetch(`/api/voice-rooms/${roomId}/heartbeat`, {
        method: "POST",
        keepalive: true,
      });
    }, 15_000);

    const handleDeviceChange = () => void refreshDevices();
    const handlePageHide = () => {
      navigator.sendBeacon(`/api/voice-rooms/${roomId}/leave`);
    };

    navigator.mediaDevices?.addEventListener("devicechange", handleDeviceChange);
    window.addEventListener("pagehide", handlePageHide);

    return () => {
      window.clearInterval(heartbeat);
      window.clearTimeout(initialDeviceRefresh);
      navigator.mediaDevices?.removeEventListener(
        "devicechange",
        handleDeviceChange,
      );
      window.removeEventListener("pagehide", handlePageHide);
      stopLocalMedia();
    };
  }, [refreshDevices, roomId, stopLocalMedia]);

  const ensureCameraStream = async () => {
    if (cameraStreamRef.current) return cameraStreamRef.current;

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: selectedInput
        ? { deviceId: { exact: selectedInput } }
        : { echoCancellation: true, noiseSuppression: true },
      video: false,
    });
    cameraStreamRef.current = stream;
    await refreshDevices();
    return stream;
  };

  const toggleMicrophone = async () => {
    try {
      setMediaError("");
      const stream = await ensureCameraStream();
      const tracks = stream.getAudioTracks();
      const nextValue = !microphoneOn;
      tracks.forEach((track) => {
        track.enabled = nextValue;
      });
      setMicrophoneOn(nextValue);
    } catch {
      setMediaError(
        "Mikrofona erişilemedi. Tarayıcı izinlerini ve seçili cihazı kontrol et.",
      );
    }
  };

  const toggleCamera = async () => {
    try {
      setMediaError("");

      if (cameraOn) {
        cameraStreamRef.current?.getVideoTracks().forEach((track) => track.stop());
        if (previewRef.current) previewRef.current.srcObject = null;
        setCameraOn(false);
        return;
      }

      const videoStream = await navigator.mediaDevices.getUserMedia({
        video: selectedCamera
          ? { deviceId: { exact: selectedCamera } }
          : { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      const audioTracks = cameraStreamRef.current?.getAudioTracks() ?? [];
      cameraStreamRef.current?.getVideoTracks().forEach((track) => track.stop());
      cameraStreamRef.current = new MediaStream([
        ...audioTracks,
        ...videoStream.getVideoTracks(),
      ]);
      if (previewRef.current) {
        previewRef.current.srcObject = videoStream;
        await previewRef.current.play();
      }
      setCameraOn(true);
      await refreshDevices();
    } catch {
      setMediaError(
        "Kameraya erişilemedi. Tarayıcı izinlerini ve seçili cihazı kontrol et.",
      );
    }
  };

  const toggleScreenShare = async () => {
    try {
      setMediaError("");

      if (screenOn) {
        screenStreamRef.current?.getTracks().forEach((track) => track.stop());
        screenStreamRef.current = null;
        if (previewRef.current) {
          previewRef.current.srcObject = cameraOn
            ? new MediaStream(
                cameraStreamRef.current?.getVideoTracks() ?? [],
              )
            : null;
        }
        setScreenOn(false);
        return;
      }

      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
      });
      screenStreamRef.current = stream;
      const screenTrack = stream.getVideoTracks()[0];
      screenTrack.addEventListener(
        "ended",
        () => {
          screenStreamRef.current = null;
          setScreenOn(false);
          if (previewRef.current) {
            previewRef.current.srcObject = cameraOn
              ? new MediaStream(
                  cameraStreamRef.current?.getVideoTracks() ?? [],
                )
              : null;
          }
        },
        { once: true },
      );
      if (previewRef.current) {
        previewRef.current.srcObject = stream;
        await previewRef.current.play();
      }
      setScreenOn(true);
    } catch {
      setMediaError("Ekran paylaşımı başlatılamadı.");
    }
  };

  const changeInput = async (event: ChangeEvent<HTMLSelectElement>) => {
    const deviceId = event.target.value;
    setSelectedInput(deviceId);
    const wasEnabled = microphoneOn;
    cameraStreamRef.current?.getAudioTracks().forEach((track) => track.stop());
    cameraStreamRef.current = null;
    setMicrophoneOn(false);

    if (wasEnabled) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: deviceId
            ? { deviceId: { exact: deviceId } }
            : { echoCancellation: true, noiseSuppression: true },
          video: false,
        });
        cameraStreamRef.current = stream;
        setMicrophoneOn(true);
      } catch {
        setMediaError("Seçilen mikrofona erişilemedi.");
      }
    }
  };

  const changeOutput = async (event: ChangeEvent<HTMLSelectElement>) => {
    const deviceId = event.target.value;
    setSelectedOutput(deviceId);
    const output = outputAudioRef.current as
      | (HTMLAudioElement & {
          setSinkId?: (sinkId: string) => Promise<void>;
        })
      | null;

    try {
      await output?.setSinkId?.(deviceId);
    } catch {
      setMediaError("Seçilen ses çıkışına geçilemedi.");
    }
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

      if (outputAudioRef.current) {
        outputAudioRef.current.srcObject = destination.stream;
        await outputAudioRef.current.play();
      }

      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.25);
      oscillator.addEventListener(
        "ended",
        () => {
          void audioContext.close();
        },
        { once: true },
      );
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

  const currentParticipant = participants.find(
    (participant) => participant.userId === currentUserId,
  );

  return (
    <div className="-m-4 flex min-h-[calc(100dvh-72px)] flex-col overflow-hidden bg-[#08090d] sm:-m-6 lg:-m-8">
      <audio ref={outputAudioRef} autoPlay className="hidden" />
      <header className="flex min-h-16 items-center gap-3 border-b border-white/[0.07] px-4 sm:px-6">
        <span className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-violet-500/[0.12] text-violet-300">
          <Users aria-hidden="true" size={18} />
        </span>
        <div className="min-w-0">
          <h1 className="truncate font-semibold text-white">{title}</h1>
          <p className="text-xs text-zinc-500">
            {participants.length}/{capacity} kişi odada
          </p>
        </div>
        <span className="ml-auto inline-flex items-center gap-2 rounded-full border border-emerald-400/15 bg-emerald-500/[0.08] px-3 py-1.5 text-[10px] font-bold text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          BAĞLI
        </span>
      </header>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[1fr_300px]">
        <section className="flex min-h-[560px] flex-col items-center justify-center p-5">
          <div className="grid w-full max-w-4xl gap-4 sm:grid-cols-2">
            {participants.map((participant) => {
              const isCurrent = participant.userId === currentUserId;
              return (
                <article
                  key={participant.id}
                  className="relative flex aspect-video flex-col items-center justify-center overflow-hidden rounded-[22px] border border-white/[0.08] bg-white/[0.035]"
                >
                  {isCurrent ? (
                    <video
                      ref={previewRef}
                      muted
                      playsInline
                      className={`absolute inset-0 h-full w-full object-cover ${
                        cameraOn || screenOn ? "block" : "hidden"
                      }`}
                    />
                  ) : null}
                  <span
                    className={`relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-violet-600 text-2xl font-bold text-white ${
                      isCurrent && (cameraOn || screenOn) ? "hidden" : ""
                    }`}
                    style={
                      participant.avatarUrl
                        ? {
                            backgroundImage: `url(${JSON.stringify(
                              participant.avatarUrl,
                            )})`,
                            backgroundPosition: "center",
                            backgroundSize: "cover",
                          }
                        : undefined
                    }
                  >
                    {!participant.avatarUrl
                      ? participant.displayName
                          .slice(0, 1)
                          .toLocaleUpperCase("tr-TR")
                      : null}
                  </span>
                  <p className="absolute bottom-3 left-3 rounded-lg bg-black/45 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-md">
                    {participant.displayName}
                    {isCurrent ? " (Sen)" : ""}
                  </p>
                </article>
              );
            })}
          </div>

          {mediaError ? (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-rose-400/20 bg-rose-500/[0.08] px-4 py-2 text-xs text-rose-200"
            >
              {mediaError}
            </p>
          ) : null}

          <div className="relative mt-6">
            {settingsOpen ? (
              <div className="absolute bottom-[calc(100%+10px)] left-1/2 z-20 w-[min(340px,calc(100vw-32px))] -translate-x-1/2 rounded-[18px] border border-white/[0.09] bg-[#11121a]/95 p-4 shadow-2xl backdrop-blur-xl">
                <h2 className="text-sm font-semibold text-white">
                  Ses ve görüntü ayarları
                </h2>
                <DeviceSelect
                  label="Mikrofon"
                  value={selectedInput}
                  devices={inputs}
                  onChange={changeInput}
                />
                <DeviceSelect
                  label="Hoparlör / kulaklık"
                  value={selectedOutput}
                  devices={outputs}
                  onChange={changeOutput}
                />
                <button
                  type="button"
                  onClick={() => void testOutput()}
                  className="mt-2 inline-flex h-9 items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 text-[11px] font-semibold text-zinc-300 hover:bg-white/[0.07]"
                >
                  <Headphones aria-hidden="true" size={14} />
                  Ses çıkışını sına
                </button>
                <DeviceSelect
                  label="Kamera"
                  value={selectedCamera}
                  devices={cameras}
                  onChange={(event) => setSelectedCamera(event.target.value)}
                />
                <p className="mt-3 text-[10px] leading-4 text-zinc-600">
                  Cihaz adlarının görünmesi için tarayıcıdan mikrofon veya kamera
                  izni vermen gerekir.
                </p>
              </div>
            ) : null}

            <div className="flex items-center gap-2 rounded-[20px] border border-white/[0.08] bg-[#11121a] p-3 shadow-2xl">
              <ControlButton
                label={microphoneOn ? "Mikrofonu kapat" : "Mikrofonu aç"}
                active={microphoneOn}
                onClick={() => void toggleMicrophone()}
                icon={microphoneOn ? Mic : MicOff}
              />
              <ControlButton
                label={cameraOn ? "Kamerayı kapat" : "Kamerayı aç"}
                active={cameraOn}
                onClick={() => void toggleCamera()}
                icon={cameraOn ? Camera : CameraOff}
              />
              <ControlButton
                label={
                  screenOn ? "Ekran paylaşımını durdur" : "Ekranını paylaş"
                }
                active={screenOn}
                onClick={() => void toggleScreenShare()}
                icon={MonitorUp}
              />
              <ControlButton
                label="Ses ve görüntü ayarları"
                active={settingsOpen}
                onClick={() => setSettingsOpen((current) => !current)}
                icon={Settings2}
              />
              <button
                type="button"
                onClick={leaveRoom}
                disabled={isLeaving}
                aria-label="Odadan ayrıl"
                className="flex h-12 min-w-12 items-center justify-center rounded-[15px] bg-rose-600 px-3 text-white transition-colors hover:bg-rose-500 disabled:opacity-60"
              >
                <PhoneOff aria-hidden="true" size={19} />
              </button>
            </div>
          </div>
        </section>

        <aside className="border-t border-white/[0.07] bg-white/[0.02] p-5 lg:border-l lg:border-t-0">
          <h2 className="font-semibold text-white">Odadaki kişiler</h2>
          <div className="mt-4 space-y-2">
            {participants.map((participant) => (
              <div
                key={participant.id}
                className="flex items-center gap-3 rounded-[13px] bg-white/[0.035] p-3"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-500/[0.15] text-xs font-semibold text-violet-200">
                  {participant.displayName
                    .slice(0, 1)
                    .toLocaleUpperCase("tr-TR")}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm text-zinc-200">
                    {participant.displayName}
                  </p>
                  <p className="text-[10px] text-zinc-600">
                    {participant.kalCode}
                  </p>
                </div>
                {participant.userId === currentUserId && microphoneOn ? (
                  <Mic
                    aria-label="Mikrofon açık"
                    size={14}
                    className="ml-auto text-emerald-400"
                  />
                ) : null}
              </div>
            ))}
          </div>
          {currentParticipant ? (
            <div className="mt-5 rounded-[14px] border border-white/[0.06] bg-black/10 p-3 text-[11px] leading-5 text-zinc-500">
              Kamera ve mikrofon akışın yalnızca tarayıcı izni verdiğinde
              başlatılır.
            </div>
          ) : null}
        </aside>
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
      className={`flex h-12 w-12 items-center justify-center rounded-[15px] transition-colors ${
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
