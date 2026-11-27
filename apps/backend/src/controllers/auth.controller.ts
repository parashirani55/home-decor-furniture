import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { config } from '../config/env.js';

const registerSchema = z.object({
  email: z.string().email('Please provide a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
  name: z.string().min(2, 'Full Name must be at least 2 characters long'),
  phone: z.string().nullable().optional(),
  avatar: z.string().nullable().optional(),
  companyName: z.string().nullable().optional(),
  gstNumber: z.string().nullable().optional(),
  street: z.string().nullable().optional(),
  landmark: z.string().nullable().optional(),
  city: z.string().nullable().optional(),
  state: z.string().nullable().optional(),
  postalCode: z.string().nullable().optional(),
});

const loginSchema = z.object({
  email: z.string().email('Please provide a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

const updateProfileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  phone: z.string().nullable().optional(),
  avatar: z.string().nullable().optional(),
  companyName: z.string().nullable().optional(),
  gstNumber: z.string().nullable().optional(),
  street: z.string().nullable().optional(),
  landmark: z.string().nullable().optional(),
  city: z.string().nullable().optional(),
  state: z.string().nullable().optional(),
  postalCode: z.string().nullable().optional(),
});

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const validated = registerSchema.parse(req.body);

    const existingUser = await prisma.user.findUnique({
      where: { email: validated.email.toLowerCase() },
    });

    if (existingUser) {
      res.status(400).json({ success: false, message: 'An account with this email already exists. Please sign in.' });
      return;
    }

    // Public registration assigns the CUSTOMER role
    let customerRole = await prisma.role.findUnique({ where: { name: 'CUSTOMER' } });
    if (!customerRole) {
      customerRole = await prisma.role.create({
        data: { name: 'CUSTOMER', title: 'Customer', description: 'Storefront shopper' },
      });
    }

    const passwordHash = await bcrypt.hash(validated.password, 10);

    const user = await prisma.user.create({
      data: {
        email: validated.email.toLowerCase(),
        passwordHash,
        name: validated.name,
        phone: validated.phone || null,
        avatar: validated.avatar || null,
        roleId: customerRole.id,
        status: 'ACTIVE',
        customerProfile: {
          create: {
            companyName: validated.companyName || null,
            gstNumber: validated.gstNumber || null,
          },
        },
        ...(validated.street && {
          addresses: {
            create: {
              fullName: validated.name,
              phone: validated.phone || '',
              street: validated.street,
              landmark: validated.landmark || null,
              city: validated.city || 'Rajkot',
              state: validated.state || 'Gujarat',
              postalCode: validated.postalCode || '360002',
              isDefault: true,
              type: 'SHIPPING',
            },
          },
        }),
      },
      include: {
        role: true,
        customerProfile: true,
        addresses: true,
      },
    });

    const token = jwt.sign({ userId: user.id }, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn as jwt.SignOptions['expiresIn'],
    });
    const refreshToken = jwt.sign({ userId: user.id }, config.jwtRefreshSecret, {
      expiresIn: config.jwtRefreshExpiresIn as jwt.SignOptions['expiresIn'],
    });

    res.status(201).json({
      success: true,
      message: 'Account created successfully! Welcome to Home Decor Furniture.',
      data: {
        token,
        refreshToken,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          phone: user.phone,
          avatar: user.avatar,
          role: user.role.name,
          roleTitle: user.role.title,
          customerProfile: user.customerProfile,
          addresses: user.addresses,
        },
      },
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      const msg = error.errors.map((e) => e.message).join('. ');
      res.status(400).json({ success: false, message: msg });
      return;
    }
    res.status(400).json({ success: false, message: error.message || 'Registration failed' });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const validated = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email: validated.email.toLowerCase() },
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
        customerProfile: true,
        addresses: true,
      },
    });

    if (!user) {
      res.status(401).json({ success: false, message: 'Invalid email or password.' });
      return;
    }

    if (user.status === 'SUSPENDED') {
      res.status(403).json({
        success: false,
        message: 'Account is suspended. Please contact Home Decor Furniture administration.',
      });
      return;
    }

    const isValidPassword = await bcrypt.compare(validated.password, user.passwordHash);
    if (!isValidPassword) {
      res.status(401).json({ success: false, message: 'Invalid email or password.' });
      return;
    }

    const permissions = user.role.permissions.map((rp) => rp.permission.name);

    const token = jwt.sign({ userId: user.id }, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn as jwt.SignOptions['expiresIn'],
    });
    const refreshToken = jwt.sign({ userId: user.id }, config.jwtRefreshSecret, {
      expiresIn: config.jwtRefreshExpiresIn as jwt.SignOptions['expiresIn'],
    });

    res.json({
      success: true,
      message: 'Sign in successful! Welcome back.',
      data: {
        token,
        refreshToken,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          phone: user.phone,
          avatar: user.avatar,
          department: user.department,
          role: user.role.name,
          roleTitle: user.role.title,
          permissions,
          customerProfile: user.customerProfile,
          addresses: user.addresses,
        },
      },
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      const msg = error.errors.map((e) => e.message).join('. ');
      res.status(400).json({ success: false, message: msg });
      return;
    }
    res.status(400).json({ success: false, message: error.message || 'Login failed' });
  }
};

export const me = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Not authenticated' });
    return;
  }

  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    include: {
      role: true,
      addresses: true,
      customerProfile: true,
    },
  });

  if (!user) {
    res.status(404).json({ success: false, message: 'User account not found.' });
    return;
  }

  res.json({
    success: true,
    data: {
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone,
      avatar: user.avatar,
      department: user.department,
      status: user.status,
      role: user.role.name,
      roleTitle: user.role.title,
      permissions: req.user.permissions,
      addresses: user.addresses,
      customerProfile: user.customerProfile,
    },
  });
};

export const updateProfile = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Not authenticated' });
    return;
  }

  try {
    const validated = updateProfileSchema.parse(req.body);

    // 1. Update User basic info & avatar photo in MySQL
    const userUpdateData: any = {};
    if (validated.name !== undefined) userUpdateData.name = validated.name;
    if (validated.phone !== undefined) userUpdateData.phone = validated.phone;
    if (validated.avatar !== undefined) userUpdateData.avatar = validated.avatar;

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: userUpdateData,
      include: {
        role: true,
        customerProfile: true,
        addresses: true,
      },
    });

    // 2. Upsert CustomerProfile in MySQL
    if (validated.companyName !== undefined || validated.gstNumber !== undefined) {
      await prisma.customerProfile.upsert({
        where: { userId: req.user.id },
        update: {
          ...(validated.companyName !== undefined && { companyName: validated.companyName }),
          ...(validated.gstNumber !== undefined && { gstNumber: validated.gstNumber }),
        },
        create: {
          userId: req.user.id,
          companyName: validated.companyName || null,
          gstNumber: validated.gstNumber || null,
        },
      });
    }

    // 3. Upsert / update Address in MySQL
    if (validated.street || validated.city || validated.postalCode) {
      const defaultAddr = updatedUser.addresses.find((a) => a.isDefault) || updatedUser.addresses[0];
      if (defaultAddr) {
        await prisma.address.update({
          where: { id: defaultAddr.id },
          data: {
            fullName: validated.name || updatedUser.name,
            phone: validated.phone || updatedUser.phone || '',
            ...(validated.street && { street: validated.street }),
            ...(validated.landmark !== undefined && { landmark: validated.landmark }),
            ...(validated.city && { city: validated.city }),
            ...(validated.state && { state: validated.state }),
            ...(validated.postalCode && { postalCode: validated.postalCode }),
          },
        });
      } else if (validated.street) {
        await prisma.address.create({
          data: {
            userId: req.user.id,
            fullName: validated.name || updatedUser.name,
            phone: validated.phone || updatedUser.phone || '',
            street: validated.street,
            landmark: validated.landmark || null,
            city: validated.city || 'Rajkot',
            state: validated.state || 'Gujarat',
            postalCode: validated.postalCode || '360002',
            isDefault: true,
          },
        });
      }
    }

    // Fetch freshly updated profile with relations from MySQL
    const freshUser = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        role: true,
        customerProfile: true,
        addresses: true,
      },
    });

    res.json({
      success: true,
      message: 'Your profile has been updated successfully.',
      data: freshUser,
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      const msg = error.errors.map((e) => e.message).join('. ');
      res.status(400).json({ success: false, message: msg });
      return;
    }
    res.status(400).json({ success: false, message: error.message || 'Profile modification failed' });
  }
};

export const uploadAvatar = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Not authenticated' });
    return;
  }

  const { avatar } = req.body;
  if (!avatar) {
    res.status(400).json({ success: false, message: 'Photo avatar data is required.' });
    return;
  }

  const updated = await prisma.user.update({
    where: { id: req.user.id },
    data: { avatar },
  });

  res.json({
    success: true,
    message: 'Profile photo updated successfully.',
    data: { avatar: updated.avatar },
  });
};

export const addAddress = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Not authenticated' });
    return;
  }

  const { fullName, phone, street, landmark, city, state, postalCode, type, isDefault } = req.body;

  if (isDefault) {
    await prisma.address.updateMany({
      where: { userId: req.user.id },
      data: { isDefault: false },
    });
  }

  const address = await prisma.address.create({
    data: {
      userId: req.user.id,
      fullName: fullName || req.user.name,
      phone: phone || '',
      street,
      landmark,
      city,
      state,
      postalCode,
      type: type || 'SHIPPING',
      isDefault: isDefault ?? true,
    },
  });

  res.status(201).json({ success: true, message: 'Address saved successfully.', data: address });
};

const forgotPasswordSchema = z.object({
  email: z.string().email('Please provide a valid email address'),
});

const resetPasswordSchema = z.object({
  token: z.string().min(10, 'Reset token is required'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters long'),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters long'),
});

export const forgotPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = forgotPasswordSchema.parse(req.body);
    const cleanEmail = email.toLowerCase().trim();

    const user = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    // Always return success message to prevent user enumeration attacks
    if (!user) {
      res.json({
        success: true,
        message: 'If an account exists with this email, password reset instructions have been dispatched.',
      });
      return;
    }

    // Cryptographic self-invalidating token signed with (jwtSecret + user.passwordHash)
    const resetSecret = `${config.jwtSecret}-${user.passwordHash.slice(-16)}`;
    const resetToken = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        purpose: 'PASSWORD_RESET',
      },
      resetSecret,
      { expiresIn: '1h' }
    );

    const resetUrl = `http://localhost:3000/auth/reset-password?token=${encodeURIComponent(resetToken)}`;

    console.log(`[Auth] Password Reset Link generated for ${user.email}: ${resetUrl}`);

    res.json({
      success: true,
      message: 'If an account exists with this email, password reset instructions have been dispatched.',
      // In development/test mode, surface the link for seamless testing
      ...(process.env.NODE_ENV !== 'production' && {
        devResetToken: resetToken,
        devResetUrl: resetUrl,
      }),
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, message: error.errors.map((e) => e.message).join('. ') });
      return;
    }
    res.status(500).json({ success: false, message: 'Could not process password reset request.' });
  }
};

export const resetPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { token, newPassword } = resetPasswordSchema.parse(req.body);

    // Decode token without verification first to extract userId
    const unverified = jwt.decode(token) as { userId?: string; purpose?: string } | null;
    if (!unverified || !unverified.userId || unverified.purpose !== 'PASSWORD_RESET') {
      res.status(400).json({ success: false, message: 'Invalid or malformed password reset token.' });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: unverified.userId },
    });

    if (!user) {
      res.status(404).json({ success: false, message: 'User account not found.' });
      return;
    }

    // Verify token with user-specific secret (tamper-proof & single-use)
    const resetSecret = `${config.jwtSecret}-${user.passwordHash.slice(-16)}`;
    try {
      jwt.verify(token, resetSecret);
    } catch {
      res.status(400).json({
        success: false,
        message: 'This password reset link is invalid or has expired. Please request a new one.',
      });
      return;
    }

    // Hash new password with bcrypt
    const passwordHash = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    // Record audit log
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'PASSWORD_RESET_COMPLETED',
        resource: 'User',
        resourceId: user.id,
        ipAddress: req.ip,
        details: JSON.stringify({ email: user.email }),
      },
    });

    res.json({
      success: true,
      message: 'Your password has been successfully reset. Please sign in with your new password.',
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, message: error.errors.map((e) => e.message).join('. ') });
      return;
    }
    res.status(500).json({ success: false, message: 'Could not reset password.' });
  }
};

export const changePassword = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Authentication required.' });
    return;
  }

  try {
    const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
    });

    if (!user) {
      res.status(404).json({ success: false, message: 'User account not found.' });
      return;
    }

    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      res.status(400).json({ success: false, message: 'Current password does not match.' });
      return;
    }

    if (currentPassword === newPassword) {
      res.status(400).json({ success: false, message: 'New password cannot be identical to current password.' });
      return;
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    res.json({
      success: true,
      message: 'Password changed successfully.',
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, message: error.errors.map((e) => e.message).join('. ') });
      return;
    }
    res.status(500).json({ success: false, message: 'Failed to update password.' });
  }
};
