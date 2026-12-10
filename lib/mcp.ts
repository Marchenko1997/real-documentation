import type { McpAuthOptions } from "@clerk/mcp-tools/next";

export const mcpAuthOptions = {
  resourceUrl: process.env.MCP_RESOURCE_URL!,
  requiredScopes: ["profile", "email"],
} satisfies McpAuthOptions;
