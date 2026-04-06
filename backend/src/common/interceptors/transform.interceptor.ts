import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

/**
 * Interface định nghĩa cấu trúc response chuẩn của ứng dụng.
 * Tất cả response thành công sẽ được bọc trong định dạng này.
 */
export interface Response<T> {
  data: T;
  success: boolean;
}

/**
 * Global interceptor bọc tất cả response thành công theo định dạng chuẩn.
 * Mọi dữ liệu trả về từ controller sẽ được wrap thành: { success: true, data: <dữ liệu gốc> }
 * Giúp client dễ dàng xử lý response theo cấu trúc nhất quán.
 */
@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<
  T,
  Response<T>
> {
  /**
   * Xử lý response trước khi gửi về client.
   * Bọc dữ liệu gốc từ handler vào định dạng { success: true, data }.
   * @param _context - ExecutionContext (không sử dụng trong interceptor này)
   * @param next - CallHandler để tiếp tục xử lý request
   * @returns Observable của response đã được transform
   */
  intercept(
    _context: ExecutionContext,
    next: CallHandler,
  ): Observable<Response<T>> {
    return next.handle().pipe(map((data: T) => ({ success: true, data })));
  }
}
