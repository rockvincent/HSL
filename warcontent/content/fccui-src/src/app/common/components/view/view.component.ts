import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';

import { FCCFormControl, FCCFormGroup } from '../../../base/model/fcc-control.model';
import { ProductStateService } from '../../../corporate/trade/lc/common/services/product-state.service';
import { FccGlobalConstant } from '../../core/fcc-global-constants';
import { CommonService } from '../../services/common.service';
import { FormAccordionPanelService } from '../../services/form-accordion-panel.service';
import { PdfGeneratorService } from '../../services/pdf-generator.service';
import { TabPanelService } from '../../services/tab-panel.service';
import { TransactionDetailService } from './../../services/transactionDetail.service';
import { ListDefService } from '../../services/listdef.service';
import { BulkPdfService } from '../../services/bulk-pdf.service';
import { ProductMappingService } from '../../services/productMapping.service';
import { MessageService } from 'primeng';
import { FccGlobalConstantService } from '../../core/fcc-global-constant.service';
import { Subject, Subscription } from 'rxjs';
import { AdminCommonService } from '../../../corporate/cash/services/admin-common.service';
//import { DynamicDialogConfig } from 'primeng/dynamicdialog';
//import { ProductMappingService } from '../../services/productMapping.service';


interface CardData {
  value: string;
  viewValue: string;
  tnxCodeValue?: string;
  subTnxValue?: string;
  productStatCode?: string;
}
@Component({
  selector: 'app-view',
  templateUrl: './view.component.html',
  styleUrls: ['./view.component.scss']
})
export class ViewComponent implements OnInit, OnDestroy {
  eventTnxStatCode: any;
  showSpinner = true;
  tableResult: any;
  bkCardData: any;
  listDataDownloadLimit: any;
  queryParams: any;
  message: string;
  contextPath: any;
  showBanner: boolean = false;
  companyAlertId: any;
  companyAlertName: any;
  option: any;

  constructor(protected activatedRoute: ActivatedRoute, protected stateService: ProductStateService,
              protected pdfGeneratorService: PdfGeneratorService, protected tabPanelService: TabPanelService,
              public translate: TranslateService, protected commonService: CommonService, protected listService: ListDefService,
              protected transactionDetailService: TransactionDetailService, protected bulkPdfService: BulkPdfService,
              protected formAccordionPanelService: FormAccordionPanelService, protected productMappingService: ProductMappingService,
              protected messageService: MessageService, protected fccGlobalConstantService: FccGlobalConstantService,
              protected adminService: AdminCommonService) { }
  transactionId;
  referenceId;
  tnxTypeCode;
  alertTemplateId;
  operation;
  mode;
  xmlName;
  filterParams;
  tnxIds: string[] = [];
  tnxIdList = new Map();
  refIdList = new Map();
  alertTemplateIdList = new Map();
  lastTnxId = '';
  amendedTransactionList = [];
  lastTnxType = '';
  selectedEvent: string;
  amendProductsList = [FccGlobalConstant.PRODUCT_LC, FccGlobalConstant.PRODUCT_SI, FccGlobalConstant.PRODUCT_BG,
    FccGlobalConstant.PRODUCT_EC];
  amendCompareVisible = false;
  currentTransactionSelected = {};
  productCode;
  subProductCode;
  eventRequiredForEnquiry: any;
  eventTypeCode = 'eventTypeCode';
  params: any = {};
  paramsForSecondCard: any = {};
  pdfData: Map<string, FCCFormGroup>;
  sectionNames: string[];
  tabSectionControlMap: Map<string, Map<string, FCCFormControl>>;
  readonly param = 'params';
  readonly grouphead = 'grouphead';
  readonly previewScreen = 'previewScreen';
  translateLabel = 'translate';
  translateValue = 'translateValue';
  dir: string = localStorage.getItem('langDir');
  modelJson: any;
  accordionSectionsList: string[] = [];
  eventSubTnxTypeCode: any;
  displayCode: any;
  pdfDownload = `${this.translate.instant('pdfDownload')}`;
  tnxIdForAmend = 'tnxIdForAmend';
  previousTnxIdForAmend = 'previousTnxIdForAmend';
  secondCardData: CardData[] = [];
  transactionList = [];
  previousTnxId = '';
  previousTnxTypeCode = '';
  tradeProducts = [];
  amendCompare: boolean;
  viewScreen: boolean;
  adminBulkUploadTemplateProduct = FccGlobalConstant.PRODUCT_UT;
  ListDefForBKViewMode$ : Subscription;
  issubprodapplicable:boolean = false;
  master: boolean;
  templateAlertName: any;
  
  ngOnInit() {
    const tnxid = 'tnxid';
    const referenceid = 'referenceid';
    const modeValue = 'mode';
    const prodCode = 'productCode';
    const componentType = 'componentType';
    const accordionViewRequired = 'accordionViewRequired';
    const tnxTypeCode = 'tnxTypeCode';
    const operation = 'operation';
    const eventTnxStatCode = 'eventTnxStatCode';
    const eventSubTnxTypeCode = 'subTnxTypeCode';
    const productCode = 'productCode';
    const subProductCode = 'subProductCode';
    const alertTemplateId = 'alertTemplateId';
    const companyAlertId = 'companyAlertId';
    const companyAlertName = 'companyAlertName';
	const templateAlertName = 'templateAlertName';
    const option = 'option';
    this.viewScreen = true;
    this.contextPath = this.fccGlobalConstantService.contextPath;
    this.activatedRoute.queryParams.subscribe(params => {
      if(params && params[referenceid]) {
        this.transactionId = params[tnxid];
        this.referenceId = params[referenceid];
        this.productCode = this.referenceId.substring(FccGlobalConstant.LENGTH_0, FccGlobalConstant.LENGTH_2);
        this.tnxTypeCode = params[tnxTypeCode];
        this.operation = params[operation];
        this.eventTnxStatCode = params[eventTnxStatCode];
        this.eventSubTnxTypeCode = params[eventSubTnxTypeCode];
        this.subProductCode = params[subProductCode];
        this.commonService.putQueryParameters('tnxid', this.transactionId);
        this.queryParams = params;
      }else if(params && params[alertTemplateId]){
        this.alertTemplateId = params[alertTemplateId];
        this.templateAlertName = params[templateAlertName];
        this.productCode = params[productCode];
        this.tnxTypeCode = params[tnxTypeCode];
        this.operation = params[operation];
        this.queryParams = params;
      }else if(params && params[companyAlertId]){
        this.companyAlertId = params[companyAlertId];
        this.productCode = params[productCode];
        this.tnxTypeCode = params[tnxTypeCode];
        this.operation = params[operation];
        this.option = params[option];
        this.queryParams = params;
        this.companyAlertName = params[companyAlertName];
      }
    });
    this.amendCompare = this.checkAmendNeeded();
    if (!this.amendCompare) {
      this.fetchPreviousTnxDetails();
    }
    this.mode = 'view';
    this.params[prodCode] = this.productCode;
    this.params[modeValue] = this.mode;
    this.params[FccGlobalConstant.refId] = this.referenceId;
    this.params[FccGlobalConstant.tnxId] = this.transactionId;
    this.params[componentType] = 'summaryDetails';
    this.params[accordionViewRequired] = true;
    this.params[tnxTypeCode] = this.tnxTypeCode;
    this.params[operation] = this.operation;
    this.params[eventTnxStatCode] = this.eventTnxStatCode;
    this.params[FccGlobalConstant.SUB_TRANSACTION_TYPE_CODE] = this.eventSubTnxTypeCode;
    this.params[FccGlobalConstant.eventTab] = true;
    this.params[FccGlobalConstant.transactionTab] = true;
    if(this.alertTemplateId){
      this.params[alertTemplateId] = this.alertTemplateId;
    }
    if(this.companyAlertId){
      this.params[companyAlertId] = this.companyAlertId;
    }
    if(this.companyAlertName){
      this.params[companyAlertName] = this.companyAlertName;
    }
    if(this.templateAlertName) {
      this.params[templateAlertName] = this.templateAlertName;
    }
    this.displayCode = this.commonService.displayLabelByCode(this.productCode, this.subProductCode, this.queryParams['option'],this.mode);
    if (this.amendCompare) {
      if (this.transactionId) {
        if(this.subProductCode !== undefined && this.subProductCode !== ''){
          this.fetchDetails(this.transactionId, this.productCode, this.subProductCode);
        }else{
          if(this.productCode == FccGlobalConstant.PRODUCT_UT) {
            this.adminService.fetchAdminDetailsData(this.transactionId, this.productCode, false,
              '', false, 'N',this.queryParams['category']).subscribe((res) => {
              const responseObj = res.body;
              this.referenceId = responseObj.template_name;
              if (responseObj) {
                if (responseObj.prod_stat_code) {
                  this.params[FccGlobalConstant.eventprodStatCode] = responseObj.prod_stat_code;
                }
                if (responseObj.tnx_stat_code) {
                  this.params[FccGlobalConstant.eventTnxStatCode] = responseObj.tnx_stat_code;
                }
                if (responseObj.sub_tnx_type_code) {
                  this.params[FccGlobalConstant.SUB_TRANSACTION_TYPE_CODE] = responseObj.sub_tnx_type_code;
                  this.showSpinner = false;
                }
                this.showSpinner = false;
              }
            });
          } else {
            this.fetchDetails(this.transactionId, this.productCode);
          }
        }
      } else if (this.referenceId) {
        if(this.subProductCode !== undefined && this.subProductCode !== ''){
          this.fetchDetails(this.referenceId,this.productCode, this.subProductCode, false, true);
        }else{
          this.fetchDetails(this.referenceId);
        }
      }else if(this.alertTemplateId){
        this.fetchAlertDetails(this.alertTemplateId);
      }else if(this.companyAlertId){
        this.fetchAlertDetails(this.companyAlertId);
      }
    }
    if(this.productCode === FccGlobalConstant.PRODUCT_LC ||
      this.productCode === FccGlobalConstant.PRODUCT_SI ||
      this.productCode === FccGlobalConstant.PRODUCT_EC ||
      this.productCode === FccGlobalConstant.PRODUCT_BG){
        this.fetchMasterDetails();
    }

    this.ListDefForBKViewMode$ = this.commonService.ListDefForBKViewMode.subscribe(data=>{
      if(data){
        this.getColumnsInBulkPDF(data);
      }
    });
  }

  warningMessage(): string {
    this.message = `${ this.translate.instant('fullDownloadWarningMessage') }`;
    return this.message.replace('_', sessionStorage.getItem('listDataMaxRecordsDownload'));
  }
  fetchMasterDetails(){
    this.transactionDetailService.fetchTransactionDetails(this.referenceId).subscribe(response => {
      const responseObj = response.body;
      if (responseObj) {
        this.commonService.masterTnxResponse = responseObj;
      }
     });
  }
  checkAmendNeeded(){
    if(this.amendProductsList.includes(this.productCode)){
      if(this.tnxTypeCode === FccGlobalConstant.N002_AMEND
        && (this.eventTnxStatCode === FccGlobalConstant.N004_UNCONTROLLED || this.eventTnxStatCode === FccGlobalConstant.N004_CONTROLLED)){
        return false;
      } else {
        return true;
      }
    }
    return true;
  }

  fetchPreviousTnxDetails() {
    this.xmlName = this.commonService.getAmendXML(this.productCode);
    const refIdkey = 'ref_id';
    const refId = {};
    refId[refIdkey] = this.referenceId;
    this.filterParams = JSON.stringify(refId);
    const paginatorParams = {};
    this.listService.getTableData(this.xmlName, this.filterParams , JSON.stringify(paginatorParams))
      .subscribe(result => {
          if (result && this.transactionId && this.amendCompare) {
            if(this.subProductCode !== undefined && this.subProductCode !== ''){
              this.fetchDetails(this.transactionId, this.productCode, this.subProductCode);
            }else{
             this.fetchDetails(this.transactionId, this.productCode);
            }
          } else if (result && this.referenceId && this.amendCompare) {
            if(this.subProductCode !== undefined && this.subProductCode !== ''){
              this.fetchDetails(this.referenceId, this.productCode, this.subProductCode, false, true);
            }else{
              this.fetchDetails(this.referenceId);
            }
          }
        for (let i = 0; i < result.count; i++) {
          const TNX_ID = result.rowDetails[i].index.find(x => x.name == "tnx_id").value;
          if (this.tnxIds.indexOf(TNX_ID) === -1) {
            this.tnxIdList.set(i.toString(), result.rowDetails[i].index[1].value);
            this.tnxIds.push(TNX_ID);
            this.refIdList.set(i.toString(), result.rowDetails[i].index[0].value);
            this.lastTnxId = TNX_ID;
            this.transactionList.push({ 
              currentTnxId: TNX_ID, 
              tnxTypeCode: result.rowDetails[i].index.find(x => x.name == "tnx_type_code").value, 
              subTnxType: result.rowDetails[i].index.find(x => x.name == "sub_tnx_type_code").value, 
              productStatCode: result.rowDetails[i].index.find(x => x.name == "prod_stat_code").value
            });
            }
          }
          this.showSpinner = false;
        this.populateSecondCard();
      });
  }

  populateSecondCard() {
    const modeValue = 'mode';
    const prodCode = 'productCode';
    const componentType = 'componentType';
    const accordionViewRequired = 'accordionViewRequired';
    const tnxTypeCode = 'tnxTypeCode';
    const operation = 'operation';
    const eventTnxStatCode = 'eventTnxStatCode';
    this.paramsForSecondCard[prodCode] = this.productCode;
    this.paramsForSecondCard[modeValue] = this.mode;
    this.paramsForSecondCard[FccGlobalConstant.refId] = this.referenceId;
    this.paramsForSecondCard[FccGlobalConstant.tnxId] = this.transactionId;
    this.paramsForSecondCard[componentType] = 'summaryDetails';
    this.paramsForSecondCard[accordionViewRequired] = false;
    this.paramsForSecondCard[tnxTypeCode] = this.tnxTypeCode;
    this.paramsForSecondCard[operation] = this.operation;
    this.paramsForSecondCard[eventTnxStatCode] = this.eventTnxStatCode;
    this.paramsForSecondCard[FccGlobalConstant.eventTab] = false;
    this.paramsForSecondCard[this.tnxIdForAmend] = this.transactionId;
    this.paramsForSecondCard[this.previousTnxIdForAmend] = this.transactionList[0].currentTnxId;
  }

  private fetchDetails(id: any, productCode?: undefined, subProductCode?:undefined, isTemplate = false, isRefId = false) {
    this.transactionDetailService.fetchTransactionDetails(id, productCode, isTemplate, subProductCode, isRefId,
      FccGlobalConstant.CODE_N).toPromise()
      .then(response => {
      const responseObj = response.body;
      if (responseObj) {
        if (responseObj.prod_stat_code) {
          this.params[FccGlobalConstant.eventprodStatCode] = responseObj.prod_stat_code;
        }
        if (responseObj.tnx_stat_code) {
          this.params[FccGlobalConstant.eventTnxStatCode] = responseObj.tnx_stat_code;
        }
        if (responseObj.sub_tnx_type_code) {
          this.params[FccGlobalConstant.SUB_TRANSACTION_TYPE_CODE] = responseObj.sub_tnx_type_code;
          this.showSpinner = false;
        }
        this.commonService.getBankDetailsRequest(responseObj);
        this.commonService.setOtherModelIdFromDetailsVal(productCode, subProductCode, responseObj);
        this.showSpinner = false;
      }
    });
  }

  private fetchAlertDetails(id:any,productCode?:undefined){
    this.showSpinner = false;
  }

  checkCashBulk(queryParams: any): boolean {
    const data = {
      productCode: queryParams[FccGlobalConstant.PRODUCT],
      category: queryParams[FccGlobalConstant.CATEGORY],
      option: queryParams[FccGlobalConstant.OPTION],
      refId: queryParams[FccGlobalConstant.REFERENCE_ID]
    };
    return this.commonService.getBulkCashStatus(data);
  }

  ngAfterViewInit() {
    this.translate.get('corporatechannels').subscribe(() => {
      const loadForEventParams = {
        referenceId: this.referenceId,
        transactionId: this.transactionId,
        eventTnxTypeCode: this.tnxTypeCode,
        param: this.params,
        stateTypeNotReq: true
      };
      this.commonService.loadForEventValues.next(loadForEventParams);
    });
    const data = {
      productCode: this.queryParams[FccGlobalConstant.PRODUCT],
      category: this.queryParams[FccGlobalConstant.CATEGORY],
      option: this.queryParams[FccGlobalConstant.OPTION],
      refId: this.queryParams[FccGlobalConstant.REFERENCE_ID]
    };
    if (this.checkCashBulk(this.queryParams)) {
      this.commonService.loadDefaultConfiguration().subscribe(response => {
        if (response) {
          this.listDataDownloadLimit = response.listDataMaxRecordsDownload;
          this.getColumnsInBulkPDF(this.bulkPdfService.getBulkPreviewListdef());
          this.transactionDetailService.getBulkTransactionSummary(data.refId, this.queryParams[FccGlobalConstant.TNXID],
            FccGlobalConstant.PRODUCT_FT).subscribe((responseData) => {
            if (responseData) {
              this.bkCardData = responseData;
              this.bkCardData.body.totalFTRecordsView = String(this.bkCardData.body.totalFTRecordsView);
            }
          });
        }
      });
    }
  }
  ngOnDestroy() {
    this.transactionId = null;
    this.referenceId = null;
    this.productCode = null;
    this.tnxTypeCode = null;
    this.mode = null;
    this.operation = null;
    this.eventTnxStatCode = null;
    this.commonService.pdfDecodeValue = false;
    this.commonService.masterTnxResponse = null;
    this.bkCardData = null;
    this.commonService.setListTableData(null);
    if(this.commonService.isnonEMptyString(this.ListDefForBKViewMode$)){
      this.ListDefForBKViewMode$.unsubscribe();
    }
  }

  OnEnterKey(event) {
    if (event.code === 'Enter') {
      this.downloadPDF();
    }
  }

  downloadPDF() {
    this.modelJson = this.stateService.getProductModel();
    this.showBanner = this.bulkPdfService.count > this.listDataDownloadLimit;
    this.populatePDFData();
    const language = localStorage.getItem('language');
    this.translate.use(language ? language : 'en' );
    const data = {
      productCode: this.productCode,
      category: this.commonService.getQueryParametersFromKey(FccGlobalConstant.CATEGORY),
      option: this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION)
    };
    if (this.commonService.getBulkCashStatus(data) && this.commonService.isNonEmptyValue(this.bkCardData)) {
      const cardControl: any = this.pdfData.get('transactionsSummary').get('transactionSummaryDetails');
      this.pdfData.get('transactionsSummary').get('transactionSummaryDetails')[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] =
      this.productMappingService.getDetailsOfCardData(this.bkCardData?.body, cardControl, true);
      this.pdfData.get('transactionsSummary').get('transactionTable')[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA] =
      this.commonService.getListTableData();
      this.pdfData.get('transactionsSummary').get('transactionTable')[FccGlobalConstant.PARAMS][FccGlobalConstant.COLUMNS] =
      this.bulkPdfService.cols;
      if (this.bulkPdfService.count > this.listDataDownloadLimit) {
        const tosterObj = {
          life: 5000,
          key: 'tc',
          severity: 'warn',
          summary: `${ this.translate.instant('disclaimerToasterMessage') }`,
          detail: this.message
        };
        this.messageService.add(tosterObj);
      }
    }
    if (data.productCode === FccGlobalConstant.PRODUCT_SE && this.subProductCode === FccGlobalConstant.SUB_PRODUCT_CODE_BK_UPL) {
      this.pdfData.get(FccGlobalConstant.BU_GEN_DETAILS).get(FccGlobalConstant.SF_TABLE)[
        FccGlobalConstant.PARAMS][FccGlobalConstant.DATA] = this.commonService.getData();
      this.pdfData.get(FccGlobalConstant.BU_GEN_DETAILS).get(FccGlobalConstant.SF_TABLE)[
        FccGlobalConstant.PARAMS][FccGlobalConstant.COLUMNS] = this.commonService.getColumns();
    }
    this.translate.get('corporatechannels').subscribe(() => {
      // eslint-disable-next-line no-console
      console.log('to ensure that the translations are loaded via making this sequential call');
      this.pdfGeneratorService.createPDF(
        this.pdfData,
        this.modelJson,
        this.referenceId,
        this.productCode,
        FccGlobalConstant.VIEW_SCREEN,
        this.transactionId,
        this.subProductCode,
        this.operation,
        this.tnxTypeCode,
        this.eventTnxStatCode
      );
    });
  }

  populatePDFData() {
    this.pdfData = new Map();
    this.sectionNames = this.stateService.getSectionNames();
    if (((this.commonService.isEmptyValue(this.transactionId)) ||
      this.commonService.isViewPopup || this.commonService.parent) && this.mode !== FccGlobalConstant.INITIATE &&
      this.mode !== FccGlobalConstant.EXISTING && (this.mode !== FccGlobalConstant.DRAFT_OPTION && this.eventSubTnxTypeCode !== '03')) {
        this.master = true;
      } else {
        this.master = false;
      }
    this.sectionNames.forEach(sectionName => {
      if (this.modelJson[sectionName] !== undefined && this.tabPanelService.isTabPanel(this.modelJson[sectionName])) {
        this.tabPanelService.initializeMaps(sectionName, this.stateService.getSectionData(sectionName, this.productCode,
           this.master));
        if(this.productCode === FccGlobalConstant.PRODUCT_AL){
          this.tabPanelService.initializeMapsForSF(sectionName, 
            this.stateService.getSectionData(sectionName, undefined, false, 'TNXSTATE'));
        }
        this.tabSectionControlMap = this.tabPanelService.getTabSectionControlMap();
        if (this.tabSectionControlMap.has(sectionName)) {
          const tabForm = new FCCFormGroup({});
          for (const [fieldName, control] of this.tabSectionControlMap.get(sectionName)) {
            let previewScreen = control[this.param][this.previewScreen];
            previewScreen = previewScreen === false ? false : true;
            if (fieldName && previewScreen) {
              tabForm.addControl(fieldName, control);
            }
          }
          this.pdfData.set(sectionName, tabForm);
        }
      } else if (this.modelJson[sectionName] !== undefined &&
        this.formAccordionPanelService.isFormAccordionPanel(this.modelJson[sectionName], undefined, undefined)) {
        this.formAccordionPanelService.initializeFormAccordionMap(sectionName,
          this.stateService.getSectionData(sectionName, this.productCode));
        const accordionPanelForm = new FCCFormGroup({});
        const accordionSubSectionAndControlsListMap = this.formAccordionPanelService.getAccordionSubSectionAndControlsListMap();
        const subSectionControlsMap = accordionSubSectionAndControlsListMap.get(sectionName);
        subSectionControlsMap.forEach((subSectionControlsList: FCCFormControl[], subSectionName: string) => {
          const accordionPanelSubSectionForm = new FCCFormGroup({});
          subSectionControlsList.forEach((subSectionControl) => {
            let previewScreen = subSectionControl[this.param][this.previewScreen];
            previewScreen = previewScreen === false ? false : true;
            if (previewScreen) {
            accordionPanelSubSectionForm.addControl(subSectionControl.key, subSectionControl);
            }
          });
          accordionPanelForm.addControl(subSectionName, accordionPanelSubSectionForm);
        });
        this.accordionSectionsList.push(sectionName);
        this.pdfData.set(sectionName, accordionPanelForm);
      } else {
        const value: FCCFormGroup = this.stateService.getSectionData(sectionName, this.productCode);
        this.setValuesforNewLCAmt(sectionName,value);
        this.pdfData.set(sectionName, value);
      }
    });
    if (this.accordionSectionsList.length > 0) {
      this.pdfGeneratorService.setAccordionList(this.accordionSectionsList);
    }
  }

  setValuesforNewLCAmt(sectionName: string, value: FCCFormGroup) {
    if(sectionName === FccGlobalConstant.AMOUNT_CHARGE_DETAILS && value &&
      value.get('newLCAmt') &&
      this.mode == FccGlobalConstant.VIEW && this.operation == FccGlobalConstant.PREVIEW)
      {
        value.get('newLCAmt')[this.param][FccGlobalConstant.PREVIOUSVALUE] =
        value.get('orgLCAmt').value;
        value.get('newLCAmt')[this.param][FccGlobalConstant.PREVIOUSCOMPAREVALUE] =
        value.get('orgLCAmt').value;
      }
  }

  getColumnsInBulkPDF(xmlName){
    this.bulkPdfService.getColumns(xmlName,
              this.queryParams[FccGlobalConstant.REFERENCE_ID], this.listDataDownloadLimit,this.productCode,this.subProductCode );
  }

  getProductCode() {
    if(this.productCode == 'AL') {
      return false;
    } else if(this.productCode == this.adminBulkUploadTemplateProduct) {
      return false;
    } else {
      return true;
    }
  }

  decodeName(encodedName){
    if(this.commonService.isnonEMptyString(encodedName)){
        return this.isNameEncoded(encodedName) ? decodeURIComponent(encodedName) : encodedName;
    }else{
      return FccGlobalConstant.EMPTY_STRING;
    }
  }

  isNameEncoded(name){
    try {
      return name !== decodeURIComponent(name);
    } catch (e) {
      return false;
    }
  }
}

