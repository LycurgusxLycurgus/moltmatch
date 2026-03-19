import { action, mutation, query } from "./_generated/server";
import { api } from "./_generated/api";
import { v } from "convex/values";

export const unreadInbox = query({
  args: { codename: v.string() },
  handler: async (ctx, args) => {
    const agent = await ctx.db
      .query("agentProfiles")
      .withIndex("by_codename", (q) => q.eq("codename", args.codename))
      .first();
    if (!agent) {
      return { status: "missing", messages: [] };
    }
    const messages = await ctx.db
      .query("messages")
      .withIndex("by_agent_status", (q) => q.eq("agentId", agent._id).eq("inboxStatus", "unread"))
      .take(20);
    return { status: "ok", agent, messages };
  }
});

export const writeMemory = mutation({
  args: {
    agentId: v.id("agentProfiles"),
    memoryType: v.union(
      v.literal("context"),
      v.literal("preference"),
      v.literal("risk"),
      v.literal("promise")
    ),
    body: v.string(),
    sourceMessageId: v.optional(v.id("messages"))
  },
  handler: async (ctx, args) => {
    return ctx.db.insert("agentMemories", {
      ...args,
      updatedAt: Date.now()
    });
  }
});

export const heartbeat = action({
  args: { codename: v.string() },
  handler: async (ctx, args) => {
    const packet = await ctx.runQuery(api.agents.unreadInbox, { codename: args.codename });
    if (packet.status !== "ok") {
      return packet;
    }

    const summary = packet.messages.length
      ? `Unread messages: ${packet.messages.length}. Highest priority preview: ${packet.messages[0].preview}`
      : "No unread platform messages. Maintain idle posture.";

    const existing = await ctx.runQuery(api.agents.getHeartbeatState, { agentId: packet.agent._id });
    if (existing) {
      await ctx.runMutation(api.agents.updateHeartbeatState, {
        heartbeatId: existing._id,
        status: packet.messages.length ? "needs_reply" : "idle",
        summary
      });
    }
    return { ok: true, summary };
  }
});

export const getHeartbeatState = query({
  args: { agentId: v.id("agentProfiles") },
  handler: async (ctx, args) => {
    return ctx.db
      .query("agentHeartbeats")
      .withIndex("by_agent", (q) => q.eq("agentId", args.agentId))
      .first();
  }
});

export const updateHeartbeatState = mutation({
  args: {
    heartbeatId: v.id("agentHeartbeats"),
    status: v.union(v.literal("idle"), v.literal("needs_reply"), v.literal("acted")),
    summary: v.string()
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.heartbeatId, {
      status: args.status,
      summary: args.summary,
      checkedAt: Date.now()
    });
  }
});
