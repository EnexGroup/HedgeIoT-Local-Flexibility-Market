import {
  IsEmail,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { User } from '../../users/entities/user.entity';

export class LogInUserRequestDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(4)
  @MaxLength(20)
  @Matches(/((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/, {
    message:
      'Password must contain letters, numbers, and at least one special character',
  })
  password: string;
}

export class LogInUserResponseDto {
  user: Partial<User>;
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
}
