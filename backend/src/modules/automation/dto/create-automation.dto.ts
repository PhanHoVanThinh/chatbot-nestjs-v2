import { IsString, IsObject, IsOptional, IsBoolean } from 'class-validator';

export class CreateAutomationDto {
  @IsString()
  name!: string;

  @IsString()
  trigger!: string;

  @IsObject()
  action!: Record<string, any>;

  @IsBoolean()
  @IsOptional()
  is_active?: boolean;
}
