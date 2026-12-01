import crypto from "crypto";

const SECRET = process.env.NEXTAUTH_SECRET || "glossy-cancel-secret";

export function generateCancelToken(appointmentId: string): string {
  return crypto.createHmac("sha256", SECRET).update(appointmentId).digest("hex");
}

export function verifyCancelToken(appointmentId: string, token: string): boolean {
  const expected = generateCancelToken(appointmentId);
  try {
    return crypto.timingSafeEqual(Buffer.from(token, "hex"), Buffer.from(expected, "hex"));
  } catch {
    return false;
  }
}
