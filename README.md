# Glossy – Sistema de Agendamento para Nail Designers

SaaS completo de agendamento online com identidade visual feminina e sofisticada.

## Tecnologias

- **Next.js 15** (App Router) + TypeScript
- **Tailwind CSS** (v4)
- **Prisma ORM** + PostgreSQL (Vercel Postgres / Neon)
- **NextAuth v5** (autenticação com e-mail/senha)
- **Pix nativo** (geração de BR Code + QR Code sem gateway)

## Funcionalidades

### Para a Nail Designer
- Dashboard com resumo do dia e faturamento mensal
- Gestão de serviços com CRUD completo
- Agenda diária/semanal com ações rápidas (confirmar, concluir, cancelar)
- CRM de clientes com histórico de atendimentos
- Configuração de horários de trabalho e dias de atendimento
- Link exclusivo de agendamento para Instagram/WhatsApp

### Para as Clientes
- Agendamento público sem criar conta
- Calendário interativo com horários disponíveis em tempo real
- Confirmação via WhatsApp

### Sistema de Assinatura
- 30 dias de trial gratuito ao criar conta
- Cobrança mensal de R$ 39,90 via Pix
- Bloqueio automático ao vencer o trial ou mensalidade
- Painel Admin Master para aprovar pagamentos

## Setup

```bash
# 1. Instalar dependências
npm install

# 2. Configurar variáveis de ambiente
cp .env.local.example .env.local
# Editar .env.local com seus valores

# 3. Criar banco de dados
npx prisma db push

# 4. Rodar em desenvolvimento
npm run dev
```

## Variáveis de Ambiente

```env
DATABASE_URL="postgresql://..."
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="seu-segredo-aqui"
ADMIN_EMAIL="seu@email.com"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

## Deploy na Vercel

1. Criar projeto no Vercel e conectar ao repositório
2. Adicionar Vercel Postgres (ou Neon) nas integrações
3. Configurar as variáveis de ambiente no painel da Vercel
4. Deploy automático ao fazer push

## Painel Admin

Acesse `/admin-master` com o e-mail configurado em `ADMIN_EMAIL` para:
- Ver todas as nail designers cadastradas
- Aprovar pagamentos e liberar +30 dias de acesso
- Monitorar status das assinaturas
