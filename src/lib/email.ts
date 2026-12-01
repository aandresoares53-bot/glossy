import { Resend } from "resend";

const HEADER = `
  <div style="font-family: 'Plus Jakarta Sans', Arial, sans-serif; max-width: 480px; margin: 0 auto; background: #FDF8F6; padding: 40px 24px;">
    <div style="text-align: center; margin-bottom: 32px;">
      <h1 style="font-family: Georgia, serif; color: #C97B8E; font-size: 28px; margin: 0;">Glossy</h1>
      <p style="color: #9B8A8F; font-size: 13px; margin: 6px 0 0;">✨ Agenda para Nail Designers</p>
    </div>
`;

const FOOTER = `
    <p style="text-align: center; color: #C0AEB3; font-size: 12px; margin-top: 24px;">© ${new Date().getFullYear()} Glossy · Todos os direitos reservados</p>
  </div>
`;

export async function sendPasswordResetEmail(email: string, resetUrl: string) {
  const resend = new Resend(process.env.RESEND_API_KEY);
  await resend.emails.send({
    from: "Glossy <noreply@glossy.app>",
    to: email,
    subject: "Redefinir sua senha — Glossy",
    html: `
      ${HEADER}
        <div style="background: white; border-radius: 20px; padding: 36px 28px; border: 1px solid #F0E0E5; box-shadow: 0 4px 20px rgba(201,123,142,0.08);">
          <h2 style="font-family: Georgia, serif; color: #2D2A2B; font-size: 22px; margin: 0 0 16px;">Redefinir sua senha</h2>
          <p style="color: #7A6870; font-size: 15px; line-height: 1.6; margin: 0 0 24px;">Recebemos uma solicitação para redefinir a senha da sua conta. Clique no botão abaixo para criar uma nova senha:</p>
          <div style="text-align: center; margin: 28px 0;">
            <a href="${resetUrl}" style="display: inline-block; background: linear-gradient(135deg, #C97B8E, #A85E72); color: white; font-weight: 700; font-size: 15px; padding: 14px 32px; border-radius: 14px; text-decoration: none; box-shadow: 0 6px 20px rgba(201,123,142,0.38);">
              Redefinir senha →
            </a>
          </div>
          <p style="color: #C0AEB3; font-size: 13px; line-height: 1.6; margin: 24px 0 0;">Este link expira em <strong>1 hora</strong>. Se você não solicitou a redefinição de senha, ignore este e-mail.</p>
        </div>
      ${FOOTER}
    `,
  });
}

export async function sendNewAppointmentNotification(options: {
  professionalEmail: string;
  professionalName: string;
  clientName: string;
  clientPhone: string;
  serviceName: string;
  date: string;
  startTime: string;
  notes?: string;
}) {
  const resend = new Resend(process.env.RESEND_API_KEY);
  await resend.emails.send({
    from: "Glossy <noreply@glossy.app>",
    to: options.professionalEmail,
    subject: `💅 Novo agendamento: ${options.clientName}`,
    html: `
      ${HEADER}
        <div style="background: white; border-radius: 20px; padding: 36px 28px; border: 1px solid #F0E0E5; box-shadow: 0 4px 20px rgba(201,123,142,0.08);">
          <h2 style="font-family: Georgia, serif; color: #2D2A2B; font-size: 22px; margin: 0 0 8px;">Novo agendamento! 🎉</h2>
          <p style="color: #9B8A8F; font-size: 14px; margin: 0 0 24px;">Olá, ${options.professionalName}! Uma cliente acabou de agendar.</p>
          <div style="background: #FBF5F7; border-radius: 14px; padding: 20px; border: 1px solid #EDD8DC;">
            ${[
              ["👤 Cliente", options.clientName],
              ["📱 WhatsApp", options.clientPhone],
              ["💅 Serviço", options.serviceName],
              ["📅 Data", options.date],
              ["⏰ Horário", options.startTime],
              ...(options.notes ? [["📝 Observações", options.notes]] : []),
            ].map(([label, value]) => `
              <div style="display: flex; gap: 12px; padding: 8px 0; border-bottom: 1px solid #F0E0E5;">
                <span style="font-size: 13px; color: #9B8A8F; min-width: 120px;">${label}</span>
                <span style="font-size: 13px; font-weight: 600; color: #2D2A2B;">${value}</span>
              </div>
            `).join("")}
          </div>
          <p style="color: #C0AEB3; font-size: 13px; margin: 20px 0 0; line-height: 1.6;">Acesse seu painel para confirmar ou gerenciar este agendamento.</p>
        </div>
      ${FOOTER}
    `,
  });
}

export async function sendAppointmentReminder(options: {
  professionalEmail: string;
  professionalName: string;
  clientName: string;
  serviceName: string;
  date: string;
  startTime: string;
}) {
  const resend = new Resend(process.env.RESEND_API_KEY);
  await resend.emails.send({
    from: "Glossy <noreply@glossy.app>",
    to: options.professionalEmail,
    subject: `📅 Lembrete: ${options.clientName} amanhã às ${options.startTime}`,
    html: `
      ${HEADER}
        <div style="background: white; border-radius: 20px; padding: 36px 28px; border: 1px solid #F0E0E5; box-shadow: 0 4px 20px rgba(201,123,142,0.08);">
          <h2 style="font-family: Georgia, serif; color: #2D2A2B; font-size: 22px; margin: 0 0 8px;">Lembrete de amanhã 📅</h2>
          <p style="color: #9B8A8F; font-size: 14px; margin: 0 0 24px;">Olá, ${options.professionalName}! Você tem um agendamento confirmado para amanhã.</p>
          <div style="background: #FBF5F7; border-radius: 14px; padding: 20px; border: 1px solid #EDD8DC;">
            ${[
              ["👤 Cliente", options.clientName],
              ["💅 Serviço", options.serviceName],
              ["📅 Data", options.date],
              ["⏰ Horário", options.startTime],
            ].map(([label, value]) => `
              <div style="display: flex; gap: 12px; padding: 8px 0; border-bottom: 1px solid #F0E0E5;">
                <span style="font-size: 13px; color: #9B8A8F; min-width: 120px;">${label}</span>
                <span style="font-size: 13px; font-weight: 600; color: #2D2A2B;">${value}</span>
              </div>
            `).join("")}
          </div>
        </div>
      ${FOOTER}
    `,
  });
}
