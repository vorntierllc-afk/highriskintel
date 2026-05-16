// Prisma stub — the main app/page.tsx references this
// The pay/ subsystem uses Supabase directly via lib/supabase.ts

interface Metric {
  riskScore: number
  authorizationRate: number
  disputeRatio: number
  refundRate: number
  updatedAt: Date
  merchantId: string
}

interface PrismaStub {
  metric: {
    findFirst: (args: { where: { merchantId: string }; orderBy: { updatedAt: 'desc' } }) => Promise<Metric | null>
  }
}

export const prisma: PrismaStub = {
  metric: {
    findFirst: async () => null,
  },
}
