import { Repository } from 'typeorm';
import { AppDataSource } from '../config/data-source';
import { User } from '../models/User';
import { hashPassword, comparePassword } from '../utils/password';
import { signToken } from '../utils/jwt';
import { UserRole } from '../types/enums';
import { ApiError } from '../middleware/errorHandler';

export class UserService {
  private readonly repo: Repository<User>;

  constructor() {
    this.repo = AppDataSource.getRepository(User);
  }

  async register(input: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: UserRole;
  }): Promise<{ user: Omit<User, 'password'>; token: string }> {
    const existing = await this.repo.findOne({ where: { email: input.email } });
    if (existing) throw new ApiError(409, 'Email already in use');
    const password = await hashPassword(input.password);
    const entity = this.repo.create({
      email: input.email,
      password,
      firstName: input.firstName,
      lastName: input.lastName,
      role: input.role ?? UserRole.ADMIN,
      isActive: true,
    });
    const saved = await this.repo.save(entity);
    const token = signToken({ id: saved.id, type: 'user', role: saved.role });
    const { password: _pw, ...userSansPw } = saved;
    return { user: userSansPw as Omit<User, 'password'>, token };
  }

  async login(input: { email: string; password: string }): Promise<{ user: Omit<User, 'password'>; token: string }> {
    const user = await this.repo.findOne({ where: { email: input.email } });
    if (!user) throw new ApiError(401, 'Invalid credentials');
    const ok = await comparePassword(input.password, user.password);
    if (!ok) throw new ApiError(401, 'Invalid credentials');
    const token = signToken({ id: user.id, type: 'user', role: user.role });
    const { password: _pw, ...userSansPw } = user;
    return { user: userSansPw as Omit<User, 'password'>, token };
  }

  async list(page: number, limit: number): Promise<{ data: Omit<User, 'password'>[]; total: number }> {
    const [rows, total] = await this.repo.findAndCount({
      take: limit,
      skip: (page - 1) * limit,
      order: { createdAt: 'DESC' },
    });
    const data = rows.map(({ password: _pw, ...u }) => u as Omit<User, 'password'>);
    return { data, total };
  }

  async getById(id: string): Promise<Omit<User, 'password'>> {
    const user = await this.repo.findOne({ where: { id } });
    if (!user) throw new ApiError(404, 'User not found');
    const { password: _pw, ...u } = user;
    return u as Omit<User, 'password'>;
  }
}


