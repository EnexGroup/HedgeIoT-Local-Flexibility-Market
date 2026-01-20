import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { getNotificationText, NEvents } from 'src/config/messages';
import { NotificationTypeEnum } from 'src/notifications/notification.entity';
import { Repository } from 'typeorm';
import { Company } from '../company/company.entity';
import { Node } from '../node/node.entity';
import { NotificationService } from '../notifications/notification.service';
import { RolesEnum } from '../roles/roles.entity';
import {
  CreateAssetDto,
  UpdateAssetDto,
  UpdateAssetStatusDto,
} from './asset.dto';
import { Asset, AssetStatus } from './enities/asset.entity';

@Injectable()
export class AssetService {
  logger: Logger;
  constructor(
    @InjectRepository(Asset)
    private assetRepo: Repository<Asset>,
    @InjectRepository(Company)
    private companyRepo: Repository<Company>,
    @InjectRepository(Node)
    private nodeRepo: Repository<Node>,
    private notificationService: NotificationService,
  ) {
    this.logger = new Logger(AssetService.name);
  }

  async list(ast_status?: string): Promise<Asset[]> {
    return this.assetRepo.find({
      where: { ast_status },
      relations: { ast_company: true, ast_node: true, ast_portfolio: true },
      order: { ast_id: 'ASC' },
    });
  }

  async getByAssetId(ast_id: number): Promise<Asset> {
    this.logger.log(`getByAssetId(ast_id:${ast_id})`);
    return this.assetRepo.findOne({
      where: { ast_id },
    });
  }

  async listCompanysAsset(
    cmp_id: number,
    ast_status?: string,
  ): Promise<Asset[]> {
    const company = await this.companyRepo.findOne({
      where: { cmp_id },
      relations: {
        assets: {
          ast_node: true,
          ast_portfolio: true,
        },
      },
    });

    if (ast_status) {
      company.assets = company.assets.filter(
        (asset) => asset.ast_status == ast_status,
      );
    }

    if (!company) {
      this.logger.error(`Company with ${cmp_id} NOT FOUND`);
      throw new HttpException(
        `Company with ${cmp_id} NOT FOUND`,
        HttpStatus.NOT_FOUND,
      );
    }

    return company.assets;
  }

  async createCompanyAsset(
    companyId: number,
    asset: CreateAssetDto,
  ): Promise<Asset> {
    this.logger.log(`createCompanyAsset(companyId(${companyId}))`);
    this.logger.log(asset);

    const oldAsset = await this.assetRepo.findOne({
      where: { ast_metering_point_id: asset.ast_metering_point_id },
    });

    if (oldAsset) {
      this.logger.error(
        `There is already an asset with metering point id ${asset.ast_metering_point_id}`,
      );
      throw new HttpException(
        `There is already an asset with metering point id ${asset.ast_metering_point_id}`,
        HttpStatus.BAD_REQUEST,
      );
    }

    const company = await this.companyRepo.findOne({
      where: { cmp_id: companyId },
      relations: { cmp_role: true },
    });

    if (!company) {
      this.logger.error(`Company with ${companyId} NOT FOUND`);
      throw new HttpException(
        `Company with ${companyId} NOT FOUND`,
        HttpStatus.NOT_FOUND,
      );
    }

    if (company.cmp_role.rl_name != RolesEnum.FSP) {
      this.logger.error(`Company wiht id ${companyId} isn't FSP`);
      throw new HttpException(
        `Company wiht id ${companyId} isn't FSP`,
        HttpStatus.FORBIDDEN,
      );
    }

    const node = await this.nodeRepo.findOne({ where: { nd_id: asset.nd_id } });

    if (!node) {
      this.logger.error(`Node with id ${asset.nd_id} doesn't exists`);
      throw new HttpException(
        `Node with id ${asset.nd_id} doesn't exists`,
        HttpStatus.NOT_FOUND,
      );
    }

    const newAsset = await this.assetRepo.create({
      ...asset,
      ast_node: node,
      ast_company: company,
    });

    //todo: Send Notification to SO, MO
    await this.notificationService.sendNotificationByRole(
      [RolesEnum.OPERATOR, RolesEnum.DSO],
      {
        event: NEvents.ASSET_REGISTERED,
        message: getNotificationText(NEvents.ASSET_REGISTERED)(newAsset),
        type: NotificationTypeEnum.ACTION,
      },
    );

    return await this.assetRepo.save(newAsset);
  }

  async updateAsset(ast_id: number, asset: UpdateAssetDto): Promise<Asset> {
    this.logger.log(`updateAsset(ast_id:${ast_id})`);
    this.logger.log(asset);

    const oldAsset = await this.assetRepo.findOne({
      where: { ast_id },
      relations: {
        ast_node: true,
        ast_company: {
          cmp_role: true,
        },
      },
    });

    if (!oldAsset) {
      this.logger.error(`Asset(ast_id:${ast_id}) NOT FOUND`);
      throw new HttpException(
        `Asset(ast_id:${ast_id}) NOT FOUND`,
        HttpStatus.NOT_FOUND,
      );
    }

    let newAsset: Asset;
    if (asset?.nd_id != oldAsset.ast_node.nd_id) {
      //! IMPORTANT//
      // In this case we ha try to update the node from the asset.
      // This must ensure that you remove the asset from any portfolio might be
      newAsset = { ...oldAsset, ...asset, ...{ ast_portfolio: null } };
    } else {
      newAsset = { ...oldAsset, ...asset };
    }

    return this.assetRepo.save(newAsset);
  }

  async updateAssetStatus(
    ast_id: number,
    body: UpdateAssetStatusDto,
  ): Promise<Asset> {
    this.logger.log(`updateAssetStatus(ast_id(${ast_id}))`);
    this.logger.log(body);

    const oldAsset = await this.assetRepo.findOne({
      where: { ast_id },
      relations: { ast_company: true },
    });

    if (!oldAsset) {
      this.logger.error(`Asset(ast_id:${ast_id}) NOT FOUND`);
      throw new HttpException(
        `Asset(ast_id:${ast_id}) NOT FOUND`,
        HttpStatus.NOT_FOUND,
      );
    }

    const { accept, reject, ...tests } = body;

    let newAsset = { ...oldAsset, ...tests };

    if (accept) {
      newAsset.ast_status = AssetStatus.ACCEPTED;
      this.notificationService.sendNotificationToCompany({
        cmp_id: newAsset.ast_company.cmp_id,
        event: NEvents.ASSET_ACCEPTED,
        message: getNotificationText(NEvents.ASSET_ACCEPTED)(newAsset),
        type: NotificationTypeEnum.ACTION,
      });
    } else {
      newAsset.ast_status = AssetStatus.REJECTED;
      this.notificationService.sendNotificationToCompany({
        cmp_id: newAsset.ast_company.cmp_id,
        event: NEvents.ASSET_REJECTED,
        message: getNotificationText(NEvents.ASSET_REJECTED)(newAsset),
        type: NotificationTypeEnum.ACTION,
      });
    }

    return await this.assetRepo.save(newAsset);
  }

  async deleteAsset(ast_id: number) {
    this.logger.log(`deleteAsset(ast_id:${ast_id})`);
    await this.assetRepo.delete({ ast_id });
    return;
  }
}
