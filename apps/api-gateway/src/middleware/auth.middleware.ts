import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { JWTPayload } from '@emp-ms/shared';

const JWT_SECRET = process.env.JWT_SECRET || 'default-secret';

export interface AuthRequest extends Request {
  user?: JWTPayload;
  correlationId?: string;
}

export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized: No token provided' },
        timestamp: new Date().toISOString(),
        correlationId: req.correlationId
      });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;

    req.user = decoded;

    req.headers['x-user-id'] = decoded.userId;
    req.headers['x-username'] = decoded.username;
    req.headers['x-user-role'] = decoded.role;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: { message: 'Unauthorized: Invalid or expired token' },
      timestamp: new Date().toISOString(),
      correlationId: req.correlationId
    });
  }
};
