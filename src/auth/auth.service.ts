// trainticket-backend-api/src/auth/auth.service.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

import { RegisterAuthDto } from './dto/register-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(private readonly usersService: UsersService) {}

  async register(dto: RegisterAuthDto) {
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const user = await this.usersService.create({
      accountname: dto.accountname,
      password: hashedPassword,
      email: dto.email,
      fullName: dto.fullName,
    });

    return {
      message: 'Register successfully',
      userId: user.id,
    };
  }

  async login(dto: LoginAuthDto) {
    const user = await this.usersService.findByAccountname(dto.accountname);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isMatch = await bcrypt.compare(dto.password, user.password);

    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return {
      message: 'Login successfully',
      userId: user.id,
    };
  }
}
