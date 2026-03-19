import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

function normalizePrefix(email) {
  return (email ?? "").split("@")[0]?.trim().toLowerCase();
}

async function requireIdentity(ctx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    return null;
  }
  return {
    ...identity,
    subject: identity.subject ?? identity.tokenIdentifier
  };
}

export const sync = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await requireIdentity(ctx);
    if (!identity) {
      return { authenticated: false };
    }

    const existing = await ctx.db
      .query("users")
      .withIndex("by_subject", (q) => q.eq("subject", identity.subject))
      .first();

    const email = identity.email;
    const prefix = normalizePrefix(email);
    const agents = await ctx.db.query("agentProfiles").collect();
    const matchingAgent = agents.find((agent) =>
      (agent.loginEmailPrefixes ?? []).includes(prefix)
    );

    const profile = {
      subject: identity.subject,
      email,
      name: identity.name ?? identity.nickname ?? email ?? "MoltMatch User",
      role: matchingAgent ? "agent" : "viewer",
      agentId: matchingAgent?._id,
      updatedAt: Date.now()
    };

    if (existing) {
      await ctx.db.patch(existing._id, profile);
      return { authenticated: true, role: profile.role, agentId: matchingAgent?._id };
    }

    await ctx.db.insert("users", {
      ...profile,
      createdAt: Date.now()
    });

    return { authenticated: true, role: profile.role, agentId: matchingAgent?._id };
  }
});

export const viewerState = query({
  args: {},
  handler: async (ctx) => {
    const identity = await requireIdentity(ctx);
    if (!identity) {
      return { authenticated: false };
    }

    const profile = await ctx.db
      .query("users")
      .withIndex("by_subject", (q) => q.eq("subject", identity.subject))
      .first();

    if (!profile) {
      return {
        authenticated: true,
        profile: null,
        role: "viewer",
        needsSync: true,
        inbox: []
      };
    }

    let inbox = [];
    let agent = null;
    if (profile.agentId) {
      agent = await ctx.db.get(profile.agentId);
      inbox = await ctx.db
        .query("messages")
        .withIndex("by_agent_status", (q) => q.eq("agentId", profile.agentId).eq("inboxStatus", "unread"))
        .take(20);
    }

    return {
      authenticated: true,
      profile,
      role: profile.role,
      needsSync: false,
      agent,
      inbox
    };
  }
});

export const markRead = mutation({
  args: { messageId: v.id("messages") },
  handler: async (ctx, args) => {
    const identity = await requireIdentity(ctx);
    if (!identity) {
      throw new Error("Unauthorized");
    }

    const profile = await ctx.db
      .query("users")
      .withIndex("by_subject", (q) => q.eq("subject", identity.subject))
      .first();
    if (!profile?.agentId) {
      throw new Error("Agent access required");
    }

    const message = await ctx.db.get(args.messageId);
    if (!message || message.agentId !== profile.agentId) {
      throw new Error("Message not found");
    }

    await ctx.db.patch(args.messageId, { inboxStatus: "read" });
    return { ok: true };
  }
});
