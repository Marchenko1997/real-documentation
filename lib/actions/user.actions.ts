"use server";

import { clerkClient } from "@clerk/nextjs/server";
import { requireRoomAccess } from "../auth";
import { parseStringify } from "../utils";

// Объединяем Liveblocks + Clerk
export const getDocumentUsersWithDecorations = async ({
  roomId,
  text,
}: {
  roomId: string;
  text: string;
}) => {
  try {

    const { user, room } = await requireRoomAccess(roomId, "read");
    const client = await clerkClient();


    let emails = Object.keys(room.usersAccesses).filter(
      (email) => email !== user.email
    );

    if (text.length) {
      const lowerCaseText = text.toLowerCase();
      emails = emails.filter((email) =>
        email.toLowerCase().includes(lowerCaseText)
      );
    }

    console.log("Emails in room:", emails);

   
    const users = await Promise.all(
      emails.map(async (email) => {
        try {
          const { data } = await client.users.getUserList({
            emailAddress: [email],
          });

          if (!data || data.length === 0) {
            console.warn(`No Clerk user found for ${email}`);
            return {
              email,
              role: room.usersAccesses[email],
              name: null,
              avatar: null,
            };
          }

          const u = data[0];
          return {
            email,
            role: room.usersAccesses[email],
            name: `${u.firstName ?? ""} ${u.lastName ?? ""}`.trim(),
            avatar: u.imageUrl,
          };
        } catch (err) {
          console.error(`Error fetching Clerk user for ${email}:`, err);
          return {
            email,
            role: room.usersAccesses[email],
            name: null,
            avatar: null,
          };
        }
      })
    );


    return parseStringify(users);
  } catch (error) {
    console.error("Error fetching document users with decorations:", error);
    return [];
  }
};
