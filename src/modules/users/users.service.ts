import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserResponse {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class UsersService {
  private users: Map<string, User> = new Map();

  create(createUserDto: CreateUserDto): UserResponse {
    const id = uuidv4();
    const user: User = {
      id,
      ...createUserDto,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(id, user);
    const { password, ...userResponse } = user;
    return userResponse as UserResponse;
  }

  findAll(): UserResponse[] {
    return Array.from(this.users.values()).map((user) => {
      const { password, ...userResponse } = user;
      return userResponse as UserResponse;
    });
  }

  findById(id: string): UserResponse | null {
    const user = this.users.get(id);
    if (!user) return null;
    const { password, ...userResponse } = user;
    return userResponse as UserResponse;
  }

  findByEmail(email: string): User | null {
    const user = Array.from(this.users.values()).find((u) => u.email === email);
    return user ? { ...user, password: undefined } : null;
  }

  update(id: string, updateUserDto: UpdateUserDto): UserResponse | null {
    const user = this.users.get(id);
    if (!user) return null;

    const updated: User = {
      ...user,
      ...updateUserDto,
      updatedAt: new Date(),
    };
    this.users.set(id, updated);
    const { password, ...userResponse } = updated;
    return userResponse as UserResponse;
  }

  delete(id: string): boolean {
    return this.users.delete(id);
  }
}
