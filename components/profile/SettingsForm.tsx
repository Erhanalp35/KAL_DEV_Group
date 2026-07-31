"use client";

import { useActionState } from "react";
import { LoaderCircle, Save } from "lucide-react";
import {
  updateSettingsAction,
  type ProfileActionState,
} from "@/app/app/profil/actions";
import { useSitePreferences } from "@/components/preferences/SitePreferencesProvider";

type SettingsData = {
  profileVisibility: "PUBLIC" | "MEMBERS_ONLY" | "PRIVATE";
  messagePermission: "REQUESTS" | "FOLLOWING" | "NOBODY";
  theme: "SYSTEM" | "DARK" | "LIGHT";
  showOnlineStatus: boolean;
  showActivity: boolean;
  notifyApplications: boolean;
  notifyProjectInvites: boolean;
  notifyComments: boolean;
  notifyReactions: boolean;
  notifyFollows: boolean;
  notifyMessages: boolean;
};

const initialState: ProfileActionState = {};
const controlClass =
  "mt-2 h-11 w-full rounded-[13px] border border-white/[0.08] bg-[#0d0e14] px-3.5 text-sm text-zinc-100 outline-none transition-colors hover:border-white/[0.14] focus:border-violet-400/45 focus:ring-4 focus:ring-violet-500/[0.07]";

const notificationOptions = [
  ["notifyApplications", "Ekip başvuruları"],
  ["notifyProjectInvites", "Proje davetleri"],
  ["notifyComments", "Yorumlar ve yanıtlar"],
  ["notifyReactions", "Beğeniler ve tepkiler"],
  ["notifyFollows", "Yeni takipçiler"],
  ["notifyMessages", "Mesajlar"],
] as const;

export default function SettingsForm({ settings }: { settings: SettingsData }) {
  const { locale, setLocale, setTheme } = useSitePreferences();
  const [state, action, isPending] = useActionState(
    updateSettingsAction,
    initialState,
  );

  return (
    <form action={action} className="space-y-7">
      {state.message ? (
        <p
          role="status"
          className={`rounded-[14px] border px-4 py-3 text-sm ${
            state.status === "success"
              ? "border-emerald-400/20 bg-emerald-500/[0.08] text-emerald-200"
              : "border-rose-400/20 bg-rose-500/[0.08] text-rose-200"
          }`}
        >
          {state.message}
        </p>
      ) : null}

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <label className="text-sm font-medium text-zinc-300">
          Dil
          <select
            value={locale}
            onChange={(event) =>
              setLocale(event.target.value === "tr" ? "tr" : "en")
            }
            className={controlClass}
          >
            <option value="en">English</option>
            <option value="tr">Türkçe</option>
          </select>
        </label>
        <label className="text-sm font-medium text-zinc-300">
          Profil görünürlüğü
          <select
            name="profileVisibility"
            defaultValue={settings.profileVisibility}
            className={controlClass}
          >
            <option value="PUBLIC">Herkese açık</option>
            <option value="MEMBERS_ONLY">Yalnız KAL DEV üyeleri</option>
            <option value="PRIVATE">Gizli</option>
          </select>
        </label>
        <label className="text-sm font-medium text-zinc-300">
          Mesaj izni
          <select
            name="messagePermission"
            defaultValue={settings.messagePermission}
            className={controlClass}
          >
            <option value="REQUESTS">Mesaj isteği kabul et</option>
            <option value="FOLLOWING">Yalnız takip ettiklerim</option>
            <option value="NOBODY">Kimse mesaj gönderemesin</option>
          </select>
        </label>
        <label className="text-sm font-medium text-zinc-300">
          Tema
          <select
            name="theme"
            defaultValue={settings.theme}
            onChange={(event) => {
              if (event.target.value === "DARK") setTheme("dark");
              if (event.target.value === "LIGHT") setTheme("light");
              if (event.target.value === "SYSTEM") {
                setTheme(
                  window.matchMedia("(prefers-color-scheme: light)").matches
                    ? "light"
                    : "dark",
                );
              }
            }}
            className={controlClass}
          >
            <option value="SYSTEM">Sistem tercihi</option>
            <option value="DARK">Koyu</option>
            <option value="LIGHT">Aydınlık</option>
          </select>
        </label>
      </div>

      <fieldset>
        <legend className="text-sm font-semibold text-zinc-200">
          Gizlilik tercihleri
        </legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Toggle
            name="showOnlineStatus"
            label="Çevrimiçi durumumu göster"
            defaultChecked={settings.showOnlineStatus}
          />
          <Toggle
            name="showActivity"
            label="Son aktivitelerimi göster"
            defaultChecked={settings.showActivity}
          />
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-semibold text-zinc-200">
          Uygulama bildirimleri
        </legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {notificationOptions.map(([name, label]) => (
            <Toggle
              key={name}
              name={name}
              label={label}
              defaultChecked={settings[name]}
            />
          ))}
        </div>
      </fieldset>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex h-11 items-center gap-2 rounded-[14px] bg-violet-600 px-5 text-sm font-semibold text-white transition-[transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/70 disabled:cursor-wait disabled:opacity-60 motion-reduce:transform-none"
      >
        {isPending ? (
          <LoaderCircle aria-hidden="true" size={17} className="animate-spin" />
        ) : (
          <Save aria-hidden="true" size={17} />
        )}
        {isPending ? "Kaydediliyor..." : "Ayarları Kaydet"}
      </button>
    </form>
  );
}

function Toggle({
  name,
  label,
  defaultChecked,
}: {
  name: string;
  label: string;
  defaultChecked: boolean;
}) {
  return (
    <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-[14px] border border-white/[0.07] bg-white/[0.025] px-4 text-sm text-zinc-300 transition-colors hover:bg-white/[0.045]">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="h-4 w-4 accent-violet-500"
      />
      {label}
    </label>
  );
}
