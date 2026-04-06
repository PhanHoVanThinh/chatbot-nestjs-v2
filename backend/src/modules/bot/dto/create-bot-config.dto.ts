import { IsString, IsOptional, IsIn } from 'class-validator';

export class CreateBotConfigDto {
  @IsString()
  name!: string;

  @IsString()
  @IsOptional()
  prompt?: string;

  @IsIn(['gemini', 'openai'])
  @IsOptional()
  model?: 'gemini' | 'openai';
}
