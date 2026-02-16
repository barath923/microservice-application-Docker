import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { supabase } from '../config/supabase';
import { LoginDto, RegisterDto, LoginResponseDto } from '@emp-ms/shared';
import { UserRole, JWTPayload } from '@emp-ms/shared';

const JWT_SECRET: string = process.env.JWT_SECRET || 'default-secret';
const JWT_EXPIRES_IN: string | number = process.env.JWT_EXPIRES_IN || '24h';

export class AuthService {
  async login(loginDto: LoginDto): Promise<LoginResponseDto> {
    const { username, password } = loginDto;

    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('username', username)
      .maybeSingle();

    if (error || !user) {
      throw new Error('Invalid username or password');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
      throw new Error('Invalid username or password');
    }

    const payload: JWTPayload = {
      userId: user.id,
      username: user.username,
      role: user.role as UserRole
    };

    const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN } as SignOptions);

    return {
      accessToken,
      user: {
        id: user.id,
        username: user.username,
        role: user.role as UserRole
      }
    };
  }

  async register(registerDto: RegisterDto, adminUserId: string): Promise<{ message: string; userId: string }> {
    const { username, password, role } = registerDto;

    const { data: admin } = await supabase
      .from('users')
      .select('role')
      .eq('id', adminUserId)
      .maybeSingle();

    if (!admin || admin.role !== 'ADMIN') {
      throw new Error('Only admins can register new users');
    }

    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('username', username)
      .maybeSingle();

    if (existingUser) {
      throw new Error('Username already exists');
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const { data: newUser, error } = await supabase
      .from('users')
      .insert({
        username,
        password_hash: passwordHash,
        role
      })
      .select('id')
      .single();

    if (error || !newUser) {
      throw new Error('Failed to create user');
    }

    return {
      message: 'User registered successfully',
      userId: newUser.id
    };
  }

  async getMe(userId: string) {
    const { data: user, error } = await supabase
      .from('users')
      .select('id, username, role, created_at')
      .eq('id', userId)
      .maybeSingle();

    if (error || !user) {
      throw new Error('User not found');
    }

    return user;
  }

  verifyToken(token: string): JWTPayload {
    try {
      return jwt.verify(token, JWT_SECRET) as JWTPayload;
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }
}
