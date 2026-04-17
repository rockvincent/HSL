import { Pipe, PipeTransform } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FccGlobalConstant } from './../../../../../common/core/fcc-global-constants';
import { TranslateService } from '@ngx-translate/core';

@Pipe({
  name: 'customCommasInCurrencies'
})
export class CustomCommasInCurrenciesPipe implements PipeTransform {
  splitValue;

  constructor(protected currencyPipe: CurrencyPipe,
    protected translate: TranslateService) {
  }

  transform(value: any, iso: any): any {
    if(value) {
      let language = localStorage.getItem('language');
      if (this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR) === FccGlobalConstant.COMMA 
      && this.translate.instant(FccGlobalConstant.GROUP_SEPERATOR) === FccGlobalConstant.BLANK_SPACE_STRING) {
         let currency = this.currencyPipe
         .transform(parseFloat(value.replaceAll(this.translate.instant(FccGlobalConstant.DECIMAL_SEPERATOR), FccGlobalConstant.DOT)
         .replace(/[^0-9.]+/g, FccGlobalConstant.EMPTY_STRING)), iso, FccGlobalConstant.EMPTY_STRING, 
         FccGlobalConstant.EMPTY_STRING, language);
         currency = currency.replace(this.translate.instant(FccGlobalConstant.GROUP_SEPERATOR), FccGlobalConstant.EMPTY_STRING);
         return currency;
      } else {
           language = 'en';
       return this.currencyPipe.transform(parseFloat(value.replace(/[^0-9.]+/g, FccGlobalConstant.EMPTY_STRING)), iso,
        FccGlobalConstant.EMPTY_STRING, FccGlobalConstant.EMPTY_STRING, language);
      }
    }
  }

  longCurrencyFormatDE(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
}

