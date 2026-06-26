import { IsNotEmpty, IsString } from 'class-validator';

export class LoginAuthDto {
    @IsString()
    @IsNotEmpty()
    accountname: string;

    @IsString()
    @IsNotEmpty()
    password: string;
}