import { HttpException, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { RolesEnum } from 'src/roles/roles.entity';
import { In, Repository } from 'typeorm';
import { Company } from '../company/company.entity';
import { Node } from '../node/node.entity';
import { Asset } from './enities/asset.entity';
import { Portfolio } from './enities/portfolio.entity';
import { CreatePortfolioDto } from './portfolio.dto';

@Injectable()
export class PortfolioService {
  logger: Logger;
  constructor(
    @InjectRepository(Portfolio)
    private portfolioRepo: Repository<Portfolio>,
    @InjectRepository(Asset)
    private assetRepo: Repository<Asset>,
    @InjectRepository(Node)
    private nodeRepo: Repository<Node>,
    @InjectRepository(Company)
    private company: Repository<Company>,
  ) {
    this.logger = new Logger(PortfolioService.name);
  }

  async list(): Promise<Portfolio[]> {
    return this.portfolioRepo.find({
      relations: { prtf_assets: true, prtf_node: true, prtf_company: true },
      order: { prtf_id: 'ASC' },
    });
  }

  async listCompanysPortfolios(cmp_id: number) {
    return await this.portfolioRepo.find({
      where: { prtf_company: { cmp_id } },
      relations: { prtf_assets: true, prtf_node: true, prtf_company: true },
      order: { prtf_id: 'ASC' },
    });
  }

  async getByPortfolioId(prtf_id: number): Promise<Portfolio> {
    this.logger.log(`getByPortfolioId(prtf_id:${prtf_id})`);
    return this.portfolioRepo.findOne({
      where: { prtf_id },
      relations: { prtf_assets: true, prtf_node: true },
    });
  }

  async deletePortfolio(prtf_id: number): Promise<void> {
    this.logger.log(`deletePortfolio(prtf_id:${prtf_id})`);
    await this.portfolioRepo.delete(prtf_id);
  }

  async createPortfolio(data: CreatePortfolioDto): Promise<any> {
    //todo: must check this EXTENSIVELY
    this.logger.log(`createPortfolio(data:${JSON.stringify(data)})`);

    const company = await this.company.findOne({
      where: { cmp_id: data.company },
      relations: { cmp_role: true },
    });

    if (!company) {
      throw new HttpException('Company not found', 404);
    }

    if (company.cmp_role.rl_name !== RolesEnum.FSP) {
      throw new HttpException('Company not FSP', 400);
    }

    const node = await this.nodeRepo.findOne({
      where: { nd_id: data.node },
    });

    if (!node) {
      throw new HttpException('Node not found', 404);
    }

    const assets = await this.assetRepo.find({
      where: { ast_id: In(data.assets) },
      relations: { ast_portfolio: true, ast_node: true, ast_company: true },
    });

    if (assets.length !== data.assets.length) {
      throw new HttpException('Asset not found', 404);
    }

    if (assets.some((asset) => asset.ast_portfolio)) {
      throw new HttpException('Asset already assigned to a portfolio', 400);
    }

    if (assets.some((asset) => asset.ast_node.nd_id !== data.node)) {
      throw new HttpException('Asset not in same node', 400);
    }

    if (assets.some((asset) => asset.ast_company.cmp_id !== data.company)) {
      throw new HttpException('Asset not in same company', 400);
    }

    const portfolio = await this.portfolioRepo.save(
      this.portfolioRepo.create({
        prtf_name: data.prtf_name,
        prtf_assets: assets,
        prtf_node: node,
        prtf_company: company,
      }),
    );

    return portfolio;
  }

  async assignAssetToPortfolio(
    prtf_id: number,
    assets_ids: number[],
  ): Promise<any> {
    const assets = await this.assetRepo.find({
      where: { ast_id: In(assets_ids) },
      relations: { ast_portfolio: true, ast_node: true, ast_company: true },
    });

    if (assets.some((asset) => asset.ast_portfolio)) {
      throw new HttpException('Asset already assigned to a portfolio', 400);
    }

    const portfolio = await this.portfolioRepo.findOne({
      where: { prtf_id },
      relations: { prtf_assets: true, prtf_node: true, prtf_company: true },
    });

    if (!portfolio) {
      throw new HttpException('Portfolio not found', 404);
    }

    if (
      assets.some((asset) => asset.ast_node.nd_id !== portfolio.prtf_node.nd_id)
    ) {
      throw new HttpException('Asset not in same node', 400);
    }

    if (
      assets.some(
        (asset) => asset.ast_company.cmp_id !== portfolio.prtf_company.cmp_id,
      )
    ) {
      throw new HttpException('Asset not in same company', 400);
    }

    portfolio.prtf_assets = [...portfolio.prtf_assets, ...assets];
    const res = await this.portfolioRepo.save(portfolio);

    return res;
  }

  async removeAssetFromPortfolio(
    prtf_id: number,
    assets_ids: number[],
  ): Promise<any> {
    //todo: Maybe need more checks
    const portfolio = await this.portfolioRepo.findOne({
      where: { prtf_id },
      relations: { prtf_assets: true, prtf_node: true, prtf_company: true },
    });

    if (!portfolio) {
      throw new HttpException('Portfolio not found', 404);
    }

    portfolio.prtf_assets = portfolio.prtf_assets.filter(
      (asset) => !assets_ids.includes(asset.ast_id),
    );

    const res = await this.portfolioRepo.save(portfolio);

    return res;
  }
}
