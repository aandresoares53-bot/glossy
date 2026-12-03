const ZAPI_CHANNEL_ID  = process.env.ZAPI_CHANNEL_ID;
const ZAPI_SECRET_KEY  = process.env.ZAPI_SECRET_KEY; // Secret Key do painel de Segurança
const ZAPI_BASE        = "https://api.omni.z-api.io/v1/channels";

function formatPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("55") ? digits : `55${digits}`;
}

export async function sendWhatsApp(to: string, message: string) {
  if (!ZAPI_CHANNEL_ID || !ZAPI_SECRET_KEY || !to) return;

  try {
    const res = await fetch(`${ZAPI_BASE}/${ZAPI_CHANNEL_ID}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${ZAPI_SECRET_KEY}`,
      },
      body: JSON.stringify({
        recipient: { identifier: formatPhone(to) },
        content: {
          type: "TEXT",
          body: { message },
        },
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
  clientName, clientPhone, serviceName, date, startTime, studioName, rescheduleLink, cancelLink,
}: {
  clientName: string; clientPhone: string; serviceName: string;
  date: string; startTime: string; studioName: string;
  rescheduleLink?: string; cancelLink?: string;
}) {
  let msg =
    `✨ *Agendamento confirmado!*\n\n` +
    `Olá, *${clientName}*! Seu agendamento foi recebido com sucesso.\n\n` +
    `📋 *Serviço:* ${serviceName}\n` +
    `📅 *Data:* ${date}\n` +
    `🕐 *Horário:* ${startTime}\n` +
    `💅 *Studio:* ${studioName}\n\n` +
    `Aguardamos você! 💗`;
  if (rescheduleLink) msg += `\n\n📅 Reagendar: ${rescheduleLink}`;
  if (cancelLink)     msg += `\n❌ Cancelar: ${cancelLink}`;
  await sendWhatsApp(clientPhone, msg);
}

export async function sendPaymentConfirmation({
  clientName, clientPhone, serviceName, date, startTime, price, studioName,
}: {
  clientName: string; clientPhone: string; serviceName: string;
  date: string; startTime: string; price: number; studioName: string;
}) {
  await sendWhatsApp(clientPhone,
    `✅ *Pagamento confirmado!*\n\n` +
    `Olá, *${clientName}*! Seu pagamento foi confirmado.\n\n` +
    `📋 *Serviço:* ${serviceName}\n` +
    `📅 *Data:* ${date}\n` +
    `🕐 *Horário:* ${startTime}\n` +
    `💰 *Valor:* R$ ${Number(price).toFixed(2).replace(".", ",")}\n` +
    `💅 *Studio:* ${studioName}\n\n` +
    `Obrigada pela preferência! ✨`
  );
}

export async function sendCancellationNotice({
  clientName, clientPhone, serviceName, date, startTime, studioName,
}: {
  clientName: string; clientPhone: string; serviceName: string;
  date: string; startTime: string; studioName: string;
}) {
  await sendWhatsApp(clientPhone,
    `❌ *Agendamento cancelado*\n\n` +
    `Olá, *${clientName}*. Seu agendamento foi cancelado.\n\n` +
    `📋 *Serviço:* ${serviceName}\n` +
    `📅 *Data:* ${date}\n` +
    `🕐 *Horário:* ${startTime}\n` +
    `💅 *Studio:* ${studioName}\n\n` +
    `Entre em contato para reagendar. 💗`
  );
}
