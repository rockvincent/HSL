import { EventEmitterService } from './../../../../common/services/event-emitter-service';
import { LocationStrategy } from '@angular/common';
import { HttpClient, HttpHeaders, HttpParams, HttpUrlEncodingCodec } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Observable, Subject } from 'rxjs';

import { FccGlobalConstantService } from '../../../../common/core/fcc-global-constant.service';
import { FccGlobalConstant } from '../../../../common/core/fcc-global-constants';
import { ListDefService } from '../../../../common/services/listdef.service';
import { CommonService } from './../../../../common/services/common.service';


@Injectable({
  providedIn: 'root'
})
export class LendingCommonDataService {

  contentType = 'Content-Type';
  cacheRequest = 'cache-request';
  increaseAmtrrorsCheck: boolean;
  allowedPaymentForReschedule: string[] = ["FLEX"];
  paymentAmtrrorsCheck: boolean;
  isChangeIncreaseDate: boolean;
  isChangePaymentDate: boolean;
  repaymentTypeCode = new Subject<string>();
  remittanceInstForRepayment: string;

  constructor(protected http: HttpClient,
              public fccGlobalConstantService: FccGlobalConstantService,
              public translate: TranslateService,
              public locationStrategy: LocationStrategy,
              protected router: Router,
              protected listService: ListDefService,
              protected commonService: CommonService,
              protected eventEmitterService: EventEmitterService,
              protected translateService: TranslateService) { }

  public getBorrowerDeals() {
    const obj = {};
    const headers = new HttpHeaders(obj);
    obj[this.contentType] = FccGlobalConstant.APP_JSON;
    const completePath = this.fccGlobalConstantService.getAllDeals;
    return this.http
      .get<any>(
        completePath, { headers });
  }

  getAllDeals(custReferences) {
    const obj = {};
    obj[this.contentType] = FccGlobalConstant.APP_JSON;
    obj['cache-request'] = 'true';
    const headers = new HttpHeaders(obj);
    const params = new HttpParams({
          fromObject: {
            custReferences
          } });
    return this.http.get<any>(this.fccGlobalConstantService.getAllDeals, { headers , params, observe: 'response' });
  }

  getAllFacilities(dealIds, custReferences) {
    const obj = {};
    obj[this.contentType] = FccGlobalConstant.APP_JSON;
    obj['cache-request'] = 'true';
    const headers = new HttpHeaders(obj);
    const params = new HttpParams({
          fromObject: {
            dealIds,
            custReferences,
            source: ''
          } });
    return this.http.get<any>(this.fccGlobalConstantService.getAllFacilities, { headers , params, observe: 'response' });
  }

  getFacilityDetails(facilityId, custReferences) {
    const obj = {};
    obj[this.contentType] = FccGlobalConstant.APP_JSON;
    obj['cache-request'] = 'true';
    const headers = new HttpHeaders(obj);
    const params = new HttpParams({
      fromObject: {
        custReferences
      } });
    return this.http.get<any>(this.fccGlobalConstantService.getFacilityDetails(encodeURIComponent(facilityId)), 
      { headers , params, observe: 'response' });
  }

  getDealDetails(dealId): Observable<any> {
    const obj = {};
    obj[this.contentType] = FccGlobalConstant.APP_JSON;
    obj['cache-request'] = 'true';
    const headers = new HttpHeaders(obj);
    return this.http.get<any>(this.fccGlobalConstantService.getDealDetails(encodeURIComponent(dealId)), { headers, observe: 'response' });
  }

  getLegalTextData(tnxId, productCode, facilityType, transactionType) {
    const obj = {};
    obj[this.contentType] = FccGlobalConstant.APP_JSON;
    obj['cache-request'] = 'true';
    const headers = new HttpHeaders(obj);
    const params = new HttpParams({
      fromObject: {
        tnxId,
        productCode,
        facilityType,
        transactionType,
      }
    });
    return this.http.get<any>(this.fccGlobalConstantService.getLegalTextDetails, { headers , params, observe: 'response' });
  }
  convertAccordionDataToTable(fileUploadControl) {
    switch (fileUploadControl[`key`]) {
      case 'feeCycleTable':
      return this.convertLoanAccordionDataToTable(fileUploadControl);
      default:
      return this.convertBKOldLoanAccordionDataToTable(fileUploadControl);
    }

  }

  convertLoanAccordionDataToTable(fileUploadControl) {
    let controledData = fileUploadControl.params.selectedRow;
    let returnData = [];
    const columnData = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE) === 'view' ?
      this.getColumnfeeCycleTableView() : this.getColumnfeeCycleTable();
    if (controledData && (Object.keys(controledData).length > 0 || controledData.length > 0)) {
      controledData = controledData.map(e => {
        if (e[`prod_stat_code`]) {
          e[`prod_stat_code`] =
            e[`prod_stat_code`].length > 2
              ? e[`prod_stat_code`]
              : this.translate.instant(`N005_${e[`prod_stat_code`]}`);
        }
        return e;
      });
      returnData = [...returnData, ...controledData];
    }
    return { column: columnData, data: returnData };

  }

  convertBKOldLoanAccordionDataToTable( fileUploadControl) {
    const controledData = fileUploadControl.params.options;
    let tmpData = {};
    let returnData = [];
    const columnData = this.getColumns();
    if (Object.keys(controledData).length > 0 || controledData.length > 0) {
      controledData.forEach(element => {
      tmpData = { ...tmpData, facility: element.header.split('|')[1].trimStart() };
      element.data.forEach(opt => {
        opt.options.forEach(el => {
          tmpData = { ...tmpData,
            pricingOption: el.header.split('|')[0].trim(),
            alias : el.header.split('|')[1].trim(),
            ccy: el.description.split(' ')[0].trim(),
            currentOutStandingAmount : el.description.split(' ')[1].trim()
          };
          el.data.forEach(e => {
            columnData.forEach(col => {
              if (col.header === e.label){
                tmpData = { ...tmpData, [col.field]: e.value };
              }
            });
          });
        });
        returnData = [...returnData, tmpData];
      });
    });
  }
    return { column: columnData, data: returnData };
  }
  getColumnfeeCycleTableView() {
    return [
      {
        field: 'ref_id',
        header: `${this.translate.instant('ref_id')}`,
        width: '16%',
      },
      {
        field: 'fee_description',
        header: `${this.translate.instant('FEE')}`,
        width: '16%',
      },
      {
        field: 'cycle_start_date',
        header: `${this.translate.instant('startDate')}`,
        width: '10%',
      },
      {
        field: 'cycle_end_date',
        header: `${this.translate.instant('endDate')}`,
        width: '10%',
      },
      {
        field: 'cycle_due_date',
        header: `${this.translate.instant('DUE_DATE')}`,
        width: '10%',
      },
      {
        field: 'ft_cur_code',
        header: `${this.translate.instant('CURCODE')}`,
        width: '8%'
      },
      {
        field: 'fee_amt',
        header: `${this.translate.instant('FEE_AMOUNT')}`,
        width: '16%',
        align: 'right'
      },
      {
        field: 'cycle_paid_amt',
        header: `${this.translate.instant('FEE__PAID_TO_DATE_AMOUNT')}`,
        width: '12%',
        align: 'right'
      },
      {
        field: 'cycle_due_amt',
        header: `${this.translate.instant('FEE_AMOUNT_DUE')}`,
        width: '12%',
        align: 'right'
      },
      {
        field: 'ft_amt',
        header: `${this.translate.instant('FEE_AMOUNT_TO_PAY')}`,
        width: '12%',
        align: 'right'
      },
      {
        field: 'prod_stat_code',
        header: `${this.translate.instant('STATUS')}`,
        width: '14%',
      }
    ];
  }
  getColumnfeeCycleTable() {
    return [
      {
        field: 'feeDesc',
        header: `${this.translate.instant('FEE')}`,
        width: '16%',
      },
      {
        field: 'start_date',
        header: `${this.translate.instant('startDate')}`,
        width: '12%',
      },
      {
        field: 'end_date',
        header: `${this.translate.instant('endDate')}`,
        width: '12%',
      },
      {
        field: 'due_date',
        header: `${this.translate.instant('DUE_DATE')}`,
        width: '12%',
      },
      {
        field: 'ft_cur_code',
        header: `${this.translate.instant('CURCODE')}`,
        width: '10%'
      },
      {
        field: 'fee_amt',
        header: `${this.translate.instant('FEE_AMOUNT')}`,
        width: '16%',
        align: 'right'
      },
      {
        field: 'paid_to_date_amount',
        header: `${this.translate.instant('FEE__PAID_TO_DATE_AMOUNT')}`,
        width: '16%',
        align: 'right'
      },
      {
        field: 'amount_due',
        header: `${this.translate.instant('FEE_AMOUNT_DUE')}`,
        width: '16%',
        align: 'right'
      },
      {
        field: 'amt_to_pay',
        header: `${this.translate.instant('FEE_AMOUNT_TO_PAY')}`,
        width: '16%',
        align: 'right'
      }
    ];
  }
  getColumns() {
    return [
      {
        field: 'alias',
        header: `${this.translate.instant('alias')}`,
        width: '16%',
      },
      {
        field: 'channelReference',
        header: `${this.translate.instant('channelReference')}`,
        width: '20%',
      },
      {
        field: 'facility',
        header: `${this.translate.instant('facility')}`,
        width: '10%',
        direction: 'right',
      },
      {
        field: 'effectiveDate',
        header: `${this.translate.instant('effectiveDate')}`,
        width: '15%',
      },
      {
        field: 'rolloverDate',
        header: `${this.translate.instant('repricing_date')}`,
        width: '15%',
      },
      {
        field: 'pricingOption',
        header: `${this.translate.instant('pricingOption')}`,
        width: '14%',
      },
      {
        field: 'ccy',
        header: `${this.translate.instant('ccy')}`,
        width: '10%',
      },
      {
        field: 'currentOutStandingAmount',
        header: `${this.translate.instant('currentOutStandingAmount')}`,
        width: '23%',
        align: 'right'
      }
    ];
  }

  setPDFTableData(fieldName, sectionForm) {
    let shallowParams = {};
    if ((fieldName === 'bulkLoansList')) {
      shallowParams = this.convertBKOldLoanAccordionDataToTable(sectionForm[FccGlobalConstant.CONTROLS][fieldName]);
    }
    if (fieldName === 'feeCycleTable') {
      shallowParams = this.convertLoanAccordionDataToTable(sectionForm[FccGlobalConstant.CONTROLS][fieldName]);
    }
    return { column: shallowParams[`column`], data: shallowParams[`data`] };
  }

  getInterestDetails(boRefID: string, ccy: string): Observable<any> {
    const filterValues = {};
    const boRefIdKey = 'borefid';
    filterValues[boRefIdKey] = boRefID;
    const loanCCYKey = 'loan_ccy';
    filterValues[loanCCYKey] = ccy;
    const listdefXml = 'loan/listdef/customer/LN/inquiryLNRolloverFormInterestDetails';
    const subject = new Subject<string>();
    this.listService.getTableData(listdefXml, JSON.stringify(filterValues), JSON.stringify({}))
      .subscribe(result => {
        if (result && result.rowDetails) {
          subject.next(result.rowDetails);
        }
      });
    return subject.asObservable();
  }
  
  getLoanCutoff( productCode: string, effectiveDate? :string, subProductCode? :string, tnxType?: string){
   const headers = new HttpHeaders({ 'Content-Type': FccGlobalConstant.APP_JSON });
   const reqURl = `${this.fccGlobalConstantService.loanCutOff}`;
   const cutOffPayload = {
     effectiveDate,
     productCode,
     subProductCode,
     tnxType
    };
    return this.http.post<any>(reqURl, cutOffPayload, { headers } );
  }

  checkLoanCutOff(productCode,subProductCode,tnxTypeCode){
    if(!this.commonService.isloanCutOffCall){
    this.getLoanCutoff(productCode,"",subProductCode,tnxTypeCode).subscribe(data => {
      if (data && data.time){
        this.commonService.loanCutOffTime = data.time;
        this.commonService.isLoanCuttOffPresent = true; 
        this.eventEmitterService.loanCutOffEvent(true);
      } else{
        this.commonService.isLoanCuttOffPresent = false;
        this.eventEmitterService.loanCutOffEvent(false);
        }
      });
      this.commonService.isloanCutOffCall = true;
  }
}

  // method to get loan repayment type for a given loan alias
  getRepaymentTypeCode(loanAlias): Promise<any> {
    return new Promise((resolve, reject) => {
      this.getRepaymentScheduleData(loanAlias)
        .subscribe(result => {
          const dataValue = result.rowDetails;
          if (result && dataValue && dataValue.length > 0) {
            const tmpdata = result.rowDetails.map((ele) => ele.index);
            tmpdata.map((el, index) => {
              el.map(e => {
                if (index === 0) {
                  if (e.name === FccGlobalConstant.REPAYTYPECODE) {
                    resolve(e.value);
                  }
                }
              });
            });
          } else {
            resolve('');
          }
        }, error => {
          reject(error);
        });
    });
  }

  public getRepaymentScheduleData(loanAlias) : Observable<any>{
    const obj = {};
    const xml = 'loan/listdef/customer/LN/inquiryLNRepaymentCycleInfo';
    const filterParam = JSON.stringify({ "borefid":loanAlias });
    obj[this.contentType] = FccGlobalConstant.APP_JSON;
    const headers = new HttpHeaders(obj);
    const params = new HttpParams({
      fromObject: {
        Name: xml,
        FilterValues: filterParam
      },
      encoder: new CustomUrlEncoder()
    });
    return this.http.get<any>(this.fccGlobalConstantService.tableDataListdef, { headers, params });
  }
}

class CustomUrlEncoder implements HttpUrlEncodingCodec { // eslint-disable-line max-classes-per-file
  encodeKey(key: string): string {
    return encodeURIComponent(key);
  }
  encodeValue(value: string): string {
    return encodeURIComponent(value);
  }
  decodeKey(key: string): string {
    return decodeURIComponent(key);
  }
  decodeValue(value: string): string {
    return decodeURIComponent(value);
  }
}
