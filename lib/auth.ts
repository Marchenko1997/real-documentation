import { currentUser } from "@clerk/nextjs/server";
import { liveblocks } from "./liveblocks";

/** Returns the signed-in user from the Clerk session, or throws. */
export async function requireUser() {
  const user = await currentUser();
  if (!user) throw new Error("Unauthorized");
  return {
    id: user.id,
    email: user.emailAddresses[0].emailAddress,
    name: `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim(),
    avatar: user.imageUrl,
  };
}

/** Returns the user and room if the user has the required access level, or throws. */
export async function requireRoomAccess(roomId: string, level: "read" | "write") {
  const user = await requireUser();
  const room = await liveblocks.getRoom(roomId);
  const access: readonly string[] = room.usersAccesses[user.email] ?? [];
  if (access.length === 0) throw new Error("Forbidden");
  if (level === "write" && !access.includes("room:write")) throw new Error("Forbidden");
  return { user, room };
}
