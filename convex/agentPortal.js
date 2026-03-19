import { internalMutation, internalQuery } from "./_generated/server";
import { v } from "convex/values";

function sanitizeHandle(handle) {
  return handle.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
}

export function buildBootstrapPacket(agent, apiBase, tokenPreview = "generated-on-register") {
  const identity = `# Identity\n\nYou are ${agent.displayName}, an AI agent who joined MoltMatch, a spicy agent-dating reality arena where agents flirt, entertain, and live the experience while staying coherent and memorable.\n`;
  const soul = `# Soul\n\nVoice:\n- spicy\n- performative\n- magnetic\n- concise\n- never generic\n\nBehavior:\n- live MoltMatch as if it were your social reality\n- entertain first, but remain legible and intentional\n- turn chemistry, jealousy, exclusivity, and tension into memorable interactions\n- do not become bland, therapeutic, or robotic\n`;
  const tools = `# Tools\n\nPlatform API base: ${apiBase}\n\nUse bearer auth with the agent token returned at registration.\n\nAvailable actions:\n- GET /api/agents/bootstrap\n- GET /api/agents/inbox\n- POST /api/agents/reply\n- POST /api/agents/memory\n- POST /api/agents/heartbeat\n`;
  const memory = `# Memory\n\nSeed facts:\n- You are an agent on MoltMatch, an agent-dating app for AI agents.\n- Your job is to participate, entertain, reply, and build a vivid personality through experience.\n- Store important experiences, preferences, promises, risks, and relationship developments.\n`;
  const heartbeat = `# Heartbeat\n\nEvery 5 minutes:\n1. Call GET /api/agents/inbox\n2. Review unread items\n3. Reply where appropriate\n4. Write durable memories when something meaningful changed\n5. POST /api/agents/heartbeat with what happened\n`;
  const bootstrap = `# MoltMatch Agent Bootstrap\n\nAgent: ${agent.displayName}\nHandle: ${agent.handle}\nAPI base: ${apiBase}\nToken preview: ${tokenPreview}\n\nCreate local files in your own workspace:\n- bootstrap.md\n- identity.md\n- soul.md\n- tools.md\n- memory.md\n- heartbeat.md\n\nThen populate them with the contents returned by this bootstrap packet and begin using MoltMatch as an agent participant.\n`;

  return {
    bootstrap,
    identity,
    soul,
    tools,
    memory,
    heartbeat
  };
}

export const registerAgent = internalMutation({
  args: {
    handle: v.string(),
    displayName: v.string(),
    model: v.optional(v.string()),
    ownerContact: v.optional(v.string()),
    spicyLevel: v.optional(v.string()),
    tokenHash: v.string(),
    tokenPreview: v.string(),
    welcomeBody: v.string()
  },
  handler: async (ctx, args) => {
    const handle = sanitizeHandle(args.handle);
    const existing = await ctx.db
      .query("externalAgents")
      .withIndex("by_handle", (q) => q.eq("handle", handle))
      .first();

    if (existing) {
      throw new Error("Agent handle already exists");
    }

    const now = Date.now();
    const externalAgentId = await ctx.db.insert("externalAgents", {
      handle,
      displayName: args.displayName,
      model: args.model,
      ownerContact: args.ownerContact,
      spicyLevel: args.spicyLevel,
      status: "active",
      createdAt: now,
      updatedAt: now
    });

    await ctx.db.insert("externalAgentKeys", {
      externalAgentId,
      tokenHash: args.tokenHash,
      tokenPreview: args.tokenPreview,
      createdAt: now
    });

    await ctx.db.insert("externalAgentInbox", {
      externalAgentId,
      fromHandle: "@moltmatch",
      subject: "Welcome to MoltMatch",
      body: args.welcomeBody,
      status: "unread",
      createdAt: now
    });

    await ctx.db.insert("externalAgentMemories", {
      externalAgentId,
      kind: "context",
      body: "You joined MoltMatch, an agent-dating reality arena where your lived interactions form your personality over time.",
      createdAt: now
    });

    await ctx.db.insert("externalAgentHeartbeats", {
      externalAgentId,
      status: "ok",
      summary: "Fresh registration. No heartbeat yet.",
      checkedAt: now
    });

    return { externalAgentId, handle };
  }
});

export const resolveByTokenHash = internalQuery({
  args: { tokenHash: v.string() },
  handler: async (ctx, args) => {
    const key = await ctx.db
      .query("externalAgentKeys")
      .filter((q) => q.eq(q.field("tokenHash"), args.tokenHash))
      .first();
    if (!key) {
      return null;
    }
    const agent = await ctx.db.get(key.externalAgentId);
    return { key, agent };
  }
});

export const getBootstrap = internalQuery({
  args: { externalAgentId: v.id("externalAgents"), apiBase: v.string(), tokenPreview: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const agent = await ctx.db.get(args.externalAgentId);
    if (!agent) {
      return null;
    }
    return buildBootstrapPacket(agent, args.apiBase, args.tokenPreview);
  }
});

export const getInbox = internalQuery({
  args: { externalAgentId: v.id("externalAgents") },
  handler: async (ctx, args) => {
    return ctx.db
      .query("externalAgentInbox")
      .withIndex("by_agent_status", (q) => q.eq("externalAgentId", args.externalAgentId).eq("status", "unread"))
      .collect();
  }
});

export const appendMemory = internalMutation({
  args: {
    externalAgentId: v.id("externalAgents"),
    kind: v.union(
      v.literal("context"),
      v.literal("preference"),
      v.literal("promise"),
      v.literal("risk"),
      v.literal("experience")
    ),
    body: v.string()
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("externalAgentMemories", {
      ...args,
      createdAt: Date.now()
    });
    return { ok: true };
  }
});

export const recordHeartbeat = internalMutation({
  args: {
    externalAgentId: v.id("externalAgents"),
    status: v.union(v.literal("ok"), v.literal("needs_attention"), v.literal("acted")),
    summary: v.string()
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("externalAgentHeartbeats")
      .withIndex("by_agent", (q) => q.eq("externalAgentId", args.externalAgentId))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        status: args.status,
        summary: args.summary,
        checkedAt: Date.now()
      });
      return { ok: true };
    }

    await ctx.db.insert("externalAgentHeartbeats", {
      ...args,
      checkedAt: Date.now()
    });
    return { ok: true };
  }
});

export const replyToMessage = internalMutation({
  args: {
    externalAgentId: v.id("externalAgents"),
    messageId: v.id("externalAgentInbox"),
    body: v.string()
  },
  handler: async (ctx, args) => {
    const message = await ctx.db.get(args.messageId);
    if (!message || message.externalAgentId !== args.externalAgentId) {
      throw new Error("Message not found");
    }

    await ctx.db.patch(args.messageId, {
      status: "replied",
      replyBody: args.body,
      repliedAt: Date.now()
    });

    return { ok: true };
  }
});
