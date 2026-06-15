import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { UsersService } from '../users/users.service';

export interface AuthToken {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

@Injectable()
export class AuthService {
  constructor(private usersService: UsersService) {}

  register(registerDto: RegisterDto) {
    // Check if user already exists
    const existingUser = this.usersService.findByEmail(registerDto.email);
    if (existingUser) {
      return { statusCode: 409, message: 'User already exists' };
    }

    // Create new user
    const user = this.usersService.create({
      firstName: registerDto.firstName,
      lastName: registerDto.lastName,
      email: registerDto.email,
      password: registerDto.password, // In production, hash this
    });

    return {
      message: 'User registered successfully',
      user,
      token: this.generateToken(user.id),
    };
  }

  login(loginDto: LoginDto) {
    const user = this.usersService.findByEmail(loginDto.email);
    if (!user) {
      return { statusCode: 401, message: 'Invalid credentials' };
    }

    // In production, compare hashed password
    return {
      message: 'Login successful',
      user,
      token: this.generateToken(user.id),
    };
  }

  private generateToken(userId: string): AuthToken {
    // Mock token generation - in production use JWT
    return {
      accessToken: `mock-token-${uuidv4()}`,
      refreshToken: `mock-refresh-${uuidv4()}`,
      expiresIn: 86400, // 24 hours
    };
  }
}
