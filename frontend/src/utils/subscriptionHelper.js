// src/utils/subscriptionHelper.js
// All subscription logic lives here - simple localStorage approach

const FREE_PROMPT_LIMIT = 5
const STORAGE_KEYS = {
  subscription: "subscription",
  freePrompts: "freePrompts",
}

// ─── Read helpers ────────────────────────────────────────────────────────────

export function getSubscription(userSubscription) {
  if (userSubscription === "pro" || userSubscription === "premium") {
    return userSubscription
  }
  return localStorage.getItem(STORAGE_KEYS.subscription) || "free"
}

export function getFreePromptsUsed() {
  return parseInt(localStorage.getItem(STORAGE_KEYS.freePrompts) || "0", 10)
}

export function isPaidUser(userSubscription) {
  const sub = getSubscription(userSubscription)
  return sub === "pro" || sub === "premium"
}

// ─── Check before every AI request ──────────────────────────────────────────

// Returns { allowed: true } or { allowed: false, reason: "upgrade_required" }
export function canUseAI(userSubscription) {
  if (isPaidUser(userSubscription)) {
    return { allowed: true }
  }

  const used = getFreePromptsUsed()
  if (used < FREE_PROMPT_LIMIT) {
    return { allowed: true }
  }

  return { allowed: false, reason: "upgrade_required" }
}

// ─── Write helpers ───────────────────────────────────────────────────────────

// Call this AFTER a successful AI response
export function incrementFreePrompts(userSubscription) {
  if (isPaidUser(userSubscription)) return // don't count for paid users
  const used = getFreePromptsUsed()
  localStorage.setItem(STORAGE_KEYS.freePrompts, String(used + 1))
}

// Call this on the success page after payment verification
export function activateSubscription(plan) {
  if (plan !== "pro" && plan !== "premium") return
  localStorage.setItem(STORAGE_KEYS.subscription, plan)
}

// ─── UI helper ───────────────────────────────────────────────────────────────

// Returns remaining free prompts (for display)
export function getRemainingFreePrompts(userSubscription) {
  if (isPaidUser(userSubscription)) return Infinity
  return Math.max(0, FREE_PROMPT_LIMIT - getFreePromptsUsed())
}

export { FREE_PROMPT_LIMIT }