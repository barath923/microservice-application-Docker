import { IsString, MinLength, IsEnum, IsOptional } from 'class-validator';
import { UserRole } from '../types/user.types';

export class LoginDto {
  @IsString()
  username: string;

  @IsString()
  @MinLength(6)
  password: string;
}

export class RegisterDto {
  @IsString()
  @MinLength(3)
  username: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsEnum(UserRole)
  role: UserRole;
}

export class LoginResponseDto {
  accessToken: string;
  user: {
    id: string;
    username: string;
    role: UserRole;
  };
}
