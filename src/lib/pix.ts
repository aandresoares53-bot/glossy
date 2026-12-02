function tlv(id: string, value: string): string {
  return `${id}${String(value.length).padStart(2, "0")}${value}`;
}

function crc16(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if (crc & 0x8000) crc = (crc << 1) ^ 0x1021;
      else crc <<= 1;
      crc &= 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^A-Za-z0-9 ]/g, "")
    .toUpperCase()
    .substring(0, 25);
}

export function generateTxId(seed: string): string {
  return seed.replace(/[^a-zA-Z0-9]/g, "").substring(0, 25) || "GLOSSY";
}

type PixOptions = {
  pixKey: string;
  merchantName: string;
  merchantCity?: string;
  amount?: number;
  txId?: string;
};

export function generatePixPayload(
  optionsOrKey: PixOptions | string,
  merchantName?: string,
  amount?: number,
  txid = "***"
): string {
  let pixKey: string;
  let name: string;
  let city = "BRASIL";
  let amt: number | undefined;
  let tx: string;

  if (typeof optionsOrKey === "object") {
    pixKey = optionsOrKey.pixKey;
    name = optionsOrKey.merchantName;
    city = optionsOrKey.merchantCity || "BRASIL";
    amt = optionsOrKey.amount;
    tx = optionsOrKey.txId || "***";
  } else {
    pixKey = optionsOrKey;
    name = merchantName || "NAIL DESIGNER";
    amt = amount;
    tx = txid;
  }

  const merchantAccount = tlv("00", "BR.GOV.BCB.PIX") + tlv("01", pixKey);

  let payload = tlv("00", "01");
  payload += tlv("26", merchantAccount);
  payload += tlv("52", "0000");
  payload += tlv("53", "986");
  if (amt && amt > 0) payload += tlv("54", amt.toFixed(2));
  payload += tlv("58", "BR");
  payload += tlv("59", normalize(name) || "NAIL DESIGNER");
  payload += tlv("60", normalize(city).substring(0, 15) || "BRASIL");
  payload += tlv("62", tlv("05", tx));
  payload += "6304";
  payload += crc16(payload);

  return payload;
}
