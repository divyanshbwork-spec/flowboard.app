import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2023-10-16",
  typescript: true,
});

export const PLANS = {
  free: {
    name: "Free",
    price: 0,
    priceId: null,
    limits: {
      boards: 5,
      members: 5,
      workspaces: 1,
      storage: 100, // MB
    },
    features: ["Up to 5 boards", "Up to 5 members", "1 workspace", "100MB storage"],
  },
  pro: {
    name: "Pro",
    price: 19,
    priceId: process.env.STRIPE_PRO_PRICE_ID!,
    limits: {
      boards: -1,
      members: -1,
      workspaces: -1,
      storage: 10000, // MB
    },
    features: [
      "Unlimited boards",
      "Unlimited members",
      "Unlimited workspaces",
      "Client invites",
      "File attachments (10GB)",
      "Priority support",
      "Advanced analytics",
    ],
  },
};

export type PlanId = keyof typeof PLANS;
