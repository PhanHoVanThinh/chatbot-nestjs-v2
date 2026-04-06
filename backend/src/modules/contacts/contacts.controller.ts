import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ContactsService } from './contacts.service';
import { CreateContactDto } from './dto/create-contact.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

/**
 * Controller quản lý các endpoint liên quan đến contact (khách hàng).
 * Tất cả routes yêu cầu xác thực JWT và nằm trong phạm vi tổ chức.
 * Base route: /api/organizations/:orgId/contacts
 */
@UseGuards(JwtAuthGuard)
@Controller('organizations/:orgId/contacts')
export class ContactsController {
  constructor(private readonly contactsService: ContactsService) {}

  /**
   * Tạo contact mới trong tổ chức.
   * POST /api/organizations/:orgId/contacts
   * @param dto - Dữ liệu contact cần tạo
   * @param orgId - ID tổ chức từ URL param
   */
  @Post()
  create(@Body() dto: CreateContactDto, @Param('orgId') orgId: string) {
    return this.contactsService.create(dto, orgId);
  }

  /**
   * Lấy danh sách tất cả contact trong tổ chức.
   * GET /api/organizations/:orgId/contacts
   * @param orgId - ID tổ chức từ URL param
   */
  @Get()
  findAll(@Param('orgId') orgId: string) {
    return this.contactsService.findAll(orgId);
  }

  /**
   * Lấy thông tin chi tiết một contact.
   * GET /api/organizations/:orgId/contacts/:id
   * @param id - ID contact
   * @param orgId - ID tổ chức từ URL param
   */
  @Get(':id')
  findOne(@Param('id') id: string, @Param('orgId') orgId: string) {
    return this.contactsService.findOne(id, orgId);
  }

  /**
   * Cập nhật thông tin contact.
   * PUT /api/organizations/:orgId/contacts/:id
   * @param id - ID contact cần cập nhật
   * @param orgId - ID tổ chức từ URL param
   * @param dto - Dữ liệu cập nhật
   */
  @Put(':id')
  update(
    @Param('id') id: string,
    @Param('orgId') orgId: string,
    @Body() dto: CreateContactDto,
  ) {
    return this.contactsService.update(id, dto, orgId);
  }

  /**
   * Xóa contact khỏi tổ chức.
   * DELETE /api/organizations/:orgId/contacts/:id
   * @param id - ID contact cần xóa
   * @param orgId - ID tổ chức từ URL param
   */
  @Delete(':id')
  remove(@Param('id') id: string, @Param('orgId') orgId: string) {
    return this.contactsService.remove(id, orgId);
  }

  /**
   * Gắn tag vào contact.
   * POST /api/organizations/:orgId/contacts/:id/tags
   * @param id - ID contact cần gắn tag
   * @param orgId - ID tổ chức từ URL param
   * @param body - Object chứa tag_id cần gắn
   */
  @Post(':id/tags')
  addTag(
    @Param('id') id: string,
    @Param('orgId') orgId: string,
    @Body() body: { tag_id: string },
  ) {
    return this.contactsService.addTag(id, body.tag_id, orgId);
  }
}
