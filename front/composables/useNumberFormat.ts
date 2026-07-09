// Composable for number formatting utilities

export const useNumberFormat = () => {
  /**
   * Format numbers to European format (37.400,20)
   * @param number - The number to format (can be string, number, or null/undefined)
   * @param options - Optional formatting options
   * @returns Formatted number string or empty string if invalid
   */
  const formatNumber = (
    number: string | number | null | undefined,
    options?: {
      minimumFractionDigits?: number;
      maximumFractionDigits?: number;
      locale?: string;
    }
  ): string => {
    if (number === null || number === undefined || number === '') return '';

    const num = parseFloat(String(number));
    if (isNaN(num)) return String(number);

    const defaultOptions = {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
      locale: 'de-DE', // European format: dots for thousands, comma for decimals
      ...options,
    };

    return num.toLocaleString(defaultOptions.locale, {
      minimumFractionDigits: defaultOptions.minimumFractionDigits,
      maximumFractionDigits: defaultOptions.maximumFractionDigits,
    });
  };

  /**
   * Format currency numbers with currency symbol
   * @param number - The number to format
   * @param currency - Currency code (default: 'EUR')
   * @param locale - Locale for formatting (default: 'de-DE')
   * @returns Formatted currency string
   */
  const formatCurrency = (
    number: string | number | null | undefined,
    currency: string = 'EUR',
    locale: string = 'de-DE'
  ): string => {
    if (number === null || number === undefined || number === '') return '';

    const num = parseFloat(String(number));
    if (isNaN(num)) return String(number);

    return num.toLocaleString(locale, {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  /**
   * Format numbers for display with units (e.g., KWh, MW)
   * @param number - The number to format
   * @param unit - The unit to append
   * @param options - Optional formatting options
   * @returns Formatted number with unit
   */
  const formatNumberWithUnit = (
    number: string | number | null | undefined,
    unit: string,
    options?: {
      minimumFractionDigits?: number;
      maximumFractionDigits?: number;
      locale?: string;
    }
  ): string => {
    const formatted = formatNumber(number, options);
    return formatted ? `${formatted} ${unit}` : '';
  };

  return {
    formatNumber,
    formatCurrency,
    formatNumberWithUnit,
  };
};
