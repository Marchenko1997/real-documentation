import { isClerkAuthInfo, withClerkMcpAuth } from "@clerk/mcp-tools/next";
import { clerkClient } from "@clerk/nextjs/server";
import { HeadingNode } from "@lexical/rich-text";
import { withLexicalDocument } from "@liveblocks/node-lexical";
import { createMcpHandler } from "mcp-handler";
import { z } from "zod";
import { checkRoomAccess } from "@/lib/auth";
import { liveblocks } from "@/lib/liveblocks";
import { mcpAuthOptions } from "@/lib/mcp";

/** Resolves the Clerk user's primary email from the verified OAuth token. */
async function emailFromAuth(authInfo: Parameters<typeof isClerkAuthInfo>[0]) {
  if (!isClerkAuthInfo(authInfo)) throw new Error("Unauthorized");
  const user = await (await clerkClient()).users.getUser(authInfo.extra.userId);
  return user.primaryEmailAddress!.emailAddress;
}

const handler = createMcpHandler((server) => {
  server.registerTool(
    "list_documents",
    {
      title: "List documents",
      description: "Lists LiveDocs documents the user can access.",
    },
    async (ctx) => {
      const email = await emailFromAuth(ctx.http?.authInfo);
      const { data } = await liveblocks.getRooms({ userId: email });
      const docs = data.map((r) => ({ id: r.id, title: r.metadata.title }));
      return {
        content: [{ type: "text", text: JSON.stringify(docs, null, 2) }],
      };
    },
  );

  server.registerTool(
    "read_document",
    {
      title: "Read document",
      description:
        "Returns the title and Markdown content of a LiveDocs document.",
      inputSchema: z.object({
        roomId: z.string().describe("Document id from list_documents"),
      }),
    },
    async ({ roomId }, ctx) => {
      const email = await emailFromAuth(ctx.http?.authInfo);
      const room = await checkRoomAccess(email, roomId, "read");
      const markdown = await withLexicalDocument(
        { roomId, client: liveblocks, nodes: [HeadingNode] },
        (doc) => doc.toMarkdown(),
      );
      return {
        content: [
          { type: "text", text: `# ${room.metadata.title}\n\n${markdown}` },
        ],
      };
    },
  );
});

const authHandler = withClerkMcpAuth(handler, mcpAuthOptions);

export { authHandler as GET, authHandler as POST, authHandler as DELETE };
