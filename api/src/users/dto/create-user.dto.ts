import {
  IsBoolean,
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateUserDto {
  //todo: Must add Validators.

  @IsString()
  usr_name: string;

  @IsEmail()
  usr_email: string;

  @IsString()
  @MinLength(4)
  @MaxLength(20)
  @Matches(/((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/, {
    message:
      'Password must contain letters,numbers and at least a special character',
  })
  password: string;

  @IsOptional()
  @IsBoolean()
  usr_active: boolean;

  @IsString()
  @IsOptional()
  refresh_token: string;
}
