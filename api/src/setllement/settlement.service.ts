import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Company } from 'src/company/company.entity';
import { Order, OrderDirectionEnum } from 'src/orders/order.entity';
import { RolesEnum } from 'src/roles/roles.entity';
import { MTUEntity } from 'src/timeframes/entities/mtu.entity';
import { Between, LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
import { SettlementResults } from './settlement.results.entity';

interface CompanySettlement {
  company: Company;
  totalQuantityBuy: number;
  totalQuantitySell: number;
  totalAmount: number;
}

@Injectable()
export class SettlementService {
  logger: Logger;
  constructor(
    @InjectRepository(Order)
    private orderRepo: Repository<Order>,
    @InjectRepository(MTUEntity)
    private mtuRepo: Repository<MTUEntity>,
    @InjectRepository(SettlementResults)
    private settlementResultsRepo: Repository<SettlementResults>,
  ) {
    this.logger = new Logger(SettlementService.name);
  }

  async getUsersSettlementResults(cmp_id: number) {
    this.logger.log(`getUsersSettlementResults(cmp_id:${cmp_id})`);

    //todo: this need to change.
    //todo: this means that we have to get results for each day that has generated an mtu
    // Calculate date range: yesterday to 120 days ago
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const results: SettlementResults[] = [];
    const referenceDays: string[] = [];

    for (let i = 1; i <= 120; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      referenceDays.push(d.toISOString());
    }

    // Fetch all results for this company in the date range
    const settlements = await this.settlementResultsRepo.find({
      where: {
        company: { cmp_id },
        stlrs_reference_day: MoreThanOrEqual(
          referenceDays[referenceDays.length - 1],
        ),
      },
      relations: { company: true },
      order: { stlrs_reference_day: 'DESC' },
    });

    // Map settlements by reference day for quick lookup
    const settlementsMap = new Map(
      settlements.map((s) => [
        new Date(s.stlrs_reference_day).toISOString().slice(0, 10),
        s,
      ]),
    );

    // Get company entity for zero results
    let company = settlements[0]?.company;
    if (!company) {
      // fallback: fetch company if not found in settlements
      company = await this.settlementResultsRepo.manager.findOne(Company, {
        where: { cmp_id },
      });
    }

    // Build results for each day
    for (const refDay of referenceDays) {
      const dayKey = refDay.slice(0, 10);
      const settlement = settlementsMap.get(dayKey);
      if (settlement) {
        results.push(settlement);
      } else {
        const zeroResult = new SettlementResults();
        zeroResult.stlrs_reference_day = refDay;
        zeroResult.stlrs_quantity_buy = 0;
        zeroResult.stlrs_quantity_sell = 0;
        zeroResult.stlrs_total_daily_amount = 0;
        zeroResult.company = company;
        results.push(zeroResult);
      }
    }

    return results;
  }

  async getAllSettlementResults() {
    this.logger.log('getAllSettlementResults()');

    // Calculate date range: yesterday to 120 days ago
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const referenceDays: string[] = [];

    for (let i = 1; i <= 120; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      referenceDays.push(d.toISOString());
    }

    // Get all non-admin companies (exclude OPERATOR role which is admin)
    const companies = await this.settlementResultsRepo.manager.find(Company, {
      relations: { cmp_role: true },
      where: {
        cmp_status: 'ACTIVE', // Only active companies
      },
    });

    const nonAdminCompanies = companies.filter(
      (company) => company.cmp_role?.rl_name !== RolesEnum.OPERATOR,
    );

    // Error handling if no companies found
    if (nonAdminCompanies.length === 0) {
      this.logger.warn('No non-admin companies found');
      return [];
    }

    // Fetch all existing settlements for all companies in the date range
    const settlements = await this.settlementResultsRepo.find({
      where: {
        stlrs_reference_day: MoreThanOrEqual(
          referenceDays[referenceDays.length - 1],
        ),
      },
      relations: { company: true },
      order: { stlrs_reference_day: 'DESC' },
    });

    // Create a map for quick lookup: companyId_referenceDay -> settlement
    const settlementsMap = new Map<string, SettlementResults>();
    settlements.forEach((settlement) => {
      const dayKey = new Date(settlement.stlrs_reference_day)
        .toISOString()
        .slice(0, 10);
      const key = `${settlement.company.cmp_id}_${dayKey}`;
      settlementsMap.set(key, settlement);
    });

    // Build structured results grouped by company
    const result = nonAdminCompanies.map((company) => {
      const settlementResults = referenceDays.map((refDay) => {
        const dayKey = refDay.slice(0, 10);
        const lookupKey = `${company.cmp_id}_${dayKey}`;
        const settlement = settlementsMap.get(lookupKey);

        if (settlement) {
          return {
            stlrs_reference_day: settlement.stlrs_reference_day,
            stlrs_quantity_buy: settlement.stlrs_quantity_buy,
            stlrs_quantity_sell: settlement.stlrs_quantity_sell,
            stlrs_total_daily_amount: settlement.stlrs_total_daily_amount,
            company: { cmp_id: company.cmp_id },
          };
        } else {
          return {
            stlrs_reference_day: refDay,
            stlrs_quantity_buy: 0,
            stlrs_quantity_sell: 0,
            stlrs_total_daily_amount: 0,
          };
        }
      });

      return {
        settlement_results: settlementResults,
        ...company,
      };
    });

    return result;
  }

  async calculateDailySettlement(
    targetDate?: Date,
  ): Promise<SettlementResults[]> {
    try {
      const { startDate, endDate } = this._getDateRange(targetDate);

      this.logger.log(`Calculating settlement for ${startDate.toDateString()}`);

      const orders = await this._getOrdersForDateRange(startDate, endDate);

      if (orders.length === 0) {
        this.logger.warn(`No orders found for ${startDate.toDateString()}`);
        return [];
      }

      const companySettlements = this._calculateCompanySettlements(orders);
      const settlementResults = this._createSettlementResults(
        companySettlements,
        startDate,
      );

      const savedResults = await this._saveSettlementResults(settlementResults);

      this.logger.log(
        `Successfully created ${savedResults.length} settlement results for ${startDate.toDateString()}`,
      );

      return savedResults;
    } catch (error) {
      this.logger.error(
        `Failed to calculate daily settlement: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Calculate settlement for a specific date (convenience method)
   * @param dateString Date in YYYY-MM-DD format
   */
  async calculateSettlementForDate(
    dateString: string,
  ): Promise<SettlementResults[]> {
    const targetDate = new Date(dateString);
    if (isNaN(targetDate.getTime())) {
      throw new Error(
        `Invalid date format: ${dateString}. Expected YYYY-MM-DD format.`,
      );
    }

    // Add one day to get the settlement for the previous day
    targetDate.setDate(targetDate.getDate() + 1);
    return this.calculateDailySettlement(targetDate);
  }

  private _getDateRange(targetDate?: Date): { startDate: Date; endDate: Date } {
    const referenceDate = targetDate || new Date();

    const startDate = new Date(referenceDate);
    startDate.setDate(startDate.getDate() - 1);
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(referenceDate);
    endDate.setHours(0, 0, 0, 0);

    return { startDate, endDate };
  }

  private async _getOrdersForDateRange(
    startDate: Date,
    endDate: Date,
  ): Promise<Order[]> {
    const mtus = await this.mtuRepo.find({
      where: {
        mtu_from: MoreThanOrEqual(startDate.toISOString()),
        mtu_to: LessThanOrEqual(endDate.toISOString()),
      },
      relations: {
        orders: {
          ord_company: true,
          ord_mtu: true,
          ord_portfolio: true,
          ord_node: true,
        },
      },
      order: { mtu_id: 'ASC' },
    });

    return mtus.flatMap((mtu) => mtu.orders);
  }

  private _calculateCompanySettlements(
    orders: Order[],
  ): Map<number, CompanySettlement> {
    const settlements = new Map<number, CompanySettlement>();

    for (const order of orders) {
      const companyId = order.ord_company.cmp_id;

      if (!settlements.has(companyId)) {
        settlements.set(companyId, {
          company: order.ord_company,
          totalQuantityBuy: 0,
          totalQuantitySell: 0,
          totalAmount: 0,
        });
      }

      this._updateCompanySettlement(settlements.get(companyId)!, order);
    }

    return settlements;
  }

  private _updateCompanySettlement(
    settlement: CompanySettlement,
    order: Order,
  ): void {
    //todo: Change wellfare  -> settlement_amount
    const quantity = Number(order.ord_clearing_quantity);
    const price = Number(order.ord_clearing_price);
    const amount =
      order.ord_direction === OrderDirectionEnum.BUY
        ? -price * quantity
        : price * quantity;

    // Validate numerical values
    if (isNaN(quantity) || isNaN(price)) {
      this.logger.warn(
        `Invalid numerical values in order ${order.ord_id}: quantity=${order.ord_clearing_quantity}, price=${order.ord_clearing_price}`,
      );
      return;
    }

    if (order.ord_direction === OrderDirectionEnum.BUY) {
      settlement.totalQuantityBuy = this._roundToTwoDecimals(
        settlement.totalQuantityBuy + quantity,
      );
    } else if (order.ord_direction === OrderDirectionEnum.SELL) {
      settlement.totalQuantitySell = this._roundToTwoDecimals(
        settlement.totalQuantitySell + quantity,
      );
    } else {
      this.logger.warn(
        `Unknown order direction ${order.ord_direction} for order ${order.ord_id}`,
      );
      return;
    }

    settlement.totalAmount = this._roundToTwoDecimals(
      settlement.totalAmount + Math.abs(amount),
    );
  }

  private _createSettlementResults(
    companySettlements: Map<number, CompanySettlement>,
    referenceDate: Date,
  ): SettlementResults[] {
    const results: SettlementResults[] = [];

    for (const [companyId, settlement] of companySettlements.entries()) {
      const settlementResult = new SettlementResults();
      settlementResult.stlrs_reference_day = referenceDate.toISOString();
      settlementResult.stlrs_quantity_buy = settlement.totalQuantityBuy;
      settlementResult.stlrs_quantity_sell = settlement.totalQuantitySell;
      settlementResult.stlrs_total_daily_amount = settlement.totalAmount;
      settlementResult.company = settlement.company;

      results.push(settlementResult);
    }

    return results;
  }

  private async _saveSettlementResults(
    results: SettlementResults[],
  ): Promise<SettlementResults[]> {
    return await this.settlementResultsRepo.save(results);
  }

  private _roundToTwoDecimals(value: number): number {
    return Number(value.toFixed(2));
  }

  async getCompanyOrdersAndSettlement(cmp_id: number, dateString: string) {
    this.logger.log(
      `getCompanyOrdersAndSettlement(cmp_id:${cmp_id}, date:${dateString})`,
    );

    // Parse and validate date (format: DD-MM-YYYY)
    const targetDate = this._parseDateString(dateString);
    if (!targetDate) {
      throw new BadRequestException(
        `Invalid date format: ${dateString}. Expected DD-MM-YYYY format.`,
      );
    }

    // Set up date range for the target day
    const startDate = new Date(targetDate);
    startDate.setUTCHours(0, 0, 0, 0);

    const endDate = new Date(targetDate);
    endDate.setUTCDate(endDate.getUTCDate() + 1);
    endDate.setUTCHours(0, 0, 0, 0);

    // Get orders for the specific company and date
    const orders = await this._getOrdersForCompanyAndDate(
      cmp_id,
      startDate,
      endDate,
    );

    // Get settlement results for the specific company and date
    const settlementResults = await this.settlementResultsRepo.findOne({
      where: {
        company: { cmp_id },
        stlrs_reference_day: Between(
          startDate.toISOString(),
          endDate.toISOString(),
        ),
      },
      relations: { company: true },
    });

    // If no settlement results found, create a zero result
    let settlement = settlementResults;
    if (!settlement) {
      const company = await this.settlementResultsRepo.manager.findOne(
        Company,
        {
          where: { cmp_id },
        },
      );

      if (!company) {
        throw new BadRequestException(`Company with ID ${cmp_id} not found`);
      }

      settlement = new SettlementResults();
      settlement.stlrs_reference_day = startDate.toISOString();
      settlement.stlrs_quantity_buy = 0;
      settlement.stlrs_quantity_sell = 0;
      settlement.stlrs_total_daily_amount = 0;
      settlement.company = company;
    }

    return {
      date: dateString,
      company_id: cmp_id,
      settlement_results: {
        stlrs_reference_day: settlement.stlrs_reference_day,
        stlrs_quantity_buy: settlement.stlrs_quantity_buy,
        stlrs_quantity_sell: settlement.stlrs_quantity_sell,
        stlrs_total_daily_amount: settlement.stlrs_total_daily_amount,
      },
      orders: orders.map((order) => ({
        ord_id: order.ord_id,
        ord_name: order.ord_name,
        ord_direction: order.ord_direction,
        ord_status: order.ord_status,
        ord_product_type: order.ord_product_type,
        ord_price_quantity_pairs: order.ord_price_quantity_pairs,
        ord_clearing_price: order.ord_clearing_price,
        ord_clearing_quantity: order.ord_clearing_quantity,
        ord_clearing_welfare: order.ord_clearing_welfare,
        ord_date_created: order.ord_date_created,
        mtu: order.ord_mtu
          ? {
              mtu_id: order.ord_mtu.mtu_id,
              mtu_from: order.ord_mtu.mtu_from,
              mtu_to: order.ord_mtu.mtu_to,
            }
          : null,
        portfolio: order.ord_portfolio
          ? {
              prtf_id: order.ord_portfolio.prtf_id,
              prtf_name: order.ord_portfolio.prtf_name,
            }
          : null,
        node: order.ord_node
          ? {
              nd_id: order.ord_node.nd_id,
              nd_name: order.ord_node.nd_name,
            }
          : null,
      })),
      company: settlement.company,
    };
  }

  private _parseDateString(dateString: string): Date | null {
    // Expected format: DD-MM-YYYY
    const dateRegex = /^(\d{2})-(\d{2})-(\d{4})$/;
    const match = dateString.match(dateRegex);

    if (!match) {
      return null;
    }

    const [, day, month, year] = match;

    // Use UTC to avoid timezone issues
    const date = new Date(
      Date.UTC(parseInt(year), parseInt(month) - 1, parseInt(day)),
    );

    // Validate that the date is valid
    if (isNaN(date.getTime())) {
      return null;
    }

    // Check if the parsed date matches the input (handles invalid dates like 31-02-2025)
    // Use UTC methods for validation to stay consistent
    if (
      date.getUTCDate() !== parseInt(day) ||
      date.getUTCMonth() !== parseInt(month) - 1 ||
      date.getUTCFullYear() !== parseInt(year)
    ) {
      return null;
    }
    return date;
  }

  private async _getOrdersForCompanyAndDate(
    cmp_id: number,
    startDate: Date,
    endDate: Date,
  ): Promise<Order[]> {
    // Get MTUs for the date range
    const mtus = await this.mtuRepo.find({
      where: {
        mtu_from: MoreThanOrEqual(startDate.toISOString()),
        mtu_to: LessThanOrEqual(endDate.toISOString()),
      },
      relations: {
        orders: {
          ord_company: true,
          ord_portfolio: true,
          ord_node: true,
        },
      },
    });

    // Filter orders for the specific company
    const orders = mtus.flatMap((mtu) =>
      mtu.orders
        .filter((order) => order.ord_company.cmp_id === cmp_id)
        .map((order) => ({ ...order, ord_mtu: mtu })),
    );

    return orders;
  }
}
