import { Test, TestingModule } from '@nestjs/testing';
import { ClientsService } from './clients.service';
import { CreateClientDto } from './dto/client.dto';

describe('ClientsService', () => {
  let service: ClientsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ClientsService],
    }).compile();

    service = module.get<ClientsService>(ClientsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a client', () => {
      const createClientDto: CreateClientDto = {
        name: 'Acme Corp',
        email: 'contact@acme.com',
        description: 'A sample client',
      };

      const client = service.create(createClientDto);

      expect(client).toBeDefined();
      expect(client.name).toBe(createClientDto.name);
      expect(client.id).toBeDefined();
    });
  });

  describe('findAll', () => {
    it('should return an array of clients', () => {
      const createClientDto: CreateClientDto = {
        name: 'Acme Corp',
        email: 'contact@acme.com',
      };

      service.create(createClientDto);

      const clients = service.findAll();

      expect(Array.isArray(clients)).toBe(true);
      expect(clients.length).toBeGreaterThan(0);
    });
  });

  describe('findById', () => {
    it('should return a client by id', () => {
      const createClientDto: CreateClientDto = {
        name: 'Acme Corp',
        email: 'contact@acme.com',
      };

      const createdClient = service.create(createClientDto);
      const foundClient = service.findById(createdClient.id);

      expect(foundClient).toBeDefined();
      expect(foundClient?.name).toBe(createClientDto.name);
    });
  });
});
