import Image from "next/image";

export default function KalDevLogo({
  className = "",
  priority = false,
}: {
  className?: string;
  priority?: boolean;
}) {
  return (
    <span
      className={`relative block shrink-0 overflow-hidden bg-[#09090b] ${className}`}
    >
      <Image
        src="/logokaldev.jpeg"
        alt="KAL DEV logosu"
        fill
        sizes="64px"
        priority={priority}
        className="object-cover"
      />
    </span>
  );
}
