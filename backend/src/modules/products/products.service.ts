import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { ProductEmbedding } from './entities/product-embedding.entity';
import { CreateProductDto } from './dto/create-product.dto';
import * as XLSX from 'xlsx';

/**
 * Service xử lý nghiệp vụ quản lý sản phẩm.
 * Hỗ trợ CRUD, import hàng loạt từ file và quản lý vector embedding cho RAG.
 */
@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productRepo: Repository<Product>,
    @InjectRepository(ProductEmbedding)
    private embeddingRepo: Repository<ProductEmbedding>,
  ) {}

  /**
   * Tạo sản phẩm mới trong tổ chức.
   * @param dto - Dữ liệu sản phẩm cần tạo
   * @param org_id - ID tổ chức sở hữu sản phẩm
   * @returns Sản phẩm vừa được tạo
   */
  async create(dto: CreateProductDto, org_id: string) {
    return this.productRepo.save({ ...dto, organization_id: org_id });
  }

  /**
   * Lấy danh sách tất cả sản phẩm trong tổ chức.
   * @param org_id - ID tổ chức
   * @returns Mảng các sản phẩm thuộc tổ chức
   */
  async findAll(org_id: string) {
    return this.productRepo.find({ where: { organization_id: org_id } });
  }

  /**
   * Tìm một sản phẩm theo ID trong phạm vi tổ chức.
   * @param id - ID sản phẩm cần tìm
   * @param org_id - ID tổ chức (để giới hạn phạm vi)
   * @returns Sản phẩm tìm được
   * @throws NotFoundException nếu không tìm thấy sản phẩm
   */
  async findOne(id: string, org_id: string) {
    const product = await this.productRepo.findOne({ where: { id, organization_id: org_id } });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  /**
   * Cập nhật thông tin sản phẩm.
   * @param id - ID sản phẩm cần cập nhật
   * @param dto - Dữ liệu cần cập nhật (có thể là một phần)
   * @param org_id - ID tổ chức
   * @returns Sản phẩm sau khi cập nhật
   */
  async update(id: string, dto: Partial<CreateProductDto>, org_id: string) {
    await this.findOne(id, org_id);
    await this.productRepo.update(id, dto);
    return this.findOne(id, org_id);
  }

  /**
   * Xóa sản phẩm theo ID.
   * @param id - ID sản phẩm cần xóa
   * @param org_id - ID tổ chức
   * @returns Thông báo xóa thành công
   */
  async remove(id: string, org_id: string) {
    await this.findOne(id, org_id);
    await this.productRepo.delete(id);
    return { message: 'Product deleted' };
  }

  /**
   * Import sản phẩm hàng loạt từ file CSV hoặc Excel.
   * Hỗ trợ các cột: name, description, price (tùy chọn), metadata (tùy chọn JSON).
   * Tối đa 500 sản phẩm mỗi lần import.
   * @param buffer - Buffer dữ liệu của file được upload
   * @param mimetype - MIME type của file (text/csv, application/vnd.openxmlformats...)
   * @param org_id - ID tổ chức cần import sản phẩm vào
   * @returns Kết quả import: tổng số dòng, số thành công, số thất bại và danh sách lỗi
   */
  async importFromFile(buffer: Buffer, mimetype: string, org_id: string) {
    let rows: any[] = [];

    if (mimetype === 'text/csv' || mimetype === 'text/plain') {
      // Parse CSV using XLSX
      const wb = XLSX.read(buffer, { type: 'buffer' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      rows = XLSX.utils.sheet_to_json(ws, { defval: '' });
    } else if (
      mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
      mimetype === 'application/vnd.ms-excel'
    ) {
      const wb = XLSX.read(buffer, { type: 'buffer' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      rows = XLSX.utils.sheet_to_json(ws, { defval: '' });
    } else {
      throw new BadRequestException('Chỉ hỗ trợ file CSV hoặc Excel (.xlsx, .xls)');
    }

    if (rows.length === 0) throw new BadRequestException('File trống hoặc không có dữ liệu');
    if (rows.length > 500) throw new BadRequestException('Tối đa 500 sản phẩm mỗi lần import');

    const created: Product[] = [];
    const errors: string[] = [];

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const name = (row['name'] || row['Tên'] || row['ten'] || '').toString().trim();
      if (!name) { errors.push(`Dòng ${i + 2}: thiếu tên sản phẩm`); continue; }

      const description = (row['description'] || row['Mô tả'] || row['mo_ta'] || '').toString().trim();
      const priceRaw = row['price'] || row['Giá'] || row['gia'] || '';
      const price = priceRaw ? Number(String(priceRaw).replace(/[^0-9.]/g, '')) : undefined;

      let metadata: Record<string, any> | undefined;
      const metaRaw = row['metadata'] || row['Metadata'] || '';
      if (metaRaw) {
        try { metadata = JSON.parse(metaRaw); } catch { metadata = undefined; }
      }

      try {
        const product = await this.productRepo.save({ name, description, price, metadata, organization_id: org_id });
        created.push(product);
      } catch (e) {
        errors.push(`Dòng ${i + 2}: lỗi lưu "${name}"`);
      }
    }

    return {
      total: rows.length,
      success: created.length,
      failed: errors.length,
      errors,
    };
  }

  /**
   * Lưu hoặc cập nhật vector embedding cho sản phẩm.
   * Nếu đã có embedding, cập nhật; nếu chưa có, tạo mới.
   * @param product_id - ID sản phẩm cần lưu embedding
   * @param content - Nội dung văn bản đã dùng để tạo embedding
   * @param embedding - Mảng vector số thực (embedding vector)
   * @returns Bản ghi ProductEmbedding đã được lưu
   */
  async saveEmbedding(product_id: string, content: string, embedding: number[]) {
    const existing = await this.embeddingRepo.findOne({ where: { product_id } });
    if (existing) {
      await this.embeddingRepo.update(existing.id, { embedding, content });
      return existing;
    }
    return this.embeddingRepo.save({ product_id, content, embedding });
  }

  /**
   * Lấy tất cả embedding của các sản phẩm trong tổ chức.
   * Dùng cho bước retrieval trong RAG pipeline.
   * @param org_id - ID tổ chức
   * @returns Mảng ProductEmbedding kèm vector và nội dung văn bản
   */
  async getEmbeddings(org_id: string) {
    return this.embeddingRepo
      .createQueryBuilder('pe')
      .innerJoin('pe.product', 'p', 'p.organization_id = :org_id', { org_id })
      .select(['pe.id', 'pe.product_id', 'pe.content', 'pe.embedding'])
      .getMany();
  }
}
