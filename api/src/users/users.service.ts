import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { DataSource, Repository } from 'typeorm';
import { Company } from '../company/company.entity';
import { Roles } from '../roles/roles.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDTO } from './dto/update-user.dto';
import { UserCredentials } from './entities/user-credentials.entity';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  //use the Nestjs Logger

  logger: Logger;

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Roles)
    private rolesRepository: Repository<Roles>,
    @InjectRepository(Company)
    private companyRepository: Repository<Company>,
    @InjectRepository(UserCredentials)
    private userCredentialsRepository: Repository<UserCredentials>,
    private dataSource: DataSource,
  ) {
    this.logger = new Logger(UsersService.name);
  }

  async createUser(user: CreateUserDto, cmp_id: number) {
    this.logger.log(`createUser(cmp_id:${cmp_id})`);
    this.logger.log(user);

    // create user that belong to a company
    const company = await this.companyRepository.findOne({ where: { cmp_id } });

    if (!company) {
      this.logger.error('createUser(): Company not found');
      throw new HttpException('Company not found', HttpStatus.NOT_FOUND);
    }

    // Check if the user exists
    const userExists = await this.findUserByEmail(user.usr_email);
    if (userExists) {
      this.logger.error('createUser(): User already exists');
      throw new HttpException('User already exists', HttpStatus.BAD_REQUEST);
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const newUser = this.userRepository.create({
        ...user,

        usr_company: company,
      });
      await queryRunner.manager.save(User, newUser);

      const hashedPass = await this.hashData(user.password);

      const userCredentials = this.userCredentialsRepository.create({
        ucrd_password: hashedPass,
        ucrd_fk_usr_id: newUser,
      });

      await queryRunner.manager.save(UserCredentials, userCredentials);
      await queryRunner.commitTransaction();
      await queryRunner.release();
      return newUser;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      await queryRunner.release();
      this.logger.error('createUser(): Error creating user');
      this.logger.error(error);
      throw error;
    }
  }

  async findUsers(): Promise<User[]> {
    this.logger.log(`findUsers()`);
    return this.userRepository.find({ relations: { usr_company: true } });
  }

  findUserById(id: number) {
    this.logger.log(`Find user with id ${id}`);
    return this.userRepository.findOne({
      where: { usr_id: id },
    });
  }

  async hashData(data: string) {
    // Define the salt to be 10
    return bcrypt.hash(data, 10);
  }

  async findUserByEmail(email: string): Promise<User> {
    this.logger.log(`Find user with email ${email}`);
    return this.userRepository.findOne({
      where: { usr_email: email },
      relations: {
        usr_credentials: true,
        usr_company: {
          cmp_role: true,
        },
      },
    });
  }

  async updateUser(id: number, user: UpdateUserDTO): Promise<User> {
    this.logger.log(`updateUser(id:${id})`);
    this.logger.log(user);

    const userToUpdate = await this.userRepository.findOne({
      where: { usr_id: id },
    });

    if (!userToUpdate) {
      this.logger.error('updateUser(): User not found');
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }

    return this.userRepository.save({
      ...userToUpdate,
      ...user,
    });
  }

  async deleteUser(id: number) {
    this.logger.log(`deleteUser(id:${id})`);
    await this.userRepository.delete(id);
  }
}
