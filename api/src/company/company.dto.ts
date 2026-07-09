import { PartialType } from '@nestjs/mapped-types';
import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';
import { RolesEnum } from '../roles/roles.entity';

export class CreateCompanyDto {
  @IsString()
  cmp_name: string;

  @IsString()
  @IsOptional()
  cmp_address: string;

  @IsString()
  @IsOptional()
  cmp_phone: string;

  @IsString()
  cmp_vat: string;

  @IsEnum(RolesEnum)
  role: string; //! might not be correct
}

//todo: Do not update the role of the company
export class UpdateCompanyDto extends PartialType(CreateCompanyDto) {}

export class changeStatusDto {
  @IsOptional()
  @IsBoolean()
  accept: boolean;

  @IsOptional()
  @IsBoolean()
  reject: boolean;

  @IsOptional()
  @IsBoolean()
  pending: boolean;
}
