import { getCurrencySymbol } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { FccGlobalConstant } from '../core/fcc-global-constants';
import { FccGlobalConstantService } from '../core/fcc-global-constant.service';
import { FCCBase } from '../../base/model/fcc-base';
import { CurrencyConverterPipe } from '../../corporate/trade/lc/initiation/pipes/currency-converter.pipe';

@Injectable({ providedIn: 'root' })
export class AmountService extends FCCBase {
  public amountAlreadyExists = false;
  public invalidFXamount: boolean = false;
  constructor(
    protected http: HttpClient, public fccGlobalConstantService: FccGlobalConstantService,
    public translate: TranslateService,
    protected currencyConverterPipe: CurrencyConverterPipe,
  ) {
    super();
  }
  isnonEMptyString(fieldValue: any) {
    return (fieldValue !== undefined && fieldValue !== null && fieldValue !== '' );
  }

  isNonEmptyValue(fieldValue: any) {
    return (fieldValue !== undefined && fieldValue !== null);
  }

  getCurrencySymbol(curCode: string, amt: string): string {
    const currSymbol = getCurrencySymbol(curCode, 'narrow');
    return curCode !== currSymbol ? `${currSymbol} ${amt}` : `${amt}`;
  }

  isValidDecimalLength(form: any, controlName: any, fromAmount: any, fromCurrency: any, requiredLength: any,
    partType: any, seprator: any){
            const amountParts = fromAmount.split(seprator);
      if (partType === FccGlobalConstant.LENGTH_1 && this.isNonEmptyValue(amountParts) &&
          amountParts[0].length <= requiredLength) {
          return true;
      }
      if (partType === FccGlobalConstant.LENGTH_1 && this.isNonEmptyValue(amountParts) &&
          amountParts[0].length > requiredLength) {
          form.get(controlName).setErrors({ amountMaxLengthRangeReached: { currency: fromCurrency } });
          return false;
      }
      if(partType === FccGlobalConstant.LENGTH_2 && amountParts.length === 1){
        return true;
      }
      if(partType === FccGlobalConstant.LENGTH_2 && amountParts.length > 1 && amountParts[1].length <= requiredLength){
        return true;
      }
      else if (partType === FccGlobalConstant.LENGTH_2 && this.isNonEmptyValue(amountParts) &&
          amountParts.length > 1 && amountParts[1].length === requiredLength) {
          return true;
      }
      let allowedDecimalPointText = '';
      if(requiredLength === FccGlobalConstant.LENGTH_2){
        allowedDecimalPointText = `${this.translate.instant('two')}`;
      }
      if(requiredLength === FccGlobalConstant.LENGTH_3){
        allowedDecimalPointText = `${this.translate.instant('three')}`;
      }
      if(partType === FccGlobalConstant.LENGTH_2 && amountParts.length > 1 && amountParts[1].length > requiredLength){
        form.get(controlName).setErrors({ decimalLengthRangeReached:
          {
            currency: fromCurrency,
            decimalPoint: requiredLength,
            allowedDecimalPoint:allowedDecimalPointText.toLowerCase()
          } } );
        return false;
      }
      else {
          return false;
      }
  }

  getRegexBasedOnlanguage() {
    const regexAmount = `${this.translate.instant('amountregex')}`;
    return regexAmount;
  }

  isDecimalPresentInAmount(fromAmount: any, seprator: any){
    if (fromAmount.indexOf(seprator) > -1) {
        return true;
    }
    return false;
  }

  // Multi-language support
  replaceCurrency(amount: any) {
    const lang = localStorage.getItem('language');
    amount = String(amount);
    if (amount && amount !== null && amount !== undefined && amount?.trim().length !== 0){
      if(this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR) === FccGlobalConstant.COMMA 
        && this.translate.instant(FccGlobalConstant.GROUP_SEPERATOR) === FccGlobalConstant.BLANK_SPACE_STRING) {
          let updateAmount = amount?.replaceAll(this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR), FccGlobalConstant.DOT);
          updateAmount = updateAmount?.replaceAll(this.translate.instant(FccGlobalConstant.GROUP_SEPERATOR), 
                                                  FccGlobalConstant.EMPTY_STRING);
          if((updateAmount.match(/[^0-9.]/g)) !== null){
            updateAmount = updateAmount?.replaceAll(/[^0-9.]/g, FccGlobalConstant.EMPTY_STRING);
          }
          return updateAmount?.replaceAll(/[^0-9. ]/g, FccGlobalConstant.EMPTY_STRING);
      } else if (this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR) === FccGlobalConstant.ARABIC_DECIMAL_SEPERATOR 
      && this.translate.instant(FccGlobalConstant.GROUP_SEPERATOR) === FccGlobalConstant.ARABIC_GROUP_SEPERATOR) {
          const updateAmount = amount?.replaceAll(this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR), FccGlobalConstant.DOT);
          amount = updateAmount?.replaceAll(this.translate.instant(FccGlobalConstant.GROUP_SEPERATOR), FccGlobalConstant.COMMA);
          if((amount.match(/[^0-9.]/g)) !== null){
            return amount?.replaceAll(/[^0-9.]/g, FccGlobalConstant.EMPTY_STRING);
          } else {
            return amount?.replaceAll(/,/g, FccGlobalConstant.EMPTY_STRING);
          }
      } else if (this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR) === FccGlobalConstant.DOT 
      && this.translate.instant(FccGlobalConstant.GROUP_SEPERATOR) === FccGlobalConstant.COMMA) {
        return amount.replaceAll(/[^0-9.]/g, FccGlobalConstant.EMPTY_STRING);
      } else {
        return amount?.replaceAll(/[^0-9.]/g, FccGlobalConstant.EMPTY_STRING);
      }
    }
    return '';
  }
  // Multi-language support
  replaceCurrencyWithNegative(amount: any) {
    const lang = localStorage.getItem('language');
    amount = String(amount);
    if (amount && amount !== null && amount !== undefined && amount?.trim().length !== 0){
      if(this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR) === FccGlobalConstant.COMMA 
        && this.translate.instant(FccGlobalConstant.GROUP_SEPERATOR) === FccGlobalConstant.BLANK_SPACE_STRING) {
          let updateAmount = amount?.replaceAll(this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR), FccGlobalConstant.DOT);
          updateAmount = updateAmount?.replaceAll(this.translate.instant(FccGlobalConstant.GROUP_SEPERATOR), 
                                                  FccGlobalConstant.EMPTY_STRING);
          if((updateAmount.match(/[^0-9.]/g)) !== null){
            updateAmount = updateAmount?.replaceAll(/[^0-9.]/g, FccGlobalConstant.EMPTY_STRING);
          }
          return updateAmount?.replaceAll(/[^0-9.-]/g, FccGlobalConstant.EMPTY_STRING);
      } else if (this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR) === FccGlobalConstant.ARABIC_DECIMAL_SEPERATOR 
      && this.translate.instant(FccGlobalConstant.GROUP_SEPERATOR) === FccGlobalConstant.ARABIC_GROUP_SEPERATOR) {
          const updateAmount = amount.replaceAll(this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR), FccGlobalConstant.DOT);
          amount = updateAmount.replaceAll(this.translate.instant(FccGlobalConstant.GROUP_SEPERATOR), FccGlobalConstant.COMMA);
          if((amount.match(/[^0-9.]/g)) !== null){
            return amount?.replaceAll(/[^0-9.]/g, FccGlobalConstant.EMPTY_STRING);
          } else {
            return amount?.replaceAll(/,/g, FccGlobalConstant.EMPTY_STRING);
          }
      } else if (this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR) === FccGlobalConstant.DOT 
      && this.translate.instant(FccGlobalConstant.GROUP_SEPERATOR) === FccGlobalConstant.COMMA) {
        return amount?.replaceAll(/[^0-9.]/g, FccGlobalConstant.EMPTY_STRING);
      } else if (this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR) === FccGlobalConstant.COMMA 
      && this.translate.instant(FccGlobalConstant.GROUP_SEPERATOR) === FccGlobalConstant.DOT) {
        return amount.replaceAll(/[^0-9,]/g, FccGlobalConstant.EMPTY_STRING);
      } else {
        return amount?.replaceAll(/[^0-9.]/g, FccGlobalConstant.EMPTY_STRING);
      }
    }
    return '';
  }

  currencyReplace(amount: any) {
    const lang = localStorage.getItem('language');
    if(this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR) === FccGlobalConstant.COMMA 
    && this.translate.instant(FccGlobalConstant.GROUP_SEPERATOR) === FccGlobalConstant.BLANK_SPACE_STRING) {
      if (amount !== null && amount !== undefined && amount.match(/[^0-9.,]/g) !== null) {
        return '';
      }
      else {
        amount = amount.replaceAll(this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR), FccGlobalConstant.DOT);
        return amount;
      }
    } else if(this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR) === FccGlobalConstant.ARABIC_DECIMAL_SEPERATOR 
    && this.translate.instant(FccGlobalConstant.GROUP_SEPERATOR) === FccGlobalConstant.ARABIC_GROUP_SEPERATOR) {
      if (amount !== null && amount !== undefined && amount.match(/[^0-9.,٫٬]/g) !== null) {
        return '';
      }
      else {
        amount = amount.replace(/,/g, FccGlobalConstant.DOT);
        amount = amount.replaceAll(FccGlobalConstant.ARABIC_DECIMAL_SEPERATOR, FccGlobalConstant.DOT);
        amount = amount.replaceAll(FccGlobalConstant.ARABIC_GROUP_SEPERATOR, FccGlobalConstant.DOT);
        return amount;
      }
    } else if (amount !== null && amount !== undefined && amount.match(/[^0-9.]/g) !== null) {
      return '';
    }
    return amount;
  }

 removeAmountFormatting(value: any) {
  const language = localStorage.getItem('language');
   const amt = value?.replaceAll(this.translate.instant(FccGlobalConstant.GROUP_SEPERATOR), FccGlobalConstant.EMPTY_STRING)
   .replaceAll(this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR), FccGlobalConstant.DOT);
    return amt;
}

 realAmount(currencySymbolDisplayEnabled: any, totalAmtInFormat: any,
  baseCurrencyUserLimitCurrency: any) {
  let totalAmtNumber: any;
    if (currencySymbolDisplayEnabled) {
      totalAmtNumber = this.getCurrencySymbol(baseCurrencyUserLimitCurrency,
        totalAmtInFormat.split(this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR))[0]) 
        + this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR);
    } else {
      totalAmtNumber = totalAmtInFormat.split(this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR))[0] 
      + this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR);
    }
  return totalAmtNumber;
}


replaceNumberToFloatStringPerLang(numValue){
  let numStr = numValue.toString();
  const language = localStorage.getItem('language');
  if(this.isnonEMptyString(numValue)){
      numStr = numStr.replaceAll(FccGlobalConstant.DOT, this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR));
  }
  return numStr;
}

isValidAmountValue(form: any, controlName: any, fromAmount: any, fromCurrency: any, currencyDecimalplacesZero: any,
  currencyDecimalplacesThree: any){
  this.removeValidators(form, [controlName]);
  
  // Check for the amount field value
  if(this.isnonEMptyString(fromAmount)) {
    const seprator = `${this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR)}`;
    const groupSeprator = `${this.translate.instant(FccGlobalConstant.GROUP_SEPERATOR)}`;
    const regexValue = this.getRegexBasedOnlanguage();
    
    // Remove group separator from amount field before starting validation
    fromAmount = fromAmount.split(groupSeprator).join(''); 

    if (this.isNonEmptyValue(fromAmount.match(regexValue))) {
      if(this.invalidFXamount){
        form.get(controlName).setErrors({ invalidFXamount: true });
        return false;
      }
      if (this.isnonEMptyString(fromCurrency)) {
          if (currencyDecimalplacesThree.includes(fromCurrency)) {
              if (this.isValidDecimalLength(form, controlName, fromAmount, fromCurrency, FccGlobalConstant.LENGTH_3,
                FccGlobalConstant.LENGTH_2, seprator) &&
                  this.isValidDecimalLength(form, controlName, fromAmount, fromCurrency, FccGlobalConstant.LENGTH_11,
                    FccGlobalConstant.LENGTH_1, seprator)) {
                  return true;
              }
              else {
                  return false;
              }
          }
          else if (currencyDecimalplacesZero.includes(fromCurrency) &&
              fromAmount.length <= FccGlobalConstant.LENGTH_15) {
              if (this.isValidDecimalLength(form, controlName, fromAmount, fromCurrency, FccGlobalConstant.LENGTH_0,
                FccGlobalConstant.LENGTH_2, seprator)) {
                  return true;
              }
              else {
                  return false;
              }
          }
          else if (this.isValidDecimalLength(form, controlName, fromAmount, fromCurrency, FccGlobalConstant.LENGTH_2,
            FccGlobalConstant.LENGTH_2, seprator) &&
              this.isValidDecimalLength(form, controlName, fromAmount, fromCurrency, FccGlobalConstant.LENGTH_12,
                FccGlobalConstant.LENGTH_1, seprator)) {
              return true;
          }
          else {
              if (!this.isDecimalPresentInAmount(fromAmount, seprator) &&
                  this.isValidDecimalLength(form, controlName, fromAmount, fromCurrency, FccGlobalConstant.LENGTH_12,
                    FccGlobalConstant.LENGTH_1, seprator)) {
                  return true;
              }
              else if (this.isValidDecimalLength(form, controlName, fromAmount, fromCurrency, FccGlobalConstant.LENGTH_12,
                FccGlobalConstant.LENGTH_1, seprator) &&
                  this.isValidDecimalLength(form, controlName, fromAmount, fromCurrency, FccGlobalConstant.LENGTH_2,
                    FccGlobalConstant.LENGTH_2, seprator)
              ) {
                  return true;
              } else {
                  return false;
              }
          }
      }
    }
    else if ((this.isNonEmptyValue(fromAmount.match("^[0-9\\.,]+$")) ||
    this.isNonEmptyValue(fromAmount.match(regexValue)))) {
      if(seprator === FccGlobalConstant.COMMA 
        && groupSeprator === FccGlobalConstant.BLANK_SPACE_STRING
        && this.amountAlreadyExists){
        const valueupdated = this.replaceCurrency(fromAmount);
        sessionStorage.setItem('decimalValue','null');
        // valueupdated = this.currencyConverterPipe.transform(valueupdated.toString(), fromCurrency);
        form.get(controlName).setValue(valueupdated);
        form.get(controlName).updateValueAndValidity();
        return true;
      }
    }
    else if (!this.isNonEmptyValue(fromAmount.match(regexValue))) {
      form.get(controlName).setErrors({ invalidAmount: true });
      return false;
    } 
  }
  else {
      return true;
  }
}


  getDecimalAmount(amount: any) {
    let decimalAmount= '';
    if (amount.indexOf(this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR)) > -1) {
      decimalAmount = this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR) 
      + amount.split(this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR))[1];
    } 
    return decimalAmount;
  }

  setAmountReplaceReqgex() {
    if (this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR) === FccGlobalConstant.COMMA 
    && this.translate.instant(FccGlobalConstant.GROUP_SEPERATOR) === FccGlobalConstant.BLANK_SPACE_STRING) {
      return /\s/g;
    } else {
      return /[^0-9.]/g;
    }
  }
  
  formatting(value: any, iso: any, amountConfig: any){
    const isAmountConfigured = amountConfig === '2' ? true : false;
    let decimalFraction;
    if (value != "" && (iso === FccGlobalConstant.OMR || iso === FccGlobalConstant.BHD || iso === FccGlobalConstant.TND)) {
      decimalFraction = FccGlobalConstant.LENGTH_3;
    } else if (value != "" && (iso === FccGlobalConstant.JPY || iso === FccGlobalConstant.ADP)) {
      decimalFraction = FccGlobalConstant.LENGTH_0;
    } else if(value != "") {
      decimalFraction = FccGlobalConstant.LENGTH_2;
    }
    let language = localStorage.getItem('language');
    let formattedValue;
    if (!(this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR) === FccGlobalConstant.DOT 
    && this.translate.instant(FccGlobalConstant.GROUP_SEPERATOR) === FccGlobalConstant.COMMA)) {
      if (isAmountConfigured && decimalFraction) {
        formattedValue = this.amountFormatting(value, decimalFraction, FccGlobalConstant.INDIAN_LOCALE);
        } else if(decimalFraction) {
        formattedValue = this.amountFormatting(value, decimalFraction, FccGlobalConstant.DEFAULT_LOCALE);
        }
        return formattedValue;
    } else{
        language = 'en';
      }
      if (isAmountConfigured && decimalFraction) {
        formattedValue = this.groupSeperatorFormatting(value, decimalFraction, FccGlobalConstant.INDIAN_LOCALE);
        return formattedValue;
      } else if(decimalFraction) {
        formattedValue = this.groupSeperatorFormatting(value, decimalFraction, FccGlobalConstant.DEFAULT_LOCALE);
        return formattedValue;
      }
      return value;
  }

  amountFormatting(amount: any, decimalFraction: any, locale: any) {
    let formattedAmountValue = amount; 
    if(amount) {
      formattedAmountValue = Intl.NumberFormat(locale, {
        minimumFractionDigits: decimalFraction,
        maximumFractionDigits: decimalFraction,
      }).format((amount.replaceAll(this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR), FccGlobalConstant.DOT)
      .replaceAll(this.translate.instant(FccGlobalConstant.GROUP_SEPERATOR), 
      FccGlobalConstant.EMPTY_STRING).replaceAll(/٬/g,FccGlobalConstant.EMPTY_STRING)));
      formattedAmountValue = formattedAmountValue.replaceAll(FccGlobalConstant.DOT, 
        this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR))
      .replaceAll(this.translate.instant(FccGlobalConstant.GROUP_SEPERATOR), FccGlobalConstant.EMPTY_STRING);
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


// Multi-language support
//collating old methods which had hardcoding for amount validation
//hardcoded
  formattingHardcoding(value: any, iso: any, amountConfig: any){
    const isAmountConfigured = amountConfig === '2' ? true : false;
      let decimalFraction;
      let formattedValue;
      if (value != "" && (iso === FccGlobalConstant.OMR || iso === FccGlobalConstant.BHD || iso === FccGlobalConstant.TND)) {
        decimalFraction = FccGlobalConstant.LENGTH_3;
      } else if (value != "" && (iso === FccGlobalConstant.JPY || iso === FccGlobalConstant.ADP)) {
        decimalFraction = FccGlobalConstant.LENGTH_0;
      } else if(value != "") {
        decimalFraction = FccGlobalConstant.LENGTH_2;
      }
      let language = localStorage.getItem('language');
      if (language === 'ar') {
        if (isAmountConfigured && decimalFraction) {
          formattedValue = Intl.NumberFormat(FccGlobalConstant.INDIAN_LOCALE, {
            minimumFractionDigits: decimalFraction,
            maximumFractionDigits: decimalFraction,
          }).format((value.replace('٫', '.').replace(/,/g, '').replace(/٬/g,'')));
          return formattedValue.replace('.', '٫');
        } else if(decimalFraction) {
          formattedValue = Intl.NumberFormat(FccGlobalConstant.DEFAULT_LOCALE, {
            minimumFractionDigits: decimalFraction,
            maximumFractionDigits: decimalFraction,
          }).format((value.replace('٫', '.').replace(/,/g, '').replace(/٬/g,'')));
          return formattedValue.replace('.', '٫');
        }
      } else if (language === 'fr') {
        if (isAmountConfigured && decimalFraction) {
          formattedValue = Intl.NumberFormat(FccGlobalConstant.INDIAN_LOCALE, {
            minimumFractionDigits: decimalFraction,
            maximumFractionDigits: decimalFraction,
          }).format((value.replace(/\s/g, '').replace(/,/g, '.')));
          return formattedValue.replaceAll(/,/g, ' ').replace(/\./g, ',');
        } else if(decimalFraction) {
          formattedValue = Intl.NumberFormat(FccGlobalConstant.DEFAULT_LOCALE, {
            minimumFractionDigits: decimalFraction,
            maximumFractionDigits: decimalFraction,
          }).format((value.replace(/\s/g, '').replace(/,/g, '.')));
          return formattedValue.replaceAll(/,/g, ' ').replace(/\./g, ',');
        }
      } else if (language === 'us') {
          language = 'en';
        }
        if (isAmountConfigured && decimalFraction) {
          formattedValue = Intl.NumberFormat(FccGlobalConstant.INDIAN_LOCALE, {
            minimumFractionDigits: decimalFraction,
            maximumFractionDigits: decimalFraction,
          }).format((value.replace(/,/g, '')));
          return formattedValue;
        } else if(decimalFraction) {
          formattedValue = Intl.NumberFormat(FccGlobalConstant.DEFAULT_LOCALE, {
            minimumFractionDigits: decimalFraction,
            maximumFractionDigits: decimalFraction,
          }).format((value.replace(/,/g, '')));
          return formattedValue;
        }
        return value;
  }

  replaceCurrencyHardcoding(amount: any) {
    const lang = localStorage.getItem('language');
    if (amount !== null && amount !== undefined && lang === 'fr') {
          let updateAmount = amount.replace(/,/g, '.');
          updateAmount = updateAmount.replace(/ /g, '');
          if((updateAmount.match(/[^0-9.]/g)) !== null){
            updateAmount = updateAmount.replace(/[^0-9.]/g, '');
          }
          return updateAmount.replace(/[^0-9. ]/g, '');
    } else if (amount !== null && amount !== undefined && lang === FccGlobalConstant.LANGUAGE_AR) {
        const updateAmount = amount.replace(/٫/g, '.');
        amount = updateAmount.replace(/٬/g, ',');
        if((amount.match(/[^0-9.]/g)) !== null){
          return amount.replace(/[^0-9.]/g, '');
        } else {
          return amount.replace(/,/g, '');
        }
    } else if (amount !== null && amount !== undefined) {
        return amount.replace(/[^0-9.]/g, '');
    }
    return '';
  }
  currencyReplaceHardcoding(amount: any) {
    const lang = localStorage.getItem('language');
    if(lang === FccGlobalConstant.LANGUAGE_FR) {
      if (amount !== null && amount !== undefined && amount.match(/[^0-9.,]/g) !== null) {
        return '';
      }
      else {
        amount = amount.replace(/,/g, '.');
        return amount;
      }
    } else if(lang === FccGlobalConstant.LANGUAGE_AR) {
      if (amount !== null && amount !== undefined && amount.match(/[^0-9.,٫٬]/g) !== null) {
        return '';
      }
      else {
        amount = amount.replace(/,/g, '.');
        amount = amount.replace(/٫/g, '.');
        amount = amount.replace(/٬/g, '.');
        return amount;
      }
    } else if (amount !== null && amount !== undefined && amount.match(/[^0-9.]/g) !== null) {
      return '';
    }
    return amount;
  }

  removeAmountFormattingHardcoding(value: any) {
    const language = localStorage.getItem('language');
    let amt: any;
    if (language === 'fr') {
      amt = value.replace(/\s/g, '').replace(',', '.');
      return amt;
    } else if (language === 'ar') {
      amt = value.replace(/,/g, '').replace('٫', '.');
      return amt;
    } else {
      amt = value.replace(/,/g, '');
      return amt;
    }
  }

  realAmountHardcoding(currencySymbolDisplayEnabled: any, totalAmtInFormat: any,
    baseCurrencyUserLimitCurrency: any) {
    const language = localStorage.getItem('language');
    let totalAmtNumber: any;
    if (language === 'fr') {
      if (currencySymbolDisplayEnabled) {
        totalAmtNumber = this.getCurrencySymbol(baseCurrencyUserLimitCurrency,
          totalAmtInFormat.split(',')[0]) + ',';
      } else {
        totalAmtNumber = totalAmtInFormat.split(',')[0] + ',';
      }
    } else if (language === 'ar') {
      if (currencySymbolDisplayEnabled) {
        totalAmtNumber = this.getCurrencySymbol(baseCurrencyUserLimitCurrency,
          totalAmtInFormat.split('٫')[0]) + '٫';
      } else {
        totalAmtNumber = totalAmtInFormat.split('٫')[0] + '٫';
      }
    } else {
      if (currencySymbolDisplayEnabled) {
        totalAmtNumber = this.getCurrencySymbol(baseCurrencyUserLimitCurrency,
          totalAmtInFormat.split('.')[0]) + '.';
      } else {
        totalAmtNumber = totalAmtInFormat.split('.')[0] + '.';
      }
    }
    return totalAmtNumber;
  }

  isValidAmountValueHardcoding(form: any, controlName: any, fromAmount: any, fromCurrency: any, currencyDecimalplacesZero: any,
    currencyDecimalplacesThree: any){
    this.removeValidators(form, [controlName]);
    if (this.isnonEMptyString(fromAmount) && this.isNonEmptyValue(fromAmount.match(this.getRegexBasedOnlanguage()))) {
      const seprator = `${this.translate.instant('decimalSeprator')}`;
      const groupSeprator = `${this.translate.instant('groupSeprator')}`;
      fromAmount = fromAmount.split(groupSeprator).join('');
        if (this.isnonEMptyString(fromCurrency)) {
            if (currencyDecimalplacesThree.includes(fromCurrency)) {
                if (this.isValidDecimalLength(form, controlName, fromAmount, fromCurrency, FccGlobalConstant.LENGTH_3,
                  FccGlobalConstant.LENGTH_2, seprator) &&
                    this.isValidDecimalLength(form, controlName, fromAmount, fromCurrency, FccGlobalConstant.LENGTH_11,
                      FccGlobalConstant.LENGTH_1, seprator)) {
                    return true;
                }
                else {
                    return false;
                }
            }
            else if (currencyDecimalplacesZero.includes(fromCurrency) &&
                fromAmount.length <= FccGlobalConstant.LENGTH_15) {
                if (this.isValidDecimalLength(form, controlName, fromAmount, fromCurrency, FccGlobalConstant.LENGTH_0,
                  FccGlobalConstant.LENGTH_2, seprator)) {
                    return true;
                }
                else {
                    return false;
                }
            }
            else if (this.isValidDecimalLength(form, controlName, fromAmount, fromCurrency, FccGlobalConstant.LENGTH_2,
              FccGlobalConstant.LENGTH_2, seprator) &&
                this.isValidDecimalLength(form, controlName, fromAmount, fromCurrency, FccGlobalConstant.LENGTH_12,
                  FccGlobalConstant.LENGTH_1, seprator)) {
                return true;
            }
            else {
                if (!this.isDecimalPresentInAmount(fromAmount, seprator) &&
                    this.isValidDecimalLength(form, controlName, fromAmount, fromCurrency, FccGlobalConstant.LENGTH_12,
                      FccGlobalConstant.LENGTH_1, seprator)) {
                    return true;
                }
                else if (this.isValidDecimalLength(form, controlName, fromAmount, fromCurrency, FccGlobalConstant.LENGTH_12,
                  FccGlobalConstant.LENGTH_1, seprator) &&
                    this.isValidDecimalLength(form, controlName, fromAmount, fromCurrency, FccGlobalConstant.LENGTH_2,
                      FccGlobalConstant.LENGTH_2, seprator)
                ) {
                    return true;
                } else {
                    return false;
                }
            }
        } else {
          return true;
        }
    }
    else if (this.isnonEMptyString(fromAmount) && (this.isNonEmptyValue(fromAmount.match("^[0-9\\.,]+$")) ||
    this.isNonEmptyValue(fromAmount.match(this.getRegexBasedOnlanguage())))) {
      const lang = localStorage.getItem('language');
      if(lang === 'fr' && this.amountAlreadyExists){
        let valueupdated = this.replaceCurrency(fromAmount);
        sessionStorage.setItem('decimalValue','null');
        valueupdated = this.currencyConverterPipe.transform(valueupdated.toString(), fromCurrency);
        form.get(controlName).setValue(valueupdated);
        form.get(controlName).updateValueAndValidity();
        return true;
      }
    }
    else if (this.isnonEMptyString(fromAmount) && !this.isNonEmptyValue(fromAmount.match(this.getRegexBasedOnlanguage()))) {
        form.get(controlName).setErrors({ invalidAmount: true });
        return false;
    } else {
        return true;
    }
  }

  replaceNumberToFloatStringPerLangHardcoding(numValue){
    let numStr = numValue.toString();
    const language = localStorage.getItem('language');
    if(this.isnonEMptyString(numValue)){
      if (language === 'fr' || language === 'it' || language === 'es') {
        numStr = numStr.replace(".", ",");
      }else if(language === 'ar'){
        numStr = numStr.replace(".", "٫");
      }
    }
    return numStr;
  }

   // hardcoded part equivalant to "getDecimalAmount" method in account-balance.component.ts
   hardcoding(data){
    const language = localStorage.getItem('language');
    let totalAmountDecimal;
    let totalAmount;
    let amountInBaseCurrency;
    let decimalAmountInBaseCurrency;
    if (language === 'fr') {
      amountInBaseCurrency = data.totalAccountBalanceOnBaseCurrency.amount.split(
        ','
      )[0];
      if (
        data.totalAccountBalanceOnBaseCurrency.amount.indexOf(',') > -1
      ) {
        const decimalAmountInBaseCurrency =
          ',' +
          data.totalAccountBalanceOnBaseCurrency.amount.split(',')[1];
      }
      totalAmount = data.totalAccountBalanceOnBaseCurrency.amount;
      if (totalAmount.indexOf(',') > -1) {
        totalAmountDecimal = ',' + totalAmount.split(',')[1];
      }
      else {
        totalAmountDecimal = '';
      }
      totalAmount = totalAmount.split(',')[0];
    } else if (language === 'ar') {
      amountInBaseCurrency = data.totalAccountBalanceOnBaseCurrency.amount.split(
        '٫'
      )[0];
      if (
        data.totalAccountBalanceOnBaseCurrency.amount.indexOf('٫') > -1
      ) {
        decimalAmountInBaseCurrency =
          '٫' +
          data.totalAccountBalanceOnBaseCurrency.amount.split('٫')[1];
      }
      totalAmount = data.totalAccountBalanceOnBaseCurrency.amount;
      if (totalAmount.indexOf('٫') > -1) {
        totalAmountDecimal = '٫' + totalAmount.split('٫')[1];
      }
      else {
        totalAmountDecimal = '';
      }
      totalAmount = totalAmount.split('٫')[0];
    } else {
      amountInBaseCurrency = data.totalAccountBalanceOnBaseCurrency.amount.split(
        '.'
      )[0];
      if (
        data.totalAccountBalanceOnBaseCurrency.amount.indexOf('.') > -1
      ) {
        decimalAmountInBaseCurrency =
          '.' +
          data.totalAccountBalanceOnBaseCurrency.amount.split('.')[1];
      }
      totalAmount = data.totalAccountBalanceOnBaseCurrency.amount;
      if (totalAmount.indexOf('.') > -1) {
        totalAmountDecimal = '.' + totalAmount.split('.')[1];
      }
      else {
        totalAmountDecimal = '';
      }
      totalAmount = totalAmount.split('.')[0];
    }
  }

  // hardcoded part equivalant to "removeAmountFormatting" method used in available-amount-import, available-amount-export,
  // loans-OutstandingBalanceComponent.component, outstanding-balance.component
 hardcodingEquivalantRemoveAmountFormatting(value: any){
  const language = localStorage.getItem(FccGlobalConstant.LANGUAGE);
  let dataArray1, dataArray2;
  if(language === 'fr'){
    dataArray1.push(value.totalAmount.replace(/\s/g, '').replace(/,/g, '.'));
    if (!isNaN(value.acceptedAmount)) {
      dataArray2.push(value.acceptedAmount.replace(/\s/g, '').replace(/,/g, '.'));
    }
  } else if (language === 'ar'){
    dataArray1.push(value.totalAmount.replace(/٬/g, '').replace(/٫/g, '.'));
    if (!isNaN(value.acceptedAmount)) {
      dataArray2.push(value.acceptedAmount.replace(/٬/g, '').replace(/٫/g, '.'));
    }
  } else{
    dataArray1.push(value.totalAmount.replace(/,/g, ''));
    if (!isNaN(value.acceptedAmount)) {
      dataArray2.push(value.acceptedAmount.replace(/,/g, ''));
    }
  }
}
}

