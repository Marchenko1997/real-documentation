import { isClerkAuthInfo, withClerkMcpAuth } from "@clerk/mcp-tools/next";
import { clerkClient } from "@clerk/nextjs/server";
import { createMcpHandler } from "mcp-handler";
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
    { title: "List documents", description: "Lists LiveDocs documents the user can access." },
    async (ctx) => {
      const email = await emailFromAuth(ctx.http?.authInfo);
      const { data } = await liveblocks.getRooms({ userId: email });
      const docs = data.map((r) => ({ id: r.id, title: r.metadata.title }));
      return { content: [{ type: "text", text: JSON.stringify(docs, null, 2) }] };
    },
  );
});

const authHandler = withClerkMcpAuth(handler, mcpAuthOptions);

export { authHandler as GET, authHandler as POST, authHandler as DELETE };