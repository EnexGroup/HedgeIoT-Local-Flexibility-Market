import { IsEnum, IsOptional, IsString } from 'class-validator';
import { RolesEnum } from '../roles.entity';

export class CreateRoleDto {
  //! for the moment only name
  @IsString()
  @IsEnum(RolesEnum)
  name: string;

  @IsOptional()
  description: string;
}
