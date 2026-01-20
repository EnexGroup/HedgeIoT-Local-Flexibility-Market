import { IsArray, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreatePortfolioDto {
  @IsString()
  prtf_name: string;

  @IsNumber()
  node: number;

  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  assets: number[];

  @IsNumber()
  company: number;
}
