import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/user.dto';

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UsersService],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a user', () => {
      const createUserDto: CreateUserDto = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'password123',
      };

      const user = service.create(createUserDto);

      expect(user).toBeDefined();
      expect(user.email).toBe(createUserDto.email);
      expect(user.firstName).toBe(createUserDto.firstName);
      expect(user.id).toBeDefined();
    });
  });

  describe('findAll', () => {
    it('should return an array of users', () => {
      const createUserDto: CreateUserDto = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'password123',
      };

      service.create(createUserDto);

      const users = service.findAll();

      expect(Array.isArray(users)).toBe(true);
      expect(users.length).toBeGreaterThan(0);
    });
  });

  describe('findById', () => {
    it('should return a user by id', () => {
      const createUserDto: CreateUserDto = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'password123',
      };

      const createdUser = service.create(createUserDto);
      const foundUser = service.findById(createdUser.id);

      expect(foundUser).toBeDefined();
      expect(foundUser?.email).toBe(createUserDto.email);
    });

    it('should return null if user not found', () => {
      const user = service.findById('non-existent-id');
      expect(user).toBeNull();
    });
  });

  describe('update', () => {
    it('should update a user', () => {
      const createUserDto: CreateUserDto = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'password123',
      };

      const createdUser = service.create(createUserDto);
      const updatedUser = service.update(createdUser.id, {
        firstName: 'Jane',
      });

      expect(updatedUser?.firstName).toBe('Jane');
      expect(updatedUser?.email).toBe(createUserDto.email);
    });
  });

  describe('delete', () => {
    it('should delete a user', () => {
      const createUserDto: CreateUserDto = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'password123',
      };

      const createdUser = service.create(createUserDto);
      const deleted = service.delete(createdUser.id);

      expect(deleted).toBe(true);
      expect(service.findById(createdUser.id)).toBeNull();
    });
  });
});
