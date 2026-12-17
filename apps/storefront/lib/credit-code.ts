/** Customer-facing refusals from the £5 credit and referral code guard. */
export function customerCreditMessage(error: unknown): string | null {
  const message = error instanceof Error ? error.message : "";
  if (!message || message.length > 180 || message.includes("\n")) return null;
  return /^(This code|This referral code|That referral code|This email already)/.test(message) ? message : null;
}
