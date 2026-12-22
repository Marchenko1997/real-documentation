# <img src="./public/assets/images/mainreadme.png"  alt="Live Docs"> 

# LiveDocs

LiveDocs is a collaborative real-time document editing platform built with cutting-edge web technologies.  
Work together, share ideas instantly, and manage access all in one place!

---

## ✨ Features

- 🔐 **Authentication & Authorization** — powered by [Clerk](https://clerk.com)
- 📝 **Collaborative editor** — Liveblocks + Lexical
- 👥 **Real-time presence & cursors** — see who's online and editing
- 📂 **Document management** — create, rename, delete, and share docs
- 📢 **Notifications** — instant alerts about access changes
- 👀 **Role-based access** — editors & viewers with permissions
- 🎨 **Modern UI/UX** — built with [TailwindCSS](https://tailwindcss.com) and ShadCN UI
- ☁️ **Deployed on Vercel** — fast, scalable, and production-ready
- 🤖 **MCP server** — AI assistants (Claude, Cursor) connect via OAuth and work with your documents

---

## 🤖 MCP Server

LiveDocs exposes a remote [Model Context Protocol](https://modelcontextprotocol.io) server at `/mcp`, so AI assistants can access a user's documents on their behalf.

- **Transport:** Streamable HTTP via [`mcp-handler`](https://github.com/vercel/mcp-handler)
- **Auth:** Clerk OAuth with dynamic client registration ([`@clerk/mcp-tools`](https://github.com/clerk/mcp-tools)); tokens are checked for the `aud` claim, so a token issued for another app is rejected
- **Discovery:** protected resource metadata (RFC 9728) at `/.well-known/oauth-protected-resource/mcp`
- **Access control:** every tool runs the same room permission checks as the web app

| Tool | Description |
|---|---|
| `list_documents` | Lists the documents the signed-in user can access |
| `read_document` | Returns a document's title and content as Markdown |
| `append_to_document` | Appends text to a document; collaborators see it in real time |

**Connect from Claude Code:**

```bash
claude mcp add --transport http livedocs http://localhost:3000/mcp
```

Then run `/mcp`, select `livedocs` and authenticate with your LiveDocs account.

Setup: set `MCP_RESOURCE_URL` (e.g. `http://localhost:3000/mcp`) and register the same URL in Clerk Dashboard under **Agents → MCP servers**.

---

## 🛠 Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org) (App Router), React 19
- **Auth:** [Clerk](https://clerk.com)
- **Collaboration:** [Liveblocks](https://liveblocks.io)
- **UI:** ShadCN UI, [TailwindCSS](https://tailwindcss.com)
- **Editor:** Lexical via Liveblocks
- **Icons:** Lucide React
- **State/UI:** Radix UI, Sonner
- **Error Tracking:** Sentry

---

## 🚀 Getting Started

**Install dependencies:**

npm install

**Run the development server:**

**Open [http://localhost:3000](http://localhost:3000) in your browser to view the app.**

You can start editing the page by modifying:

- `app/page.tsx` (the home page)  
- `app/documents/[id]/page.tsx` (the collaborative document page)

---

This setup allows you to quickly start developing and testing LiveDocs on your local machine.

## 📖 Usage

- Sign up / log in with Clerk
- Create new documents
- Edit in real time — instant updates for all collaborators
- Share docs via email invitation
- Manage roles: Editor or Viewer
- Track notifications for access changes

---

## ⚡ Benefits

- Eliminates need for Google Docs or Notion in small teams
- Privacy-friendly: data stays within your infra
- Great for remote teams, startups, and students
- Easy to scale with Next.js + Liveblocks infra

---

## 🧩 Challenges Faced

- Synchronizing Clerk & Liveblocks users (email ↔ role mapping)
- Real-time presence management at scale
- Strict role permissions (creator can't be removed, role logic)
- Handling Clerk avatar images via external Next.js domains
- UI consistency: ShadCN UI × Tailwind x accessibility

---

## 📚 Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Clerk Documentation](https://clerk.com/docs)
- [Liveblocks Documentation](https://liveblocks.io/docs)
- [ShadCN UI](https://ui.shadcn.com)

---

## 📦 Deployment

The easiest way to deploy is via [Vercel](https://vercel.com).

See official [Next.js deployment docs](https://nextjs.org/docs/app/building-your-application/deploying) for details.

---

> Built with ❤️ by Halyna Marchenko
