import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Roles } from '../roles/roles.entity';
import {
  changeStatusDto,
  CreateCompanyDto,
  UpdateCompanyDto,
} from './company.dto';
import { Company, CompanyStatusEnum } from './company.entity';

@Injectable()
export class CompanyService {
  logger: Logger;
  constructor(
    @InjectRepository(Company)
    private companyRepo: Repository<Company>,
    @InjectRepository(Roles)
    private roleRepo: Repository<Roles>,
  ) {
    this.logger = new Logger(CompanyService.name);
  }

  async list(): Promise<Company[]> {
    this.logger.log('list()');
    return this.companyRepo.find({ relations: ['cmp_role'] });
  }

  async findById(id: number): Promise<Company> {
    this.logger.log(`findById(${id})`);
    return this.companyRepo.findOne({
      where: { cmp_id: id },
      relations: ['cmp_role', 'users'],
    });
  }

  async create(company: CreateCompanyDto): Promise<Company> {
    this.logger.log(`create()`);
    this.logger.log(company);

    const existingCompany = await this.companyRepo.findOne({
      where: { cmp_vat: company.cmp_vat },
    });
    if (existingCompany) {
      this.logger.error('create(): Company already exists');
      throw new HttpException('Company already exists', HttpStatus.BAD_REQUEST);
    }

    const role = await this.roleRepo.findOne({
      where: { rl_name: company.role },
    });

    if (!role) {
      this.logger.error('create(): Role not found');
      throw new HttpException('Role not found', HttpStatus.NOT_FOUND);
    }

    return this.companyRepo.save({ ...company, cmp_role: role });
  }

  async update(id: number, company: UpdateCompanyDto): Promise<Company> {
    this.logger.log(`update(${id})`);
    this.logger.log(company);

    const oldCompany = await this.companyRepo.findOne({
      where: { cmp_id: id },
      relations: ['cmp_role', 'users'],
    });

    if (!oldCompany) {
      this.logger.error('update(): Company not found');
      throw new HttpException('Company not found', HttpStatus.NOT_FOUND);
    }

    const newCompany = { ...oldCompany, ...company };

    try {
      await this.companyRepo.save(newCompany);
      return newCompany;
    } catch (error) {
      this.logger.error('update(): Error updating company');
      this.logger.error(error);
      throw new HttpException('Error updating company', HttpStatus.BAD_REQUEST);
    }
  }

  async delete(id: number): Promise<any> {
    this.logger.log(`delete(${id})`);
    await this.companyRepo.delete({ cmp_id: id });
    return;
  }

  async changeStatus(id: number, body: changeStatusDto): Promise<Company> {
    const company = await this.companyRepo.findOne({
      where: { cmp_id: id },
      relations: ['cmp_role', 'users'],
    });

    if (!company) {
      this.logger.error('changeStatus(): Company not found');
      throw new HttpException('Company not found', HttpStatus.NOT_FOUND);
    }

    if (body.accept) {
      company.cmp_status = CompanyStatusEnum.ACTIVE;
    } else if (body.pending) {
      company.cmp_status = CompanyStatusEnum.PENDING;
    } else if (body.reject) {
      company.cmp_status = CompanyStatusEnum.INACTIVE;
    }

    try {
      await this.companyRepo.save(company);
      return company;
    } catch (error) {
      this.logger.error('update(): Error updating company');
      this.logger.error(error);
      throw new HttpException('Error updating company', HttpStatus.BAD_REQUEST);
    }
  }
}
