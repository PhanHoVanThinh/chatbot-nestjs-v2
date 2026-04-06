import { Body, Controller, Post, Get, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';

/**
 * Controller xử lý các endpoint xác thực người dùng.
 * Base route: /api/auth
 */
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  /**
   * Đăng ký tài khoản mới.
   * POST /api/auth/register
   * @param dto - Thông tin đăng ký (email, password, name)
   */
  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  /**
   * Đăng nhập và nhận JWT tokens.
   * POST /api/auth/login
   * @param dto - Thông tin đăng nhập (email, password)
   */
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  /**
   * Làm mới access token bằng refresh token.
   * POST /api/auth/refresh
   * @param dto - Object chứa refresh_token
   */
  @Post('refresh')
  refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refresh(dto.refresh_token);
  }

  /**
   * Đăng xuất người dùng, vô hiệu hóa refresh token.
   * POST /api/auth/logout (yêu cầu JWT)
   * @param dto - Object chứa refresh_token cần xóa
   */
  @UseGuards(JwtAuthGuard)
  @Post('logout')
  logout(@Body() dto: RefreshTokenDto) {
    return this.authService.logout(dto.refresh_token);
  }

  /**
   * Lấy thông tin người dùng đang đăng nhập từ JWT payload.
   * GET /api/auth/me (yêu cầu JWT)
   * @param user - Thông tin user được inject từ decorator CurrentUser
   * @returns Thông tin user hiện tại (user_id, email)
   */
  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@CurrentUser() user: any): any {
    return user;
  }
}
