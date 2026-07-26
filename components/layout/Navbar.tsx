import { auth } from "@/auth";
import NavbarClient from "./navbar/NavbarClient";

export default async function Navbar() {
  const session = await auth();
  const sessionUser = session?.user;
  const user = sessionUser
    ? {
        name: sessionUser.name ?? null,
        username: sessionUser.username,
        image: sessionUser.image ?? null,
      }
    : null;

  return <NavbarClient user={user} />;
}
