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

/**
 * Service xử lý nghiệp vụ xác thực người dùng.
 * Bao gồm đăng ký, đăng nhập, làm mới token và đăng xuất.
 */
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

  /**
   * Đăng ký tài khoản mới.
   * Kiểm tra email đã tồn tại, hash mật khẩu, tạo user và lưu auth provider local.
   * @param dto - Dữ liệu đăng ký gồm email, password, name
   * @returns Thông báo đăng ký thành công
   */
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

  /**
   * Đăng nhập bằng email và mật khẩu.
   * Xác thực thông tin đăng nhập, so sánh mật khẩu hash và trả về JWT tokens.
   * @param dto - Dữ liệu đăng nhập gồm email và password
   * @returns Access token và refresh token
   */
  async login(dto: LoginDto) {
    const user = await this.userRepo.findOne({
      where: { email: dto.email },
    });

    if (!user || !user.password) throw new UnauthorizedException();

    const match = await bcrypt.compare(dto.password, user.password);

    if (!match) throw new UnauthorizedException();

    return this.generateTokens(user);
  }

  /**
   * Tạo cặp access token (15 phút) và refresh token (7 ngày).
   * Lưu refresh token vào bảng Session để quản lý phiên đăng nhập.
   * @param user - Đối tượng User đã xác thực
   * @returns Object chứa access_token và refresh_token
   */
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

  /**
   * Làm mới access token bằng refresh token hợp lệ.
   * Xóa session cũ và tạo cặp token mới (rotation).
   * @param refresh_token - Refresh token hiện tại của người dùng
   * @returns Cặp access_token và refresh_token mới
   */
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

  /**
   * Đăng xuất người dùng bằng cách xóa refresh token khỏi database.
   * @param refresh_token - Refresh token cần vô hiệu hóa
   * @returns Thông báo đăng xuất thành công
   */
  async logout(refresh_token: string) {
    await this.sessionRepo.delete({ refresh_token });
    return { message: 'Logged out' };
  }
}
