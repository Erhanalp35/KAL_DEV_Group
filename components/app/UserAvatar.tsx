import type { AppUser } from "./types";

export function getUserDisplayName(user: AppUser) {
  return user.name?.trim() || user.username;
}

export default function UserAvatar({
  user,
  className = "h-10 w-10 rounded-[14px]",
}: {
  user: AppUser;
  className?: string;
}) {
  const displayName = getUserDisplayName(user);

  return (
    <span
      aria-hidden="true"
      style={
        user.image
          ? { backgroundImage: `url(${JSON.stringify(user.image)})` }
          : undefined
      }
      className={`flex shrink-0 items-center justify-center border border-violet-300/15 bg-violet-600 bg-cover bg-center text-sm font-bold text-white shadow-[0_8px_24px_rgba(124,58,237,0.22)] ${className}`}
    >
      {user.image
        ? null
        : displayName.charAt(0).toLocaleUpperCase("tr-TR") || "K"}
    </span>
  );
}
