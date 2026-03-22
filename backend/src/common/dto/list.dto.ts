import { Type } from 'class-transformer';
import { IsNumber, IsOptional, Max } from 'class-validator';

export class ListDto {
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  page: number = 1;

  @IsOptional()
  @IsNumber()
  @Max(100)
  @Type(() => Number)
  limit: number = 20;

  get offset(): number {
    return (this.page - 1) * this.limit;
  }
}
