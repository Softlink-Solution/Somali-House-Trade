import { ArrayMaxSize, ArrayUnique, IsArray, IsIn, IsISO8601, IsObject, IsOptional, IsString, MaxLength } from 'class-validator';

export class RunReportDto {
  @IsString() @MaxLength(60)
  metric!: string;

  @IsOptional() @IsArray() @ArrayUnique() @ArrayMaxSize(4) @IsString({ each: true })
  dimensions?: string[];

  @IsOptional() @IsIn(['day', 'week', 'month', 'none'])
  granularity?: 'day' | 'week' | 'month' | 'none';

  @IsOptional() @IsISO8601()
  from?: string;

  @IsOptional() @IsISO8601()
  to?: string;
}

export class SaveReportDto {
  @IsString() @MaxLength(80)
  name!: string;

  @IsObject()
  config!: Record<string, unknown>;
}
