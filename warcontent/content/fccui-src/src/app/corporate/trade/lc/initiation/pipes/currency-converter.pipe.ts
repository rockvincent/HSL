
import { FccGlobalConstant } from './../../../../../common/core/fcc-global-constants';
import { Pipe, PipeTransform } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { LcReturnService } from '../services/lc-return.service';
import { TranslateService } from '@ngx-translate/core';
import { FccConstants } from './../../../../../common/core/fcc-constants';

@Pipe({
  name: 'currencyConverter'
})
export class CurrencyConverterPipe implements PipeTransform {
  formattedValue: any;
  currenciesWithThreeDecimals: any;
  currenciesWithZeroDecimals: any;
  enableamountseparator: boolean;

  constructor(protected currencyPipe: CurrencyPipe, protected lcReturn: LcReturnService,
    protected translate: TranslateService
    ) { }

  transform(value: any, iso: any) {
  let amountConfig = '';
  this.lcReturn.loadDefaultConfiguration().subscribe(response => {
    if (response) {
      this.currenciesWithThreeDecimals = response.currencyDecimalplacesThree;
      this.currenciesWithZeroDecimals = response.currencyDecimalplacesZero;
      this.enableamountseparator = response.enableamountseparator;
    }
  });
    if (!this.currenciesWithThreeDecimals) {
      this.currenciesWithThreeDecimals = sessionStorage.getItem(FccConstants.CURR_WITH_THREE_DECIMALS);
    }
    if (!this.currenciesWithZeroDecimals) {
      this.currenciesWithZeroDecimals = sessionStorage.getItem(FccConstants.CURR_WITH_ZERO_DECIMALS);
    }
    let data = this.lcReturn?.amountConfigMap?.getValue() || '';
    if (data.length === 0) {
      data = JSON.parse(sessionStorage.getItem('amountConfig'));
    }
    if (this.lcReturn.isNonEmptyValue(data) && (data || data[iso])) {
      if (this.lcReturn.isNonEmptyValue(data[iso])) {
        amountConfig = data[iso];
      } else {
        amountConfig = data[FccGlobalConstant.ENTITY_DEFAULT];
      }
    }
    // Multi-language support
    //calling "formatting" method of common services
    return this.formatting(value, iso, amountConfig);
  }

  transformation(value: any, iso: any) {
    let amountConfig = '';
    const amount = parseFloat(value.toString());
    if (value === "." || amount === 0) {
      value = '' ;
    }
    if (!this.currenciesWithThreeDecimals) {
      this.currenciesWithThreeDecimals = sessionStorage.getItem(FccConstants.CURR_WITH_THREE_DECIMALS);
    }
    if (!this.currenciesWithZeroDecimals) {
      this.currenciesWithZeroDecimals = sessionStorage.getItem(FccConstants.CURR_WITH_ZERO_DECIMALS);
    }
      let data = this.lcReturn.amountConfigMap.getValue();
      if (data.length === 0) {
        data = JSON.parse(sessionStorage.getItem('amountConfig'));
      }
      if (data || data[iso]){
        if (this.lcReturn.isNonEmptyValue(data[iso])) {
          amountConfig = data[iso];
        } else {
          amountConfig = data[FccGlobalConstant.ENTITY_DEFAULT];
        }
      }
      // Multi-language support
      // calling "formatting" method of common services
      return this.formatting(value, iso, amountConfig);
      }

      /**
       * Formats a given value based on the provided ISO currency code and amount configuration.
       *
       * @param value - The value to be formatted.
       * @param iso - The ISO currency code.
       * @param amountConfig - The configuration for the amount, determining if special formatting is needed.
       * @returns The formatted value as a string.
       *
       * The function performs the following steps:
       * 1. Determines the number of decimal places based on the currency.
       * 2. Checks if the decimal part of the value exceeds the allowed decimal places and adjusts if necessary.
       * 3. Formats the value based on the locale and amount configuration.
       *
       * The function supports different locales and handles special cases for currencies with zero or three decimal places.
       */
      formatting(value: any, iso: any, amountConfig: any){
        const isAmountConfigured = amountConfig === '2' ? true : false;
        let decimalFraction;
        if (value != "" && this.currenciesWithThreeDecimals && this.currenciesWithThreeDecimals.indexOf(iso) > -1) {
          decimalFraction = FccGlobalConstant.LENGTH_3;
        } else if (value != "" && this.currenciesWithZeroDecimals && this.currenciesWithZeroDecimals.indexOf(iso) > -1) {
          decimalFraction = FccGlobalConstant.LENGTH_0;
        } else if(value != "") {
          decimalFraction = FccGlobalConstant.LENGTH_2;
        }
        const decimalValue = value?.split(FccGlobalConstant.DOT)[1];
        if (decimalValue?.length > decimalFraction && this.translate.instant(FccGlobalConstant.GROUP_SEPERATOR) !== FccGlobalConstant.DOT) {
          if (decimalValue.length === decimalFraction + 1 && decimalValue.endsWith('0')) {
            value = value.slice(0, -1);
          } else {
            return value;
          }
        }
        let language = localStorage.getItem('language');
        let formattedValue;
        if (!(this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR) === FccGlobalConstant.DOT 
        && this.translate.instant(FccGlobalConstant.GROUP_SEPERATOR) === FccGlobalConstant.COMMA)) {
          if (isAmountConfigured && decimalFraction !== undefined && decimalFraction !== null) {
            formattedValue = this.amountFormatting(value, decimalFraction, FccGlobalConstant.INDIAN_LOCALE);
            } else if(decimalFraction !== undefined && decimalFraction !== null) {
            formattedValue = this.amountFormatting(value, decimalFraction, FccGlobalConstant.DEFAULT_LOCALE);
            }
            return formattedValue;
        } else{
            language = 'en';
          }
          if (isAmountConfigured && decimalFraction !== undefined && decimalFraction !== null && value != undefined) {
            formattedValue = this.groupSeperatorFormatting(value, decimalFraction, FccGlobalConstant.INDIAN_LOCALE);
            return formattedValue;
          } else if(decimalFraction !== undefined && decimalFraction !== null && value != undefined) {
            formattedValue = this.groupSeperatorFormatting(value, decimalFraction, FccGlobalConstant.DEFAULT_LOCALE);
            return formattedValue;
          }
          return value;
      }
      amountFormatting(amount: any, decimalFraction: any, locale: any) {
        let formattedAmountValue = amount;
        const lang = localStorage.getItem('language');
        if(amount) {
        formattedAmountValue = Intl.NumberFormat(locale, {
          minimumFractionDigits: decimalFraction,
          maximumFractionDigits: decimalFraction,
        }).format((amount.replaceAll(this.translate.instant(FccGlobalConstant.GROUP_SEPERATOR), FccGlobalConstant.EMPTY_STRING)
        .replaceAll(this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR), FccGlobalConstant.DOT)
        .replaceAll(/٬/g,FccGlobalConstant.EMPTY_STRING)));
        if (this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR) === FccGlobalConstant.COMMA 
           && this.translate.instant(FccGlobalConstant.GROUP_SEPERATOR) === FccGlobalConstant.DOT && lang === FccGlobalConstant.LANGUAGE_EN
           && this.enableamountseparator
          ) {
            formattedAmountValue = formattedAmountValue.replaceAll(",", "TEMP_COMMA");
            formattedAmountValue = formattedAmountValue.replaceAll(".", ",");
            formattedAmountValue = formattedAmountValue.replaceAll("TEMP_COMMA", ".");
        } else {
            formattedAmountValue = formattedAmountValue.replaceAll(FccGlobalConstant.COMMA, 
            this.translate.instant(FccGlobalConstant.GROUP_SEPERATOR))
            .replaceAll(FccGlobalConstant.DOT, this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR));
        }
      }   
        return formattedAmountValue;
      }
      groupSeperatorFormatting(amount: any, decimalFraction: any, locale: any) {
        const formattedValue = Intl.NumberFormat(locale, {
          minimumFractionDigits: decimalFraction,
          maximumFractionDigits: decimalFraction,
        }).format((amount.replaceAll(this.translate.instant(FccGlobalConstant.GROUP_SEPERATOR), FccGlobalConstant.EMPTY_STRING)));
        
        return formattedValue;
      }

     
    }


