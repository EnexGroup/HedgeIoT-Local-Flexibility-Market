import { IsEnum, IsString } from 'class-validator';
import {
  NotificationStatusEnum,
  NotificationTypeEnum,
} from './notification.entity';

export class sendNoticationToCompanyDto {
  @IsEnum(NotificationStatusEnum)
  status: string;

  @IsEnum(NotificationTypeEnum)
  type: string;

  @IsString()
  event: string;

  @IsString()
  message: string;
}
