import { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';

export const listRoles = async (req: Request, res: Response): Promise<void> => {
  const roles = await prisma.role.findMany({
    include: {
      permissions: {
        include: {
          permission: true,
        },
      },
      _count: {
        select: { users: true },
      },
    },
    orderBy: { createdAt: 'asc' },
  });

  const formatted = roles.map((r) => ({
    id: r.id,
    name: r.name,
    title: r.title,
    description: r.description,
    isSystem: r.isSystem,
    usersCount: r._count.users,
    permissions: r.permissions.map((rp) => ({
      id: rp.permission.id,
      name: rp.permission.name,
      module: rp.permission.module,
      action: rp.permission.action,
      description: rp.permission.description,
    })),
  }));

  res.json({ success: true, count: formatted.length, data: formatted });
};

export const listPermissions = async (req: Request, res: Response): Promise<void> => {
  const permissions = await prisma.permission.findMany({
    orderBy: [{ module: 'asc' }, { action: 'asc' }],
  });

  // Group by module
  const grouped: Record<string, typeof permissions> = {};
  for (const p of permissions) {
    if (!grouped[p.module]) grouped[p.module] = [];
    grouped[p.module].push(p);
  }

  res.json({
    success: true,
    total: permissions.length,
    data: permissions,
    grouped,
  });
};

export const updateRolePermissions = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { permissionIds } = req.body; // array of permission IDs

  if (!Array.isArray(permissionIds)) {
    res.status(400).json({ success: false, message: 'permissionIds must be an array' });
    return;
  }

  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) {
    res.status(404).json({ success: false, message: 'Role not found' });
    return;
  }

  // Remove existing permissions
  await prisma.rolePermission.deleteMany({
    where: { roleId: id },
  });

  // Insert newly assigned permissions
  if (permissionIds.length > 0) {
    await prisma.rolePermission.createMany({
      data: permissionIds.map((pid: string) => ({
        roleId: id,
        permissionId: pid,
      })),
    });
  }

  const updatedRole = await prisma.role.findUnique({
    where: { id },
    include: {
      permissions: {
        include: { permission: true },
      },
    },
  });

  res.json({
    success: true,
    message: `Permissions updated for role ${role.title}`,
    data: updatedRole,
  });
};
