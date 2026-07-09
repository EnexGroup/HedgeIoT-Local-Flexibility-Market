import { Type } from 'class-transformer';
import {
  IsDefined,
  IsNotEmptyObject,
  IsObject,
  ValidateNested,
} from 'class-validator';
import { CreateCompanyDto } from '../../company/company.dto';
import { CreateUserDto } from '../../users/dto/create-user.dto';

export class RegisterRequestDto {
  @IsDefined()
  @IsNotEmptyObject()
  @IsObject()
  @ValidateNested()
  @Type(() => CreateCompanyDto)
  @IsObject()
  company: CreateCompanyDto;

  @IsDefined()
  @IsNotEmptyObject()
  @IsObject()
  @ValidateNested()
  @Type(() => CreateUserDto)
  user: CreateUserDto;

  //Todo: Add documents
  // @IsObject()
  // documents: any;
}
