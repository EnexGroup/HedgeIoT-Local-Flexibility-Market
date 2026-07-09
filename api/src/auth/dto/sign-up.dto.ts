import {
  IsArray,
  IsEmail,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { User } from '../../users/entities/user.entity';
export class SignUpUserRequestDto {
  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsArray()
  @IsString({ each: true })
  roles: string[];

  //! For password mught add more valiudator
  @IsString()
  @MinLength(4)
  @MaxLength(20)
  @Matches(/((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/, {
    message:
      'Password must contain letters,numbers and at least a special character',
  })
  password: string;
  //... might add more //
}

export class SignUpUserResponseDto {
  user: Partial<User>;
}
