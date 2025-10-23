import { Repository } from 'typeorm';
import { AppDataSource } from '../config/data-source';
import { Customer } from '../models/Customer';
import { CustomerAddress } from '../models/CustomerAddress';
import { hashPassword, comparePassword } from '../utils/password';
import { signToken } from '../utils/jwt';
import { ApiError } from '../middleware/errorHandler';

export class CustomerService {
  private readonly customerRepo: Repository<Customer>;
  private readonly addressRepo: Repository<CustomerAddress>;

  constructor() {
    this.customerRepo = AppDataSource.getRepository(Customer);
    this.addressRepo = AppDataSource.getRepository(CustomerAddress);
  }

  async register(input: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
    address?: {
      street: string;
      city: string;
      state: string;
      country: string;
      postalCode: string;
      latitude?: number;
      longitude?: number;
    };
  }): Promise<{ customer: Omit<Customer, 'password'>; token: string }> {
    const existing = await this.customerRepo.findOne({ where: { email: input.email } });
    if (existing) throw new ApiError(409, 'Email already in use');
    const password = await hashPassword(input.password);
    const entity = this.customerRepo.create({
      email: input.email,
      password,
      firstName: input.firstName,
      lastName: input.lastName,
      phone: input.phone ?? null,
      isActive: true,
    });
    const saved = await this.customerRepo.save(entity);
    if (input.address && (input.address.latitude || input.address.longitude)) {
      const addr = this.addressRepo.create({
        customer: saved,
        street: input.address.street,
        city: input.address.city,
        state: input.address.state,
        country: input.address.country,
        postalCode: input.address.postalCode,
        latitude: input.address.latitude ?? null,
        longitude: input.address.longitude ?? null,
        isDefault: true,
      });
      await this.addressRepo.save(addr);
    }
    const token = signToken({ id: saved.id, type: 'customer' });
    const { password: _pw, ...custSansPw } = saved;
    return { customer: custSansPw as Omit<Customer, 'password'>, token };
  }

  async login(input: { email: string; password: string }): Promise<{ customer: Omit<Customer, 'password'>; token: string }> {
    const customer = await this.customerRepo.findOne({ where: { email: input.email } });
    if (!customer) throw new ApiError(401, 'Invalid credentials');
    const ok = await comparePassword(input.password, customer.password);
    if (!ok) throw new ApiError(401, 'Invalid credentials');
    const token = signToken({ id: customer.id, type: 'customer' });
    const { password: _pw, ...custSansPw } = customer;
    return { customer: custSansPw as Omit<Customer, 'password'>, token };
  }

  async getProfile(id: string): Promise<Omit<Customer, 'password'>> {
    const customer = await this.customerRepo.findOne({ where: { id }, relations: { address: true } });
    if (!customer) throw new ApiError(404, 'Customer not found');
    const { password: _pw, ...c } = customer;
    return c as Omit<Customer, 'password'>;
  }

  async upsertAddress(id: string, input: {
    street: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;
    latitude?: number | null;
    longitude?: number | null;
  }): Promise<CustomerAddress> {
    const customer = await this.customerRepo.findOne({ where: { id } });
    if (!customer) throw new ApiError(404, 'Customer not found');
    let address = await this.addressRepo.findOne({ where: { customer: { id } } });
    if (!address) {
      address = this.addressRepo.create({ ...input, latitude: input.latitude ?? null, longitude: input.longitude ?? null, isDefault: true, customer });
    } else {
      address.street = input.street;
      address.city = input.city;
      address.state = input.state;
      address.country = input.country;
      address.postalCode = input.postalCode;
      address.latitude = input.latitude ?? null;
      address.longitude = input.longitude ?? null;
    }
    return this.addressRepo.save(address);
  }
}


