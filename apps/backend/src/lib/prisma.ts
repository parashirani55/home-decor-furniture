import { PrismaClient } from '@prisma/client';

declare global {
  // eslint-disable-next-line no-var
  var prismaGlobal: PrismaClient | undefined;
}

const TIDB_DEFAULT_URL =
  'mysql://2VycMTwhE2VFwjh.root:TndWHXnf4SAGqTcl@gateway01.ap-northeast-1.prod.aws.tidbcloud.com:4000/varina?sslaccept=strict';

function getDatabaseUrl(): string {
  const envUrl = process.env.DATABASE_URL;
  if (!envUrl) return TIDB_DEFAULT_URL;
  // If Render env still has the dead cPanel host or railway internal host, route to TiDB
  if (
    envUrl.includes('shop.varinafurniture.in') ||
    envUrl.includes('homedecorfurniture.in') ||
    envUrl.includes('railway') ||
    (envUrl.includes('localhost') && process.env.NODE_ENV === 'production')
  ) {
    return TIDB_DEFAULT_URL;
  }
  return envUrl;
}

export const prisma =
  global.prismaGlobal ||
  new PrismaClient({
    datasources: {
      db: {
        url: getDatabaseUrl(),
      },
    },
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  global.prismaGlobal = prisma;
}

