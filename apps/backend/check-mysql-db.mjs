import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function check() {
  const users = await prisma.user.findMany({
    where: { email: { in: ['customer@example.com', 'rajesh.patel@varina.test'] } },
    include: { customerProfile: true, addresses: true, role: true }
  });

  console.log('=== USERS IN MYSQL DATABASE ===');
  for (const u of users) {
    console.log(`[USER] ${u.email}:`);
    console.log(`  Name: ${u.name}`);
    console.log(`  Phone: ${u.phone}`);
    console.log(`  Role: ${u.role?.name}`);
    console.log(`  Avatar (Photo): ${u.avatar ? u.avatar.substring(0, 50) + '...' : 'None'}`);
    console.log(`  Company: ${u.customerProfile?.companyName}`);
    console.log(`  GSTIN: ${u.customerProfile?.gstNumber}`);
    if (u.addresses?.length > 0) {
      console.log(`  Address: ${u.addresses[0].street}, ${u.addresses[0].city}, ${u.addresses[0].state} - ${u.addresses[0].postalCode}`);
    }
    console.log('-------------------------------------------');
  }
}

check().catch(console.error).finally(() => prisma.$disconnect());
