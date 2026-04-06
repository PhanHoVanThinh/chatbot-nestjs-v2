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

@UseGuards(JwtAuthGuard)
@Controller('organizations/:orgId/contacts')
export class ContactsController {
  constructor(private readonly contactsService: ContactsService) {}

  @Post()
  create(@Body() dto: CreateContactDto, @Param('orgId') orgId: string) {
    return this.contactsService.create(dto, orgId);
  }

  @Get()
  findAll(@Param('orgId') orgId: string) {
    return this.contactsService.findAll(orgId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Param('orgId') orgId: string) {
    return this.contactsService.findOne(id, orgId);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Param('orgId') orgId: string,
    @Body() dto: CreateContactDto,
  ) {
    return this.contactsService.update(id, dto, orgId);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Param('orgId') orgId: string) {
    return this.contactsService.remove(id, orgId);
  }

  @Post(':id/tags')
  addTag(
    @Param('id') id: string,
    @Param('orgId') orgId: string,
    @Body() body: { tag_id: string },
  ) {
    return this.contactsService.addTag(id, body.tag_id, orgId);
  }
}
