export type AppUser = {
  name: string | null;
  username: string;
  kalCode: string;
  image: string | null;
  platformRole: "USER" | "MODERATOR" | "ADMIN";
};
