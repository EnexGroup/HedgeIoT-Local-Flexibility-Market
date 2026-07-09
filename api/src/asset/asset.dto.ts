import { PartialType } from '@nestjs/mapped-types';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator';
import { AssetStatus, AssetType } from './enities/asset.entity';

export class CreateAssetDto {
  @IsString()
  ast_metering_point_id: string;

  @IsOptional()
  @IsString()
  ast_name: string;

  @IsEnum(AssetStatus)
  @IsOptional()
  ast_status: string;

  @IsNumber()
  @IsOptional()
  ast_capacity: number;

  @IsEnum(AssetType)
  ast_type: string;

  @IsBoolean()
  @IsOptional()
  ast_activation_test: boolean;

  @IsBoolean()
  @IsOptional()
  ast_telemetered: boolean;

  @IsBoolean()
  @IsOptional()
  ast_submetered: boolean;

  @IsBoolean()
  @IsOptional()
  ast_test: boolean;

  // must add Node id
  @IsNumber()
  nd_id: number;
}

export class UpdateAssetDto extends PartialType(CreateAssetDto) {}

export class UpdateAssetStatusDto {
  @IsBoolean()
  @IsOptional()
  accept: boolean;

  @IsBoolean()
  @IsOptional()
  reject: boolean;

  @IsBoolean()
  @ValidateIf((object, value) => value !== null)
  ast_activation_test: boolean | null;

  @IsBoolean()
  @ValidateIf((object, value) => value !== null)
  ast_telemetered: boolean | null;

  @IsBoolean()
  @ValidateIf((object, value) => value !== null)
  ast_submetered: boolean | null;

  @IsBoolean()
  @ValidateIf((object, value) => value !== null)
  ast_test: boolean | null;
}
