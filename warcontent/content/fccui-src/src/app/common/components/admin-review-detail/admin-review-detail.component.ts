import { Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { UtilityService } from '../../../corporate/trade/lc/initiation/services/utility.service';
import { LcConstant } from '../../../corporate/trade/lc/common/model/constant';
import { Subscription } from 'rxjs';
import { FccGlobalConstantService } from '../../core/fcc-global-constant.service';
import { FccGlobalConstant } from '../../core/fcc-global-constants';
import { CommonService } from '../../services/common.service';
import { FormatAmdNoService } from '../../services/format-amd-no.service';
import { ProductMappingService } from '../../services/productMapping.service';
import { ReauthService } from '../../services/reauth.service';
import { ReviewScreenService } from '../../services/review-screen.service';
import { TransactionDetailService } from '../../services/transactionDetail.service';
import { AdminCommonService } from '../../../corporate/cash/services/admin-common.service';

@Component({
  selector: 'app-admin-review-detail',
  templateUrl: './admin-review-detail.component.html',
  styleUrls: ['./admin-review-detail.component.scss']
})
export class AdminReviewDetailComponent implements OnInit, OnDestroy {
  @ViewChild('childaccessability') protected childaccessability: ElementRef;
  lcConstant = new LcConstant();
  transactionId;
  subProductCode;
  referenceId;
  productCode;
  reviewDetail = [];
  currency;
  widgetDetails: any;
  componentDetails: any;
  widgets;
  masterData;
  apiId;
  apiProductCode;
  apiSubProductCode;
  coloumNo;
  lang;
  termCode;
  liabAmtDisplay;
  innerWidth = 0;
  currencySymbolDisplayEnabled = false;
  category: string;
  showAvailableAmount: any;
  isRefId: boolean = false;
  nodes: any;
  steps: any;
  hideMetroline: boolean = true;
  subscription: Subscription[] = [];
  mode: any;
  accountId: string;
  constructor(protected activatedRoute: ActivatedRoute, protected fccGlobalConstant: FccGlobalConstant,
              protected reviewScreenService: ReviewScreenService, protected elementRef: ElementRef,
              protected globalConstantService: FccGlobalConstantService, protected commonService: CommonService,
              protected productMappingService: ProductMappingService,
              protected transactionDetailService: TransactionDetailService,
              protected translate: TranslateService, protected adminCommonService: AdminCommonService,
              protected formatAmdNoService: FormatAmdNoService,
              protected reauthService: ReauthService, protected utilityService: UtilityService) { }

  ngOnInit() {
    const tnxid = 'tnxid';
    const referenceid = 'referenceid';
    const noOfColoums = 'noOfColoums';
    const subProductCode = 'subProductCode';
    const productCode = 'productCode';
    const accountId = 'accountId';

    this.lang = localStorage.getItem('language');
    this.widgets = this.widgetDetails ? JSON.parse(this.widgetDetails) : '';
    this.componentDetails = this.widgets.widgetData;
    this.currencySymbolDisplayEnabled = localStorage.getItem(FccGlobalConstant.CUR_SYMBOL_ENABLED) === 'y';
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.showAvailableAmount = response.showAvailableAmount;
      }
    });
    this.activatedRoute.queryParams.subscribe(params => {
      this.transactionId = params[tnxid];
      this.referenceId = params[referenceid];
      this.accountId = params[accountId];
      this.category = params[FccGlobalConstant.CATEGORY] ? params[FccGlobalConstant.CATEGORY] : '';
      this.mode = params[FccGlobalConstant.MODE] ? params[FccGlobalConstant.MODE] : '';
      this.productCode = params[productCode];
      if (params[subProductCode] !== undefined && params[subProductCode] !== null && params[subProductCode] !== '') {
        this.subProductCode = params[subProductCode];
      }
      if (this.transactionId !== undefined && this.transactionId !== null && this.transactionId !== '') {
        this.commonService.putQueryParameters(tnxid, params[tnxid]);
      }
    });


    this.coloumNo = this.componentDetails[noOfColoums];
    this.apiId = this.referenceId;
    this.apiProductCode = undefined;
    if (this.transactionId === '' && FccGlobalConstant.subProdCode_for_actionCode.indexOf(this.subProductCode)>-1) {
        this.apiProductCode = this.productCode;
        this.apiSubProductCode=this.subProductCode;
        this.isRefId = true;
    }
    if (!this.apiId) {
      this.apiId = this.transactionId;
      this.apiProductCode = this.productCode;
    }
    this.getReviewDataAll();
    if(FccGlobalConstant.metrolineProducts.indexOf(this.productCode) > -1 ){
      this.subscription.push(this.commonService.metrolineClicked$.subscribe(
        (data) => {
          if (data === "yes") {
            this.hideMetroline = false;
          }
          if (data === "no") {
            this.hideMetroline = true;
          }
      }));
    }
    this.innerWidth = window.innerWidth;
  }


  getReviewDataAll() {
    const values = [];
    const Displaykeys = 'Displaykeys';
    this.productMappingService.getApiModel(this.productCode, '', FccGlobalConstant.N002_NEW,
    FccGlobalConstant.VIEW_MODE, '', FccGlobalConstant.BULK_TEMPLATE_MAINTAINANCE, this.category).subscribe(
      (apiMappingModel) => {
    const displayKeys = this.componentDetails[Displaykeys];
      if (displayKeys && displayKeys.length > 0 && this.showAvailableAmount === false) {
        const filterIndex = displayKeys.findIndex(data => data.hideByProperty === true);
        if (filterIndex > -1) {
          displayKeys.splice(filterIndex, 1);
        }
      }
      const entityIndex = displayKeys?.findIndex(data => data.isEntityCheckRequired === true);
        if (entityIndex > -1) {
          const entityDataArray = this.adminCommonService.getCompanyEntityList();
            if(!entityDataArray.length){
              displayKeys.splice(entityIndex, 1);
            }
        }
      if (this.commonService.isnonEMptyString(this.transactionId)) {
        this.apiId = this.transactionId;
        this.apiProductCode = this.productCode;
        this.isRefId = false;
      } else {
        this.apiId = this.referenceId;
        this.apiProductCode = this.productCode;
        this.isRefId = true;
      }
      const auditRequired = this.productCode === FccGlobalConstant.PRODUCT_UT ? FccGlobalConstant.CODE_N : FccGlobalConstant.CODE_Y;
      this.adminCommonService.fetchAdminDetailsData(this.apiId, this.apiProductCode, false,
        '', this.isRefId,auditRequired,this.category,this.accountId).toPromise()
      .then(response => {
        this.isShowProductType(response, displayKeys);
        for (const sectionData of displayKeys) {
          if(sectionData !== null && typeof sectionData !== 'undefined'){
          const feilds = Object.keys(sectionData);
          feilds.forEach((element) => {
            if (element === 'apiMapping') {
              const mappingFieldKey = apiMappingModel[sectionData[element]];
              if (mappingFieldKey !== null && mappingFieldKey !== undefined) {
                const fieldValue = this.productMappingService.
                  getFieldValueFromMappingObject(sectionData[element], response.body, mappingFieldKey);
                values.push(fieldValue);
              }
            }
          });
          }
        }
        this.saveReviewDetails(displayKeys, values);
      });
  });
  if(FccGlobalConstant.metrolineProducts.indexOf(this.productCode) > -1 ){
    this.transactionDetailService.fetchMetrolineDetails(this.referenceId, this.productCode,this.subProductCode).subscribe(
      response => {
        this.nodes = response.body.nodes;
        this.nodes.forEach(item=>{
          this.setNodeDetails(item);
          if(item.subEvents && item.subEvents.length > 0){
            item.subEvents.forEach(subEvent=>{
              this.setNodeDetails(subEvent);
            });
          }
        });
      }
    );
  
    this.commonService.getJourneyDetails(this.referenceId, '', true).subscribe(response => {
      if (response.body.items) {
        this.steps = response.body.items;
      } 
    });
  }
}

setNodeDetails(item){
  if (item.tnxTypeCode) {
    let subTnxType = '';
    if (item.tnxTypeCode === FccGlobalConstant.LENGTH_15.toString() && item.prodStatCode !== '' &&
      item.prodStatCode !== undefined) {
      subTnxType = `${this.translate.instant('N005_' + item.prodStatCode)}`;
    }
    if (item.subTnxTypeCode !== '' && item.subTnxTypeCode !== undefined &&
      (item.tnxTypeCode === FccGlobalConstant.N002_MESSAGE.toString() ||
      item.tnxTypeCode === FccGlobalConstant.N002_REPORTING.toString() ) && 
      this.productCode !== FccGlobalConstant.PRODUCT_LN) {
    subTnxType = `${this.translate.instant('LIST_N003_' + item.subTnxTypeCode)}`;
    }
    // console.log('subTnxType Name : ',subTnxType);
    item.name = this.tnxTypeCodeAlias(item);
    if (subTnxType !== '') {
      if(!(item.subEvents && item.subEvents.length > 0)){
        item.name = subTnxType;
      }
    }
    let amdNoValue = '';
    let amdNo = item.amdReqNo;
    if (item.amdNo) {
      amdNo = item.amdNo;
    }
    if ((item.prodStatCode && item.prodStatCode === FccGlobalConstant.N005_AMENDED || item.amdReqNo) && amdNo) {
      amdNoValue = this.formatAmdNoService.formatAmdNo(amdNo);
      if (amdNoValue) {
        item.name = `${item.name} ${amdNoValue}`;
      }
    }
  } else {
    if (item.name === "EXPIRED" && item.expDate){
      const dateArray = item.expDate.split(" ");
      if(dateArray && dateArray.length > 0){
        const expiryDate = dateArray[0];
        item.tnxId = this.utilityService.transformDateToSpecificFormat(expiryDate,"MMM DD, yyyy");
      }
    }
    item.name = this.translate.instant(item.name);
  }
}

tnxTypeCodeAlias(item: any) {
  let eventTypeName: any;
  switch (this.productCode) {
    case FccGlobalConstant.PRODUCT_TD:
      eventTypeName = this.translate.instant('N002_TD_' + item.tnxTypeCode);
      break;
    case FccGlobalConstant.PRODUCT_LN:
      eventTypeName = `${this.translate.instant('N002_' + this.productCode + '_' + item.tnxTypeCode)}`;
      break;
    case FccGlobalConstant.PRODUCT_BK:
      eventTypeName = `${this.translate.instant('N002_' + this.productCode + '_' + this.subProductCode + '_' + item.tnxTypeCode)}`;
      break;
    default:
      if (item.tnxTypeCode === FccGlobalConstant.N002_NEW || item.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
        if (item.tnxTypeCode === FccGlobalConstant.N002_NEW && item.provisionalStatus === FccGlobalConstant.CODE_Y) {
          eventTypeName = `${this.translate.instant('provisionalStatus_Y')}` +
            ` ${this.translate.instant('LIST_N002_' + item.tnxTypeCode)}`;
        } else {
          if (item.amdReqNo && !item.amdNo) {
            eventTypeName = `${this.translate.instant('lcHeaderAmend')}`;
          } else {
            eventTypeName = `${this.translate.instant('LIST_N002_' + item.tnxTypeCode)}`;
          }
        }
      } else {
        if(item.subEvents && item.subEvents.length > 0){
          eventTypeName = this.getSubEventLabel(item.prodStatCode);
        } else{
          eventTypeName = `${this.translate.instant('N002_' + item.tnxTypeCode)}`;
        }
        
      }
      break;
  }
  // console.log('event Type Name : ',eventTypeName);
  return eventTypeName;
}

getSubEventLabel(prodStatCode){
  const CLAIM_PRESENT_CODES = ['04','05','12','13','14','15','23','26','33', '44','45','84','85','87','88','A1'];
  const AMENDMENT_CODES = ['08','31','32','A8'];
  if(CLAIM_PRESENT_CODES.includes(prodStatCode)){
    return `${this.translate.instant('N005_84')}`;
  }
  else if(AMENDMENT_CODES.includes(prodStatCode)){
    return `${this.translate.instant('LIST_N002_03')}`;
  }else{
    return `${this.translate.instant('N002_' + prodStatCode)}`;
  }
}

  saveReviewDetails(keys, values) {
    let reviewdata: { 'key': any, 'value': any, 'layoutClass': any, 'feildType': any };

    for (let i = 0; i < keys.length; i++) {
      if (values[i] !== undefined && values[i] !== null && values[i] !== '') {
        if (values[i] !== undefined && keys[i].feildType !== undefined && keys[i].feildType !== 'currency' &&
              keys[i].feildType !== 'currencyE' && keys[i].feildType !== FccGlobalConstant.TERM_CODE) {
          if (keys[i].feildType === 'translateCodeField' && this.checkSwiftVersionFields(keys[i])) {
            const apiFieldMappingValue = keys[i].apiMapping;
            reviewdata = { key: keys[i].label, value: this.translate.instant(apiFieldMappingValue.concat('_').concat(values[i])),
              layoutClass: keys[i].layoutClass, feildType: keys[i].feildType };
            this.reviewDetail.push(reviewdata);
          } else if (keys[i].feildType === 'translateField') {
            reviewdata = { key: keys[i].label, value: this.translate.instant(values[i]),
              layoutClass: keys[i].layoutClass, feildType: keys[i].feildType };
            this.reviewDetail.push(reviewdata);
          } else if (keys[i].feildType === 'account') {
            reviewdata = { key: keys[i].label, value: values[i + 1].concat(FccGlobalConstant.BLANK_SPACE_STRING).concat(values[i]),
              layoutClass: keys[i].layoutClass, feildType: keys[i].feildType };
            this.reviewDetail.push(reviewdata);

          } else if (this.commonService.isNonEmptyValue(keys[i].apiMapping)
                && keys[i].apiMapping === FccGlobalConstant.TOPIC) {
            reviewdata = { key: keys[i].label,
              value: this.translate.instant(FccGlobalConstant.PARAMETER_P321.concat('_').concat(values[i])),
              layoutClass: keys[i].layoutClass, feildType: keys[i].feildType };
              this.reviewDetail.push(reviewdata);
          } else if (this.commonService.isNonEmptyValue(keys[i].apiMapping)
              && keys[i].apiMapping === FccGlobalConstant.ADVICES_TYPE) {
              reviewdata = { key: keys[i].label,
              value: this.translate.instant(FccGlobalConstant.PARAMETER_P323.concat('_').concat(values[i])),
              layoutClass: keys[i].layoutClass, feildType: keys[i].feildType };
              this.reviewDetail.push(reviewdata);
          }
          else if (this.commonService.isNonEmptyValue(keys[i].apiMapping)
                && keys[i].apiMapping === FccGlobalConstant.PRIORITY) {
            reviewdata = { key: keys[i].label,
              value: this.translate.instant(FccGlobalConstant.PARAMETER_P322.concat('_').concat(values[i])),
              layoutClass: keys[i].layoutClass, feildType: keys[i].feildType };
              this.reviewDetail.push(reviewdata);
          }else if (this.commonService.isNonEmptyValue(keys[i].apiMapping)
                && keys[i].apiMapping === FccGlobalConstant.TOPIC_HELPDESK) {
              reviewdata = { key: keys[i].label,
              value: this.translate.instant(FccGlobalConstant.PARAMETER_P320.concat('_').concat(values[i])),
              layoutClass: keys[i].layoutClass, feildType: keys[i].feildType };
              this.reviewDetail.push(reviewdata);
          } else if (this.commonService.isNonEmptyValue(keys[i].apiMapping)
                && keys[i].apiMapping === FccGlobalConstant.SUBTOPIC) {
            reviewdata = { key: keys[i].label,
              value: this.translate.instant(FccGlobalConstant.PARAM_P812.concat('_').concat(values[i])),
              layoutClass: keys[i].layoutClass, feildType: keys[i].feildType };
              this.reviewDetail.push(reviewdata);

          } else if (this.commonService.isNonEmptyValue(keys[i].apiMapping)
               && keys[i].apiMapping === FccGlobalConstant.API_MAPPING_KEY_SUB_PROD_CODE) {
            reviewdata = { key: keys[i].label,
              value: this.translate.instant(FccGlobalConstant.CODEDATA_SUB_PROD_CODE_N047.concat('_').concat(values[i])),
              layoutClass: keys[i].layoutClass, feildType: keys[i].feildType };
              this.reviewDetail.push(reviewdata);

          } else {
             reviewdata = { key: keys[i].label, value: this.commonService.decodeHtml(values[i]),
               layoutClass: keys[i].layoutClass, feildType: keys[i].feildType };
             if (values[i] === 'liabAmount') {
                this.reauthService.getConfigurationValue('DISPLAY_LIABILITY_AMOUNT').subscribe((val: any) => {
                  this.liabAmtDisplay = val;
                  if (this.liabAmtDisplay !== 'false' && this.liabAmtDisplay !== 'undefined' && this.liabAmtDisplay !== null) {
                    this.reviewDetail.push(reviewdata);
                  }
                });
              }
              else {
                this.reviewDetail.push(reviewdata);
               }
          }
        } else if (values[i] !== undefined && keys[i].feildType !== undefined && keys[i].feildType === 'currency') {
          this.currency = values[i];
        } else if (values[i] !== undefined && keys[i].feildType !== undefined && keys[i].feildType === FccGlobalConstant.TERM_CODE) {
          const termCodeValue = keys[i].translateValue;
          this.termCode = this.translate.instant(termCodeValue.concat(values[i]));
        }
      }
    }
  }



  classObject() {
    const value = this.coloumNo;
    const totalValue = 12;
    const columnValue = totalValue / value;
    return 'p-col-' + columnValue;
  }


  ngOnDestroy() {
    this.reviewDetail = [];
    this.currency = '';
    this.termCode = '';
    if (this.subscription && this.subscription.length > 0) {
      this.subscription.forEach(subs => subs.unsubscribe());
    }
  }

  getCurrencySymbol(curCode: string): string {
    if(this.currencySymbolDisplayEnabled){
    return curCode + "   " +this.commonService.getCurrencySymbol(curCode, '');
    }
    else{
      return curCode;
    }
  }

  // Display this only if swift version is greater than or equal to 2021
  // If No SWIFT version is mentioned in the model then it should be true always

  checkSwiftVersionFields(key: any) {
    let isSwift2021 = false;
    if (key.swiftVersion !== undefined && key.swiftVersion !== null && key.swiftVersion !== '') {
      this.commonService.getSwiftVersionValue();
      if (this.commonService.swiftVersion >= key.swiftVersion) {
        isSwift2021 = true;
      }
    } else if (key.swiftVersion === undefined || key.swiftVersion === null || key.swiftVersion === '') {
      isSwift2021 = true;
    }
    return isSwift2021;
  }

  @HostListener('window:resize', [])
  handleScreenResize() {
    this.innerWidth = window.innerWidth;
  }


  borderClass(i: number): string {
    i = i + 1;

    // For items greater than 6;
    if (this.reviewDetail.length >= 6) {

      // For large screen
      if (this.innerWidth > 992) {
        if (i % 6 === 0) {
          return '';
        }
      }

      // For medium screen
      if (this.innerWidth < 992 && this.innerWidth >= 768) {
        if (i % 3 === 0) {
          return '';
        }
      }

      // For small screen
      if (this.innerWidth < 768) {
        if (i % 2 === 0) {
          return '';
        }
      }
    } else {
       // For large screen
       if (this.innerWidth > 992) {
        if (i % 4 === 0) {
          return '';
        }
      }

      // For medium screen
      if (this.innerWidth < 992 && this.innerWidth >= 768) {
        if (i % 3 === 0) {
          return '';
        }
      }

      // For small screen
      if (this.innerWidth < 768) {
        if (i % 2 === 0) {
          return '';
        }
      }
    }

    if ((this.reviewDetail.length > i) && this.lang !== 'ar') {
      return 'border-class';
    } else if ((this.reviewDetail.length > i) && this.lang === 'ar') {
      return 'border-class-left';
    } else {
      return '';
    }
  }

  displayMetroline(event) {
    if (event) {
      this.hideMetroline = true;
    }
  }

  isShowProductType(response: any, displayKeys: any) {
    if (response.body.product_code == FccGlobalConstant.PRODUCT_UT && 
      response.body.upload_format == FccGlobalConstant.MULTI_UPLOAD_FORMAT) {
      const index = displayKeys.findIndex(item => item.apiMapping === FccGlobalConstant.UT_PRODUCT_TYPE);
      if (index > -1) {
        displayKeys.splice(index, 1);
      }
    }
  }
}
