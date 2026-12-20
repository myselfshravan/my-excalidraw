# Launch post draft

**X / Twitter**

I gave Claude a whiteboard.

my-excalidraw is a self-hosted Excalidraw with an MCP server. Ask for a system diagram and the shapes, labels and bound arrows show up on your canvas. Then drag things around yourself, and the agent sees your edits too.

Versioned scenes, conflict-safe writes, end-to-end encrypted. github.com/myselfshravan/my-excalidraw

**LinkedIn**

AI agents are great at describing diagrams and terrible at drawing them. So I gave mine a real whiteboard.

my-excalidraw is my fork of Excalidraw with:

- an MCP server with 17 tools, so Claude can create workspaces, draw shapes and arrows that stay bound, search the scene, align and group, and roll back
- named workspaces with an in-app switcher
- versioned scenes: every write claims the next version in a Firestore transaction, so neither a stale tab nor the agent can overwrite newer work
- my own Firebase backend for share links, still end-to-end encrypted, wire-compatible with Excalidraw's format

You sketch, the agent sketches, and you share the same canvas. Live at my-excalidraw-six.vercel.app, code at github.com/myselfshravan/my-excalidraw
