import { isClerkAuthInfo, withClerkMcpAuth } from "@clerk/mcp-tools/next";
import { clerkClient } from "@clerk/nextjs/server";
import {
  $createHeadingNode,
  HeadingNode,
  type HeadingTagType,
} from "@lexical/rich-text";
import {
  $createParagraphNode,
  $createTextNode,
  $getRoot,
  withLexicalDocument,
} from "@liveblocks/node-lexical";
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

/** Appends text to the document root: one paragraph per line, "#"-prefixed lines become headings. */
function appendLines(text: string) {
  const root = $getRoot();
  for (const line of text.split("\n")) {
    const heading = line.match(/^(#{1,3}) (.*)$/);
    const node = heading
      ? $createHeadingNode(`h${heading[1].length}` as HeadingTagType)
      : $createParagraphNode();
    node.append($createTextNode(heading ? heading[2] : line));
    root.append(node);
  }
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
   server.registerTool(
     "append_to_document",
     {
       title: "Append to document",
       description:
         "Appends text to the end of a LiveDocs document; collaborators see it live. Lines starting with #, ## or ### become headings.",
       inputSchema: z.object({
         roomId: z.string().describe("Document id from list_documents"),
         text: z
           .string()
           .min(1)
           .describe("Text to append, one paragraph per line"),
       }),
     },
     async ({ roomId, text }, ctx) => {
       const email = await emailFromAuth(ctx.http?.authInfo);
       await checkRoomAccess(email, roomId, "write");
       await withLexicalDocument(
         { roomId, client: liveblocks, nodes: [HeadingNode] },
         (doc) => doc.update(() => appendLines(text)),
       );
       return {
         content: [{ type: "text", text: "Appended to the document." }],
       };
     },
   );
});

const authHandler = withClerkMcpAuth(handler, mcpAuthOptions);

export { authHandler as GET, authHandler as POST, authHandler as DELETE };
