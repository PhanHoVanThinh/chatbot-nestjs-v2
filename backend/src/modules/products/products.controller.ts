import {
  Controller, Get, Post, Put, Delete,
  Body, Param, UseGuards, UseInterceptors,
  UploadedFile, BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

/**
 * Controller quản lý các endpoint liên quan đến sản phẩm.
 * Tất cả routes yêu cầu xác thực JWT và nằm trong phạm vi tổ chức.
 * Base route: /api/organizations/:orgId/products
 */
@UseGuards(JwtAuthGuard)
@Controller('organizations/:orgId/products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  /**
   * Tạo sản phẩm mới trong tổ chức.
   * POST /api/organizations/:orgId/products
   * @param dto - Dữ liệu sản phẩm cần tạo
   * @param orgId - ID tổ chức từ URL param
   */
  @Post()
  create(@Body() dto: CreateProductDto, @Param('orgId') orgId: string) {
    return this.productsService.create(dto, orgId);
  }

  /**
   * Lấy danh sách tất cả sản phẩm trong tổ chức.
   * GET /api/organizations/:orgId/products
   * @param orgId - ID tổ chức từ URL param
   */
  @Get()
  findAll(@Param('orgId') orgId: string) {
    return this.productsService.findAll(orgId);
  }

  /**
   * Lấy thông tin chi tiết một sản phẩm.
   * GET /api/organizations/:orgId/products/:id
   * @param id - ID sản phẩm
   * @param orgId - ID tổ chức từ URL param
   */
  @Get(':id')
  findOne(@Param('id') id: string, @Param('orgId') orgId: string) {
    return this.productsService.findOne(id, orgId);
  }

  /**
   * Cập nhật thông tin sản phẩm.
   * PUT /api/organizations/:orgId/products/:id
   * @param id - ID sản phẩm cần cập nhật
   * @param orgId - ID tổ chức từ URL param
   * @param dto - Dữ liệu cập nhật
   */
  @Put(':id')
  update(@Param('id') id: string, @Param('orgId') orgId: string, @Body() dto: CreateProductDto) {
    return this.productsService.update(id, dto, orgId);
  }

  /**
   * Xóa sản phẩm khỏi tổ chức.
   * DELETE /api/organizations/:orgId/products/:id
   * @param id - ID sản phẩm cần xóa
   * @param orgId - ID tổ chức từ URL param
   */
  @Delete(':id')
  remove(@Param('id') id: string, @Param('orgId') orgId: string) {
    return this.productsService.remove(id, orgId);
  }

  /**
   * Import hàng loạt sản phẩm từ file CSV hoặc Excel.
   * POST /api/organizations/:orgId/products/import
   * File được upload qua multipart/form-data với field name là 'file'.
   * @param file - File CSV hoặc Excel được upload (lưu vào memory)
   * @param orgId - ID tổ chức từ URL param
   * @returns Kết quả import: số lượng thành công, thất bại và danh sách lỗi
   */
  @Post('import')
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage() }))
  async importFile(
    @UploadedFile() file: Express.Multer.File,
    @Param('orgId') orgId: string,
  ) {
    if (!file) throw new BadRequestException('Vui lòng chọn file');
    return this.productsService.importFromFile(file.buffer, file.mimetype, orgId);
  }
}
