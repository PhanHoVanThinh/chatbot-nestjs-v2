import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

/**
 * Hàm khởi động ứng dụng NestJS.
 * Cấu hình CORS, global filters, interceptors, prefix API và validation pipe,
 * sau đó lắng nghe trên cổng được chỉ định trong biến môi trường PORT (mặc định 3000).
 */
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  /** Cho phép tất cả origin truy cập API (CORS) */
  app.enableCors({ origin: '*' });

  /** Áp dụng global exception filter để chuẩn hóa lỗi trả về */
  app.useGlobalFilters(new AllExceptionsFilter());

  /** Áp dụng global interceptor để bọc response theo định dạng thống nhất */
  app.useGlobalInterceptors(new TransformInterceptor());

  /** Đặt prefix chung cho tất cả các route: /api */
  app.setGlobalPrefix('api');

  /**
   * Áp dụng ValidationPipe toàn cục:
   * - whitelist: loại bỏ các field không được khai báo trong DTO
   * - forbidNonWhitelisted: ném lỗi nếu có field không hợp lệ
   * - transform: tự động chuyển đổi kiểu dữ liệu theo DTO
   */
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`Server running on http://localhost:${port}/api`);
}
void bootstrap();
