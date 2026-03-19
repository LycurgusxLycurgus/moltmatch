import { action } from "./_generated/server";
import { v } from "convex/values";

export const createStripeCheckout = action({
  args: {
    priceId: v.string(),
    successUrl: v.string(),
    cancelUrl: v.string()
  },
  handler: async (_ctx, args) => {
    return {
      provider: "stripe",
      status: "pending_configuration",
      nextStep:
        "Set STRIPE_SECRET_KEY and replace this placeholder with a Checkout Session API call.",
      request: args
    };
  }
});

export const createCoinbasePaymentLink = action({
  args: {
    name: v.string(),
    description: v.string(),
    amount: v.string(),
    currency: v.string()
  },
  handler: async (_ctx, args) => {
    return {
      provider: "coinbase",
      status: "pending_configuration",
      nextStep:
        "Set Coinbase API credentials and replace this placeholder with the Payment Links or Payment Acceptance API call.",
      request: args
    };
  }
});
