function crc16(str: string): string {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if (crc & 0x8000) {
        crc = (crc << 1) ^ 0x1021;
      } else {
        crc <<= 1;
      }
      crc &= 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function emvField(id: string, value: string): string {
  const len = value.length.toString().padStart(2, "0");
  return `${id}${len}${value}`;
}

export function generatePixPayload(params: {
  pixKey: string;
  amount: number;
  merchantName: string;
  merchantCity: string;
  txId: string;
  description?: string;
}): string {
  const { pixKey, amount, merchantName, merchantCity, txId } = params;

  const merchantAccountInfo = [
    emvField("00", "BR.GOV.BCB.PIX"),
    emvField("01", pixKey),
  ].join("");

  const merchantAccountInfoField = emvField("26", merchantAccountInfo);

  const amountStr = amount.toFixed(2);

  const additionalDataField = emvField("05", txId.slice(0, 25).replace(/[^a-zA-Z0-9]/g, "X") || "***");

  const payload = [
    emvField("00", "01"),
    emvField("01", "12"),
    merchantAccountInfoField,
    emvField("52", "0000"),
    emvField("53", "986"),
    emvField("54", amountStr),
    emvField("58", "BR"),
    emvField("59", merchantName.slice(0, 25)),
    emvField("60", merchantCity.slice(0, 15)),
    emvField("62", additionalDataField),
    "6304",
  ].join("");

  const checksum = crc16(payload);
  return payload + checksum;
}

export function generateTxId(userId: string): string {
  const prefix = userId.slice(0, 8).replace(/[^a-zA-Z0-9]/g, "X");
  const timestamp = Date.now().toString(36).toUpperCase();
  return `${prefix}${timestamp}`.slice(0, 25);
}
