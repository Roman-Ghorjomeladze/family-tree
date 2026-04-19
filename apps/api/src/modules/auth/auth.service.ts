import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan, IsNull } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { UsersService } from '../users/users.service';
import { User } from '../users/user.entity';
import { RefreshToken } from './entities/refresh-token.entity';
import { EmailVerificationToken } from './entities/email-verification-token.entity';
import { PasswordResetToken } from './entities/password-reset-token.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { Language } from '../../common/constants';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepository: Repository<RefreshToken>,
    @InjectRepository(EmailVerificationToken)
    private readonly emailVerificationRepository: Repository<EmailVerificationToken>,
    @InjectRepository(PasswordResetToken)
    private readonly passwordResetRepository: Repository<PasswordResetToken>,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.usersService.create({
      email: dto.email,
      passwordHash,
      displayName: dto.displayName,
      preferredLanguage: dto.preferredLanguage || Language.EN,
    });

    const verificationToken = uuidv4();
    await this.emailVerificationRepository.save({
      userId: user.id,
      token: verificationToken,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    // TODO: Send verification email via SMTP

    const tokens = await this.generateTokens(user);
    return {
      user: this.usersService.sanitizeUser(user),
      ...tokens,
    };
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    await this.usersService.updateLastLogin(user.id);
    const tokens = await this.generateTokens(user);
    return {
      user: this.usersService.sanitizeUser(user),
      ...tokens,
    };
  }

  async refreshTokens(refreshToken: string) {
    const stored = await this.refreshTokenRepository.findOne({
      where: { token: refreshToken, revokedAt: IsNull() },
      relations: ['user'],
    });

    if (!stored || stored.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    await this.refreshTokenRepository.update(stored.id, { revokedAt: new Date() });

    const tokens = await this.generateTokens(stored.user);
    return {
      user: this.usersService.sanitizeUser(stored.user),
      ...tokens,
    };
  }

  async logout(userId: string) {
    await this.refreshTokenRepository.update(
      { userId, revokedAt: IsNull() } as any,
      { revokedAt: new Date() },
    );
    return { message: 'Logged out successfully' };
  }

  async verifyEmail(token: string) {
    const verification = await this.emailVerificationRepository.findOne({
      where: { token, expiresAt: MoreThan(new Date()) },
    });

    if (!verification) {
      throw new BadRequestException('Invalid or expired verification token');
    }

    await this.usersService.update(verification.userId, { isEmailVerified: true });
    await this.emailVerificationRepository.delete(verification.id);

    return { message: 'Email verified successfully' };
  }

  async forgotPassword(email: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      return { message: 'If an account exists with this email, a reset link has been sent' };
    }

    const resetToken = uuidv4();
    await this.passwordResetRepository.save({
      userId: user.id,
      token: resetToken,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    });

    // TODO: Send password reset email via SMTP

    return { message: 'If an account exists with this email, a reset link has been sent' };
  }

  async resetPassword(token: string, newPassword: string) {
    const resetToken = await this.passwordResetRepository.findOne({
      where: { token, usedAt: IsNull(), expiresAt: MoreThan(new Date()) } as any,
    });

    if (!resetToken) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await this.usersService.update(resetToken.userId, { passwordHash } as Partial<User>);
    await this.passwordResetRepository.update(resetToken.id, { usedAt: new Date() });

    await this.refreshTokenRepository.update(
      { userId: resetToken.userId },
      { revokedAt: new Date() },
    );

    return { message: 'Password reset successfully' };
  }

  async validateGoogleUser(profile: {
    googleId: string;
    email: string;
    displayName: string;
    avatarUrl?: string;
  }) {
    let user = await this.usersService.findByGoogleId(profile.googleId);
    if (user) {
      await this.usersService.updateLastLogin(user.id);
      return user;
    }

    user = await this.usersService.findByEmail(profile.email);
    if (user) {
      user = await this.usersService.update(user.id, {
        googleId: profile.googleId,
        isEmailVerified: true,
      });
      await this.usersService.updateLastLogin(user.id);
      return user;
    }

    user = await this.usersService.create({
      email: profile.email,
      displayName: profile.displayName,
      googleId: profile.googleId,
      avatarUrl: profile.avatarUrl,
      isEmailVerified: true,
    });

    return user;
  }

  async generateTokensForUser(user: User) {
    await this.usersService.updateLastLogin(user.id);
    return this.generateTokens(user);
  }

  private async generateTokens(user: User) {
    const payload = { sub: user.id, email: user.email, role: user.role };

    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('jwt.accessSecret'),
      expiresIn: this.configService.get<string>('jwt.accessExpiry', '15m') as string & { __brand: 'StringValue' },
    } as Record<string, unknown>);

    const refreshToken = uuidv4();
    const refreshExpiry = this.configService.get<string>('jwt.refreshExpiry', '7d') || '7d';
    const expiresAt = new Date();
    const days = parseInt(refreshExpiry.replace('d', ''), 10) || 7;
    expiresAt.setDate(expiresAt.getDate() + days);

    await this.refreshTokenRepository.save({
      userId: user.id,
      token: refreshToken,
      expiresAt,
    });

    return { accessToken, refreshToken };
  }
}
