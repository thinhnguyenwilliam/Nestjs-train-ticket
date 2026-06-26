import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import * as nodemailer from 'nodemailer';
import { ConfigService } from '@nestjs/config';

@Controller()
export class NotificationsController {
  private readonly logger = new Logger(NotificationsController.name);
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    // Khởi tạo Nodemailer transporter
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('SMTP_HOST', 'smtp.ethereal.email'),
      port: this.configService.get<number>('SMTP_PORT', 587),
      auth: {
        user: this.configService.get<string>('SMTP_USER'),
        pass: this.configService.get<string>('SMTP_PASSWORD'),
      },
    });
  }

  @EventPattern('user_created')
  async handleUserCreated(@Payload() data: any) {
    this.logger.log(`Received user_created event for user: ${data.accountname}`);
    
    const emailTo = data.email || `${data.accountname}@example.com`;
    this.logger.log(`[NotificationService] Bắt đầu gửi email kích hoạt tới: ${emailTo}`);
    
    try {
      // Nếu không có SMTP USER trong .env, tự động tạo tài khoản test Ethereal
      if (!this.configService.get<string>('SMTP_USER')) {
        this.logger.warn('Chưa cấu hình SMTP_USER, đang tạo Ethereal Test Account...');
        const testAccount = await nodemailer.createTestAccount();
        this.transporter = nodemailer.createTransport({
          host: 'smtp.ethereal.email',
          port: 587,
          secure: false,
          auth: {
            user: testAccount.user,
            pass: testAccount.pass,
          },
        });
      }

      // Gửi email
      const info = await this.transporter.sendMail({
        from: '"Trainticket System" <noreply@trainticket.com>',
        to: emailTo,
        subject: 'Chào mừng bạn đến với Trainticket! ✔',
        text: `Xin chào ${data.fullName || data.accountname},\n\nTài khoản của bạn đã được tạo thành công.\nCảm ơn bạn đã sử dụng dịch vụ.`,
        html: `<b>Xin chào ${data.fullName || data.accountname},</b><br><br>Tài khoản của bạn đã được tạo thành công.<br>Cảm ơn bạn đã sử dụng dịch vụ.`,
      });

      this.logger.log(`[NotificationService] Gửi email thành công tới ${emailTo}!`);
      
      // Nếu dùng Ethereal, in link xem trước email ra console
      if (nodemailer.getTestMessageUrl(info)) {
        this.logger.log(`[Ethereal] Xem trước Email tại: ${nodemailer.getTestMessageUrl(info)}`);
      }
    } catch (error) {
      this.logger.error(`Lỗi khi gửi email: ${(error as Error).message}`);
    }
  }
}
