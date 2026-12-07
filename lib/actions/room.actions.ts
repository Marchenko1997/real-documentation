"use server";
import { nanoid } from "nanoid";
import { liveblocks } from "../liveblocks";
import { revalidatePath } from "next/cache";
import { getAccessType, parseStringify } from "../utils";
import { redirect } from "next/navigation";
import { requireUser, requireRoomAccess } from "../auth";

export const createDocument = async () => {
  const roomId = nanoid();

  try {
    const { id, email } = await requireUser();
    const metadata: RoomMetadata = {
      creatorId: id,
      email,
      title: "Untitled",
    };

    const usersAccesses: RoomAccesses = {
      [email]: ["room:write"], 
    };

    const room = await liveblocks.createRoom(roomId, {
      metadata,
      usersAccesses,
      defaultAccesses: [],
    });

    revalidatePath("/");
    return parseStringify(room);
  } catch (error) {
    console.error(`Error creating document: ${error}`);
  }
};

export const getDocument = async (roomId: string) => {
  try {
    const { room } = await requireRoomAccess(roomId, "read");
    return parseStringify(room);
  } catch (error) {
    console.error(`Error fetching document: ${error}`);
  }
};

export const updateDocument = async (roomId: string, title: string) => {
  try {
    await requireRoomAccess(roomId, "write");
    const updateRoom = await liveblocks.updateRoom(roomId, {
      metadata: { title },
    });

    revalidatePath(`/documents/${roomId}`);
    return parseStringify(updateRoom);
  } catch (error) {
    console.error(`Error updating document: ${error}`);
  }
};

export const getDocuments = async () => {
  try {
    const { email } = await requireUser();
    const rooms = await liveblocks.getRooms({ userId: email });
    return parseStringify(rooms);
  } catch (error) {
    console.error(`Error getting rooms: ${error}`);
  }
};

export const updateDocumentAccess = async ({
  roomId,
  email,
  userType,
}: ShareDocumentParams) => {
  try {
    const { user: updatedBy, room: currentRoom } = await requireRoomAccess(roomId, "write");
    if (currentRoom.metadata.email === email) {
      throw new Error("You can't change the creator's access");
    }

    const usersAccesses: RoomAccesses = {
      [email]: getAccessType(userType),
    };

    const room = await liveblocks.updateRoom(roomId, { usersAccesses });

    if (room) {
      const notificationId = nanoid();

      await liveblocks.triggerInboxNotification({
        userId: email,
        kind: "$documentAccess",
        subjectId: notificationId,
        activityData: {
          userType,
          title: `You have been granted ${userType} access to the document by ${updatedBy.email}`,
          updatedBy: updatedBy.name,
          avatar: updatedBy.avatar,
          email: updatedBy.email,
        },
        roomId,
      });
    }

    revalidatePath(`/documents/${roomId}`);
    return parseStringify(room);
  } catch (error) {
    console.error(`Error updating document access: ${error}`);
  }
};

export const removeCollaborator = async ({
  roomId,
  email,
}: {
  roomId: string;
  email: string;
}) => {
  try {
    const { room } = await requireRoomAccess(roomId, "write");

    if (room.metadata.email === email) {
      throw new Error("You can't remove the creator of the document");
    }

    const updateRoom = await liveblocks.updateRoom(roomId, {
      usersAccesses: { [email]: null },
    });

    revalidatePath(`/documents/${roomId}`);
    return parseStringify(updateRoom);
  } catch (error) {
    console.error(`Error removing collaborator: ${error}`);
  }
};

export const deleteDocument = async (roomId: string) => {
  try {
    await requireRoomAccess(roomId, "write");
    await liveblocks.deleteRoom(roomId);
    revalidatePath("/");
  } catch (error) {
    console.error(`Error deleting document: ${error}`);
    return;
  }
  redirect("/");
};
