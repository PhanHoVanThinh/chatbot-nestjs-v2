import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { OrganizationsService } from './organizations.service';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

/**
 * Controller quản lý các endpoint liên quan đến tổ chức.
 * Tất cả routes yêu cầu xác thực JWT.
 * Base route: /api/organizations
 */
@UseGuards(JwtAuthGuard)
@Controller('organizations')
export class OrganizationsController {
  constructor(private readonly orgsService: OrganizationsService) {}

  /**
   * Tạo tổ chức mới, người tạo tự động trở thành owner.
   * POST /api/organizations
   * @param dto - Dữ liệu tổ chức cần tạo
   * @param user - Người dùng hiện tại (từ JWT)
   */
  @Post()
  create(@Body() dto: CreateOrganizationDto, @CurrentUser() user: any) {
    return this.orgsService.create(dto, user.user_id);
  }

  /**
   * Lấy danh sách tất cả tổ chức mà người dùng hiện tại là thành viên.
   * GET /api/organizations
   * @param user - Người dùng hiện tại (từ JWT)
   */
  @Get()
  findAll(@CurrentUser() user: any) {
    return this.orgsService.findAllByUser(user.user_id);
  }

  /**
   * Lấy thông tin chi tiết một tổ chức theo ID.
   * GET /api/organizations/:id
   * @param id - ID tổ chức
   */
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.orgsService.findOne(id);
  }

  /**
   * Lấy danh sách thành viên của tổ chức.
   * GET /api/organizations/:id/members
   * @param id - ID tổ chức
   */
  @Get(':id/members')
  getMembers(@Param('id') id: string) {
    return this.orgsService.getMembers(id);
  }

  /**
   * Thêm thành viên mới vào tổ chức (chỉ owner/admin).
   * POST /api/organizations/:id/members
   * @param id - ID tổ chức
   * @param body - Object chứa user_id và role của thành viên mới
   * @param user - Người dùng hiện tại thực hiện yêu cầu
   */
  @Post(':id/members')
  addMember(
    @Param('id') id: string,
    @Body() body: { user_id: string; role?: string },
    @CurrentUser() user: any,
  ) {
    return this.orgsService.addMember(id, body.user_id, body.role || 'member', user.user_id);
  }
}
