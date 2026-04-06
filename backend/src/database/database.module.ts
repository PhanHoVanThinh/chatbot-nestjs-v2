import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';

/**
 * Module cấu hình kết nối database PostgreSQL sử dụng TypeORM.
 * Đọc các thông tin kết nối từ biến môi trường thông qua ConfigService:
 * - DB_HOST: hostname của PostgreSQL server
 * - DB_PORT: cổng kết nối (mặc định: 5432)
 * - DB_USER: tên người dùng database
 * - DB_PASS: mật khẩu database
 * - DB_NAME: tên database
 *
 * Chế độ synchronize (tự động sync schema) chỉ bật trong môi trường development,
 * không bật trong production để tránh mất dữ liệu.
 */
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      /**
       * Factory function tạo cấu hình TypeORM từ biến môi trường.
       * @param config - ConfigService để đọc các biến môi trường DB
       * @returns Đối tượng cấu hình TypeORM
       */
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('DB_HOST'),
        port: parseInt(config.get<string>('DB_PORT', '5432')),
        username: config.get('DB_USER'),
        password: config.get('DB_PASS'),
        database: config.get('DB_NAME'),
        /** Tự động load tất cả entities đã đăng ký qua forFeature() */
        autoLoadEntities: true,
        /** Tự động đồng bộ schema chỉ trong môi trường development */
        synchronize: config.get('NODE_ENV') !== 'production', // auto sync in dev
      }),
    }),
  ],
})
export class DatabaseModule {}
