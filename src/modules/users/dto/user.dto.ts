import { IsString, IsEmail, MinLength, MaxLength } from 'class-validator';

export class CreateUserDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  firstName: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  lastName: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;
}

export class UpdateUserDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  firstName?: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  lastName?: string;

  @IsEmail()
  email?: string;
}
