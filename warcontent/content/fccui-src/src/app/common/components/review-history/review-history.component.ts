import { Component, OnInit, ViewChild, AfterViewInit, ViewChildren, QueryList, OnDestroy, EventEmitter, Input, ChangeDetectorRef, ViewContainerRef } from '@angular/core';
import { SelectItem } from 'primeng/api';
import { ListDefService } from '../../services/listdef.service';
import { FormatAmdNoService } from '../../services/format-amd-no.service';
import { TranslateService } from '@ngx-translate/core';
import { UtilityService } from './../../../corporate/trade/lc/initiation/services/utility.service';
import { CommonService } from '../../services/common.service';
import { ReviewTransactionDetailsComponent } from '../review-transaction-details/review-transaction-details.component';
import { FccGlobalConstant } from '../../core/fcc-global-constants';
import { FccGlobalConstantService } from '../../core/fcc-global-constant.service';
import { Router } from '@angular/router';
import { AmendComparisonDialogComponent } from '../amend-comparison-dialog/amend-comparison-dialog.component';
import { DialogService } from 'primeng/dynamicdialog';
import { ProductStateService } from '../../../corporate/trade/lc/common/services/product-state.service';
import { FCCFormControl, FCCFormGroup } from '../../../base/model/fcc-control.model';
import { PdfGeneratorService } from '../../services/pdf-generator.service';
import { TabPanelService } from '../../services/tab-panel.service';
import { FormAccordionPanelService } from '../../services/form-accordion-panel.service';
import { EnumMapping } from '../../../base/model/enum-mapping';
import { FormService } from '../../services/listdef-form-service';
import { FccListBoxComponent } from './../../../shared/FCCform/form-controls/modules/fcc-list-box/fcc-list-box.component';
import { forkJoin } from 'rxjs';
import { PreviewService } from '../../../corporate/trade/lc/initiation/services/preview.service';
import { EventEmitterService } from './../../services/event-emitter-service';

@Component({
  selector: 'app-review-history',
  templateUrl: './review-history.component.html',
  styleUrls: ['./review-history.component.scss']
})
export class ReviewHistoryComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input() widgetDetails: any;
  items;
  tnxID;
  refID;
  xmlName;
  productCode;
  option;
  category;
  filterParams;
  subTnxTypeCode = '';
  amdNo = '';
  boTnxId = '';
  boReleasedttm = '';
  tnxTypeCode = '';
  productStatusCode = '';
  actionReqCode = '';
  subProductCode = '';
  currentTnxId = '';
  iconValue;
  titleValue;
  labelValue;
  dateObject: any;
  dateParts: any;
  indexDetails: [] = [];
  events: SelectItem[] = [];
  response = false;
  responseValue = '';
  selectedEvent: string;
  dir: string = localStorage.getItem('langDir');
  tnxIdList = new Map();
  tnxIds: string[] = [];
  refIdList = new Map();
  entityList = new Map();
  actionMap = new Map();
  actionReqCodeList = new Map();
  tnxTypeCodeList = new Map();
  subTnxTypeCodeList = new Map();
  subProductCodeList = new Map();
  crossChildTnxList = new Map();
  tnxStatusCodeList = new Map();
  prodStatusCodeList = new Map();
  respondTnxList = new Map();
  respondTnx = true;
  respond;
  crossChildTnx;
  tnxStatCode;
  prodStatCode;
  contextPath;
  pendingActionFuchsia;
  pendingActionGrey;
  params: any = {};
  flagTo = true;
  isMaker = false;
  currentTransactionSelected = {};
  amendedTransactionList = [];
  lastTnxId = '';
  lastTnxType = '';
  amendCompareVisible = false;
  dialogRef: any;
  amendProductsList = [FccGlobalConstant.PRODUCT_LC, FccGlobalConstant.PRODUCT_SI, FccGlobalConstant.PRODUCT_BG,
    FccGlobalConstant.PRODUCT_EL, FccGlobalConstant.PRODUCT_SR, FccGlobalConstant.PRODUCT_BR, FccGlobalConstant.PRODUCT_EC,
    FccGlobalConstant.PRODUCT_IC];
  operation: any;
  selectedEventRefId: any;
  selectedEventTnxId: any;
  selectedEventTnxTypeCode: any;
  selectedEventTnxStatCode: any;
  selectedEventProdStatCode: any;
  pdfData: Map<string, FCCFormGroup>;
  sectionNames: string[];
  tabSectionControlMap: Map<string, Map<string, FCCFormControl>>;
  modelJson: any;
  crossChild: any;
  accordionSectionsList: string[] = [];
  eventSubTnxTypeCode: any;
  master: boolean;
  stateType: any;
  eventsTableData: any[] = [];
  eventsListColumns: any[] = [];
  eventsListFilterSectionJson: any[] = [];
  // productCodeList = ['LC', 'IR','EL', 'TF','SI','SR','SG', 'FT', 'BR','BG', 'LI','IC','EC','LN','TD', 'SE'];

  pageSizeOptions = [];
  listBoxSortData:any[] = [];
  eventDataEmit:EventEmitter<any> = new EventEmitter<any>();
  paginatorSortData:any={};
  isCurrencySymbolDisplayEnabled = false;

  previousSortingData:any={};
  isAmountSort:boolean = false;
  entity: any;
  selectedEntity: any;
  selectedSubProdCode: any;

  nestedTabSelectedIndex;
  @Input() data: any;
  displayEmptyDetailsSection:boolean = false;
  tabName:string;
  selectedEventSubTnxTypeCode: string;
  selectedEventProductCode: string;
  selectedEventActions: string;
  selectedEventActionReqCode: string;
  isEventEditAllowed = false;
  PRODUCTS_APPLICABLE_FOR_AMENDMENT_AWAITING_BENE_APPROVAL = [FccGlobalConstant.PRODUCT_EL, FccGlobalConstant.PRODUCT_SR,
     FccGlobalConstant.PRODUCT_BR, FccGlobalConstant.PRODUCT_EC, FccGlobalConstant.PRODUCT_IC, FccGlobalConstant.PRODUCT_LC];
  currentTabName :any;
  actionParams: any;

  subTabNames =['pendingEvents','draftEvents'];

  @ViewChild(ReviewTransactionDetailsComponent) protected reviewTransactionDetailsComponent: ReviewTransactionDetailsComponent;
  @ViewChildren(ReviewTransactionDetailsComponent)
  protected reviewTransactionDetailsComponentList: QueryList<ReviewTransactionDetailsComponent>;
  @ViewChild(FccListBoxComponent) protected fccListBoxComponent: FccListBoxComponent;

  constructor(protected listService: ListDefService, protected formatAmdNoService: FormatAmdNoService,
              protected utilityService: UtilityService, protected translate: TranslateService, protected router: Router,
              protected commonService: CommonService, protected fccGlobalConstantService: FccGlobalConstantService,
              protected dialogService: DialogService, protected stateService: ProductStateService,
              protected pdfGeneratorService: PdfGeneratorService, protected tabPanelService: TabPanelService,
              protected formAccordionPanelService: FormAccordionPanelService,protected listdefFormService: FormService,
              protected previewService: PreviewService, protected changeDetectorRef: ChangeDetectorRef,
              protected eventEmitter: EventEmitterService) { }

  ngOnInit(): void {
    this.respond = `${this.translate.instant('respond')}`;
    this.items = this.widgetDetails ? JSON.parse(this.widgetDetails) : '';
    this.refID = this.items.recordDetails.referenceId;
    this.productCode = this.items.recordDetails.productCode;
    this.contextPath = this.fccGlobalConstantService.contextPath;
    this.pendingActionFuchsia = this.contextPath + '/content/FCCUI/assets/icons/pendingActionFuchsia.svg';
    this.pendingActionGrey = this.contextPath + '/content/FCCUI/assets/icons/pendingActionGrey.svg';
    this.isCurrencySymbolDisplayEnabled = (localStorage.getItem(FccGlobalConstant.CUR_SYMBOL_ENABLED) === 'y');
    if (this.data !== undefined) {
      this.nestedTabSelectedIndex = this.data;
    }
    this.items.widgetData.displayTabs.forEach(element => {
      // If the events tab contains sub tabs, then iterate and set the listdef of the first tab.
      if (element.events && element.events.displayTabs && this.nestedTabSelectedIndex !== undefined) {
        const tabNameKey = Object.keys(element.events.displayTabs[this.nestedTabSelectedIndex]);
        this.tabName = tabNameKey[0];
        this.xmlName = element.events.displayTabs[this.nestedTabSelectedIndex][tabNameKey[0]]['child']['listdefPath'];

      } else if (element.events) {
        this.xmlName = element.events.child.listdefPath;
      }
    });
    let isSubCalled = false;
    this.eventEmitter.invokeOnTabChange.subscribe(data =>{
      if(data){
        this.currentTabName = data;
        // event id coming as 'history' for term deposite in cash
        if((data === 'history' || data === 'event') && !isSubCalled && this.eventsTableData.length > 0){
          isSubCalled = true;
          this.addEventActions(0);
          this.respondButtonforSeekBene();
          this.loadDataForPDF(this.eventsTableData[0], 0);
        }
      
    }
  }
    );
    const refIdkey = 'ref_id';
    const refId = {};
    refId[refIdkey] = this.refID;
    this.filterParams = JSON.stringify(refId);
    const paginatorParams = {};
    this.subProductCode = this.commonService.getQueryParametersFromKey('subProductCode');
    this.option = this.commonService.getQueryParametersFromKey('option');
    this.category = this.commonService.getQueryParametersFromKey('category');
    const makerPermission = this.commonService.getPermissionName(this.productCode, 'save', this.subProductCode);
    this.commonService.getUserPermission(makerPermission).subscribe(result => {
      if (result) {
        this.isMaker = true;
      } else {
        this.isMaker = false;
      }
    });
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      this.pageSizeOptions = response.EventListPageOptions;
    });
    //if (this.productCodeList.indexOf(this.productCode) >= 0) {
      this.listBoxSortData = this.previewService.getlistSortingData(this.productCode, this.tabName);
       if(this.listBoxSortData?.length){
       for (const res of this.listBoxSortData) {
         if (this.commonService.isNonEmptyValue(res.name)) {
         res.name = this.translate.instant(res.name );
           }
          }
       }
      forkJoin({
        tableData: this.listService.getTableData(this.xmlName, this.filterParams , JSON.stringify(paginatorParams)),
        metaData: this.listService.getMetaData(this.xmlName, this.productCode, ''),
      }).subscribe(({ tableData, metaData }) => {
        if(tableData.count === 0) {
          this.displayEmptyDetailsSection = true;
        }
        this.setEventsListData(tableData);
        const eventsListMetadata = metaData;
        this.eventsListColumns = this.listdefFormService.prepareColumns(eventsListMetadata);
        if(this.eventsListColumns.length !== 0){
          this.eventsListColumns.push('Event_Action');
        }
        this.eventsListFilterSectionJson = this.listdefFormService.getFields(eventsListMetadata, this.productCode);
        this.eventsListFilterSectionJson.push({
          name: 'cancel',
          type: 'button',
          localizationkey: 'cancel',
          key: 'cancel',
          styleClass: 'secondaryButton'
        });
        this.eventsListFilterSectionJson.push({
          name: 'applyBtn',
          type: 'button',
          localizationkey: 'applyBtn',
          key: 'applyBtn',
          styleClass: 'primaryButton'
        });
        if(this.eventsTableData.length > 0 && this.tabName && this.subTabNames.includes(this.tabName)){
          this.addEventActions(0);
          this.respondButtonforSeekBene();
          this.loadDataForPDF(this.eventsTableData[0], 0);
       }
        const allInputs = {
          eventsTableData: this.eventsTableData,
          eventsListColumns: this.eventsListColumns,
          eventsListFilterSectionJson: this.eventsListFilterSectionJson,
          listdefName: this.xmlName,
          tabName: this.tabName
        };
        this.eventDataEmit.next(allInputs);
    });
  //}
  }

  ngAfterViewInit() {
    if (this.flagTo) {
      this.reviewTransactionDetailsComponentList.changes.subscribe(() => {
        if (this.flagTo && !this.displayEmptyDetailsSection) {
        this.reviewTransactionDetailsComponent.checkEmit(this.refIdList.get('0'), this.tnxIdList.get('0'),
                this.tnxTypeCodeList.get('0'), this.subTnxTypeCodeList.get('0'), this.tnxStatusCodeList.get('0'),
                this.actionReqCodeList.get('0'), this.prodStatusCodeList.get('0'));
        this.flagTo = false;
        if (this.amendedTransactionList.length > 1) {
          this.currentTransactionSelected = {
            tnxId: this.amendedTransactionList[0].currentTnxId,
            tnxType: this.amendedTransactionList[0].tnxType,
            subTnxType: this.amendedTransactionList[0].subTnxType,
            productStatCode: this.amendedTransactionList[0].productStatCode,
          };
        }
        if (this.checkIfAmendTransaction('0') && this.tnxIdList.size > 1 && this.amendProductsList.indexOf(this.productCode) !== -1) {
          this.amendCompareVisible = true;
        }
        }
      });
    }
  }


  /**
   * This method renders the selected event details on the right side of the events tab.
   * Also displays respond and comparison button for applicable events.
   * @param selectedEvent
   */
  displayedSelectedEvent(selectedEvent) {
    const selectedEventIndex = selectedEvent.row_index;
    this.addEventActions(selectedEventIndex);
    const tnxIDKeys = this.tnxIdList.keys();
    let tnxId = tnxIDKeys.next();
    let flag = false;
    while (tnxId && tnxId.value !== undefined && tnxId.value !== null) {
      if (selectedEventIndex === tnxId.value) {
        flag = true;
        break;
      }
      tnxId = tnxIDKeys.next();
    }

    if (flag) {
      this.reviewTransactionDetailsComponent.checkEmit(selectedEvent.ref_id, selectedEvent.tnx_id,
        this.tnxTypeCodeList.get(selectedEventIndex), this.subTnxTypeCodeList.get(selectedEventIndex),
        this.tnxStatusCodeList.get(selectedEventIndex), selectedEvent.action_req_code,
        this.prodStatusCodeList.get(selectedEventIndex));
    } else {
      this.reviewTransactionDetailsComponent.checkEmit(selectedEvent.ref_id, '',
        this.tnxTypeCodeList.get(selectedEventIndex), this.subTnxTypeCodeList.get(selectedEventIndex),
        this.tnxStatusCodeList.get(selectedEventIndex), selectedEvent.action_req_code,
        this.prodStatusCodeList.get(selectedEventIndex));
    }
    this.displayAmendComparisionButton(selectedEventIndex);
  }

  displaySelectedSortData(sortEvent) {
     const reqParams = sortEvent['value'];
     this.addEventActions(0);
     this.respondButtonforSeekBene();
     if(reqParams._value[0]?.key != 'tnx_amt'){
      this.isAmountSort = false;
      this.previousSortingData = sortEvent;
      const sortedData = this.previewService.eventSorting(sortEvent.value,sortEvent.data);
      if (sortedData && sortedData.length > 0) {
        try {
        this.loadDataForPDF(sortedData[0], 0);
        this.selectedEvent = sortedData[0].row_index;
        this.displayAmendComparisionButton(this.selectedEvent);

        } catch (error) {}
      }
      this.eventsTableData = sortedData;
      const allInputs = {
        eventsTableData: this.eventsTableData,
        eventsListColumns: this.eventsListColumns,
        eventsListFilterSectionJson: this.eventsListFilterSectionJson,
        listdefName: this.xmlName,
        tabName: this.tabName
      };
      this.eventDataEmit.next(allInputs);
      if(sortedData && sortedData.length > 0){
        this.fccListBoxComponent.onSelectEvent(sortedData[0]);
      }
     }else{
      this.isAmountSort = true;
      this.paginatorSortData = { sortField:reqParams._value[0]?.key,sortOrder:reqParams._value[0]?.value };
      this.listService.getTableData(this.xmlName, this.filterParams, JSON.stringify(this.paginatorSortData)).subscribe((tableData)=>{
         this.setEventsListData(tableData);
         if (this.eventsTableData && this.eventsTableData.length > 0) {
          try {
           this.loadDataForPDF(this.eventsTableData[0], 0);
           this.selectedEvent = this.eventsTableData[0].row_index;
           this.fccListBoxComponent.onSelectEvent(this.eventsTableData[0]);// To highlight first event on the left
           this.displayAmendComparisionButton(this.selectedEvent);

          } catch (error) {}
        }
        const allInputs = {
          eventsTableData: this.eventsTableData,
          eventsListColumns: this.eventsListColumns,
          eventsListFilterSectionJson: this.eventsListFilterSectionJson,
          listdefName: this.xmlName,
          tabName: this.tabName
        };
        this.eventDataEmit.next(allInputs);

      });
     }
  }

  getTnxType(selectedEvent) {
    for (const tnx of this.amendedTransactionList) {
      if (tnx.currentTnxId === this.tnxIdList.get(selectedEvent)) {
        return tnx.tnxType;
      }
    }
    // if(this.tnxIdList.get(selectedEvent)) {
    //   return this.tnxIdList.get(selectedEvent);
    // }
    return 'Transaction';
  }
  getSubTnxType(selectedEvent) {
    for (const tnx of this.amendedTransactionList) {
      if (tnx.currentTnxId === this.tnxIdList.get(selectedEvent)) {
        return tnx.subTnxType;
      }
    }
    return '';
  }

  getProductStatusCode(selectedEvent)
  {
    if (! this.prodStatusCodeList.get(selectedEvent)) {
    for (const tnx of this.amendedTransactionList) {
      if (tnx.currentTnxId === this.tnxIdList.get(selectedEvent)) {
        return tnx.productStatCode;
      }
    }
  }
    if (this.prodStatusCodeList.get(selectedEvent)) {
      return this.prodStatusCodeList.get(selectedEvent);
    }
    return '';
  }

  /**
   * The method returns true if
   * status is Amended - Amend tnx approved by Bank or created by Bank.
   * tnx type code is amend and tnx status code is Acknowledged (Approved by Bank)
   * @param selectedEvent
   * @returns
   */
  checkIfAmendTransaction(selectedEvent) {
    // for (const tnx of this.amendedTransactionList) {
    //   if (tnx.currentTnxId === this.tnxIdList.get(selectedEvent)) {
    //     return true;
    //   }
    // }
    // return false;
    this.selectedEventTnxTypeCode = this.tnxTypeCodeList.get(selectedEvent);
    this.selectedEventProdStatCode = this.prodStatusCodeList.get(selectedEvent);
    if (this.tabName === 'completedEvents' && ((this.selectedEventTnxTypeCode === FccGlobalConstant.N002_AMEND &&
      this.tnxStatusCodeList.get(selectedEvent) === FccGlobalConstant.N004_ACKNOWLEDGED) ||
      this.selectedEventProdStatCode !== FccGlobalConstant.N005_REJECTED &&
      this.selectedEventProdStatCode !== FccGlobalConstant.N005_AMENDMENT_REFUSED && this.checkIfRefused(selectedEvent)
      && (this.selectedEventTnxTypeCode === FccGlobalConstant.N002_AMEND ||
      this.getProductStatusCode(selectedEvent) === FccGlobalConstant.N005_AMENDED ||
      this.getProductStatusCode(selectedEvent) === FccGlobalConstant.PROD_STAT_CODE_AMENDMENT_AWAITING_BENE_APPROVAL))) {
        return true;
      } else {
      return false;
    }
  }

  checkIfRefused(selectedEvent){
    this.crossChild = this.crossChildTnxList.get(selectedEvent);
    if(this.crossChild !== "") {
    for (const tnx of this.amendedTransactionList) {
         if (tnx.currentTnxId === this.crossChild && tnx.productStatCode === FccGlobalConstant.N005_AMENDMENT_REFUSED ) {
          return false;
        }
        else {
          return true;
        }
       }
      }
      else {
        return true;
      }
  }

  // TODO:: To remove after all products are moved to listing format
  fetchValue() {
    let data = { name: String, value: String };
    this.tnxTypeCode = '';
    this.subTnxTypeCode = '';
    this.productStatusCode = '';
    this.boReleasedttm = '';
    this.amdNo = '';
    this.boTnxId = '';
    this.entity = '';
    this.indexDetails.forEach( (details) => {
    data = details;
    if (data.name.toString() === FccGlobalConstant.TNXTYPECODE) {
      this.tnxTypeCode = data.value.toString();
    }
    if (data.name.toString() === FccGlobalConstant.SUB_TNX_TYPE_CODE) {
      this.subTnxTypeCode = data.value.toString();
    }
    if (data.name.toString() === FccGlobalConstant.PROD_STAT_CODE) {
      this.productStatusCode = data.value.toString();
    }
    if (data.name.toString() === FccGlobalConstant.BO_RELEASE_DTTM) {
      this.boReleasedttm = this.commonService.decodeHtml(data.value.toString());
    }
    if (data.name.toString() === FccGlobalConstant.AMD_NO) {
      this.amdNo = data.value.toString();
    }
    if (data.name.toString() === FccGlobalConstant.ACTION_REQ_CODE) {
      this.actionReqCode = data.value.toString();
    }
    if (data.name.toString() === FccGlobalConstant.subProductCode) {
      this.subProductCode = data.value.toString();
    }
    if (data.name.toString() === FccGlobalConstant.crossChildTnxID) {
      this.crossChildTnx = data.value.toString();
    }
    if (data.name.toString() === FccGlobalConstant.tnxStatusCode) {
      this.tnxStatCode = data.value.toString();
    }
    if (data.name.toString() === FccGlobalConstant.prodStatCode) {
      this.prodStatCode = data.value.toString();
    }
    if (data.name.toString() === 'tnx_id') {
      this.currentTnxId = data.value.toString();
    }
    if (data.name.toString() === FccGlobalConstant.BO_TNX_ID) {
      this.boTnxId = this.commonService.decodeHtml(data.value.toString());
    }
    if(data.name.toString() === FccGlobalConstant.ENTITY) {
      this.entity = data.value.toString();
    }
  });
}
  // @TODO::To remove after events listing implemented for all products
  displayValue() {
    let tnxType = '';
    let formattedDate = '';
    let subTnxType = '';
    let amdNoValue = '';
    let BOTnxValue ='';
    this.iconValue = '';
    this.titleValue = '';
    this.labelValue = '';
    formattedDate = this.boReleasedttm;
    const applProdStatCode = [FccGlobalConstant.N005_ACCEPTED, FccGlobalConstant.N005_SETTLED, FccGlobalConstant.N005_DISCREPANT,
      FccGlobalConstant.N005_PART_SETTLED, FccGlobalConstant.N005_PART_SIGHT_PAID, FccGlobalConstant.N005_FULL_SIGHT_PAID,
      FccGlobalConstant.N005_INPROGRESS, FccGlobalConstant.N005_PAID, FccGlobalConstant.N005_GENERAL_REQUEST,
      FccGlobalConstant.N005_CLAIM_PRESENTATION, FccGlobalConstant.N005_CLAIM_SETTLEMENT, FccGlobalConstant.N005_CLAIM_ACCEPTED,
      FccGlobalConstant.N005_CLAIM_REJECTED, FccGlobalConstant.N005_AWAITING_DOCUMENTS, FccGlobalConstant.N005_CLAIM_REJECTION,
      FccGlobalConstant.N005_GENERAL_CLAIM_REQUEST, FccGlobalConstant.N005_DEFERRED_PAYMENT, FccGlobalConstant.N005_PRESENTATION];
    const applTnxTypeCode = [FccGlobalConstant.N002_ACCEPT, FccGlobalConstant.N002_SETTLE, FccGlobalConstant.N002_REPORTING,
        FccGlobalConstant.N002_INQUIRE];
    if (this.tnxTypeCode === FccGlobalConstant.LENGTH_15.toString() ||
     this.productStatusCode === FccGlobalConstant.PROD_STAT_CODE_AMENDMENT_AWAITING_BENE_APPROVAL.toString()) {
      subTnxType = `${this.translate.instant('N005_' + this.productStatusCode)}`;
    }
    else if (this.subTnxTypeCode !== '' && this.subTnxTypeCode !== undefined &&
    this.tnxTypeCode !== FccGlobalConstant.LENGTH_15.toString()) {
    subTnxType = `${this.translate.instant('LIST_N003_' + this.subTnxTypeCode)}`;
    }
    if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND || this.tnxTypeCode === FccGlobalConstant.N002_NEW) {
      tnxType = `${this.translate.instant('LIST_N002_' + this.tnxTypeCode)}`;
    } else {
      tnxType = `${this.translate.instant('N002_' + this.tnxTypeCode)}`;
    }
    if (this.productStatusCode && this.productStatusCode === FccGlobalConstant.N005_AMENDED && this.amdNo) {
      amdNoValue = this.formatAmdNoService.formatAmdNo(this.amdNo);
      if (amdNoValue !== undefined && amdNoValue !== null && amdNoValue !== '') {
        const iconValue = this.getProductSpecificTitle(tnxType, this.tnxTypeCode, true);
        this.iconValue = `${iconValue} ${amdNoValue}`;
      } else {
        this.iconValue = this.getProductSpecificTitle(tnxType, this.tnxTypeCode, true);
      }
    } else {
      this.iconValue = this.getProductSpecificTitle(tnxType, this.tnxTypeCode, true);
    }
    if (this.productStatusCode && this.productStatusCode === FccGlobalConstant.N005_AMENDED && this.boTnxId
      && this.productCode === FccGlobalConstant.PRODUCT_IC) {
        BOTnxValue = this.formatAmdNoService.formatBOtnxID(this.boTnxId);
      if (BOTnxValue !== undefined && BOTnxValue !== null && BOTnxValue !== '') {
        const iconValue = this.getProductSpecificTitle(tnxType, this.tnxTypeCode, true);
        this.iconValue = `${iconValue} ${BOTnxValue}`;
      } else {
        this.iconValue = this.getProductSpecificTitle(tnxType, this.tnxTypeCode, true);
      }
    } else {
      this.iconValue = this.getProductSpecificTitle(tnxType, this.tnxTypeCode, true);
    }
    this.lastTnxType = tnxType;
    if ((this.tnxTypeCode === FccGlobalConstant.N002_AMEND ||
      ((this.productCode === FccGlobalConstant.PRODUCT_EL || this.productCode === FccGlobalConstant.PRODUCT_SR)
       && this.tnxTypeCode === FccGlobalConstant.N002_REPORTING ))
        && this.productStatusCode &&
        this.productStatusCode === FccGlobalConstant.N005_AMENDED ||
       ((this.productCode === FccGlobalConstant.PRODUCT_EL || this.productCode === FccGlobalConstant.PRODUCT_SR) &&
        this.productStatusCode === FccGlobalConstant.PROD_STAT_CODE_AMENDMENT_AWAITING_BENE_APPROVAL) &&
        this.tnxStatCode === FccGlobalConstant.N004_ACKNOWLEDGED && this.currentTnxId) {
          let tempTnxType = `${this.translate.instant('LIST_N002_' + this.tnxTypeCode)}`;
          if (this.amdNo) {
            amdNoValue = this.formatAmdNoService.formatAmdNo(this.amdNo);
            tempTnxType = `${tempTnxType} ${amdNoValue}`;
          }
          this.amendedTransactionList.push({ currentTnxId: this.currentTnxId, tnxType: tempTnxType, tnxTypeCode: this.tnxTypeCode,
             subTnxType: this.subTnxTypeCode, productStatCode: this.prodStatCode });
    }
    if (this.actionReqCode !== '' && this.crossChildTnx === '') {
      this.responseValue = this.actionReqCode;
    } else {
      this.responseValue = '';
    }
    if (applProdStatCode.includes(this.productStatusCode) && applTnxTypeCode.includes(this.tnxTypeCode)){
      if (this.boTnxId !== undefined && this.boTnxId !== null && this.boTnxId !== '') {
        const titleValue = this.getProductSpecificTitle(subTnxType, this.tnxTypeCode, false);
        this.titleValue = `${titleValue} ${this.boTnxId}`;
      } else {
        this.titleValue = this.getProductSpecificTitle(subTnxType, this.tnxTypeCode, false);
      }
    } else if ((this.productCode === FccGlobalConstant.PRODUCT_EL || this.productCode === FccGlobalConstant.PRODUCT_EC) &&
              (this.productStatusCode === FccGlobalConstant.N005_FINANCED ||
              this.productStatusCode === FccGlobalConstant.N005_ACCEPTED ||
              this.productStatusCode === FccGlobalConstant.N005_FINANCE_REJECTED) &&
              this.tnxTypeCode === FccGlobalConstant.N002_REPORTING) {
      if (this.commonService.isnonEMptyString(this.boTnxId)) {
        const titleValue = this.getProductSpecificTitle(subTnxType, this.tnxTypeCode, false);
        this.titleValue = `${titleValue} ${this.boTnxId}`;
      } else {
        this.titleValue = this.getProductSpecificTitle(subTnxType, this.tnxTypeCode, false);
      }
    } else {
      this.titleValue = this.getProductSpecificTitle(subTnxType, this.tnxTypeCode, false);
    }
    this.labelValue = formattedDate;
  }
// @TODO :: Remove commented code after implemented for all products.
  protected getProductSpecificTitle(subTnxType: string, tnxTypeCode: string, requied: boolean): string {
    switch (true) {
      case (tnxTypeCode === FccGlobalConstant.N002_AMEND && this.productCode === FccGlobalConstant.PRODUCT_LN):
      if (!requied){
        subTnxType = '';
      }else{
        subTnxType = this.translate.instant('LIST_N003_01');
      }
      break;
      case (tnxTypeCode === FccGlobalConstant.N002_MESSAGE && this.productCode === FccGlobalConstant.PRODUCT_LN):
      if (!requied){
        subTnxType = '';
      }else{
        subTnxType = this.translate.instant('payment');
      }
      break;
      default:
      break;
    }
    return subTnxType;
  }

  /**
   * The method checks if respond/return/approve buttons should be displayed for the selected event or not.
   * If the selected event has an action required value and its child tnx is empty(i.e. event not acted upon even in draft status)
   * @param selectedEvent
   */
  addEventActions(selectedEvent) {
    this.selectedEvent = selectedEvent;
    this.selectedEventRefId = this.refIdList.get(selectedEvent);
    this.selectedEventTnxId = this.tnxIdList.get(selectedEvent);
    this.selectedEventTnxTypeCode = this.tnxTypeCodeList.get(selectedEvent);
    this.selectedEventTnxStatCode = this.tnxStatusCodeList.get(selectedEvent);
    this.selectedEntity = this.entityList.get(selectedEvent);
    this.selectedEventSubTnxTypeCode = this.subTnxTypeCodeList.get(selectedEvent);
    this.selectedEventActionReqCode = this.actionReqCodeList.get(selectedEvent);
    this.selectedEventActions = this.actionMap.get(selectedEvent);
    this.selectedEventProductCode = this.prodStatusCodeList.get(selectedEvent);
    this.selectedSubProdCode = this.commonService.isnonEMptyString(this.subProductCode) ? this.subProductCode
    : this.subProductCodeList.get(selectedEvent);
    const isHavingSavePermission =
    this.commonService.isUserHavingSavePermission(this.productCode, this.selectedSubProdCode, this.selectedEntity);
    if (((this.actionReqCodeList.get(selectedEvent) !== '' && this.crossChildTnxList.get(selectedEvent) === '')
      ||(this.actionReqCodeList.get(selectedEvent) !== '' && this.productCode === FccGlobalConstant.PRODUCT_SR))
      && this.isMaker && isHavingSavePermission) {
      this.response = true;
    } else {
      this.response = false;
    }

    // For approve/return actions for pending events in event lisitng page
    if(this.tabName === "pendingEvents" && this.eventsTableData[selectedEvent].action){
      const actions = this.eventsTableData[selectedEvent].action.split(',');
      const displayTabs = 'displayTabs';
      const fields = this.items.widgetData[displayTabs];
      this.actionParams = {};
      this.actionParams[FccGlobalConstant.PRODUCT_CODE] = this.productCode;
      this.actionParams[FccGlobalConstant.FIELD_DATA] = fields;
      this.actionParams[FccGlobalConstant.TRANSACTION_ID] = this.selectedEventTnxId;

      if(actions.includes(FccGlobalConstant.ACTION_APPROVE)){
        this.actionParams[FccGlobalConstant.ACTION] = FccGlobalConstant.APPROVE;
      }else{
        this.actionParams = null;
      }
    }

   this.isEventEditAllowed = this.previewService.isEventEditAllowed(this.tabName, this.selectedEventTnxStatCode,
      this.productCode, this.isMaker, this.selectedEventActions);
      this.hideRespondButton();
  }

  hideRespondButton() {
    if (this.productCode === FccGlobalConstant.PRODUCT_BG) {
      if (
        this.selectedEventSubTnxTypeCode === FccGlobalConstant.N003_CLAIM_ACK &&
        this.selectedEventProdStatCode === FccGlobalConstant.N005_DISCREPANT &&
        this.selectedEventTnxStatCode === FccGlobalConstant.N004_ACKNOWLEDGED &&
        this.selectedEventActionReqCode === FccGlobalConstant.N042_DISCREPANCY_RESPONSE
      ) {
        this.response = false;
      }
    }
  }


    respondButtonforSeekBene()
  {
    for (let selectedEvent = 0; selectedEvent < this.tnxIdList.size; selectedEvent++)
    {
    const codeKeys = this.actionReqCodeList.keys();
    let key = codeKeys.next();
    const codeValues = this.actionReqCodeList.values();
    let value = codeValues.next();
    const crossValues = this.crossChildTnxList.values();
    let crossValue = crossValues.next();
    while (key.value < selectedEvent.toString() || selectedEvent.toString() === key.value) {
      if (value.value !== '' && crossValue.value === '' && this.isMaker) {
        this.respondTnxList.set(this.tnxIdList.get(selectedEvent), true);
      } else {
        this.respondTnxList.set(this.tnxIdList.get(selectedEvent), false);
      }
      key = codeKeys.next();
      value = codeValues.next();
      crossValue = crossValues.next();
    }
  }

    if (this.amendedTransactionList && this.respondTnxList)
  {
    for (let i = 0 ; i < this.amendedTransactionList.length ; i++)
    {
      this.amendedTransactionList[i].respond = this.respondTnxList.get(this.amendedTransactionList[i].currentTnxId);
    }
  }

  }
  onClickRespondButton(event, selectedEvent) { // handled only for message to bank, redirection for rest of scenarios needs to be handled.
    const tnxIDKeys = this.tnxIdList.keys();
    let tnxIDkey = tnxIDKeys.next();
    const tnxIDValues = this.tnxIdList.values();
    const refIDValues = this.refIdList.values();
    const subProductCodeValues = this.subProductCodeList.values();
    const prodStatCodeValues = this.prodStatusCodeList.values();
    const tnxType = FccGlobalConstant.N002_INQUIRE;
    const actionRequiredCodeValues = this.actionReqCodeList.values();
    let tnxIDValue = tnxIDValues.next();
    let refIDValue = refIDValues.next();
    let prodStatValue = prodStatCodeValues.next();
    let subProductCodeValue = subProductCodeValues.next();
    let actionRequiredCodeValue = actionRequiredCodeValues.next();
    while (tnxIDkey.value < selectedEvent || selectedEvent === tnxIDkey.value) {
      if (selectedEvent === tnxIDkey.value && tnxIDValue.value !== '') {
        const productCodeValue = refIDValue.value.substring(FccGlobalConstant.LENGTH_0, FccGlobalConstant.LENGTH_2);
        if (actionRequiredCodeValue.value === FccGlobalConstant.N042_CLEAN_RESPONSE) {
          const paymentProductCode = [FccGlobalConstant.N005_PART_SIGHT_PAID, FccGlobalConstant.N005_FULL_SIGHT_PAID,
            FccGlobalConstant.N005_BILL_CLEAN ,FccGlobalConstant.N005_CLAIM_PRESENTATION];
          if (productCodeValue === FccGlobalConstant.PRODUCT_BG || productCodeValue === FccGlobalConstant.PRODUCT_LC &&
               (paymentProductCode.indexOf(prodStatValue.value) > -1)) {
            const optionValue = FccGlobalConstant.ACTION_REQUIRED;
            const subProdCodeVal = subProductCodeValue && subProductCodeValue.value !== undefined ? subProductCodeValue.value : '';
            this.router.navigate(['productScreen'], {
              queryParams: {
                refId: refIDValue.value,
                productCode: productCodeValue,
                subProductCode: subProdCodeVal,
                tnxTypeCode: tnxType,
                option: optionValue,
                tnxId: tnxIDValue.value
              }
            });
          }
          else{
          const optionValue = FccGlobalConstant.EXISTING_OPTION;
          const subTnxTypeCodeValue = FccGlobalConstant.N003_SETTLEMENT_REQUEST;
          this.router.navigate(['productScreen'], { queryParams: { refId: refIDValue.value,
            productCode: productCodeValue,
            subProductCode: subProductCodeValue.value, tnxTypeCode: tnxType, option: optionValue,
            subTnxTypeCode: subTnxTypeCodeValue
             } });
          }
        } else if (actionRequiredCodeValue.value === FccGlobalConstant.N042_DISCREPANCY_RESPONSE &&
          (productCodeValue === FccGlobalConstant.PRODUCT_LC || productCodeValue === FccGlobalConstant.PRODUCT_SI)) {
          const optionValue = FccGlobalConstant.EXISTING_OPTION;
          const modeValue = FccGlobalConstant.DISCREPANT;
          this.router.navigate(['productScreen'], { queryParams: { refId: refIDValue.value,
            productCode: productCodeValue,
            subProductCode: subProductCodeValue.value, tnxTypeCode: tnxType,
            option: optionValue, tnxId: tnxIDValue.value, mode: modeValue } });
        } else if (productCodeValue === FccGlobalConstant.PRODUCT_TF) {
          const optionValue = FccGlobalConstant.ACTION_REQUIRED;
          const subProdCode = this.getTFSubProdCode(subProductCodeValue.value);
          this.router.navigate(['productScreen'], { queryParams: { refId: refIDValue.value,
            productCode: productCodeValue,
            subProductCode: subProdCode, tnxTypeCode: tnxType, option: optionValue,
            tnxId: tnxIDValue.value
             } });
        } else {
          const optionValue = FccGlobalConstant.ACTION_REQUIRED;
          this.router.navigate(['productScreen'], { queryParams: { refId: refIDValue.value,
            productCode: productCodeValue,
            subProductCode: subProductCodeValue.value, tnxTypeCode: tnxType, option: optionValue,
            tnxId: tnxIDValue.value
             } });
        }
      }
      tnxIDkey = tnxIDKeys.next();
      tnxIDValue = tnxIDValues.next();
      refIDValue = refIDValues.next();
      prodStatValue = prodStatCodeValues.next();
      subProductCodeValue = subProductCodeValues.next();
      actionRequiredCodeValue = actionRequiredCodeValues.next();
    }
  }

  getTFSubProdCode(value: any) {
    switch (value) {
      case 'Trust Receipt' :
        return 'ITRPT';
      case 'Import Loan Collection' :
        return 'ILNIC';
      case 'Buyers Credit' :
        return 'IBCLC';
      case 'Other Import Financing' :
        return 'IOTHF';
      case 'Export Bills Exchange Purchase' :
        return 'EBEXP';
      case 'Export Discounting Collection' :
        return 'EDIEC';
      case 'Other Export Financing' :
        return 'EOTHF';
    }
  }

  openAmendComparison() {
    this.dialogRef = this.dialogService.open(AmendComparisonDialogComponent, {
      data: {
        selectedTransaction: this.currentTransactionSelected,
        transactionList: this.amendedTransactionList
      },
      width: '95vw',
      header: `${this.translate.instant('amendComparison')} ${this.refID}`,
      contentStyle: {
        height: '95vh',
        overflow: 'auto',
        backgroundColor: '#fff'
      },
      styleClass: 'viewLayoutClass',
      showHeader: true,
      baseZIndex: 9999,
      autoZIndex: true,
      dismissableMask: true,
      closeOnEscape: true,
      style: { direction: this.dir }
    });
  }

  ngOnDestroy(): void {
    if (this.dialogRef) {
      this.dialogRef.close();
    }
    this.selectedEventTnxId = null;
    this.selectedEventRefId = null;
    this.productCode = null;
    this.subProductCode = null;
    this.selectedEventTnxTypeCode = null;
    this.tnxTypeCode = null;
    this.operation = null;
    this.selectedEventTnxStatCode = null;
    this.commonService.pdfDecodeValue = false;
    this.xmlName = null;
    this.eventsTableData = [];
    this.eventsListColumns = [];
    this.eventsListFilterSectionJson = [];
  }

  OnEnterKey(event) {
    if (event.code === 'Enter') {
      this.downloadPDF();
    }
  }

  loadDataForPDF(rowData, index){
    this.reviewTransactionDetailsComponent.checkEmit(rowData.ref_id, rowData.tnx_id,
    this.tnxTypeCodeList.get(index), this.subTnxTypeCodeList.get(index), this.tnxStatusCodeList.get(index),
    this.actionReqCodeList.get(index), this.prodStatusCodeList.get(index));
  }

  downloadPDF() {
    this.operation = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPERATION);
    this.stateType = EnumMapping.stateTypeEnum.EVENTSTATE;
    this.modelJson = this.stateService.getProductModel();
    this.populatePDFData();
    this.pdfGeneratorService.createPDF(
      this.pdfData,
      this.modelJson,
      this.selectedEventRefId,
      this.productCode,
      FccGlobalConstant.VIEW_SCREEN,
      this.selectedEventTnxId,
      this.subProductCode,
      FccGlobalConstant.EMPTY_STRING,
      this.selectedEventTnxTypeCode,
      this.selectedEventTnxStatCode,
      this.stateType
    );
  }

  onClickEdit() {
      this.previewService.onClickEdit(this.productCode, this.selectedSubProdCode,
        this.selectedEventTnxTypeCode, this.selectedEventRefId,
        this.selectedEventTnxId, this.selectedEventSubTnxTypeCode, this.selectedEventActionReqCode,
        this.option, this.category);
  }

  populatePDFData() {
    this.pdfData = new Map();
    this.sectionNames = this.stateService.getSectionNames(this.master, this.stateType);
    this.sectionNames.forEach(sectionName => {
      if (this.modelJson[sectionName] !== undefined && this.tabPanelService.isTabPanel(this.modelJson[sectionName])) {
        this.setSectionNameForTab(sectionName);
      } else if (this.modelJson[sectionName] !== undefined &&
        this.formAccordionPanelService.isFormAccordionPanel(this.modelJson[sectionName], undefined, undefined)) {
        this.formAccordionPanelService.initializeFormAccordionMap(sectionName,
          this.stateService.getSectionData(sectionName, this.productCode, this.master, this.stateType));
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
        const value: FCCFormGroup = this.stateService.getSectionData(sectionName, this.productCode, this.master, this.stateType);
        this.pdfData.set(sectionName, value);
      }
    });
    if (this.accordionSectionsList.length > 0) {
      this.pdfGeneratorService.setAccordionList(this.accordionSectionsList);
    }
  }

  setSectionNameForTab(sectionName: any) {
    this.tabPanelService.initializeMaps(sectionName, this.stateService.getSectionData(sectionName, this.productCode,
      this.master, this.stateType));
    this.tabSectionControlMap = this.tabPanelService.getTabSectionControlMap();
    if (this.tabSectionControlMap.has(sectionName)) {
      const tabForm = new FCCFormGroup({});
      for (const [fieldName, control] of this.tabSectionControlMap.get(sectionName)) {
        let previewScreen = control[FccGlobalConstant.PARAMS][FccGlobalConstant.PREVIEW_SCREEN];
        previewScreen = previewScreen === false ? false : true;
        if (fieldName && previewScreen) {
          tabForm.addControl(fieldName, control);
        }
      }
      this.pdfData.set(sectionName, tabForm);
    }
  }

  applyEventsFilter(filterParams) {

    this.filterParams = this.listdefFormService.transformFilterParams('', filterParams, '', this.refID, this.tabName);
    if(this.tabName === 'pendingEvents')
    {
      this.filterParams = this.checkAndAddPendingTransactionFilter(this.filterParams);
    }
    this.listService.getTableData(this.xmlName, this.filterParams , JSON.stringify(this.paginatorSortData))
    .subscribe(tableData => {
      this.setEventsListData(tableData);
      if(tableData.count > 0){
        this.displayEmptyDetailsSection = false;
        this.changeDetectorRef.detectChanges();
        this.addEventActions(0);
      }else{
        this.displayEmptyDetailsSection = true;
        this.isEventEditAllowed = false;
        this.actionParams = null;
      }
      this.respondButtonforSeekBene();
      if({}.propertyIsEnumerable.call(this.previousSortingData, "value") && !this.isAmountSort){
        this.previousSortingData.data = this.eventsTableData;
        this.displaySelectedSortData(this.previousSortingData);
      }else{
        const allInputs = {
          eventsTableData: this.eventsTableData,
          eventsListColumns: this.eventsListColumns,
          eventsListFilterSectionJson: this.eventsListFilterSectionJson,
          listdefName: this.xmlName,
          tabName: this.tabName
        };
        this.eventDataEmit.next(allInputs);
      }

      if (this.eventsTableData && this.eventsTableData.length > 0) {
        this.loadDataForPDF(this.eventsTableData[0], 0);
        this.selectedEvent = this.eventsTableData[0].row_index;
      }
      this.fccListBoxComponent.closeFilterPopup();
    });
  }

   checkAndAddPendingTransactionFilter(jsonString: string): string {
    if (jsonString) {
        const jsonObject = JSON.parse(jsonString);
        if (jsonObject && Object.prototype.hasOwnProperty.call(jsonObject, FccGlobalConstant.tnxStatusCode)) {
            const tnxStatusCodeFilterValue = jsonObject[FccGlobalConstant.tnxStatusCode];
            if (tnxStatusCodeFilterValue) {
                const values = tnxStatusCodeFilterValue.split('|');
                if (values.includes(FccGlobalConstant.N004_CONTROLLED)) {
                  if(!values.includes(FccGlobalConstant.N004_INCOMPLETE_BANK))
                  {
                    values.push(FccGlobalConstant.N004_INCOMPLETE_BANK);
                  }
                  if(!values.includes(FccGlobalConstant.N004_UNCONTROLLED_BANK))
                  {
                    values.push(FccGlobalConstant.N004_UNCONTROLLED_BANK);
                  }
                    jsonObject[FccGlobalConstant.tnxStatusCode] = values.join('|');
                }
            }
        }
        return JSON.stringify(jsonObject);
    }
    return jsonString;
}

  setEventsListData(tableData) {
    let rowIndex = 0;
    this.eventsTableData = [];
      tableData.rowDetails.forEach (rowDetails => {
        const obj = {};
        rowDetails.index.forEach( rowData => {
          obj['row_index'] = rowIndex;
          // To display "CCY CCYSymbol Amt" based on config
          if (rowData.name === "amount" && this.commonService.isnonEMptyString(rowData.value)
            && this.isCurrencySymbolDisplayEnabled) {
              const amtWithCurcode = rowData.value;
              const curCode = amtWithCurcode.substring(0, amtWithCurcode.indexOf(' '));
              const amt = amtWithCurcode.substring(amtWithCurcode.indexOf(' '), amtWithCurcode.length);
            obj[rowData.name] = curCode.concat(' ').concat(this.commonService.getCurrencySymbol(curCode, amt));
          } else if (rowData.name === FccGlobalConstant.tnxStatusCode &&
            (rowData.value === FccGlobalConstant.N004_INCOMPLETE_BANK || rowData.value === FccGlobalConstant.N004_UNCONTROLLED_BANK)) {
            obj[rowData.name] = `${this.translate.instant('SUBMITTED')}`;
          } else {
            obj[rowData.name] = this.commonService.decodeHtml(rowData.displayValue ? rowData.displayValue :
              (rowData.value ? rowData.value : '     '));
            if (rowData.name === FccGlobalConstant.SUB_TNX_TYPE_CODE && this.commonService.isnonEMptyString(rowData.value)) {
              obj['sub_tnx_type_code_val'] = rowData.value;
            }
          }

          if (rowData.name === 'ref_id') {
            this.refIdList.set(rowIndex, rowData.value);
          } else if (rowData.name === 'tnx_id') {
            this.tnxIdList.set(rowIndex, rowData.value);
            this.tnxIds.push(rowData.value);
            this.lastTnxId = rowData.value;
            this.currentTnxId = rowData.value;
          } else if (rowData.name === 'tnx_type_code') {
            this.tnxTypeCodeList.set(rowIndex, rowData.value);
            this.tnxTypeCode = rowData.value;
            this.lastTnxType = `${this.translate.instant('N002_' + rowData.value)}`;
            if (this.tnxTypeCode === FccGlobalConstant.N002_TERMINATE) {
              obj[rowData.name] = this.lastTnxType;
            }
          } else if (rowData.name === 'prod_stat_code') {
            this.prodStatusCodeList.set(rowIndex, rowData.value);
            this.productStatusCode = rowData.value;
            this.prodStatCode = rowData.value;
          } else if (rowData.name === FccGlobalConstant.tnxStatusCode) {
            this.tnxStatusCodeList.set(rowIndex, rowData.value);
            this.tnxStatCode = rowData.value;
          } else if (rowData.name === FccGlobalConstant.ACTION_REQ_CODE) {
            this.actionReqCodeList.set(rowIndex, rowData.value);
            this.actionReqCode = rowData.value;
          } else if (rowData.name === 'sub_tnx_type_code') {
            this.subTnxTypeCodeList.set(rowIndex, rowData.value);
            this.subTnxTypeCode = rowData.value;
          } else if (rowData.name === FccGlobalConstant.crossChildTnxID) {
            this.crossChildTnxList.set(rowIndex, rowData.value);
            this.crossChildTnx = rowData.value;
          } else if (rowData.name === FccGlobalConstant.subProductCode) {
            this.subProductCodeList.set(rowIndex, rowData.value);
            this.subProductCode = rowData.value.toString();
          } else if (rowData.name === FccGlobalConstant.BO_RELEASE_DTTM) {
            this.boReleasedttm = this.commonService.decodeHtml(rowData.value.toString());
          } else if (rowData.name === FccGlobalConstant.AMD_NO) {
            this.amdNo = rowData.value.toString();
          } else if (rowData.name.toString() === FccGlobalConstant.BO_TNX_ID) {
            this.boTnxId = this.commonService.decodeHtml(rowData.value.toString());
          } else if (rowData.name.toString() === FccGlobalConstant.ENTITY) {
            this.entityList.set(rowIndex, rowData.value);
          } else if(rowData.name.toString().toLowerCase() === FccGlobalConstant.ACTION) {
            this.actionMap.set(rowIndex, rowData.value);
          }
        });
          let subTnxType = '';
          if (this.tnxTypeCode === FccGlobalConstant.LENGTH_15.toString() ||
            this.productStatusCode === FccGlobalConstant.PROD_STAT_CODE_AMENDMENT_AWAITING_BENE_APPROVAL.toString()) {
            subTnxType = `${this.translate.instant('N005_' + this.productStatusCode)}`;
          }
          else if (this.subTnxTypeCode !== '' && this.subTnxTypeCode !== undefined &&
          this.tnxTypeCode !== FccGlobalConstant.LENGTH_15.toString()) {
          subTnxType = `${this.translate.instant('LIST_N003_' + this.subTnxTypeCode)}`;
          }
          if(this.productCode === FccGlobalConstant.PRODUCT_EL && subTnxType !== '' && this.lastTnxType !== subTnxType) {
            obj['tnx_type_code'] = this.lastTnxType.concat(' ').concat(' ('+subTnxType+')');
          }
          rowIndex++;
          this.eventsTableData.push(obj);
          this.selectedEvent = this.eventsTableData[0].row_index;
          // Required to handle amend comparison screen
          let tnxType = '';
          let amdNoValue = '';
          let boNoValue = '';
          let BOTnxValue = '';
         if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND || this.tnxTypeCode === FccGlobalConstant.N002_NEW) {
           tnxType = `${this.translate.instant('LIST_N002_' + this.tnxTypeCode)}`;
         } else {
           tnxType = `${this.translate.instant('N002_' + this.tnxTypeCode)}`;
         }
          if (this.productStatusCode && this.productStatusCode === FccGlobalConstant.N005_AMENDED && this.amdNo) {
            amdNoValue = this.formatAmdNoService.formatAmdNo(this.amdNo);
            BOTnxValue = this.formatAmdNoService.formatBOtnxID(this.boTnxId);
            if (amdNoValue !== undefined && amdNoValue !== null && amdNoValue !== '') {
              const iconValue = this.getProductSpecificTitle(tnxType, this.tnxTypeCode, true);
              this.iconValue = `${iconValue} ${amdNoValue}`;
            } else {
              this.iconValue = this.getProductSpecificTitle(tnxType, this.tnxTypeCode, true);
            }
          } else {
            this.iconValue = this.getProductSpecificTitle(tnxType, this.tnxTypeCode, true);
          }
          this.lastTnxType = tnxType;
          if ((this.tnxTypeCode === FccGlobalConstant.N002_AMEND ||
            ((this.productCode === FccGlobalConstant.PRODUCT_EL || this.productCode === FccGlobalConstant.PRODUCT_SR
              || this.productCode === FccGlobalConstant.PRODUCT_BR)
             && this.tnxTypeCode === FccGlobalConstant.N002_REPORTING ))
              && this.productStatusCode &&
              this.productStatusCode === FccGlobalConstant.N005_AMENDED ||
             (this.PRODUCTS_APPLICABLE_FOR_AMENDMENT_AWAITING_BENE_APPROVAL.includes(this.productCode) &&
              this.productStatusCode === FccGlobalConstant.PROD_STAT_CODE_AMENDMENT_AWAITING_BENE_APPROVAL) &&
              this.tnxStatCode === FccGlobalConstant.N004_ACKNOWLEDGED && this.currentTnxId) {
                let tempTnxType = `${this.translate.instant('LIST_N002_' + this.tnxTypeCode)}`;
                if(this.boTnxId && this.amdNo){
                  // eslint-disable-next-line @typescript-eslint/no-unused-vars
                  boNoValue = this.formatAmdNoService.formatBoNo(this.boTnxId);
                  tempTnxType = `${tempTnxType} ${boNoValue}`;
                }
               else {
                  amdNoValue = this.formatAmdNoService.formatAmdNo(this.amdNo);
                  tempTnxType = `${tempTnxType} ${amdNoValue}`;
                }
                if (this.productCode === FccGlobalConstant.PRODUCT_IC && this.boTnxId)
                 {
                  BOTnxValue = this.formatAmdNoService.formatBOtnxID(this.boTnxId);
                  tempTnxType = `${tempTnxType} - ${BOTnxValue}`;
                }
                this.amendedTransactionList.push({ currentTnxId: this.currentTnxId, tnxType: tempTnxType, tnxTypeCode: this.tnxTypeCode,
                   subTnxType: this.subTnxTypeCode, productStatCode: this.prodStatCode });
            }
          else if (this.tnxTypeCode === FccGlobalConstant.N002_NEW) {
                  this.amendedTransactionList.push({ currentTnxId: this.lastTnxId, tnxType: this.lastTnxType, tnxTypeCode: this.tnxTypeCode,
                  subTnxType: this.subTnxTypeCode, productStatCode: this.prodStatCode });
            }
          else {
              this.displayAmendmentEventReporting();
          }
            this.displayAmendComparisionButton(this.selectedEvent);
        });
  }
  displayAmendmentEventReporting(){
    if (this.productCode === FccGlobalConstant.PRODUCT_EL || this.productCode === FccGlobalConstant.PRODUCT_SR ||
      this.tnxTypeCode === FccGlobalConstant.N002_REPORTING || ((this.productCode === FccGlobalConstant.PRODUCT_EL
    || this.productCode === FccGlobalConstant.PRODUCT_SR || this.productCode === FccGlobalConstant.PRODUCT_BR) &&
      this.productStatusCode === FccGlobalConstant.PROD_STAT_CODE_AMENDMENT_AWAITING_BENE_APPROVAL) &&
      this.tnxStatCode === FccGlobalConstant.N004_ACKNOWLEDGED && this.currentTnxId) {
      this.isAmendApplicable(); 
  }
  }

  amendComparisonEventReporting() {
    if ((this.productCode === FccGlobalConstant.PRODUCT_EL || this.productCode === FccGlobalConstant.PRODUCT_LC
      || this.productCode === FccGlobalConstant.PRODUCT_SR || this.productCode === FccGlobalConstant.PRODUCT_BR
      || this.productCode === FccGlobalConstant.PRODUCT_IC) &&
        this.productStatusCode === FccGlobalConstant.PROD_STAT_CODE_AMENDMENT_AWAITING_BENE_APPROVAL) {
          return true;
        }
        else {
          return false;
        }
  }
  isAmendApplicable(){
    if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND || this.productStatusCode &&
        this.productStatusCode === FccGlobalConstant.N005_AMENDED ){
          let tempTnxType = `${this.translate.instant('LIST_N002_' + this.tnxTypeCode )}`;
          const amendment= `${this.translate.instant('Amendment')}`;
          if (this.amdNo) {
            const amdNoValue = this.formatAmdNoService.formatAmdNo(this.amdNo);
            if(this.tnxTypeCode === FccGlobalConstant.N002_AMEND && (this.productStatusCode === FccGlobalConstant.N005_AMENDMENT_REFUSED || 
              this.productStatusCode === FccGlobalConstant.PROD_STAT_CODE_AMENDMENT_AWAITING_BENE_APPROVAL)){
              tempTnxType = `${amendment} ${amdNoValue}`;
            }
            else{
            tempTnxType = `${tempTnxType }(${amendment} ${amdNoValue})`;
            }
          }
          this.amendedTransactionList.push({ currentTnxId: this.currentTnxId, tnxType: tempTnxType, tnxTypeCode: this.tnxTypeCode,
            subTnxType: this.subTnxTypeCode, productStatCode: this.prodStatCode });
           }
  }

  /**
   * This method checks whether "Comparsion" button should be displayed for the selected event.
   * @param selectedEvent
   */
  displayAmendComparisionButton(selectedEvent) {
    if (this.checkIfAmendTransaction(selectedEvent) && (selectedEvent !== (this.tnxIdList.size - 1).toString())) {
      if (this.amendProductsList.indexOf(this.productCode) !== -1) { // hiding-comparison-button-for-loan-screen
        this.amendCompareVisible = true;
      }
      this.currentTransactionSelected = {
        tnxId: this.tnxIdList.get(selectedEvent),
        tnxType: this.getTnxType(selectedEvent),
        subTnxType: this.getSubTnxType(selectedEvent),
        productStatCode: this.getProductStatusCode(selectedEvent)
      };
    } else {
      this.amendCompareVisible = false;
    }
  }
}
