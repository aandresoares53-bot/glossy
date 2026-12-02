const ZAPI_CHANNEL_ID = process.env.ZAPI_CHANNEL_ID;
const ZAPI_TOKEN      = process.env.ZAPI_TOKEN;
const ZAPI_BASE       = "https://api.omni.z-api.io/v1/channels";

function formatPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("55") ? digits : `55${digits}`;
}

export async function sendWhatsApp(to: string, body: string) {
  if (!ZAPI_CHANNEL_ID || !ZAPI_TOKEN || !to) return;

  const phone = formatPhone(to);

  // Z-API Omni: send message via channel
  try {
    const res = await fetch(`${ZAPI_BASE}/${ZAPI_CHANNEL_ID}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "token": ZAPI_TOKEN,
      },
      body: JSON.stringify({
        to: `${phone}@s.whatsapp.net`,
        type: "text",
        text: { body },
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      console.error("[Z-API]", res.status, err);
    }
  } catch (err) {
    console.error("[Z-API]", err);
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
