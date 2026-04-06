import { Injectable, UnauthorizedException } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { User } from '../users/entities/user.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { AuthProvider } from './entities/auth-provider.entity';
import { BadRequestException } from '@nestjs/common';
import { Session } from './entities/session.entity';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,

    @InjectRepository(User)
    private userRepo: Repository<User>,

    @InjectRepository(Session)
    private sessionRepo: Repository<Session>,

    @InjectRepository(AuthProvider)
    private providerRepo: Repository<AuthProvider>,
  ) {}

  async register(dto: RegisterDto) {
    const exist = await this.userRepo.findOne({
      where: { email: dto.email },
    });

    if (exist) throw new BadRequestException('Email exists');

    const hash = await bcrypt.hash(dto.password, 10);

    const user = await this.userRepo.save({
      email: dto.email,
      password: hash,
      name: dto.name,
    });

    await this.providerRepo.save({
      user_id: user.id,
      provider: 'local',
      provider_id: user.email,
    });

    return { message: 'Register success' };
  }

  async login(dto: LoginDto) {
    const user = await this.userRepo.findOne({
      where: { email: dto.email },
    });

    if (!user || !user.password) throw new UnauthorizedException();

    const match = await bcrypt.compare(dto.password, user.password);

    if (!match) throw new UnauthorizedException();

    return this.generateTokens(user);
  }

  async generateTokens(user: User) {
    const payload = {
      user_id: user.id,
      email: user.email,
    };

    const access_token = this.jwtService.sign(payload, {
      expiresIn: '15m',
    });

    const refresh_token = this.jwtService.sign(payload, {
      expiresIn: '7d',
    });

    await this.sessionRepo.save({
      user_id: user.id,
      refresh_token,
      expires_at: new Date(Date.now() + 7 * 86400000),
    });

    return { access_token, refresh_token };
  }

  async refresh(refresh_token: string) {
    const session = await this.sessionRepo.findOne({
      where: { refresh_token },
    });
    if (!session || session.expires_at < new Date()) {
      throw new UnauthorizedException('Refresh token invalid or expired');
    }
    const user = await this.userRepo.findOne({
      where: { id: session.user_id },
    });
    if (!user) throw new UnauthorizedException();
    await this.sessionRepo.delete({ id: session.id });
    return this.generateTokens(user);
  }

  async logout(refresh_token: string) {
    await this.sessionRepo.delete({ refresh_token });
    return { message: 'Logged out' };
  }
}
