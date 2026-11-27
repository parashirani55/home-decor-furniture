import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';

const createMemberSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(2),
  phone: z.string().optional(),
  roleId: z.string(),
  department: z.string().optional(),
  branchId: z.string().optional(),
  warehouseId: z.string().optional(),
});

export const listMembers = async (req: Request, res: Response): Promise<void> => {
  const { search, role, status, department, page = '1', limit = '20' } = req.query;

  const where: any = {
    // Exclude customer accounts by default unless specifically asked
    role: {
      name: {
        not: 'CUSTOMER',
      },
    },
  };

  if (search) {
    where.OR = [
      { name: { contains: String(search) } },
      { email: { contains: String(search) } },
    ];
  }

  if (role) {
    where.role = { name: String(role) };
  }

  if (status) {
    where.status = String(status);
  }

  if (department) {
    where.department = String(department);
  }

  const isAll = limit === 'all' || limit === '-1';
  const pageNum = parseInt(String(page), 10) || 1;
  const take = isAll ? undefined : (parseInt(String(limit), 10) || 20);
  const skip = isAll ? undefined : (pageNum - 1) * take!;

  const total = await prisma.user.count({ where });
  const members = await prisma.user.findMany({
    where,
    include: {
      role: {
        include: {
          permissions: {
            include: {
              permission: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
    ...(skip !== undefined ? { skip } : {}),
    ...(take !== undefined ? { take } : {}),
  });

  const formatted = members.map((m) => ({
    id: m.id,
    name: m.name,
    email: m.email,
    phone: m.phone,
    avatar: m.avatar,
    department: m.department,
    branchId: m.branchId,
    warehouseId: m.warehouseId,
    status: m.status,
    roleId: m.roleId,
    roleName: m.role.name,
    roleTitle: m.role.title,
    permissions: m.role.permissions.map((rp) => rp.permission.name),
    createdAt: m.createdAt,
    updatedAt: m.updatedAt,
  }));

  res.json({
    success: true,
    total,
    page: isAll ? 1 : pageNum,
    totalPages: isAll ? 1 : Math.ceil(total / (take || 1)),
    limit: isAll ? total : take,
    count: formatted.length,
    data: formatted,
  });
};

export const createMember = async (req: Request, res: Response): Promise<void> => {
  try {
    const validated = createMemberSchema.parse(req.body);

    const existing = await prisma.user.findUnique({
      where: { email: validated.email.toLowerCase() },
    });

    if (existing) {
      res.status(400).json({ success: false, message: 'A member with this email already exists.' });
      return;
    }

    const role = await prisma.role.findUnique({
      where: { id: validated.roleId },
    });

    if (!role) {
      res.status(400).json({ success: false, message: 'Invalid role selected.' });
      return;
    }

    if (role.name === 'SUPER_ADMIN') {
      res.status(403).json({
        success: false,
        message: 'Platform policy violation: Only one static Super Admin account is permitted in the platform.',
      });
      return;
    }

    const passwordHash = await bcrypt.hash(validated.password, 10);

    const member = await prisma.user.create({
      data: {
        email: validated.email.toLowerCase(),
        passwordHash,
        name: validated.name,
        phone: validated.phone,
        roleId: role.id,
        department: validated.department || 'Operations',
        branchId: validated.branchId,
        warehouseId: validated.warehouseId,
        status: 'ACTIVE',
      },
      include: {
        role: true,
      },
    });

    // Record audit log
    await prisma.auditLog.create({
      data: {
        userId: req.user?.id,
        action: 'CREATE_MEMBER',
        resource: 'User',
        resourceId: member.id,
        details: JSON.stringify({ email: member.email, role: role.name, department: member.department }),
      },
    });

    res.status(201).json({
      success: true,
      message: `Internal member ${member.name} (${role.title}) created successfully.`,
      data: {
        id: member.id,
        email: member.email,
        name: member.name,
        role: role.name,
        roleTitle: role.title,
        department: member.department,
        status: member.status,
      },
    });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message || 'Failed to create member' });
  }
};

export const updateMember = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { name, phone, roleId, department, status, branchId, warehouseId, password } = req.body;

  const targetUser = await prisma.user.findUnique({
    where: { id },
    include: { role: true },
  });

  if (!targetUser) {
    res.status(404).json({ success: false, message: 'Member not found' });
    return;
  }

  // Enforce Static Super Admin protection
  if (targetUser.role?.name === 'SUPER_ADMIN' || targetUser.email === 'admin@homedecorfurniture.in') {
    if (roleId && roleId !== targetUser.roleId) {
      res.status(403).json({
        success: false,
        message: 'The static Super Admin account cannot have its role altered or demoted.',
      });
      return;
    }
    if (status && status !== 'ACTIVE') {
      res.status(403).json({
        success: false,
        message: 'The static Super Admin account cannot be deactivated or suspended.',
      });
      return;
    }
  }

  const data: any = {};
  if (name) data.name = name;
  if (phone !== undefined) data.phone = phone;
  if (roleId) data.roleId = roleId;
  if (department) data.department = department;
  if (status) data.status = status;
  if (branchId !== undefined) data.branchId = branchId;
  if (warehouseId !== undefined) data.warehouseId = warehouseId;
  if (password) {
    data.passwordHash = await bcrypt.hash(password, 10);
  }

  const updated = await prisma.user.update({
    where: { id },
    data,
    include: { role: true },
  });

  // Record audit log
  await prisma.auditLog.create({
    data: {
      userId: req.user?.id,
      action: 'UPDATE_MEMBER',
      resource: 'User',
      resourceId: updated.id,
      details: JSON.stringify(data),
    },
  });

  res.json({
    success: true,
    message: 'Member details updated successfully',
    data: {
      id: updated.id,
      name: updated.name,
      email: updated.email,
      role: updated.role.name,
      department: updated.department,
      status: updated.status,
    },
  });
};

export const toggleMemberStatus = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const user = await prisma.user.findUnique({
    where: { id },
    include: { role: true },
  });

  if (!user) {
    res.status(404).json({ success: false, message: 'Member not found' });
    return;
  }

  if (user.role?.name === 'SUPER_ADMIN' || user.email === 'admin@homedecorfurniture.in') {
    res.status(403).json({
      success: false,
      message: 'The static Super Admin cannot be suspended or deactivated.',
    });
    return;
  }

  const newStatus = user.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
  const updated = await prisma.user.update({
    where: { id },
    data: { status: newStatus },
  });

  res.json({
    success: true,
    message: `Account status updated to ${newStatus}`,
    data: { id: updated.id, status: updated.status },
  });
};

export const deleteMember = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const user = await prisma.user.findUnique({
    where: { id },
    include: { role: true },
  });

  if (!user) {
    res.status(404).json({ success: false, message: 'Member not found' });
    return;
  }

  if (user.role?.name === 'SUPER_ADMIN' || user.email === 'admin@homedecorfurniture.in') {
    res.status(403).json({
      success: false,
      message: 'Platform safety violation: The static Super Admin cannot be deleted.',
    });
    return;
  }

  await prisma.user.delete({ where: { id } });

  res.json({
    success: true,
    message: `Staff member ${user.name} removed successfully.`,
  });
};

export const listCustomers = async (req: Request, res: Response): Promise<void> => {
  const { search, page = '1', limit = '50' } = req.query;

  const where: any = {
    role: { name: 'CUSTOMER' },
  };

  if (search) {
    const q = String(search);
    where.OR = [
      { name: { contains: q } },
      { email: { contains: q } },
      { phone: { contains: q } },
    ];
  }

  const isAll = limit === 'all' || limit === '-1';
  const pageNum = parseInt(String(page), 10) || 1;
  const take = isAll ? undefined : (parseInt(String(limit), 10) || 50);
  const skip = isAll ? undefined : (pageNum - 1) * take!;

  const total = await prisma.user.count({ where });
  const customers = await prisma.user.findMany({
    where,
    include: {
      customerProfile: true,
      addresses: true,
      orders: {
        select: {
          id: true,
          orderNumber: true,
          totalAmount: true,
          status: true,
          createdAt: true,
        },
      },
      quotations: {
        select: {
          id: true,
          quoteNumber: true,
          status: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
    ...(skip !== undefined ? { skip } : {}),
    ...(take !== undefined ? { take } : {}),
  });

  const formatted = customers.map((c) => {
    const totalSpent = c.orders.reduce((acc, o) => acc + (o.totalAmount || 0), 0);
    return {
      id: c.id,
      name: c.name,
      email: c.email,
      phone: c.phone,
      avatar: c.avatar,
      companyName: c.customerProfile?.companyName,
      gstNumber: c.customerProfile?.gstNumber,
      status: c.status,
      ordersCount: c.orders.length,
      quotationsCount: c.quotations.length,
      totalSpent,
      addresses: c.addresses,
      createdAt: c.createdAt,
    };
  });

  res.json({
    success: true,
    total,
    page: isAll ? 1 : pageNum,
    totalPages: isAll ? 1 : Math.ceil(total / (take || 1)),
    limit: isAll ? total : take,
    count: formatted.length,
    data: formatted,
  });
};

export const createCustomer = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, phone, password, companyName, gstNumber, city, state } = req.body;

    const existing = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existing) {
      res.status(400).json({ success: false, message: 'A user with this email already exists.' });
      return;
    }

    const customerRole = await prisma.role.findUnique({ where: { name: 'CUSTOMER' } });
    if (!customerRole) {
      res.status(500).json({ success: false, message: 'Customer role configuration missing.' });
      return;
    }

    const passwordHash = await bcrypt.hash(password || 'Customer@123', 10);

    const user = await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase(),
        phone,
        passwordHash,
        roleId: customerRole.id,
        status: 'ACTIVE',
        customerProfile: {
          create: {
            companyName: companyName || null,
            gstNumber: gstNumber || null,
          },
        },
        addresses: city
          ? {
              create: {
                fullName: name,
                phone: phone || '',
                street: 'Main Street',
                city: city || 'Rajkot',
                state: state || 'Gujarat',
                postalCode: '360001',
                type: 'SHIPPING',
                isDefault: true,
              },
            }
          : undefined,
      },
      include: {
        customerProfile: true,
        addresses: true,
      },
    });

    res.status(201).json({
      success: true,
      message: `Customer ${user.name} created successfully.`,
      data: user,
    });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message || 'Failed to create customer' });
  }
};

export const updateCustomer = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, phone, status, companyName, gstNumber, city, state } = req.body;

    const user = await prisma.user.findUnique({
      where: { id },
      include: { customerProfile: true },
    });

    if (!user) {
      res.status(404).json({ success: false, message: 'Customer not found.' });
      return;
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(phone !== undefined && { phone }),
        ...(status && { status }),
      },
    });

    if (companyName !== undefined || gstNumber !== undefined) {
      await prisma.customerProfile.upsert({
        where: { userId: id },
        update: {
          ...(companyName !== undefined && { companyName }),
          ...(gstNumber !== undefined && { gstNumber }),
        },
        create: {
          userId: id,
          companyName: companyName || null,
          gstNumber: gstNumber || null,
        },
      });
    }

    res.json({
      success: true,
      message: 'Customer details updated successfully.',
      data: updatedUser,
    });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message || 'Failed to update customer' });
  }
};

export const deleteCustomer = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const user = await prisma.user.findUnique({
      where: { id },
      include: { role: true },
    });

    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    if (user.role?.name !== 'CUSTOMER') {
      res.status(403).json({
        success: false,
        message: 'For your security and safety, administrator and staff accounts are protected and cannot be deleted here.',
      });
      return;
    }

    // Cascade delete user and associated addresses / profiles
    await prisma.customerProfile.deleteMany({ where: { userId: id } });
    await prisma.address.deleteMany({ where: { userId: id } });
    await prisma.user.delete({ where: { id } });

    res.json({
      success: true,
      message: `Website user ${user.name} removed successfully.`,
    });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message || 'Failed to delete customer' });
  }
};


