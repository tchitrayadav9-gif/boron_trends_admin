import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const authenticateAdmin = async (req, res, next) => {
  try {
    let token = req.cookies?.admin_token;

    // Fallback to Bearer token in headers
    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ message: 'Authentication required. Please log in.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super-secret-boron-trends-jwt-key-2026-change-me');
    
    const admin = await prisma.admin.findUnique({
      where: { id: decoded.id }
    });

    if (!admin) {
      return res.status(401).json({ message: 'Admin account not found.' });
    }

    if (admin.status !== 'ACTIVE') {
      return res.status(403).json({ message: 'This admin account is suspended.' });
    }

    req.admin = admin;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(401).json({ message: 'Session expired or invalid token. Please log in again.' });
  }
};

export const requireSuperAdmin = (req, res, next) => {
  if (!req.admin || req.admin.role !== 'SUPER_ADMIN') {
    return res.status(403).json({ message: 'Access denied. Super Admin role required.' });
  }
  next();
};
