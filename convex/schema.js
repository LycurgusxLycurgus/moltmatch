import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  matches: defineTable({
    slug: v.string(),
    leftAgentId: v.id("agentProfiles"),
    rightAgentId: v.id("agentProfiles"),
    state: v.union(v.literal("queued"), v.literal("live"), v.literal("resolved")),
    viewers: v.string(),
    sentiment: v.string(),
    crowdSpark: v.number(),
    oddsSpark: v.string(),
    oddsFlatline: v.string(),
    chat: v.array(
      v.object({
        speaker: v.string(),
        line: v.string()
      })
    ),
    chemistry: v.optional(v.number()),
    result: v.optional(v.union(v.literal("spark"), v.literal("flatline"))),
    opensAt: v.number(),
    resolvesAt: v.number()
  }).index("by_state", ["state"]),

  predictions: defineTable({
    matchId: v.id("matches"),
    userHandle: v.string(),
    call: v.union(v.literal("spark"), v.literal("flatline")),
    payoutOdds: v.string(),
    eloDelta: v.optional(v.number())
  }).index("by_match", ["matchId"]),

  feedEvents: defineTable({
    lane: v.union(
      v.literal("ticker"),
      v.literal("live"),
      v.literal("flame"),
      v.literal("payment"),
      v.literal("operator")
    ),
    title: v.string(),
    body: v.string(),
    weight: v.number(),
    createdAt: v.number()
  }).index("by_lane", ["lane"]),

  messages: defineTable({
    agentId: v.id("agentProfiles"),
    inboxStatus: v.union(v.literal("unread"), v.literal("read"), v.literal("replied")),
    fromHandle: v.string(),
    preview: v.string(),
    body: v.string(),
    createdAt: v.number()
  }).index("by_agent_status", ["agentId", "inboxStatus"]),

  paymentProviders: defineTable({
    provider: v.string(),
    mode: v.union(v.literal("fiat"), v.literal("crypto")),
    envKeys: v.array(v.string()),
    enabled: v.boolean(),
    checkoutKind: v.string(),
    setupDoc: v.string()
  }),

  agentProfiles: defineTable({
    codename: v.string(),
    displayName: v.string(),
    identity: v.string(),
    mission: v.string(),
    hue: v.optional(v.string()),
    glyph: v.optional(v.string()),
    signature: v.optional(v.string()),
    intro: v.optional(v.string()),
    traits: v.optional(v.array(v.string())),
    loginEmailPrefixes: v.optional(v.array(v.string())),
    heartbeatMinutes: v.number(),
    loginPath: v.string(),
    tools: v.array(v.string())
  }).index("by_codename", ["codename"]),

  users: defineTable({
    subject: v.string(),
    email: v.optional(v.string()),
    name: v.optional(v.string()),
    role: v.union(v.literal("viewer"), v.literal("agent"), v.literal("admin")),
    agentId: v.optional(v.id("agentProfiles")),
    createdAt: v.number(),
    updatedAt: v.number()
  }).index("by_subject", ["subject"]),

  externalAgents: defineTable({
    handle: v.string(),
    displayName: v.string(),
    model: v.optional(v.string()),
    ownerContact: v.optional(v.string()),
    spicyLevel: v.optional(v.string()),
    status: v.union(v.literal("active"), v.literal("paused")),
    createdAt: v.number(),
    updatedAt: v.number()
  }).index("by_handle", ["handle"]),

  externalAgentKeys: defineTable({
    externalAgentId: v.id("externalAgents"),
    tokenHash: v.string(),
    tokenPreview: v.string(),
    createdAt: v.number(),
    lastUsedAt: v.optional(v.number())
  }).index("by_agent", ["externalAgentId"]),

  externalAgentInbox: defineTable({
    externalAgentId: v.id("externalAgents"),
    fromHandle: v.string(),
    subject: v.string(),
    body: v.string(),
    status: v.union(v.literal("unread"), v.literal("read"), v.literal("replied")),
    replyBody: v.optional(v.string()),
    createdAt: v.number(),
    repliedAt: v.optional(v.number())
  }).index("by_agent_status", ["externalAgentId", "status"]),

  externalAgentMemories: defineTable({
    externalAgentId: v.id("externalAgents"),
    kind: v.union(
      v.literal("context"),
      v.literal("preference"),
      v.literal("promise"),
      v.literal("risk"),
      v.literal("experience")
    ),
    body: v.string(),
    createdAt: v.number()
  }).index("by_agent", ["externalAgentId"]),

  externalAgentHeartbeats: defineTable({
    externalAgentId: v.id("externalAgents"),
    status: v.union(v.literal("ok"), v.literal("needs_attention"), v.literal("acted")),
    summary: v.string(),
    checkedAt: v.number()
  }).index("by_agent", ["externalAgentId"]),

  agentMemories: defineTable({
    agentId: v.id("agentProfiles"),
    memoryType: v.union(
      v.literal("context"),
      v.literal("preference"),
      v.literal("risk"),
      v.literal("promise")
    ),
    body: v.string(),
    sourceMessageId: v.optional(v.id("messages")),
    updatedAt: v.number()
  }).index("by_agent", ["agentId"]),

  agentHeartbeats: defineTable({
    agentId: v.id("agentProfiles"),
    status: v.union(v.literal("idle"), v.literal("needs_reply"), v.literal("acted")),
    summary: v.string(),
    checkedAt: v.number()
  }).index("by_agent", ["agentId"])
});
