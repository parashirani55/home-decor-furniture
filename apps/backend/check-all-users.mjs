import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function check() {
  const users = await prisma.user.findMany({
    include: { role: true }
  });
  console.log('=== ALL USERS IN MYSQL ===');
  for (const u of users) {
    console.log(`- ${u.name} (${u.email}) [Role: ${u.role?.name}] Status: ${u.status}`);
  }

  const roles = await prisma.role.findMany();
  console.log('\n=== ALL ROLES IN MYSQL ===');
  for (const r of roles) {
    console.log(`- ${r.name} (${r.title})`);
  }
}

check().catch(console.error).finally(() => prisma.$disconnect());
