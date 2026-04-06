import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

/**
 * Interface mô tả cấu trúc payload trong JWT token.
 */
interface JwtPayload {
  user_id: string;
  email: string;
}

/**
 * Chiến lược xác thực JWT sử dụng Passport.
 * Trích xuất token từ Authorization header dạng Bearer,
 * xác minh với JWT_SECRET và trả về thông tin user.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  /**
   * Khởi tạo strategy với secret key từ config và cách trích xuất token từ header.
   * @param config - ConfigService để lấy JWT_SECRET từ biến môi trường
   */
  constructor(config: ConfigService) {
    super({
      secretOrKey: config.get<string>('JWT_SECRET', 'supersecret'),
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    });
  }

  /**
   * Xác thực payload JWT sau khi token được giải mã thành công.
   * Kết quả trả về sẽ được gắn vào request.user.
   * @param payload - Payload đã giải mã từ JWT token
   * @returns Object chứa user_id và email
   */
  validate(payload: JwtPayload) {
    return {
      user_id: payload.user_id,
      email: payload.email,
    };
  }
}
