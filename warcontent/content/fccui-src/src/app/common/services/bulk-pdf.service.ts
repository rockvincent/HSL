import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { CommonService } from './common.service';
import { PdfGeneratorService } from './pdf-generator.service';
import { FccGlobalConstant } from '../core/fcc-global-constants';
import { ListDefService } from './listdef.service';

@Injectable({
  providedIn: 'root'
})
export class BulkPdfService {
  currencySymbolDisplayEnabled: boolean;
  cols = [];
  passbackField: any;
  expandRowCols: any[];
  count: number;
  bulkFtXml = 'core/listdef/customer/BK/ftListInBKPreview';
  
  constructor(protected translate: TranslateService, protected commonService: CommonService,
    protected pdfGeneratorService: PdfGeneratorService, protected listService: ListDefService,
    protected translateService: TranslateService) {
      this.commonService.getBankContextParameterConfiguredValues(FccGlobalConstant.PARAMETER_P809).subscribe(
        (response) => {
          if (this.commonService.isNonEmptyValue(response) &&
          this.commonService.isNonEmptyValue(response.paramDataList) && response.paramDataList[0]) {
            this.currencySymbolDisplayEnabled = response.paramDataList[0][FccGlobalConstant.DATA_1] === 'y';
          }
        });
    }

    getBulkPreviewListdef() {
      return this.bulkFtXml;
    }
    getTableData(xmlName, refId, listDataDownloadLimit): any {
      const filterParam = {
        bulk_ref_id: refId
      };
      const paginatorParams = {
        first: 0,
        rows: Number(listDataDownloadLimit),
        filters: {},
        globalFilter: null
      };
      this.listService.getTableData(xmlName, JSON.stringify(filterParam) , JSON.stringify(paginatorParams), false).subscribe(
        (result) => {
          this.commonService.setListTableData(this.getFormattedTableData(result));
        }
      );
    }
    
    getFormattedTableData(tableresponse) {
      const presentColums = [];
      let finalData = [];
      for (const i of this.cols) {
        presentColums.push(i.field);
      }
      const passbackParameters = 'passbackParameters';
      // const tnxCcy = this.inputParams[FccGlobalConstant.CURRENCY];
      const amt = 'amt';
      const curCode = 'cur_code';
      const finCurCode = 'fin_cur_code';
      const tnxAmt = 'tnx_amt';
      const liabAmt = 'liab_amt';
      const finLiabAmt = 'fin_liab_amt';
      const sgLiabAmt = 'sg_liab_amt';
      const bgAmt = 'bg_amt';
      const finAmt = 'fin_amt';
      const finOutAmt = 'fin_outstanding_amt';
      const lnAmt = 'ln_amt';
      const colorCode = 'colorCode_';
      const sum = 'controlSum';
      const ccy = 'debtorAccount@currency';
      const matAmount = 'maturity_amount';
      const prinAmount = 'principal_amount';
      const instructedAmt = 'instructedAmountCurrencyOfTransfer2@amount';
      const instructedAmtCurr = 'instructedAmountCurrencyOfTransfer2@currencyOfTransfer';
      const balAmt = 'RunningStatement@AvailableBalance@amt';
      const baseCurrency = this.commonService.getBaseCurrency();
      const convertedPrincipalAmount = 'convertedPrincipal_amount';
      const reqAmt = 'req_amt';
      const tnxCurCode = 'tnx_cur_code';
      const reqCurCode = 'req_cur_code';
      const convertedAmount = 'RunningStatement@AvailableBalance@convertedAmt';
      const convertedMaturityAmount= 'convertedMaturity_amount';
      const packageTotalAmount = 'packageTotalAmount';
      const clientTotalAmount = 'clientTotalAmount';
      const paymentCcy = 'ccy';
      localStorage.setItem(FccGlobalConstant.CUR_SYMBOL_ENABLED, this.currencySymbolDisplayEnabled ? 'y' : 'n');
      const tempTableData = tableresponse.rowDetails;
      if (tempTableData) {
        const tabledata = [];
        this.count = tableresponse.count;
        tempTableData.forEach(element => {
          const obj = {};
          let amount;
          let currencyCode;
          let amountField;
          let originalGroupedVal = '';
          const originalGroupValMap = new Map();
          if (element && element.index && element.index.length > 0) {
          element.index.forEach(ele => {
            if (ele.colorCode) {
              obj[colorCode + ele.name] = ele.colorCode;
            }
            if (amt === ele.name || tnxAmt === ele.name || ele.name === 'ft_amt' || ele.name === 'totalAmount') {
              amountField = ele.name;
              amount = ele.value;
            }
            if (curCode === ele.name || ele.name === 'ft_cur_code' || ele.name === 'ccy') {
              currencyCode = ele.value;
            }
            if (this.passbackField === ele.name) {
              const fieldValue = JSON.parse(ele.value);
              obj[ele.name] = fieldValue.displayedFieldValue;
              obj[passbackParameters] = fieldValue.fieldValuePassbackParameters;
            } else {
              if (this.cols.length && presentColums.indexOf(ele.name) > -1) {
                const isGroupedVal = this.commonService.isNonEmptyValue(ele.groupedValues) ? true : false;
                let valueToCheck = (this.commonService.isNonEmptyValue(ele.displayValue) &&
                this.commonService.isNonEmptyValue(ele.showdisplayValue)) ? ele.displayValue : ele.value;
                valueToCheck = isGroupedVal ?
                              this.commonService.formatGroupedColumns(FccGlobalConstant.EMPTY_STRING, ele.groupedValues) :
                              valueToCheck;
                if (ele.name === FccGlobalConstant.subProductCode ) {
                  obj[ele.name] = this.commonService.decodeHtml(valueToCheck);
                } else if (obj[ele.name] === FccGlobalConstant.subProductCode ) {
                  obj[ele.name] = this.commonService.decodeHtml(valueToCheck);
                } else {
                  obj[ele.name] = this.commonService.isEmptyValue(valueToCheck) ?
                  `${this.translate.instant(FccGlobalConstant.SAMPLE_COMMENT)}` :
                  this.commonService.decodeHtml(valueToCheck);
                }


                // Store the original grouped values in separate object key for use in
                if (isGroupedVal){
                  originalGroupedVal += ele.groupedValues;
                  originalGroupValMap.set(obj[ele.name], ele.groupedValues);
                }
              } else {
                // obj[ele.name] = this.commonService.decodeHtml(ele.value);
              }
            }
          });
        }
        if (originalGroupedVal.length > 0){
          obj[FccGlobalConstant.ORIG_GROUPED_VAL] = originalGroupedVal;
        }
        if (originalGroupValMap.size > 0){
          obj[FccGlobalConstant.ORIG_GROUPED_VAL_MAP] = originalGroupValMap;
        }

        if (this.commonService.isNonEmptyValue(currencyCode) && this.commonService.isNonEmptyValue(amount)) {
          obj[amountField] = this.currencySymbolDisplayEnabled ? this.commonService.getCurrencySymbolForListdef(
            currencyCode, amount, localStorage.getItem(FccGlobalConstant.LANGUAGE)) : obj[amountField];
          obj[amountField !== amt ? tnxAmt : amt] = obj[amountField];
          obj[amountField !== 'ft_amt' ? tnxAmt : 'ft_amt'] = obj[amountField];
        }
        // This statement is to make auto select first radio button in table based on conditions
          if (this.commonService.isNonEmptyValue(obj[sum])) {
            obj[sum] = this.currencySymbolDisplayEnabled ? this.commonService.getCurrencySymbolForListdef(
              this.commonService.isnonEMptyString(obj[ccy]) ? obj[ccy] : 'INR',
              obj[sum], localStorage.getItem(FccGlobalConstant.LANGUAGE)) : obj[sum];
          }
          if (this.commonService.isNonEmptyValue(obj[reqAmt]) && this.commonService.isNonEmptyValue(obj[reqCurCode])) {
            obj[reqAmt] = this.currencySymbolDisplayEnabled ? this.commonService.getCurrencySymbolForListdef(
              obj[reqCurCode] !== '' ? obj[reqCurCode] : 'INR',
              obj[reqAmt], localStorage.getItem(FccGlobalConstant.LANGUAGE)) : obj[reqAmt];
          }
          if (this.commonService.isNonEmptyValue(obj[finLiabAmt]) && this.commonService.isNonEmptyValue(obj[reqCurCode])) {
            obj[finLiabAmt] = this.currencySymbolDisplayEnabled ? this.commonService.getCurrencySymbolForListdef(
              obj[reqCurCode] !== '' ? obj[reqCurCode] : 'INR',
              obj[finLiabAmt], localStorage.getItem(FccGlobalConstant.LANGUAGE)) : obj[finLiabAmt];
          }else if(this.commonService.isNonEmptyValue(obj[finLiabAmt]) && this.commonService.isNonEmptyValue(obj[finCurCode])
            && obj[finLiabAmt] !== '-'){
            obj[finLiabAmt] = this.currencySymbolDisplayEnabled ? this.commonService.getCurrencySymbolForListdef(
              obj[finCurCode], obj[finLiabAmt], localStorage.getItem(FccGlobalConstant.LANGUAGE)) : obj[finLiabAmt];
          }
          if(this.commonService.isNonEmptyValue(obj[finAmt]) && this.commonService.isNonEmptyValue(obj[finCurCode])
            && obj[finAmt] !== '-'){
            obj[finAmt] = this.currencySymbolDisplayEnabled ? this.commonService.getCurrencySymbolForListdef(
              obj[finCurCode], obj[finAmt], localStorage.getItem(FccGlobalConstant.LANGUAGE)) : obj[finAmt];
          }
          if(this.commonService.isNonEmptyValue(obj[finOutAmt]) && this.commonService.isNonEmptyValue(obj[finCurCode]
            && obj[finOutAmt] !== '-')){
            obj[finOutAmt] = this.currencySymbolDisplayEnabled ? this.commonService.getCurrencySymbolForListdef(
              obj[finCurCode], obj[finOutAmt], localStorage.getItem(FccGlobalConstant.LANGUAGE)) : obj[finOutAmt];
          }
          if (this.commonService.isNonEmptyValue(obj[sgLiabAmt]) && this.commonService.isNonEmptyValue(obj[curCode])) {
            obj[sgLiabAmt] = this.currencySymbolDisplayEnabled ? this.commonService.getCurrencySymbolForListdef(
              obj[curCode] !== '' ? obj[curCode] : 'INR',
              obj[sgLiabAmt], localStorage.getItem(FccGlobalConstant.LANGUAGE)) : obj[sgLiabAmt];
          }
          if (this.commonService.isNonEmptyValue(obj[tnxAmt]) && this.commonService.isNonEmptyValue(obj[reqCurCode])) {
            obj[tnxAmt] = this.currencySymbolDisplayEnabled ? this.commonService.getCurrencySymbolForListdef(
              obj[reqCurCode] !== '' ? obj[reqCurCode] : 'INR',
              obj[tnxAmt], localStorage.getItem(FccGlobalConstant.LANGUAGE)) : obj[tnxAmt];
          }
          if (this.commonService.isNonEmptyValue(obj[curCode]) && this.commonService.isNonEmptyValue(obj[prinAmount]) &&
          obj[prinAmount] !== '-') {
            obj[prinAmount] = this.currencySymbolDisplayEnabled ? this.commonService.getCurrencySymbolForListdef(
              obj[curCode], obj[prinAmount], localStorage.getItem(FccGlobalConstant.LANGUAGE)) : obj[prinAmount];
          }
          if (this.commonService.isNonEmptyValue(obj[instructedAmtCurr]) && this.commonService.isNonEmptyValue(obj[instructedAmt]) &&
          obj[instructedAmt] !== '-') {
            obj[instructedAmt] = this.currencySymbolDisplayEnabled ? this.commonService.getCurrencySymbolForListdef(
              obj[instructedAmtCurr], obj[instructedAmt], localStorage.getItem(FccGlobalConstant.LANGUAGE)) : obj[instructedAmt];
          }
          if (this.commonService.isNonEmptyValue(obj[curCode]) && this.commonService.isNonEmptyValue(obj[matAmount]) &&
          obj[matAmount] !== '-') {
            obj[matAmount] = this.currencySymbolDisplayEnabled ? this.commonService.getCurrencySymbolForListdef(
              obj[curCode], obj[matAmount], localStorage.getItem(FccGlobalConstant.LANGUAGE)) : obj[matAmount];
          }
          if (this.commonService.isNonEmptyValue(obj[curCode]) && this.commonService.isNonEmptyValue(obj[bgAmt]) &&
          obj[bgAmt] !== '-') {
            obj[bgAmt] = this.currencySymbolDisplayEnabled ? this.commonService.getCurrencySymbolForListdef(
              obj[curCode], obj[bgAmt], localStorage.getItem(FccGlobalConstant.LANGUAGE)) : obj[bgAmt];
          }
          if (this.commonService.isNonEmptyValue(obj[curCode]) && this.commonService.isNonEmptyValue(obj[liabAmt]) &&
          obj[liabAmt] !== '-') {
            obj[liabAmt] = this.currencySymbolDisplayEnabled ? this.commonService.getCurrencySymbolForListdef(
              obj[curCode], obj[liabAmt], localStorage.getItem(FccGlobalConstant.LANGUAGE)) : obj[liabAmt];
          }
          else if (this.commonService.isNonEmptyValue(obj[tnxCurCode]) && this.commonService.isNonEmptyValue(obj[liabAmt]) &&
          obj[liabAmt] !== '-') {
            obj[liabAmt] = this.currencySymbolDisplayEnabled ? this.commonService.getCurrencySymbolForListdef(
              obj[tnxCurCode], obj[liabAmt], localStorage.getItem(FccGlobalConstant.LANGUAGE)) : obj[liabAmt];
          }
          if(this.commonService.isNonEmptyValue(obj[tnxCurCode]) && this.commonService.isNonEmptyValue(obj[tnxAmt]) &&
            obj[tnxAmt] != "-") {
              obj[tnxAmt] = this.currencySymbolDisplayEnabled ? this.commonService.getCurrencySymbolForListdef(
                obj[tnxCurCode], obj[tnxAmt], localStorage.getItem(FccGlobalConstant.LANGUAGE)) : obj[tnxAmt];
          }else if(this.commonService.isNonEmptyValue(currencyCode) && this.commonService.isNonEmptyValue(obj[tnxAmt]) &&
          obj[tnxAmt] != "-"){
            obj[tnxAmt] = this.currencySymbolDisplayEnabled ? this.commonService.getCurrencySymbolForListdef(
              currencyCode, obj[tnxAmt], localStorage.getItem(FccGlobalConstant.LANGUAGE)) : obj[tnxAmt];
          }
          if (this.commonService.isNonEmptyValue(obj[curCode]) && this.commonService.isNonEmptyValue(obj[lnAmt]) &&
          obj[lnAmt] !== '-') {
            obj[lnAmt] = this.currencySymbolDisplayEnabled ? this.commonService.getCurrencySymbolForListdef(
              obj[curCode], obj[lnAmt], localStorage.getItem(FccGlobalConstant.LANGUAGE)) : obj[lnAmt];
          }
          if (this.commonService.isNonEmptyValue(obj[curCode]) && this.commonService.isNonEmptyValue(obj[balAmt]) &&
          obj[balAmt] !== '-') {
            obj[balAmt] = this.currencySymbolDisplayEnabled ? this.commonService.getCurrencySymbolForListdef(
              obj[curCode], obj[balAmt], localStorage.getItem(FccGlobalConstant.LANGUAGE)) : obj[balAmt];
          }
          if (this.commonService.isNonEmptyValue(baseCurrency) && this.commonService.isNonEmptyValue(obj[convertedPrincipalAmount]) &&
          obj[convertedPrincipalAmount] !== '-') {
            obj[convertedPrincipalAmount] = this.currencySymbolDisplayEnabled ? this.commonService.getCurrencySymbolForListdef(
              baseCurrency, obj[convertedPrincipalAmount], localStorage.getItem(FccGlobalConstant.LANGUAGE)) :
              obj[convertedPrincipalAmount];
          }
          if (this.commonService.isNonEmptyValue(baseCurrency) && this.commonService.isNonEmptyValue(obj[convertedAmount]) &&
          obj[convertedAmount] !== '-') {
            obj[convertedAmount] = this.currencySymbolDisplayEnabled ? this.commonService.getCurrencySymbolForListdef(
              baseCurrency, obj[convertedAmount], localStorage.getItem(FccGlobalConstant.LANGUAGE)) : obj[convertedAmount];
          }
          if (this.commonService.isNonEmptyValue(baseCurrency) && this.commonService.isNonEmptyValue(obj[convertedMaturityAmount]) &&
          obj[convertedMaturityAmount] !== '-') {
            obj[convertedMaturityAmount] = this.currencySymbolDisplayEnabled ? this.commonService.getCurrencySymbolForListdef(
              baseCurrency, obj[convertedMaturityAmount], localStorage.getItem(FccGlobalConstant.LANGUAGE)) : obj[convertedMaturityAmount];
          }
          if (this.commonService.isNonEmptyValue(obj[paymentCcy]) && this.commonService.isNonEmptyValue(obj[packageTotalAmount]) &&
          obj[packageTotalAmount] !== '-') {
            obj[packageTotalAmount] = this.currencySymbolDisplayEnabled ? this.commonService.getCurrencySymbolForListdef(
              obj[paymentCcy], obj[packageTotalAmount], localStorage.getItem(FccGlobalConstant.LANGUAGE)) : obj[packageTotalAmount];
          }
          if (this.commonService.isNonEmptyValue(obj[paymentCcy]) && this.commonService.isNonEmptyValue(obj[clientTotalAmount]) &&
          obj[clientTotalAmount] !== '-') {
            obj[clientTotalAmount] = this.currencySymbolDisplayEnabled ? this.commonService.getCurrencySymbolForListdef(
              obj[paymentCcy], obj[clientTotalAmount], localStorage.getItem(FccGlobalConstant.LANGUAGE)) : obj[clientTotalAmount];
          }
          delete obj[tnxAmt];
          tabledata.push(obj);
        });
        finalData = tabledata;
      }
    return finalData;
  }

  getColumns(xmlName, refId, listDataDownloadLimit,productCode, subProductCode) {
    this.listService.getColumnCustomizationData(xmlName, productCode , subProductCode ).subscribe((data) => {
      if (data.body?.metaDataResponse && data.body.metaDataResponse.Column) {
        const tempCols = [];
        const expandTempCols = [];
        data.body.metaDataResponse.Column.forEach(element => {
          if (!element.hidden && element.name !== 'action') {
            tempCols.push({
            field: element.name,
            index: element.index,
            header: this.getHeader(element),
            align: element.align,
            hidden: element.hidden,
            width: element.width,
            columnFilterType: element.columnFilterType,
            isColumnSortDisabled: element.isColumnSortDisabled ? element.isColumnSortDisabled : false,
            showInThreeDotsOnly: element.showInThreeDotsOnly ? element.showInThreeDotsOnly : false,
            showAbbvAmt: element.showAbbvAmt,
            showAsDefault: element.showAsDefault,
            frozen: element.frozen,
            maskable: element.maskable,
            localizationkey: element.localizationkey,
            isCodeField: element.isCodeField,
            codeId: element.codeId,
            isClubbed: element.isClubbed,
            showDisplayValue: element.showDisplayValue,
            groupedValues: element.groupedValues,
            isClubbedField : element.isClubbedField,
            clubbedFieldsList : element.clubbedFieldsList,
            separator : element.separator,
            localize: false,
            groupBy: element.groupBy,
            sortBy: element.sortBy,
            colorCode: element.colorCode,
            remarkApplicabilityList: element.remarkApplicabilityList,
            remarkValueColumn: element.remarkValueColumn,
            showFavIcon: element.showFavIcon,
            orderType : this.getSortingOrder(element.orderType)
          });
        } else {
          expandTempCols.push({
          field: element.name,
          index: element.index,
          header: this.translateService.instant(element.name).toUpperCase(),
          align: element.align
          });
        }
        if (element.passBack) {
        this.passbackField = element.name;
        }
      });
      this.cols = tempCols;
      this.expandRowCols = expandTempCols;
      this.getTableData(xmlName, refId, listDataDownloadLimit);
    }
    });
  }

  getSortingOrder(orderType){
    return orderType ? (orderType === 'a' ? 'asc' : 'desc') : '';
  }

  getHeader(element) {
      if (element.localizationkey) {
        return this.translateService.instant(element.localizationkey);
      } else {
        return '';
      }
  }
}
