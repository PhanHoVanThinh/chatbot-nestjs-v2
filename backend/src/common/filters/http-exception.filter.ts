import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';

/**
 * Global exception filter bắt tất cả các loại exception trong ứng dụng.
 * Chuẩn hóa định dạng lỗi trả về theo cấu trúc JSON thống nhất:
 * { statusCode, error, timestamp }
 *
 * - Nếu là HttpException: trả về status code và message từ exception
 * - Nếu là lỗi khác (runtime error, v.v.): trả về status 500
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  /**
   * Xử lý exception và trả về response JSON chuẩn hóa.
   * @param exception - Exception được ném ra (HttpException hoặc bất kỳ lỗi nào)
   * @param host - ArgumentsHost để truy cập HTTP context (request/response)
   */
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    /** Lấy HTTP status code: từ HttpException hoặc mặc định 500 */
    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    /** Lấy thông điệp lỗi: từ HttpException hoặc thông báo lỗi server chung */
    const message =
      exception instanceof HttpException
        ? exception.getResponse()
        : 'Internal server error';

    response.status(status).json({
      statusCode: status,
      error: message,
      timestamp: new Date().toISOString(),
    });
  }
}
