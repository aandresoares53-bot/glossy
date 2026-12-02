import twilio from "twilio";

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken  = process.env.TWILIO_AUTH_TOKEN;
const fromNumber = process.env.TWILIO_WHATSAPP_FROM; // ex: whatsapp:+14155238886

function getClient() {
  if (!accountSid || !authToken) return null;
  return twilio(accountSid, authToken);
}

function formatPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  // Add Brazil country code if not present
  const withCountry = digits.startsWith("55") ? digits : `55${digits}`;
  return `whatsapp:+${withCountry}`;
}

export async function sendWhatsApp(to: string, body: string) {
  const client = getClient();
  if (!client || !fromNumber || !to) return;

  try {
    await client.messages.create({
      from: fromNumber,
      to: formatPhone(to),
      body,
    });
  } catch (err) {
    console.error("[WhatsApp]", err);
  }
}

export async function sendAppointmentConfirmation({
  clientName,
  clientPhone,
  serviceName,
  date,
  startTime,
  studioName,
}: {
  clientName: string;
  clientPhone: string;
  serviceName: string;
  date: string;
  startTime: string;
  studioName: string;
}) {
  const body =
    `✨ *Agendamento confirmado!*\n\n` +
    `Olá, *${clientName}*! Seu agendamento foi recebido com sucesso.\n\n` +
    `📋 *Serviço:* ${serviceName}\n` +
    `📅 *Data:* ${date}\n` +
    `🕐 *Horário:* ${startTime}\n` +
    `💅 *Studio:* ${studioName}\n\n` +
    `Aguardamos você! 💗`;

  await sendWhatsApp(clientPhone, body);
}

export async function sendPaymentConfirmation({
  clientName,
  clientPhone,
  serviceName,
  date,
  startTime,
  price,
  studioName,
}: {
  clientName: string;
  clientPhone: string;
  serviceName: string;
  date: string;
  startTime: string;
  price: number;
  studioName: string;
}) {
  const body =
    `✅ *Pagamento confirmado!*\n\n` +
    `Olá, *${clientName}*! Seu pagamento foi confirmado.\n\n` +
    `📋 *Serviço:* ${serviceName}\n` +
    `📅 *Data:* ${date}\n` +
    `🕐 *Horário:* ${startTime}\n` +
    `💰 *Valor:* R$ ${Number(price).toFixed(2).replace(".", ",")}\n` +
    `💅 *Studio:* ${studioName}\n\n` +
    `Obrigada pela preferência! ✨`;

  await sendWhatsApp(clientPhone, body);
}

export async function sendCancellationNotice({
  clientName,
  clientPhone,
  serviceName,
  date,
  startTime,
  studioName,
}: {
  clientName: string;
  clientPhone: string;
  serviceName: string;
  date: string;
  startTime: string;
  studioName: string;
}) {
  const body =
    `❌ *Agendamento cancelado*\n\n` +
    `Olá, *${clientName}*. Seu agendamento foi cancelado.\n\n` +
    `📋 *Serviço:* ${serviceName}\n` +
    `📅 *Data:* ${date}\n` +
    `🕐 *Horário:* ${startTime}\n` +
    `💅 *Studio:* ${studioName}\n\n` +
    `Entre em contato para reagendar. 💗`;

  await sendWhatsApp(clientPhone, body);
}
