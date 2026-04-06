import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { OrganizationsService } from './organizations.service';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('organizations')
export class OrganizationsController {
  constructor(private readonly orgsService: OrganizationsService) {}

  @Post()
  create(@Body() dto: CreateOrganizationDto, @CurrentUser() user: any) {
    return this.orgsService.create(dto, user.user_id);
  }

  @Get()
  findAll(@CurrentUser() user: any) {
    return this.orgsService.findAllByUser(user.user_id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.orgsService.findOne(id);
  }

  @Get(':id/members')
  getMembers(@Param('id') id: string) {
    return this.orgsService.getMembers(id);
  }

  @Post(':id/members')
  addMember(
    @Param('id') id: string,
    @Body() body: { user_id: string; role?: string },
    @CurrentUser() user: any,
  ) {
    return this.orgsService.addMember(id, body.user_id, body.role || 'member', user.user_id);
  }
}
