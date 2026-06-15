import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { CreateClientDto, UpdateClientDto } from './dto/client.dto';

export interface Client {
  id: string;
  name: string;
  description?: string;
  email: string;
  phone?: string;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class ClientsService {
  private clients: Map<string, Client> = new Map();

  create(createClientDto: CreateClientDto): Client {
    const id = uuidv4();
    const client: Client = {
      id,
      ...createClientDto,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.clients.set(id, client);
    return client;
  }

  findAll(): Client[] {
    return Array.from(this.clients.values());
  }

  findById(id: string): Client | null {
    return this.clients.get(id) || null;
  }

  update(id: string, updateClientDto: UpdateClientDto): Client | null {
    const client = this.clients.get(id);
    if (!client) return null;

    const updated: Client = {
      ...client,
      ...updateClientDto,
      updatedAt: new Date(),
    };
    this.clients.set(id, updated);
    return updated;
  }

  delete(id: string): boolean {
    return this.clients.delete(id);
  }
}
