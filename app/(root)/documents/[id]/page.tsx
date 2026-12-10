import CollaborativeRoom from "@/components/CollaborativeRoom";
import { getDocument } from "@/lib/actions/room.actions";
import { getDocumentUsersWithDecorations } from "@/lib/actions/user.actions";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

const Document = async ({ params }: PageProps<"/documents/[id]">) => {
  const { id } = await params;
  const clerkUser = await currentUser();
  if (!clerkUser) redirect("/sign-in");

  const currentEmail = clerkUser.emailAddresses?.[0]?.emailAddress;

  const room = await getDocument(id);
  if (!room) redirect("/");

  const usersAccesses = room.usersAccesses ?? {};


  const usersData = await getDocumentUsersWithDecorations({
    roomId: id,
    text: "",
  });


  const currentUserType: UserType =
    currentEmail && usersAccesses[currentEmail]?.[0] === "room:write"
      ? "editor"
      : "viewer";


const roomMetadata: RoomMetadata = {
  creatorId: String(room.metadata?.creatorId ?? clerkUser.id),
  email: String(room.metadata?.email ?? currentEmail ?? ""),
  title: String(room.metadata?.title ?? "Untitled"),
};




  const mappedUsers: User[] = (usersData ?? []).map((u: any) => ({
    id: u.id ?? "",
    name: u.name ?? "Unknown",
    email: u.email ?? "",
    avatar: u.avatar ?? "",
    color: u.color ?? "#ccc",
    userType: u.userType ?? "viewer",
  }));

  return (
    <main className="flex w-full flex-col items-center">
      <CollaborativeRoom
        roomId={id}
        roomMetadata={roomMetadata}
        users={mappedUsers}
        currentUserType={currentUserType}
      />
    </main>
  );
};

export default Document;
