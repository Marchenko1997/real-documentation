import type { McpAuthOptions } from "@clerk/mcp-tools/next";

/** MCP endpoint URL: MCP_RESOURCE_URL locally, the project's production domain on Vercel. */
const resourceUrl =
  process.env.MCP_RESOURCE_URL ?? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}/mcp`;

export const mcpAuthOptions = {
  resourceUrl,
  requiredScopes: ["profile", "email"],
  discoverable: false,
} satisfies McpAuthOptions;
