import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function setup() {
  console.log('🔄 Configuring Dynamic Backend Roles, Permissions & Static Super Admin...');

  // 1. Ensure EDITOR role exists
  const editorRole = await prisma.role.upsert({
    where: { name: 'EDITOR' },
    update: {
      title: 'Store & Catalog Editor',
      description: 'Manages products, catalog images, orders, custom orders, invoices, and stock inventory.',
      isSystem: true,
    },
    create: {
      name: 'EDITOR',
      title: 'Store & Catalog Editor',
      description: 'Manages products, catalog images, orders, custom orders, invoices, and stock inventory.',
      isSystem: true,
    },
  });
  console.log('✅ EDITOR role configured:', editorRole.id);

  // 2. Fetch or create all necessary permissions
  const editorPermissionNames = [
    'products:view',
    'products:create',
    'products:edit',
    'products:delete',
    'categories:manage',
    'orders:view',
    'orders:edit',
    'quotations:view',
    'quotations:manage',
    'inventory:view',
    'inventory:adjust',
    'coupons:manage',
  ];

  for (const permName of editorPermissionNames) {
    const [mod, act] = permName.split(':');
    const perm = await prisma.permission.upsert({
      where: { name: permName },
      update: {},
      create: {
        name: permName,
        module: mod,
        action: act,
        description: `Permission to ${act} in ${mod}`,
      },
    });

    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: editorRole.id,
          permissionId: perm.id,
        },
      },
      update: {},
      create: {
        roleId: editorRole.id,
        permissionId: perm.id,
      },
    });
  }
  console.log('✅ EDITOR role permissions assigned.');

  // 3. Ensure static Super Admin exists and ONLY one Super Admin exists
  const superAdminRole = await prisma.role.findUnique({ where: { name: 'SUPER_ADMIN' } });
  if (!superAdminRole) {
    throw new Error('SUPER_ADMIN role not found');
  }

  const superAdminPasswordHash = await bcrypt.hash('Admin@123456', 10);
  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@varinafurniture.in' },
    update: {
      name: 'Varina Executive Admin',
      passwordHash: superAdminPasswordHash,
      roleId: superAdminRole.id,
      status: 'ACTIVE',
      department: 'Executive Management',
    },
    create: {
      email: 'admin@varinafurniture.in',
      name: 'Varina Executive Admin',
      phone: '+91 98290 12345',
      passwordHash: superAdminPasswordHash,
      roleId: superAdminRole.id,
      status: 'ACTIVE',
      department: 'Executive Management',
    },
  });
  console.log('👑 Static Super Admin confirmed:', superAdmin.email);

  // Demote any other user if they had SUPER_ADMIN role (to enforce ONLY ONE static Super Admin)
  const otherSuperAdmins = await prisma.user.findMany({
    where: {
      roleId: superAdminRole.id,
      email: { not: 'admin@varinafurniture.in' },
    },
  });
  for (const other of otherSuperAdmins) {
    console.log(`⚠️ Demoting secondary super admin ${other.email} to ADMIN to ensure single static Super Admin.`);
    const adminRole = await prisma.role.findUnique({ where: { name: 'ADMIN' } });
    if (adminRole) {
      await prisma.user.update({
        where: { id: other.id },
        data: { roleId: adminRole.id },
      });
    }
  }

  // 4. Ensure Editor user exists
  const editorPasswordHash = await bcrypt.hash('Editor@123456', 10);
  const editorUser = await prisma.user.upsert({
    where: { email: 'editor@varinafurniture.in' },
    update: {
      name: 'Varina Store Editor',
      phone: '+91 98290 99888',
      passwordHash: editorPasswordHash,
      roleId: editorRole.id,
      status: 'ACTIVE',
      department: 'Product & Order Management',
    },
    create: {
      email: 'editor@varinafurniture.in',
      name: 'Varina Store Editor',
      phone: '+91 98290 99888',
      passwordHash: editorPasswordHash,
      roleId: editorRole.id,
      status: 'ACTIVE',
      department: 'Product & Order Management',
    },
  });
  console.log('✍️ Store Editor user confirmed:', editorUser.email);

  console.log('✨ Roles and users synchronization complete!');
}

setup().catch(console.error).finally(() => prisma.$disconnect());
