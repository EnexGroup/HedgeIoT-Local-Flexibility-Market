import {
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { DataSource, Repository } from 'typeorm';
import { Company } from '../company/company.entity';
import { ProducerService } from '../rabbitmq/producer.service';
import { Roles } from '../roles/roles.entity';
import { UserCredentials } from '../users/entities/user-credentials.entity';
import { User } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import { LogInUserResponseDto } from './dto/log-in.dto';
import { RegisterRequestDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  logger: Logger;
  producer: ProducerService;

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private configService: ConfigService,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Company)
    private companyRepository: Repository<Company>,
    @InjectRepository(Roles)
    private roleRepo: Repository<Roles>,
    @InjectRepository(UserCredentials)
    private userCredentialsRepository: Repository<UserCredentials>,
    private dataSource: DataSource,
  ) {
    this.logger = new Logger(AuthService.name);
  }

  async logIn(email: string, password: string): Promise<LogInUserResponseDto> {
    this.logger.log(`logIn(email:${email})`);
    const user = await this.usersService.findUserByEmail(email);

    if (!user) {
      this.logger.error('User Not Found');
      throw new HttpException('User Not Found', HttpStatus.FORBIDDEN);
    }

    const checkIfPassCorrect = await bcrypt.compareSync(
      password,
      user.usr_credentials.ucrd_password,
    );
    if (!checkIfPassCorrect) {
      this.logger.error('Wrong password');
      throw new HttpException('Wrong password', HttpStatus.UNAUTHORIZED);
    }

    const tokens = await this.getTokens(user.usr_id, user.usr_email);
    await this.updateRefreshToken(user, tokens.refreshToken);

    const { usr_credentials, ...returnedUser } = user;
    return {
      user: returnedUser,
      tokens,
    };
  }

  async logout(userId: number) {
    this.logger.log(`logout(userId:${userId})`);
    const user = await this.usersService.findUserById(userId);
    if (!user) {
      this.logger.error('User Not Found');
      throw new HttpException('User Not Found', HttpStatus.NOT_FOUND);
    }
    await this.updateRefreshToken(user, null);
    return;
  }

  async register(body: RegisterRequestDto) {
    this.logger.log('register()');
    this.logger.log(body);
    //todo: must be a transaction

    const { company, user } = body;

    // -- Checks(if everything correct ) -- //

    const existingCompany = await this.companyRepository.findOne({
      where: { cmp_vat: company.cmp_vat },
    });
    if (existingCompany) {
      this.logger.error('register(): Company already exists');
      throw new HttpException('Company already exists', HttpStatus.BAD_REQUEST);
    }

    const role = await this.roleRepo.findOne({
      where: { rl_name: company.role },
    });

    if (!role) {
      this.logger.error('register(): Role not found');
      throw new HttpException('Role not found', HttpStatus.NOT_FOUND);
    }

    const existingUser = await this.usersService.findUserByEmail(
      user.usr_email,
    );
    if (existingUser) {
      this.logger.error('register(): User already exists');
      throw new HttpException('User already exists', HttpStatus.BAD_REQUEST);
    }

    // --- Create the entities ---- //
    //1. Create the company
    const newCompany = this.companyRepository.create({
      ...company,
      cmp_role: role,
    });
    //2. Create the user
    const newUser = this.userRepository.create({
      ...user,
      usr_company: newCompany,
    });
    //3. Creadentials
    const hashedPass = await this.hashData(user.password);
    const userCredentials = this.userCredentialsRepository.create({
      ucrd_password: hashedPass,
      ucrd_fk_usr_id: newUser,
    });

    // Start the transaction ///
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // save the entities //
      //! This is a bit strange but works //
      const res = await queryRunner.manager.save(Company, newCompany);

      const result = await queryRunner.manager.save(User, {
        ...newUser,
        usr_company: res,
      });

      await queryRunner.manager.save(UserCredentials, {
        ...userCredentials,
        ucrd_fk_usr_id: result,
      });

      await queryRunner.commitTransaction();
      await queryRunner.release();
      return { user: newUser, company: newCompany };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      await queryRunner.release();
      this.logger.error('register(): Error while register');
      this.logger.error(error);
      throw error;
    }
  }

  async hashData(data: string) {
    // Define the salt to be 10
    return bcrypt.hash(data, 10);
  }

  async updateRefreshToken(user: User, refreshToken?: string) {
    //This function  updates the refresh token on the database //

    // 1. Hash
    let hashedRefreshToken = null;
    if (refreshToken) {
      hashedRefreshToken = await this.hashData(refreshToken);
    }
    // 2. Update token
    const userCredentials = await this.userCredentialsRepository.update(
      { ucrd_fk_usr_id: user },
      { ucrd_refresh_token: hashedRefreshToken },
    );
  }

  async getTokens(userId: number, email: string) {
    // Genarate the Access and Refresh Token
    const [accessToken, refreshToken] = await Promise.all([
      // First create the access token
      this.jwtService.signAsync(
        {
          sub: userId,
          email,
        },
        {
          secret: this.configService.get<string>('JWT_SECRET'),
          expiresIn: process.env.ACCESS_TOKEN_EXPIRES, // expiration time of access token
        },
      ),
      // Genarate the Refresh Token
      //! Must be deleted
      this.jwtService.signAsync(
        {
          sub: userId,
          email,
        },
        {
          secret: this.configService.get<string>('JWT_SECRET'),
          expiresIn: 10, // expiration time of refresh token
        },
      ),
    ]);

    return {
      accessToken,
      refreshToken,
    };
  }

  async refreshTokens(userId: number, refreshToken: string) {
    //! This might work a litle bit different //
    // Find the user --> given by the refresh token
    const user = await this.usersService.findUserById(userId);
    // Check if this users has refresh token on database //
    if (!user || !user.usr_credentials.ucrd_refresh_token) {
      throw new ForbiddenException('Access Denied:User has no token');
    }

    //Compare refresh token send from the front and the token from the db if they match
    const refreshTokenMatches = await bcrypt.compare(
      refreshToken,
      user.usr_credentials.ucrd_refresh_token,
    );

    if (!refreshTokenMatches)
      throw new ForbiddenException('Access Denied:Refresh tokens do not match');

    // Genarate new tokens
    const tokens = await this.getTokens(user.usr_id, user.usr_email);
    //Update refresh token on database
    await this.updateRefreshToken(user, tokens.refreshToken);
    return tokens;
  }
}
