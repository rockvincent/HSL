import { FilelistService } from './../../../corporate/trade/lc/initiation/services/filelist.service';
import { UtilityService } from './../../../corporate/trade/lc/initiation/services/utility.service';
import { Router } from '@angular/router';
import { FormSubmitService } from './../../services/form-submit.service';
import { TranslateService } from '@ngx-translate/core';
import { FccGlobalConstant } from '../../core/fcc-global-constants';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonService } from './../../services/common.service';
import { FccConstants } from '../../core/fcc-constants';
import { FcmErrorHandlingService } from '../../services/fcm-error-handling.service';
import { Subscription } from 'rxjs';
import { FCMPaymentsConstants } from '../../../corporate/cash/payments/single/model/fcm-payments-constant';

@Component({
  selector: 'app-review-submit-button',
  templateUrl: './review-submit-button.component.html',
  styleUrls: ['./review-submit-button.component.scss']
})
export class ReviewSubmitButtonComponent implements OnInit, OnDestroy {

  currency;
  widgetDetails: any;
  componentDetails: any;
  widgets;
  masterData;
  success = `${this.translate.instant('success')}`;
  dir: string = localStorage.getItem('langDir');
  successMessage = null;
  reviewDetail = [];
  productCode: string;
  response: any;
  coloumNo;
  refId: string;
  tnxId: string;
  subProductCode: string;
  buttonItemList = [];
  tnxTypeCode: string;
  action: string;
  buttons: string;
  templateName: string;
  subTnxTypeCode: string;
  option: string;
  category: string;
  nudges = [];
  tabName ='single';
  readonly titleKey = 'titleKey';
  selectedTab$: Subscription;


  constructor(protected translate: TranslateService,
              protected formSubmitService: FormSubmitService,
              protected router: Router,
              protected utilityService: UtilityService,
              protected fileList: FilelistService,
              protected commonService: CommonService,
              protected fcmErrorHandlingService: FcmErrorHandlingService ) { }

  ngOnInit(): void {

    const noOfColoums = 'noOfColoums';
    this.widgets = this.widgetDetails ? JSON.parse(this.widgetDetails) : '';
    this.componentDetails = this.widgets.widgetData;
    this.response = this.setResponse(this.widgets.response);
    this.coloumNo = this.componentDetails[noOfColoums];
    this.productCode = this.response.product_code? this.response.product_code
      : this.response.transactionMeta ? JSON.parse(this.response.transactionMeta).product_code
      : this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
    this.action = this.response.reauthDataAction? this.response.reauthDataAction
      : this.response.transactionMeta ? JSON.parse(this.response.transactionMeta).reauthDataAction
      : undefined;
    this.templateName = this.response.template_id;
    this.tnxTypeCode = this.response.tnx_type_code;
    this.subProductCode = this.response.sub_product_code;
    this.subTnxTypeCode = this.response.sub_tnx_type_code;
    this.option = this.response?.option ? this.response?.option :
    this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION);
    this.category = this.response?.category ? this.response.category 
      : this.response.transactionMeta ? JSON.parse(this.response.transactionMeta).category
      : this.commonService.getQueryParametersFromKey(FccGlobalConstant.CATEGORY);
    if (this.response.groupId && this.commonService.isnonEMptyString(this.response.groupId)) {
      this.productCode = FccConstants.PRODUCT_TYPE_BENEFECIARY;
    } else if (this.commonService.isEmptyValue(this.productCode) && this.option === FccGlobalConstant.BENEFICIARY_MASTER_MAINTENANCE_MC
    && this.category === FccConstants.FCM) {
      this.productCode = FccConstants.PRODUCT_CODE_BENE_MAINTENANCE;
    }
    if (this.commonService.getQueryParametersFromKey('operation') === FCMPaymentsConstants.MODIFY_BATCH) {
      this.tabName = 'batch';
    } else if (this.commonService.getQueryParametersFromKey('operation') === FccGlobalConstant.UPDATE_FEATURES) {
      this.tabName = 'single';
    } else {
      if(this.response.reauthDataAction === FccGlobalConstant.SAVE_SYSTEM_FEATURES){
        this.productCode = FccConstants.PRODUCT_TYPE_ALERT;
      }

      this.selectedTab$ = this.commonService.selectedTab.subscribe((item) => {
        if(item && item.productTypeName){
          this.tabName = item.productTypeName;
        }
      });
    }

    const nudgesData = { "widgetName": this.componentDetails.widgetName };
    let option = this.commonService.getOptionQueryParameterFCM();
    option = this.commonService.isnonEMptyString(option) ? option : this.option;
    let productCode = this.commonService.getFCMProductCode(option, this.tabName);
    productCode = this.commonService.isnonEMptyString(productCode) ? productCode : this.productCode;
    if(productCode) {
      this.commonService.getNudges(JSON.stringify(nudgesData), productCode, '').then(data => {
        this.nudges = data;
      });
    }

    if (this.productCode !== FccConstants.PRODUCT_TYPE_ALERT && typeof this.templateName !== 'undefined' &&
        (typeof this.tnxTypeCode === 'undefined' || this.tnxTypeCode === '' || this.tnxTypeCode === null)
        && this.productCode !== FccConstants.PRODUCT_TYPE_BENEFECIARY) {
      this.action = FccGlobalConstant.TEMPLATE;
    }

    this.renderButton();

  }


  async renderButton() {
    if(this.commonService.isEmptyValue(this.productCode)){
      this.category = this.commonService.getQueryParametersFromKey('category');
      const option = this.commonService.getQueryParametersFromKey('option');
      if (this.commonService.isEmptyValue(this.category)) {
        this.category = this.response?.category ? this.response.category : null;
      }
      if (this.category === FccConstants.FCM){
        this.productCode = this.fcmErrorHandlingService.getFcmProductCode(option);
      }
    }
    if(this.action === FccGlobalConstant.SAVE_SYSTEM_FEATURES) {
      this.buttons = this.formSubmitService.getButtonsKeyNameForReviewSubmitSF(this.action,this.option,this.productCode,this.category);
    } else {
      this.buttons = 
      this.formSubmitService.getButtonsKeyNameForReviewSubmit(this.action,this.productCode,this.subProductCode,this.category,this.option);
    }
    this.buttonItemList = await this.formSubmitService.getButtonPermission(this.componentDetails[this.buttons],
      this.productCode, this.subProductCode, this.tnxTypeCode, this.action, this.subTnxTypeCode, this.category,this.option );

    for (let i = 0; i < this.buttonItemList.length; i++ ) {
      if (this.dir === FccGlobalConstant.LANUGUAGE_DIR_ARABIC) {
        this.buttonItemList[i].styleClass = this.buttonItemList[i].styleClass + ' buttonShiftLeft';
      } else if (this.dir === FccGlobalConstant.LANUGUAGE_DIR_OTHERLANG && i === 0) {
        this.buttonItemList[i].styleClass = this.buttonItemList[i].styleClass + ' buttonShiftRight';
        break;
      }
    }

  }

  navigateButtonUrl(url, params: JSON, button) {
    if(button && button.noSubProdCode) {
      params[FccGlobalConstant.SUB_PRODUCT_CODE] = this.subProductCode;
    }
    this.commonService.channelRefNo.next(null);
    this.utilityService.resetForm();
    this.fileList.resetList();
    this.fileList.resetDocumentList();

    if (params[FccGlobalConstant.IS_REF_ID_REQ]) {
      delete params[FccGlobalConstant.IS_REF_ID_REQ];
      params[FccGlobalConstant.REFERENCE_ID] = this.commonService.referenceId;
    }

    if (params[FccGlobalConstant.IS_TNX_ID_REQ]) {
      delete params[FccGlobalConstant.IS_TNX_ID_REQ];
      params[FccGlobalConstant.TNXID] = this.commonService.eventId ? this.commonService.eventId : this.commonService.tnxId;
    }
    const response = JSON.parse(JSON.stringify(params));
    if(url === FccGlobalConstant.PRODUCT_LISTING_SCREEN) {
      if (this.commonService.isNonEmptyValue(response.activeTab)) {
        delete params[FccGlobalConstant.ACTIVE_TAB];
      }
      if(this.commonService.istabChange) {
          params[FccGlobalConstant.ACTIVE_TAB] = this.commonService.setActiveTabIndex;
          this.commonService.previousTabIndex = this.commonService.setActiveTabIndex;
        }
        else {
          params[FccGlobalConstant.ACTIVE_TAB] = this.commonService.previousTabIndex;
        }
    }
    if(button && button.navigateListing && response.activeTab) {
      params[FccGlobalConstant.ACTIVE_TAB] = response.activeTab;
      localStorage.setItem('setrefreshTabIndex', response.activeTab);
    }
    if(params && params[FccGlobalConstant.ACTIVE_TAB] > -1) {
      localStorage.setItem('setrefreshTabIndex', params[FccGlobalConstant.ACTIVE_TAB]);
    }
    this.router.navigate([url], {
      queryParams: params,
    });
  }

  setDivStyle() {
    if (this.dir === FccGlobalConstant.LANUGUAGE_DIR_ARABIC) {
      return 'buttonArabic';
    } else {
      return 'buttonOtherLang';
    }
  }

  setResponse(response) {
    this.category = this.commonService.getQueryParametersFromKey('category')?
    this.commonService.getQueryParametersFromKey('category'): response.transactionMeta?
    JSON.parse(response.transactionMeta).category : undefined;
    if ((response.status === FccGlobalConstant.API_ERROR_CODE_500 || response.status === FccGlobalConstant.API_ERROR_CODE_401
      || response.status === FccGlobalConstant.API_ERROR_CODE_501)&& this.category === FccConstants.FCM){
      return JSON.parse(response.transactionMeta);
    }
    if (response.error && JSON.parse(response.error)[this.titleKey] === 'TECHNICAL_ERROR') {
      return JSON.parse(response.transactionMeta);
    }
    if (response.error && JSON.parse(response.transactionMeta)['reauthDataAction'] === FccGlobalConstant.SAVE_SYSTEM_FEATURES) {
      return JSON.parse(response.transactionMeta);
    }
    return response;
  }

  ngOnDestroy(): void {
    if (this.selectedTab$) {
    this.selectedTab$.unsubscribe();
    } 
  }
}
