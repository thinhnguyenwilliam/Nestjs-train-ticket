// trainticket-backend-api/src/auth/dto/register-auth.dto.ts
import {
    IsEmail,
    IsNotEmpty,
    IsOptional,
    IsString,
    MinLength,
} from 'class-validator';

export class RegisterAuthDto {
    @IsString()
    @IsNotEmpty()
    accountname: string;

    @IsString()
    @MinLength(8)
    password: string;

    @IsOptional()
    @IsEmail()
    email?: string;

    @IsOptional()
    @IsString()
    fullName?: string;
}