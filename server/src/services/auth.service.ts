import bcrypt from 'bcryptjs';
import userRepository from '../repositories/user.repository';
import { generateToken } from '../utils/token.util';
import { AppError } from '../utils/appError';
import type { ChangePasswordBody, LoginBody, SignupBody } from '../types/auth.dto';
import auditService from './audit.service';
import { logger } from '../utils/logger';

export class AuthService {
  async signup(userData: SignupBody) {
    const { name, email, password, role } = userData;

    const userExists = await userRepository.findByEmail(email);
    if (userExists) {
      throw new AppError('User already exists', 400);
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await userRepository.create({
      name,
      email,
      password: hashedPassword,
      role,
    });

    return {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id.toString()),
    };
  }

  async login(credentials: LoginBody) {
    const { email, password } = credentials;

    const user = await userRepository.findByEmail(email);

    if (user && user.password && (await bcrypt.compare(password, user.password))) {
      await auditService.log(user, 'auth.login', 'user', user._id.toString());
      logger.auth('login_success', { userId: user._id.toString(), role: user.role });
      return {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id.toString()),
      };
    }

    logger.auth('login_failed', { email });
    throw new AppError('Invalid credentials', 401);
  }

  async changePassword(userId: string, data: ChangePasswordBody) {
    const { oldPassword, newPassword } = data;
    
    const user = await userRepository.findById(userId);
    if (!user || !user.password) {
      throw new AppError('User not found', 404);
    }

    const match = await bcrypt.compare(oldPassword, user.password);
    if (!match) {
      throw new AppError('Current password is incorrect', 401);
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);
    
    await userRepository.update(userId, { password: hashedPassword });
    
    return { message: 'Password changed successfully' };
  }
}

export default new AuthService();
