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

@UseGuards(JwtAuthGuard)
@Controller('organizations/:orgId/products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  create(@Body() dto: CreateProductDto, @Param('orgId') orgId: string) {
    return this.productsService.create(dto, orgId);
  }

  @Get()
  findAll(@Param('orgId') orgId: string) {
    return this.productsService.findAll(orgId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Param('orgId') orgId: string) {
    return this.productsService.findOne(id, orgId);
  }

  @Put(':id')
  update(@Param('id') id: string, @Param('orgId') orgId: string, @Body() dto: CreateProductDto) {
    return this.productsService.update(id, dto, orgId);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Param('orgId') orgId: string) {
    return this.productsService.remove(id, orgId);
  }

  /**
   * POST /organizations/:orgId/products/import
   * Upload CSV or Excel file to bulk import products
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
