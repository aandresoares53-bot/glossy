import crypto from "crypto";

export function generateReviewToken(appointmentId: string): string {
  return crypto
    .createHmac("sha256", process.env.NEXTAUTH_SECRET || "secret")
    .update(`review-${appointmentId}`)
    .digest("hex")
    .slice(0, 32);
}
