/// <reference types="node" />
import { PrismaClient } from '@prisma/client'
import { withAccelerate } from '@prisma/extension-accelerate'

const globalForPrisma = globalThis as unknown as {
  prisma: ReturnType<typeof prismaFactory> | undefined
}

function prismaFactory() {
  return new PrismaClient({
    log: ['query', 'error', 'warn'],
  }).$extends(withAccelerate())
}

export const prisma = globalForPrisma.prisma ?? prismaFactory()

// Check if 'process' is defined (for environments like browsers)
if (typeof process !== 'undefined' && process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}
