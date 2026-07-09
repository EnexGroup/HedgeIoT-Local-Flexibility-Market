import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  ValidationPipe,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { sendNoticationToCompanyDto } from './notificatio.dto';
import { NotificationService } from './notification.service';

@ApiTags('Notification')
@Controller('notification')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @ApiOperation({ summary: 'Get all notification' })
  @ApiResponse({ status: 200, description: 'Returns all notification' })
  @Get('/list')
  list() {
    return this.notificationService.list();
  }

  @ApiOperation({ summary: 'Get Users all notification' })
  @ApiResponse({
    status: 200,
    description: 'Return all notification of a user',
  })
  @Get('user/:usr_id')
  getUsersNotification(@Param('usr_id', ParseIntPipe) usr_id: number) {
    return this.notificationService.getUsersNotifications(usr_id);
  }

  //! Might be hidden
  @Post('company/:cmp_id')
  sendNotificationToCompany(
    @Param('cmp_id', ParseIntPipe) cmp_id: number,
    @Body(ValidationPipe) body: sendNoticationToCompanyDto,
  ) {
    return this.notificationService.sendNotificationToCompany({
      cmp_id: cmp_id,
      event: body.event,
      message: body.message,
      type: body.type,
    });
  }

  @Patch('/:ntf_id/read')
  readNotification(@Param('ntf_id', ParseIntPipe) ntf_id: number) {
    return this.notificationService.readNotification(ntf_id);
  }

  @Patch('/user/:usr_id/read')
  readAllUsersNotification(@Param('usr_id', ParseIntPipe) usr_id: number) {
    return this.notificationService.readAllNotificationOfUser(usr_id);
  }

  @ApiOperation({ summary: 'Delete a notification' })
  @ApiResponse({
    status: 200,
    description: 'Notification deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Notification not found' })
  @Delete('/:ntf_id')
  deleteNotification(@Param('ntf_id', ParseIntPipe) ntf_id: number) {
    return this.notificationService.deleteNotification(ntf_id);
  }

  @ApiOperation({ summary: 'Delete all notifications of a user' })
  @ApiResponse({
    status: 200,
    description: 'All user notifications deleted successfully',
  })
  @Delete('/user/:usr_id')
  deleteAllUsersNotifications(@Param('usr_id', ParseIntPipe) usr_id: number) {
    return this.notificationService.deleteAllNotificationsOfUser(usr_id);
  }
}
