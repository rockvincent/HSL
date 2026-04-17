import { Component, OnInit, ViewChild, OnDestroy, Input, AfterViewInit } from '@angular/core';
import { FccGlobalConstant } from '../../core/fcc-global-constants';
import { ActivatedRoute } from '@angular/router';
import { LcConstant } from '../../../corporate/trade/lc/common/model/constant';
import { ProductComponent } from '../product-component/product.component';
import { ProductStateService } from '../../../corporate/trade/lc/common/services/product-state.service';
import { FCCFormControl, FCCFormGroup } from '../../../base/model/fcc-control.model';
import { PdfGeneratorService } from '../../services/pdf-generator.service';
import { TabPanelService } from '../../services/tab-panel.service';
import { FormAccordionPanelService } from '../../services/form-accordion-panel.service';
import { CommonService } from '../../services/common.service';
import { ProductMappingService } from '../../services/productMapping.service';
import { MessageService } from 'primeng';
import { BulkPdfService } from '../../services/bulk-pdf.service';
import { TransactionDetailService } from '../../services/transactionDetail.service';
import { Subscription } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { MasterViewDetailComponent } from '../master-view-detail/master-view-detail.component';
import { MasterViewCsfDetailComponent } from '../master-view-csf-detail/master-view-csf-detail.component';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
  selector: 'app-admin-review-transaction-details',
  templateUrl: './admin-review-transaction-details.component.html',
  styleUrls: ['./admin-review-transaction-details.component.scss']
})
export class AdminReviewTransactionDetailsComponent implements OnInit, OnDestroy, AfterViewInit {

  lcConstant = new LcConstant();
  transactionId;
  referenceId;
  mode;
  productCode;
  params: any = {};
  @Input()
  eventRequiredForEnquiry: any;
  @Input()
  htmlwidgetDetails: any;
  widgets;
  widgetDetails: any;
  dir: string = localStorage.getItem('langDir');
  pdfData: Map<string, FCCFormGroup>;
  sectionNames: string[];
  tabSectionControlMap: Map<string, Map<string, FCCFormControl>>;
  modelJson: any;
  accordionSectionsList: string[] = [];
  eventSubTnxTypeCode: any;
  subProductCode: any;
  tnxTypeCode: any;
  operation: any;
  eventTnxStatCode: any;
  pdfDownload = `${this.translate.instant('pdfDownload')}`;
  control: any;
  valueStr = 'value';
  label = 'label';
  value : string;
  options = 'options';
  @ViewChild(ProductComponent) protected productComponent: ProductComponent;
  category: any;
  bkCardData: any;
  listDataDownloadLimit: any;
  queryParams: any;
  ListDefForBKViewMode$: Subscription;
  dialogRef: DynamicDialogRef;

  constructor(protected activatedRoute: ActivatedRoute, protected stateService: ProductStateService,
              protected pdfGeneratorService: PdfGeneratorService, protected tabPanelService: TabPanelService,
              protected formAccordionPanelService: FormAccordionPanelService, protected commonService: CommonService,
              protected productMappingService: ProductMappingService, protected messageService: MessageService,
              protected bulkPdfService: BulkPdfService, public translate: TranslateService,
              protected transactionDetailService: TransactionDetailService, protected translateService: TranslateService,
              protected dialogService: DialogService) {
  }
  ngAfterViewInit(): void {
    const data = {
      productCode: this.productCode,
      category: this.queryParams[FccGlobalConstant.CATEGORY],
      option: this.queryParams[FccGlobalConstant.OPTION],
      refId: this.queryParams[FccGlobalConstant.REFERENCE_ID]
    };
    if (this.commonService.getBulkCashStatus(data)) {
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

  ngOnInit(): void {

    this.widgets = this.widgetDetails ? JSON.parse(this.widgetDetails) : '';
    if (this.widgetDetails === undefined || this.widgetDetails === '') {
      this.widgets = this.htmlwidgetDetails ? JSON.parse(this.htmlwidgetDetails) : '';
    }
    const tnxid = 'tnxid';
    const referenceid = 'referenceid';
    const modeValue = 'mode';
    const prodCode = 'productCode';
    const componentType = 'componentType';
    const accordionViewRequired = 'accordionViewRequired';
    const eventTypeCode = 'eventTypeCode';
    this.activatedRoute.queryParams.subscribe(params => {
      this.transactionId = params[tnxid];
      this.referenceId = params[referenceid];
      this.productCode = params[prodCode];
      this.subProductCode = params[FccGlobalConstant.SUB_PRODUCT_CODE];
      this.tnxTypeCode = params[FccGlobalConstant.TNX_TYPE_CODE];
      this.operation = params[FccGlobalConstant.OPERATION];
      this.eventTnxStatCode = params[FccGlobalConstant.eventTnxStatCode];
      this.category = params[FccGlobalConstant.CATEGORY];
      this.queryParams = params;
    });
    this.mode = 'view';
    this.params[prodCode] = this.productCode;
    this.params[modeValue] = this.mode;
    this.params[FccGlobalConstant.CATEGORY] = this.category;
    this.params[FccGlobalConstant.refId] = this.referenceId;
    this.params[FccGlobalConstant.tnxId] = this.transactionId;
    this.params[componentType] = 'summaryDetails';
    this.params[accordionViewRequired] = true;
    this.params[FccGlobalConstant.eventRequired] = false;
    this.params[FccGlobalConstant.eventsForTransactionTab] = false;
    this.params[FccGlobalConstant.transactionTab] = true;
    this.params[FccGlobalConstant.eventTab] = false;
    if (this.eventRequiredForEnquiry === true) {
      this.params[FccGlobalConstant.eventRequired] = true;
    }
    if (this.transactionId !== undefined && this.transactionId !== '') {
      this.params[FccGlobalConstant.reviewTnxStateCode] = this.widgets.transactionCode.body.tnx_stat_code;
      this.params[FccGlobalConstant.SUB_TRANSACTION_TYPE_CODE] = String(this.widgets.transactionCode.body.sub_tnx_type_code);
      this.params[eventTypeCode] = String(this.widgets.transactionCode.body.tnx_type_code);
      this.params[FccGlobalConstant.reviewActionReqCode] = undefined;
      this.params[FccGlobalConstant.reviewprodStatCode] = this.widgets.transactionCode.body.prod_stat_code;
      if (this.widgets.transactionCode.body.tnx_type_code === FccGlobalConstant.N002_REPORTING ) {
      this.params[FccGlobalConstant.eventsForTransactionTab] = true;
      this.params[FccGlobalConstant.reviewActionReqCode] = this.widgets.transactionCode.body.action_req_code;
      }
    }
    this.ListDefForBKViewMode$ = this.commonService.ListDefForBKViewMode.subscribe(data=>{
      if(data){
        this.getColumnsInBulkPDF(data);
      }
    });
  }

  ngOnDestroy() {
    this.transactionId = null;
    this.referenceId = null;
    this.productCode = null;
    this.subProductCode = null;
    this.mode = null;
    this.tnxTypeCode = null;
    this.operation = null;
    this.eventTnxStatCode = null;
    this.commonService.pdfDecodeValue = false;
    this.bkCardData = null;
    this.commonService.setListTableData(null);
    if(this.commonService.isnonEMptyString(this.ListDefForBKViewMode$)){
      this.ListDefForBKViewMode$.unsubscribe();
    }
  }

  checkEmit(refId, tnxId, eventTypeCode, subTxnTypeCode, tnxStatusCode, actionReqCode, prodStatCode) {
    const loadEventPage = 'loadEventPage';
    this.params[FccGlobalConstant.tnxId] = tnxId;
    this.params[FccGlobalConstant.SUB_TRANSACTION_TYPE_CODE] = subTxnTypeCode;
    this.params[loadEventPage] = true;
    this.params[FccGlobalConstant.transactionTab] = false;
    this.params[FccGlobalConstant.eventTab] = true;
    this.params[FccGlobalConstant.eventTnxStatCode] = tnxStatusCode;
    this.params[FccGlobalConstant.eventActionReqCode] = actionReqCode;
    this.params[FccGlobalConstant.eventprodStatCode] = prodStatCode;
    this.productComponent.loadForEvent(refId, tnxId, eventTypeCode, this.params);
  }

  OnEnterKey(event) {
    if (event.code === 'Enter') {
      this.downloadPDF();
    }
  }

  downloadPDF() {
    this.modelJson = this.stateService.getProductModel();
    this.populatePDFData();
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
          detail: `${ this.translate.instant('fullDownloadToasterMessager', { listDataDownloadLimit: this.listDataDownloadLimit } ) }`
        };
        this.messageService.add(tosterObj);
      }
    }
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
      this.eventTnxStatCode,
      FccGlobalConstant.EMPTY_STRING
    );
  }

  populatePDFData() {
    this.pdfData = new Map();
    this.sectionNames = this.stateService.getSectionNames();
    this.sectionNames.forEach(sectionName => {
      if (this.modelJson[sectionName] !== undefined && this.tabPanelService.isTabPanel(this.modelJson[sectionName])) {
        this.setSectionNameForTab(sectionName);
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
            let previewScreen = subSectionControl[FccGlobalConstant.PARAMS][FccGlobalConstant.PREVIEW_SCREEN];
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
        this.pdfData.set(sectionName, value);
      }
    });
    if (this.accordionSectionsList.length > 0) {
      this.pdfGeneratorService.setAccordionList(this.accordionSectionsList);
    }
  }

  getColumnsInBulkPDF(xmlName){
    this.bulkPdfService.getColumns(xmlName,
              this.queryParams[FccGlobalConstant.REFERENCE_ID], this.listDataDownloadLimit,this.productCode,this.subProductCode );
  }

  setSectionNameForTab(sectionName: any) {
    this.tabPanelService.initializeMaps(sectionName, this.stateService.getSectionData(sectionName, this.productCode));
    this.tabSectionControlMap = this.tabPanelService.getTabSectionControlMap();
    if (this.tabSectionControlMap.has(sectionName)) {
      const tabForm = new FCCFormGroup({});
      for (const [fieldName, control] of this.tabSectionControlMap.get(sectionName)) {
        let previewScreen = control[FccGlobalConstant.PARAMS][FccGlobalConstant.PREVIEW_SCREEN];
        previewScreen = previewScreen === false ? false : true;
        const typeVal = control.type;
        const val = control.value;
        if (typeVal === FccGlobalConstant.inputDropdown && control[this.options]) {
          this.commonService.dropdownOption(control,val);
      }
        if (fieldName && previewScreen) {
          tabForm.addControl(fieldName, control);
        }
      }
      this.pdfData.set(sectionName, tabForm);
    }
  }

  onClickView() {
    const dir = this.dir;
    this.translateService.get('corporatechannels').subscribe(() => {
      const dialogHeader = this.translateService.instant('beneficiaryMasterDetails');
      this.dialogRef = this.dialogService.open(MasterViewCsfDetailComponent, {
        data: {
          productCode: this.productCode,
          refId: this.productCode,
          tnxId: undefined,
          accountId:this.queryParams.accountId,
          category:this.category,
          enableHeader: true,
          accordionViewRequired: true,
          parent: false,
          viewMaster: false,
          subTnxType: undefined,
          fromPopUp: true,
          terminateMaster: undefined
        },
        width: '70vw',
        header: dialogHeader,
        contentStyle: {
          height: '70vh',
          overflow: 'auto',
          backgroundColor: '#fff',
          direction: dir
        },
        styleClass: 'viewLayoutClass',
        showHeader: true,
        baseZIndex: 9999,
        autoZIndex: true,
        dismissableMask: true,
        closeOnEscape: true
       });
    });
  }
}
