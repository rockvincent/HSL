import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  HostListener,
  Injectable,
  Input,
  OnChanges,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { MessageService, SelectItem } from 'primeng/api';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { Table } from 'primeng/table';

import { ComponentService } from '../../../base/services/component.service';
import { UtilityService } from '../../../corporate/trade/lc/initiation/services/utility.service';
import { FccConstants } from '../../core/fcc-constants';
import { FccGlobalConstant } from '../../core/fcc-global-constants';
import { AccountsSummaryService } from '../../services/accounts-summary.service';
import { CommonService } from '../../services/common.service';
import { FormModelService } from '../../services/form-model.service';
import { FormService } from '../../services/listdef-form-service';
import { ListDefService } from '../../services/listdef.service';
import { ResolverService } from '../../services/resolver.service';
import { FiltersectionComponent } from '../filtersection/filtersection.component';
import { PreferenceConfirmationComponent } from '../preference-confirmation/preference-confirmation.component';
import { TableComponent } from './../../../base/components/table/table.component';
import { InputDateControl, MultiSelectFormControl, DropdownFilterFormControl } from './../../../base/model/form-controls.model';
import { CurrencyConverterPipe } from './../../../corporate/trade/lc/initiation/pipes/currency-converter.pipe';
import { FccGlobalParameterFactoryService } from './../../core/fcc-global-parameter-factory-service';
import { HideShowDeleteWidgetsService } from './../../services/hide-show-delete-widgets.service';
import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef } from '@angular/material/legacy-dialog';
import { MatFiltersectionComponent } from '../filtersection/matfiltersection.component';
import { FCCFormGroup } from '../../../base/model/fcc-control.model';
import { FccGlobalConfiguration } from '../../core/fcc-global-configuration';
import { Subject, Subscription } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import moment from 'moment';
import { FormControl } from '@angular/forms';
import { ProductStateService } from './../../../corporate/trade/lc/common/services/product-state.service';
import { FCMPaymentsConstants } from './../../../corporate/cash/payments/single/model/fcm-payments-constant';

@Component({
  selector: 'fcc-common-transactions-listdef',
  templateUrl: './transactions-listdef.component.html',
  styleUrls: ['./transactions-listdef.component.scss'],
  providers: []
})

@Injectable({
  providedIn: 'root'
})
export class TransactionsListdefComponent implements OnChanges, OnInit, AfterViewInit {

  @Output()
  submitEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output()
  refreshList: EventEmitter<any> = new EventEmitter<any>();
  @Input() inputParams: any = [];
  @Input() resultDataArray: any = [];
  @Input() equivalentCurrency = '';
  @Input() enableMasking = false;
  @Input() inputParamsList: any = [];
  @Input() tabsConfig: any = [];
  @Input() tabsInfo: any = [];
  @Output() rowSelectEventListdef: EventEmitter<any> = new EventEmitter<any>();
  @Output() rowUnSelectEventListdef: EventEmitter<any> = new EventEmitter<any>();
  @Output() retrieveFilterParams: EventEmitter<any> = new EventEmitter<any>();
  @Output() filterValues: EventEmitter<any> = new EventEmitter<any>();
  isFiltersClicked = false;
  displayableJson: any[] = [];
  filterPreferenceData: any;
  columnPreferenceData: any;
  indexAcc: number = null;
  showFilterValues: boolean;
  obj = {};
  search: any;
  column: any;
  timeFrame: SelectItem[] = [];
  cols: any[] = [];
  expandRowCols: any[] = [];
  tabledata: any[] = [];
  tempTableData: any;
  currentActiveTab: any;
  numRows: number;
  MaxAdvancedFilter;
  contextPath: string;
  showWidgetFilter: boolean;
  savePreference: boolean;
  modifySavedPreference: boolean;
  widgetFilterData: FCCFormGroup;
  formValues: any[] = [];
  loading: boolean;
  totalRecords: number;
  finalData: any[] = [];
  defaultRow: number;
  first: number;
  changeText:string='';
  sortOrder: number;
  rppOptions = [FccGlobalConstant.NUMBER_TEN, FccGlobalConstant.NUMBER_TWENTY, FccGlobalConstant.NUMBER_FIFTY,
    FccGlobalConstant.NUMBER_HUNDRED];
  loadingMessage = 'loading';
  paramsArray: any[] = [];
  filterParameters: string;
  defaultSortOrder: number;
  defaultSortField: string;
  datakey: string;
  checkBoxPermission: boolean;
  displayInputSwitch: any;
  buttons: any[] = [];
  isFilterValuesRequired: boolean;
  passbackField: any;
  selectMode: string;
  changed: boolean;
  showFilterSection: boolean;
  @ViewChild(Table) public tt: Table;
  checkCustomise;
  dir: string = localStorage.getItem('langDir');
  dirChevronStyle;
  filterParamsRequired = false;
  filterParams: any;
  widgetFilter: boolean;
  dialogRef: MatDialogRef<MatFiltersectionComponent>;
  filterDialogRef: DynamicDialogRef;
  dialogmodel: any;
  event: any;
  customFilter = false;
  showColumnsWithCurrency = ['EQUIVALENT_OPENING_BALANCE', 'EQUIVALENT_PRINCIPAL_AMOUNT', 'EQUIVALENT_AVAILABLE_BALANCE',
  'EQUIVALENT_AMOUNT', 'EQUIVALENT_MATURITY_AMOUNT', 'EQUIVALENT_CURRENT_AMOUNT'];
  firstRowSelected: any[] = [];
  defaultFilter: string;
  isRecordsFetched = false;
  preferenceArray: any[] = [];
  preferenceDummyArray: any[] = [];
  isActive = true;
  className: string;
  preferenceName: string;
  selectedPreference: any;
  addPhraseButtonEnable: boolean;
  addBankButtonEnable: boolean;
  createPhraseEnable: boolean;
  createBankEnable: boolean;
  filterPreferenceValues: any;
  filterDataArray: any;
  eyeEnable: boolean;
  widgetCode: any = '';
  displayTotalAmtBal: any;
  viewInCurrency: any;
  filterChipsRequired: boolean;
  dashboardWidgetCount = 0;

  numberOfDisplayableParams: any = 0;
  enableFilterPopup = false;
  defaultDaysCount = null;
  drilldownEnabled: string;
  dateParam: any;
  childListdef: string;
  isParentList = true;
  parentWidgetConfig : any = {};
  filterDataParam : any;
  subscriptions: Subscription[] = [];
  filterDataClearFlag = false;
  showLimit = false;
  option: any;

  @Output() refreshProductList: EventEmitter<any> = new EventEmitter<any>();
  @Output() refreshTableDataList:EventEmitter<any> = new EventEmitter<any>();
  @Output() headerCheckboxToggle: EventEmitter<any> = new EventEmitter<any>();
  @Output() filterAppliedEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() resetTableFilterOnSwitch: EventEmitter<any> = new EventEmitter<any>();
  @Output() showViewAllListingPage: EventEmitter<any> = new EventEmitter<any>();
  @Output() showTotalCount: EventEmitter<any> = new EventEmitter<any>();
  @Output() selectedAccounts: EventEmitter<any> = new EventEmitter<any>();
  @Output() tabCountCheck: EventEmitter<any> = new EventEmitter<any>();
  @Output()
  pendingApprovalWidgetRefreshList: EventEmitter<any> = new EventEmitter<any>();
  tableRequestSubject = new Subject();
  tableRecordsSubject$ = this.tableRequestSubject.asObservable();
  @Output()
  filterChipResetEvent: EventEmitter<any> = new EventEmitter<any>();
  filterCriteriaOnCheckBox: any;
  rowCheckBoxEvent: any;
  showFilterText = false;
  showFilterIcon = true;
  multipleTabEnable = false;
  tabName: string;
  allowPreferenceSave = true;
  showSpinner: boolean;
  updateListdefData = true;
  retainFilterValues: any;
  dashboardTypes = FccGlobalConstant.dashboardTypes;
  activeState = false;
  showClearAll = false;
  isaccordionOpen = false;
  checkItemNottoBeTranslated = false;
  isTabsEnabled = false;
  API_ERROR_CODES = ['401', '403', '404', '408', '500','503'];
  TNX_CODES = ['01', '02', '04', '03', '06','07'];
  TNX_CODES_BM = ['01','54'];
  STATUS_PREFIX = 'STATUS_';
  currencySymbolDisplayEnabled = false;
  flagpreference: any;
  activePreference:any;
  filterFormValues: any[];
  globalDashboardUrl: any;
  paginatorParamsValue: any;
  calendarEventFlag = false;
  userClickedApplyBtn:boolean = false;
  isCalendarEventList: boolean;

  drillDownNavigation = false;
  beneApprovalWidget: any;
  paymentStatusWidget: any;
  constructor( protected listService: ListDefService,
               protected router: Router,
               protected translateService: TranslateService,
               protected parameterType: FccGlobalParameterFactoryService,
               protected formService: FormService,
               public componentService: ComponentService,
               protected utilityService: UtilityService,
               protected translate: TranslateService,
               protected changedetector: ChangeDetectorRef,
               protected hideShowDeleteWidgetsService: HideShowDeleteWidgetsService,
               protected commonService: CommonService, protected formModelService: FormModelService,
               protected resolverService: ResolverService, public dialogService: DialogService,
               protected activatedRoute: ActivatedRoute, protected accountsSummaryService: AccountsSummaryService,
               public currencyConverterPipe: CurrencyConverterPipe, protected messageService: MessageService,
               protected fccGlobalConfiguration: FccGlobalConfiguration,
               protected matDialog: MatDialog,
               protected stateService : ProductStateService) {
                this.showFilterValues = true;
                this.changed = true;
                this.activatedRoute.queryParams.subscribe(queryParams => {
                  this.widgetCode = queryParams[`widgetCode`] || '';
                  this.commonService.putQueryParameters(FccGlobalConstant.OPTION, queryParams.option);
                  this.commonService.putQueryParameters(FccGlobalConstant.CATEGORY, queryParams.category);
                  this.commonService.putQueryParameters(FccGlobalConstant.PRODUCT, queryParams.productCode);
                  this.commonService.putQueryParameters(FccGlobalConstant.REFERENCE_ID, queryParams.refId);
                });
               }

 @ViewChild(FiltersectionComponent) public formValuesBinding: FiltersectionComponent;
 @ViewChild(TableComponent) public table: TableComponent;

  // eslint-disable-next-line @angular-eslint/contextual-lifecycle
    ngOnInit() {
      this.commonService.setFooterSticky(true);
        this.commonService.getBankContextParameterConfiguredValues(FccGlobalConstant.PARAMETER_P809).subscribe(
          (response) => {
          if (this.commonService.isNonEmptyValue(response) &&
          this.commonService.isNonEmptyValue(response.paramDataList) && response.paramDataList[0] &&
          response.paramDataList[0][FccGlobalConstant.DATA_1]) {
            this.currencySymbolDisplayEnabled = response.paramDataList[0][FccGlobalConstant.DATA_1] === 'y';
          }
        });

      this.showSpinner = (this.inputParams.loaderEnabled !== undefined &&
        this.inputParams.loaderEnabled !== '') ?
        (this.inputParams.loaderEnabled === true ? true : false) : false;
      this.eyeEnable = this.enableMasking;
      this.contextPath = this.commonService.getContextPath();
      this.commonService.getConfiguredValues('BENE_APPROVAL_WIDGET,PAYMENT_STATUS_WIDGET')
        .subscribe(resp => {
          this.beneApprovalWidget = resp.BENE_APPROVAL_WIDGET;
          this.paymentStatusWidget = resp.PAYMENT_STATUS_WIDGET;
        });
      if(this.tabsConfig.length === 0 && this.tabsInfo.length === 0){
        this.isTabsEnabled = false;
      } else {
        if(this.commonService.isNonEmptyValue(this.tabsConfig) &&
        this.commonService.isNonEmptyValue(this.tabsInfo)){
        this.isTabsEnabled = true;
        }
      }
      if(this.isTabsEnabled) {
        this.setTabConfig(this.tabsInfo,this.tabsConfig);
      }
      this.commonService.noOfTablesLoaded.subscribe((value) => {
        this.dashboardWidgetCount = value;
      });
      this.commonService.inputParamList = this.inputParamsList;
      this.showFilterSection = (this.inputParams.showFilterSection !== undefined &&
        this.inputParams.showFilterSection !== '') ?
      (this.inputParams.showFilterSection === true ? true : false) : true;
      this.setShowFilterSection();
      /** If metadata is defined and has search parameters only then the filter section should be dispalyed. */
      this.widgetFilter = (this.inputParams.widgetFilter !== undefined &&
        this.inputParams.widgetFilter !== '') ?
      (this.inputParams.widgetFilter) : false;
      this.customFilter = (this.inputParams.customFilter !== undefined &&
        this.inputParams.customFilter !== '') ?
      (this.inputParams.customFilter) : false;
      this.allowPreferenceSave = this.commonService.isnonEMptyString(this.inputParams.allowPreferenceSave) ?
        this.inputParams.allowPreferenceSave : true;
      this.multipleTabEnable = this.commonService.isnonEMptyString(this.inputParams.multipleTabEnable) ?
        (this.inputParams.multipleTabEnable) : false;
      this.tabName = this.commonService.isnonEMptyString(this.inputParams.tabName) ?
        (this.inputParams.tabName) : false;
      if (this.inputParams.filterText !== undefined && this.inputParams.filterText !== '') {
        if (this.inputParams.filterText === true) {
          this.showFilterText = true;
          this.showFilterIcon = false;
        }
      }
      this.widgetFilterData = this.inputParams.filterFormDataObj ? this.inputParams.filterFormDataObj : this.widgetFilterData;
      this.inputParams.skipRequest = this.inputParams.skipRequest ?? false;
      if(this.inputParams && this.inputParams?.configBasedListDefName && this.inputParams.productCode == FccGlobalConstant.PRODUCT_BK){
        this.checkForConfigBasedListDef(this.inputParams);
      }
      if (this.inputParams && this.inputParams.listdefName && !this.inputParams.skipRequest) {
        this.getMetadata(this.inputParams.listdefName, this.inputParams.productCode);
      }
      this.subscriptions.push(this.commonService.noDealDataAvailable.subscribe((data)=>{
        if(data){
            this.showSpinner = false;
            this.showFilterIcon = false;
        }
      }));
      this.createPhraseEnable = false;
      this.createBankEnable = false;
      this.addPhraseButtonEnable = (this.commonService.getUserPermissionFlag(FccGlobalConstant.ADD_PHRASE_PERMISSION) &&
                    this.inputParams.listdefName.indexOf(FccGlobalConstant.PHRASES) > -1);
      this.addBankButtonEnable = (this.inputParams.listdefName === FccGlobalConstant.BANK_LISTDEF);
      this.preferenceName = this.preferenceArray.length > 0 ? this.preferenceArray[0].value : '';
      if(this.commonService.isAppliedScreen()){
        this.translate.get('corporatechannels').subscribe(() => {
          this.buttons = [
                          {
                            localizationkey: this.translateService.instant('saveAsNewBtn'),
                            name: 'saveAsNewBtn',
                            type: 'submit',
                            isActive : false,
                            hidden: !this.allowPreferenceSave
                          },
                          {
                            localizationkey: this.translateService.instant('saveBtn'),
                            name: 'saveBtn',
                            type: 'submit',
                            isActive : false,
                            hidden: !this.allowPreferenceSave
                          },
                          {
                            localizationkey: this.translateService.instant('apply'),
                            name: 'applyBtn',
                            type: 'submit',
                            isActive : true,
                            hidden: false
                          }
                         ];
            });
      } else {
        this.buttons = [
          {
            localizationkey: this.translateService.instant('saveAsNewBtn'),
            name: 'saveAsNewBtn',
            type: 'submit',
            isActive : false,
            hidden: !this.allowPreferenceSave
          },
          {
            localizationkey: this.translateService.instant('saveBtn'),
            name: 'saveBtn',
            type: 'submit',
            isActive : false,
            hidden: !this.allowPreferenceSave
          },
          {
            localizationkey: this.translateService.instant('apply'),
            name: 'applyBtn',
            type: 'submit',
            isActive : true,
            hidden: false
          }
         ];
      }
      this.hideShowDeleteWidgetsService.customiseSubject.subscribe(data => {
        this.checkCustomise = data;
      });

      if (this.dir === 'rtl') {
        this.dirChevronStyle = 'chevronRtlStyle';
      } else {
        this.dirChevronStyle = 'chevronLtrStyle';
      }

      if (this.widgetFilterData?.value) {
        this.getFormValue(null, true);
      }
      this.commonService.refreshPaymentList.subscribe((val) => {
        if (val) {
          this.refreshDataTableList();
          this.commonService.refreshPaymentList.next(false);
        }
      });

      this.commonService.refreshPaymentWidgetList.subscribe((val) =>{
        if(val){
          this.refreshWidgetList(val);
          this.commonService.refreshPaymentWidgetList.next(null);
        }
      });

      this.commonService.refreshTable.subscribe((value) => {
        if (value) {
          if(this.inputParams.paginatorParams &&
            this.commonService.isNonEmptyValue(this.inputParams.paginatorParams)){
              const params = this.inputParams?.paginatorParams;
              this.fetchRecords(FccGlobalConstant.FCM_PAYMENT_DETAILS_LISTDEF, params, '', false, this.inputParams.filterParams);
            } else {
              this.fetchRecords(FccGlobalConstant.FCM_PAYMENT_DETAILS_LISTDEF, '', '', false, this.inputParams.filterParams);
            }
            this.changed = true;
            this.changedetector.detectChanges();
            this.commonService.refreshTable.next(false);
            this.refreshTableDataList.emit();
          }
        });
        if(localStorage.getItem(FccConstants.VIEW_VERIFY_DETAILS_BATCH_ACTION) === FccConstants.STRING_TRUE ||
        localStorage.getItem(FccConstants.BATCH_DETAILS) === FccConstants.STRING_TRUE ||
        localStorage.getItem(FccConstants.VIEW_AUTH) === FccConstants.STRING_TRUE ||
        localStorage.getItem(FccConstants.VIEW_SEND) === FccConstants.STRING_TRUE) {
          this.showFilterSection = true;
          this.enableFilterPopup = false;
          this.allowPreferenceSave = false;
        }

      this.addAccessibilityControl();
    }

  checkForConfigBasedListDef(inputParams) {
    const productCode = inputParams?.productCode;
    const subProdCode = this.commonService.isnonEMptyString(
      this.commonService.getQueryParametersFromKey(FccGlobalConstant.SUB_PRODUCT_CODE)) ?
    this.commonService.getQueryParametersFromKey(FccGlobalConstant.SUB_PRODUCT_CODE) :
      this.stateService.getValueObject(FccConstants.BK_GENERAL_DETAILS,
        FccGlobalConstant.BK_PRODUCT_TYPE, false)?.subProductCode;
    if (this.commonService.isNonEmptyValue(inputParams) && this.commonService.isNonEmptyValue(inputParams.configBasedListDefName) &&
      this.commonService.isNonEmptyValue(inputParams.configBasedListDefName[productCode + subProdCode])) {
      this.inputParams.listdefName = inputParams.configBasedListDefName[productCode + subProdCode];
    }
  }


    @HostListener('window:keyup', ['$event'])
    tabEvent(event: KeyboardEvent) {
      const FILTER_SECTION_DIV_ID = 'filterSectionDivison';
      const KEYBOARD_TAB_KEY = 'Tab';
      const DOWNLOAD_BUTTON = 'tableDownload';

      const filterSectionDiv = document.getElementById(FILTER_SECTION_DIV_ID);
      const isFocused = (document.activeElement === filterSectionDiv);

      const isTabSkipRequired = (event.key === KEYBOARD_TAB_KEY
                                && isFocused
                                && !this.isFiltersClicked);
      if (isTabSkipRequired) {
        const tableDownload = document.getElementById(DOWNLOAD_BUTTON);
        tableDownload.setAttribute('tabindex', '-1');
        tableDownload.focus();
        tableDownload.setAttribute('tabindex', '0');
      }
    }

    setTabConfig(tabValue, config) {
      config.listdefName = tabValue?.listdefName;
      config.showFilterSection = config?.showFilterSection ? config.showFilterSection : false;
      config.widgetFilter = config?.widgetFilter ? config.widgetFilter : false;
      config.allowColumnCustomization = config?.allowColumnCustomization ?
      config.allowColumnCustomization : false;
      config.showButton = true;
      config.colFilterIconEnabled = false;
      config.passBackEnabled = true;
      this.inputParams = config;
    }

    toggleAdvancedFilter() {
      this.isFiltersClicked = !this.isFiltersClicked;
      this.commonService.formListdefSelectedRows.next([]);
    }

    auditCall() {
      const requestPayload = {
        productCode: this.inputParams.productCode === undefined ? this.widgetCode : this.inputParams.productCode,
        subProductCode: this.activatedRoute.snapshot.queryParams[FccGlobalConstant.SUB_PRODUCT_CODE],
        operation: this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPERATION),
        option: this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION),
        action: this.commonService.getQueryParametersFromKey(FccGlobalConstant.ACTION),
        tnxtype: this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE),
        mode: this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE),
        subTnxType: this.commonService.getQueryParametersFromKey(FccGlobalConstant.SUB_TRANSACTION_TYPE_CODE),
        listDefName: this.inputParams && this.inputParams.listdefName ? this.inputParams.listdefName : '',
        actionCode: this.inputParams && this.inputParams.activeTab
        && this.inputParams.activeTab.actionCode ? this.inputParams.activeTab.actionCode : ""
      };
      this.commonService.audit(requestPayload).subscribe(() => {
        //eslint : no-empty-function
      });
    }
    // eslint-disable-next-line @angular-eslint/contextual-lifecycle
    ngOnChanges() {
      this.calendarEventFlag = FccConstants.CALENDAR_EVENTS_LISTDEFS_ARR
        .filter(listdef => this.inputParams.listdefName?.includes(listdef)).length > 0;
      this.showSpinner = (this.inputParams.loaderEnabled !== undefined &&
        this.inputParams.loaderEnabled !== '') ?
        (this.inputParams.loaderEnabled === true ? true : false) : false;
      if ((this.commonService.getAngularProducts().indexOf(this.inputParams.productCode) > -1
        || (this.commonService.isnonEMptyString(this.inputParams.dashboardType))
        || (this.inputParams.activeTab && this.commonService.isnonEMptyString(this.inputParams.activeTab.actionCode))
        || (this.inputParams.activeTab && this.calendarEventFlag))
        && this.inputParams.listdefName !== '/trade/listdef/customer/LS/customerLicense'
        && this.inputParams.listdefName !== 'core/listdef/systemfeatures/undertakingTemplateList' ||
        this.inputParams.listdefName === 'core/listdef/customer/MC/groupAccountsList') {
        this.auditCall();
      }
      this.commonService.filterDataAvailable = false;
      this.displayableJson = null;
      if (this.resultDataArray && this.inputParams.chartTableData) {
        this.isRecordsFetched = true;
        this.componentService.values = this.resultDataArray;
        this.getColumns(this.inputParams.metadata, this.inputParams.listdefName);
      }
      if (this.inputParams && this.inputParams.metadata) {
        this.displayableJson = this.formService.getFields(this.inputParams.metadata, this.inputParams.productCode);
        // this.commonService.filterInputVal = this.displayableJson;
        if (this.inputParams.showFilter) {
          this.commonService.filterInputVal = this.displayableJson;
        }
        this.setShowFilterSection();
        this.setDefaultProperties(this.inputParams.metadata);
        this.setSearchProperties(this.inputParams.metadata);
        this.inputParams.listdefName = this.inputParams && this.inputParams.listdefName ? this.inputParams.listdefName : '';
        if (this.inputParams && this.inputParams.listdefName) {
          this.getColumns(this.inputParams.metadata, this.inputParams.listdefName);
        }
        if (this.resultDataArray && this.inputParams.chartTableData) {
          this.getColumns(this.inputParams.metadata, this.inputParams.listdefName);
          this.setTableData(this.resultDataArray, '');
        }
        this.getcheckboxPermission(this.inputParams.metadata);
      } else {
        const filterValues = {};
        if (this.inputParams && this.inputParams.baseCurrency) {
          filterValues[FccGlobalConstant.BASE_CURRENCY_APPLICABILITY] = this.inputParams.baseCurrency;
        }
        if (this.inputParams && this.commonService.isNonEmptyValue(this.inputParams.accountType) &&
          this.inputParams.accountType !== FccGlobalConstant.EMPTY_STRING && this.inputParams.accountType instanceof Array) {
          let stringValue = '';
          this.inputParams.accountType.forEach(element => {
            const trimmedValue: string = element;
            stringValue = stringValue + trimmedValue.trim() + '|';
          });
          stringValue = stringValue.substring(0, stringValue.length - 1);
          filterValues[FccGlobalConstant.ACCOUNT_TYPE] = stringValue;
        } else {
          if (this.inputParams && this.commonService.isNonEmptyValue(this.inputParams.accountType) &&
            this.inputParams.accountType !== FccGlobalConstant.EMPTY_STRING) {
            filterValues[FccGlobalConstant.ACCOUNT_TYPE] = this.inputParams.accountType;
          }
        }
        if (this.inputParams && this.commonService.isNonEmptyValue(this.inputParams.periodConfig) &&
          this.inputParams.periodConfig !== FccGlobalConstant.EMPTY_STRING) {
          filterValues[FccGlobalConstant.TIMEFRAME] = this.inputParams.periodConfig;
        }
        if (this.inputParams) {
          if (this.commonService.isnonEMptyString(this.inputParams.groupId)) {
            filterValues[FccGlobalConstant.GROUP_ID] = this.inputParams.groupId;
          }
          if (this.commonService.isnonEMptyString(this.inputParams.amountColumnValue)) {
            filterValues[FccGlobalConstant.AMOUNT_COLUMN_VALUE] = this.inputParams.amountColumnValue;
          }
          if (this.commonService.isnonEMptyString(this.inputParams.postDate)) {
            filterValues[FccGlobalConstant.POST_DATE] = this.inputParams.postDate;
          }
        }
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const filterParams = JSON.stringify(filterValues);
        this.inputParams.skipRequest = this.inputParams.skipRequest ?? false;
        if (this.inputParams && this.inputParams.listdefName && !this.inputParams.skipRequest &&
         !this.inputParams.skipDuplicate && (!this.inputParams.dashboardType || (
          this.inputParams.dashboardType && !this.dashboardTypes.includes(this.inputParams.dashboardType.toUpperCase())))) {
          this.getMetadata(this.inputParams.listdefName, this.inputParams.productCode, filterParams);
        }
      }
    }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  getChildDeleteAllEvent(event: Event) {
    let keyList = Object.keys(this.inputParams.filterParams);
    let isBatchDetailsScreen = false;
    if(this.inputParams.listdefName === FccGlobalConstant.FCM_PAYMENT_DETAILS_LISTDEF){
      keyList = Object.keys(this.inputParams.retainFilterValues);
      isBatchDetailsScreen = true;
    }
    if (keyList.length) {
      keyList.forEach(key => {
          this.deleteFilterByControl(key);
      });
      this.filterChipResetEvent.emit(event);
      isBatchDetailsScreen ? this.fetchTableDataOnClearFilter(event):
      this.fetchRecords(this.inputParams.listdefName, '', '', this.enableMasking, this.inputParams.filterParams);
    }
  }

  getChildDeleteEvent(event) {
    const control = event?.controlName;
    if (control) {
      this.filterChipResetEvent.emit(event);
      this.deleteFilterByControl(control);
      if(this.inputParams.listdefName === FccGlobalConstant.FCM_PAYMENT_DETAILS_LISTDEF){
        this.fetchRecords(this.inputParams.listdefName, '', '', this.enableMasking, this.inputParams.retainFilterValues);
      } else {
        this.fetchRecords(this.inputParams.listdefName, '', '', this.enableMasking, this.inputParams.filterParams);
      }
    }
  }

  deleteFilterByControl(key) {
    const controlName = this.underscoreToCamelcase(key);
    if(this.inputParams.listdefName === FccGlobalConstant.FCM_PAYMENT_DETAILS_LISTDEF){
      if (this.inputParams.retainFilterValues && this.inputParams.retainFilterValues[key]) {
        delete this.inputParams.retainFilterValues[key];
      }
    } else {
      if (this.inputParams.filterParams && this.inputParams.filterParams[key]) {
        delete this.inputParams.filterParams[key];
      }
    }
    if (this.formValues?.length) {
      const values = this.formValues;
      values.forEach((value, index) => {
        if (value.controlName === key) {
          this.formValues.splice(index, 1);
        }
      });
      let sessionPreferenceKey = this.inputParams.listdefName.substring(this.inputParams
        .listdefName.lastIndexOf("/") + 1,this.inputParams.listdefName.length)+"_"+"preference";
      if (this.inputParams.activeTab && this.inputParams.activeTab.localizationKey) {
        sessionPreferenceKey = this.inputParams.listdefName.substring(
          this.inputParams.listdefName.lastIndexOf("/") + 1,
        this.inputParams.listdefName.length)+"_"+
          this.inputParams.activeTab.localizationKey+"_"+"preference";
      }
      if (this.formValues) {
        sessionStorage.removeItem(sessionPreferenceKey);
      }
    }
    if (this.widgetFilterData) {
      this.widgetFilterData.get(controlName)?.reset();
    }
  }

  underscoreToCamelcase(name: string) {
    return name.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (m, chr) => chr.toUpperCase());
  }

    resetTableFiltersOnSwtich(event) {
      if (!event.checked) {
        this.firstRowSelected = [];
        this.filterCriteriaOnCheckBox = {};
        let listdefName = event.type === FccGlobalConstant.checkBox ?
            this.inputParams.activeTab?.displayInputSwitch?.listdefName : this.inputParams.listdefName;
        if (this.rowCheckBoxEvent) {
          this.rowCheckBoxEvent.selected = false;
        }
        if(typeof listdefName === 'undefined'){
          listdefName = event.type === FccGlobalConstant.checkBox ?
          this.inputParams.activeTab?.listdefname : this.inputParams.listdefName;
        }
        const arr = listdefName.split('/');
        const prodListdef = arr[1];
        if(prodListdef !== FccGlobalConstant.TRADE_LISTDEF ||
          this.inputParams.listdefName !== FccGlobalConstant.FCM_PAYMENT_DETAILS_LISTDEF){
          this.getMetadata(listdefName, this.inputParams.productCode, JSON.stringify({}));
        }
        this.resetTableFilterOnSwitch.emit(event);
      }
    }

    checkClass(item){
      this.buttons.forEach(val => {
        if (val.name === item.name) {
          val.isActive = true;
        }else{
          val.isActive = false;
        }
      });
    }

    handleClick(item: any, event: Event) {
      sessionStorage.removeItem(FCMPaymentsConstants.PAGE_DATA);
      this.updateListdefData = true;
      this.checkClass(item);
      switch (item.name) {
        case 'saveAsNewBtn':
        this.saveAsNew(event);
        break;
        case 'saveBtn':
        this.handleSave(event);
        break;
        case 'applyBtn':
        this.userClickedApplyBtn = true;
        this.handleApply(event);
        break;
     default:
       break;
    }
    this.activeState = false;
    this.showClearAll = false;
    this.getFormValue(event,true);
  }

  onMatSelectEventRaised(event: any) {
    this.changeText='';
    this.inputParams.preferenceName = event.value;
    let sessionKey = this.inputParams.listdefName.substring(this.inputParams
      .listdefName.lastIndexOf("/") + 1,this.inputParams.listdefName.length)+"_"+"preference_Value";
    if (this.inputParams.activeTab && this.inputParams.activeTab.localizationKey) {
      sessionKey = this.inputParams.listdefName.substring(this.inputParams
        .listdefName.lastIndexOf("/") + 1,this.inputParams.listdefName.length)+"_"+
        this.inputParams.activeTab.localizationKey+"_"+"preference_Value";
    }
    sessionStorage.setItem(sessionKey,event.value);
    let sessionData = this.inputParams.listdefName.substring(this.inputParams
      .listdefName.lastIndexOf("/") + 1,this.inputParams.listdefName.length)+"_"+"preference";
    if (this.inputParams.activeTab && this.inputParams.activeTab.localizationKey) {
      sessionData = this.inputParams.listdefName.substring(this.inputParams
        .listdefName.lastIndexOf("/") + 1,this.inputParams.listdefName.length)+"_"+
        this.inputParams.activeTab.localizationKey+"_"+"preference";
    }
    sessionStorage.removeItem(sessionData);
    if (this.inputParams && this.inputParams.listdefName) {
      this.getMetadata(this.inputParams.listdefName, this.inputParams.productCode);
    }
  }

  handleSave(event?: Event){
    if (this.commonService.isnonEMptyString(this.selectedPreference)) {
      this.inputParams.preferenceName = this.selectedPreference;
      this.customFilter = false;
      this.modifySavedPreference = true;
      this.commonService.filterDataAvailable = false;
      this.handleApply(event);
    } else {
      const tosterObj = {
        life : 5000,
        key: 'tc',
        severity: 'success',
        detail: `${this.translate.instant('preferenceNameRequired')}`
      };
      this.messageService.add(tosterObj);
      this.refreshList.emit();
      setTimeout(() => {
        //eslint : no-empty-function
      }, FccGlobalConstant.LENGTH_2000);
    }
  }

// eslint-disable-next-line @typescript-eslint/no-unused-vars
  saveAsNew(event?: Event, filterDataParam?: any) {
    const displayJSON = 'displayJSON';
    const buttonJSON = 'buttonJSON';
    this.obj = {};
    this.obj[displayJSON] = this.displayableJson;
    this.obj[buttonJSON] = this.dialogmodel;
    const dialogRef = this.matDialog.open(PreferenceConfirmationComponent, {
      height: "auto",
      width: "25em",
      data: this.obj
    });
    dialogRef.afterClosed().subscribe((result: any) => {
     this.inputParams.companyId = '';
     this.inputParams.userId = '';
     this.inputParams.preferenceName = result.savedName === null ? '' : result.savedName;
     this.inputParams.defaultPreference = result.defaultPreferenceValue;
     this.inputParams.filterValues = {};
     this.inputParams.filterValues = {};
     this.customFilter = false;
     if (this.commonService.isNonEmptyValue(result)) {
      this.savePreference = true;
      this.commonService.filterDataAvailable = false;
      this.selectedPreference = this.inputParams.preferenceName.toUpperCase();
      if(this.inputParams.listdefName && (this.inputParams.listdefName !== null
        || this.inputParams.listdefName !== '')) {
      let sessionKey = this.inputParams.listdefName.substring(this.inputParams
        .listdefName.lastIndexOf("/") + 1,this.inputParams.listdefName.length)+"_"+"preference_Value";
      if (this.inputParams.activeTab && this.inputParams.activeTab.localizationKey) {
        sessionKey = this.inputParams.listdefName.substring(this.inputParams
          .listdefName.lastIndexOf("/") + 1,this.inputParams.listdefName.length)+"_"+
          this.inputParams.activeTab.localizationKey+"_"+"preference_Value";
        }
        sessionStorage.setItem(sessionKey,this.selectedPreference);
    let sessionData = this.inputParams.listdefName.substring(this.inputParams
      .listdefName.lastIndexOf("/") + 1,this.inputParams.listdefName.length)+"_"+"preference";
    if (this.inputParams.activeTab && this.inputParams.activeTab.localizationKey) {
      sessionData = this.inputParams.listdefName.substring(this.inputParams
        .listdefName.lastIndexOf("/") + 1,this.inputParams.listdefName.length)+"_"+
        this.inputParams.activeTab.localizationKey+"_"+"preference";
    }
    sessionStorage.removeItem(sessionData);
  }
      this.handleApply(event);
     }
  });
  }


    switchListDef(event) {
      if (event.checked) {
        this.clearAll();
        this.getMetadata(this.inputParams.activeTab.displayInputSwitch.listdefName, this.inputParams.productCode, JSON.stringify({}));
      } else if (this.inputParams?.isDashboardWidget && (this.drilldownEnabled === 'true' || this.inputParams?.drillDownEnabled)) {
        if (this.commonService.isNonEmptyValue(this.childListdef)){
          this.getMetadata(this.childListdef, this.inputParams.productCode, JSON.stringify({}));
        } else {
          this.getMetadata(this.inputParams.drillDownTableConfig.listdefName, this.inputParams.productCode, JSON.stringify({}));
        }
        this.isParentList = false;
      } else if (this.inputParams?.isDashboardWidget && this.drilldownEnabled === 'false') {
        return;
      } else if (this.inputParams?.isDashboardWidget && this.inputParams.checkBoxPermission === true) {
        return;
      } else if (this.inputParams?.isDashboardWidget && (this.inputParams.widgetName === this.beneApprovalWidget ||
        this.inputParams.widgetName === this.paymentStatusWidget)) {
        return;
      } else {
        this.getMetadata(this.inputParams.listdefName, this.inputParams.productCode, JSON.stringify({}));
      }
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    onClickResetbtn(event) {
      this.dialogService.dialogComponentRef.instance.componentRef.instance.form.value = {};
      this.inputParams.filterFormDataObj.controls.entity.value = [];
      this.dialogService.dialogComponentRef.instance.componentRef.instance.form.value.curCode = [];
      this.inputParams.filterFormDataObj.controls.curCode.value = [];
      this.retrieveFilterParams.emit(this.dialogService.dialogComponentRef.instance.componentRef.instance.form);
    }

    handleApply(event?: Event, filterDataParam?: any) {
     // this.commonService.isLoading.next(true);
      if (this.commonService.isnonEMptyString(this.selectedPreference)) {
        this.commonService.filterDataAvailable = false;
      }
      this.resetInvalidFieldData();
      if (!this.customFilter) {
        this.changed = false;
        //this.changedetector.detectChanges();
        this.isFilterValuesRequired = true;
        if (event) {
          event.preventDefault();
        }
        this.tabledata = [];
        const paginatorParams = '';
        this.inputParams.filterParamsRequired = false;
        if (this.inputParams && this.inputParams.listdefName) {
          this.updateListdefData = true;
          if (this.commonService.isNonEmptyValue(filterDataParam)){
            this.retainFilterValForViewMore(filterDataParam.value, filterDataParam);
          } else {
            this.inputParams.retainFilterValues = undefined;
          }
          this.commonService.filterDataAvailable = false;
          this.fetchRecords(this.inputParams.listdefName, paginatorParams, '', this.enableMasking, filterDataParam);
        }
        this.changed = true;
        this.filterAppliedEvent.emit(this.widgetFilterData);
      } else {
        this.retrieveFilterParams.emit(this.widgetFilterData);
      }

      this.handleAfterApplyRouteParamChange();

    }

    handleAfterApplyRouteParamChange(){
      // On manually apply of advance filter, removing the date route param if its present
      const currentDateParam = this.activatedRoute.snapshot.queryParams.date;
      const calendarEventDateParamFlag = FccConstants.CALENDAR_EVENTS_LISTDEFS_ARR
      .filter(listdef => this.inputParams.listdefName.includes(listdef)).length > 0;
      if(calendarEventDateParamFlag && this.userClickedApplyBtn && currentDateParam){
        this.userClickedApplyBtn = false;
        this.router.navigate(['.'],
        {
          relativeTo: this.activatedRoute,
          queryParams: { date: null },
          queryParamsHandling: 'merge',
          replaceUrl: true
        });
      }else if(this.userClickedApplyBtn){
        this.userClickedApplyBtn = false;
      }

    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    onClickCreateNewPhrase(event: Event){
      this.createPhraseEnable = true;
      this.addPhraseButtonEnable = false;
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    onClickCreateNewBank(event: Event){
      this.createBankEnable = true;
      this.addBankButtonEnable = false;
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    onClickCancelNewPhrase(event: Event){
      this.createPhraseEnable = false;
      this.addPhraseButtonEnable = true;
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    onClickSaveNewPhrase(event: Event){
      this.createPhraseEnable = false;
      this.addPhraseButtonEnable = true;
      this.refreshTransactionList();
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    onClickCancelNewBank(event: Event){
      this.createBankEnable = false;
      this.addBankButtonEnable = true;
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    onClickSaveNewBank(event: Event){
      this.createBankEnable = false;
      this.addBankButtonEnable = true;
      this.refreshTransactionList();
    }

    filterData(event: Event) {
      let dialogueStatus;
      this.commonService.filterDialogueStatus.subscribe((res: any) => {
        dialogueStatus = res;
      });
      const displayJSON = 'displayJSON';
      const buttonJSON = 'buttonJSON';
      const widgetFilterJSON = 'widgetFilterJSON';
      const formData = 'formData';
      this.obj = {};
      this.obj[displayJSON] = this.displayableJson;
      this.obj[buttonJSON] = this.dialogmodel;
      this.obj[widgetFilterJSON] = 'true';
      this.obj['tableData'] = this.tabledata;
      if (this.widgetFilterData) {
        this.obj[formData] = this.widgetFilterData;
      } else if (this.customFilter && this.inputParams.filterFormDataObj && Object.keys(this.inputParams.filterFormDataObj).length > 0) {
        this.obj[formData] = this.inputParams.filterFormDataObj;
      }
        this.filterDialogRef = this.dialogService.open(FiltersectionComponent, {
          header: `${this.translateService.instant('applyFilter')}`,
          width: '65em',
          contentStyle: {
            'min-height': '12em',
            overflow: 'inherit'
          },
          styleClass: 'filterButton',
          style: { direction: this.dir },
          data: this.obj,
          showHeader: true,
          baseZIndex: 9999,
          autoZIndex: true,
          dismissableMask: false,
          closeOnEscape: true
        });
        this.filterDialogRef.onClose.subscribe((result: any) => {
          const cancel = 'cancel';
          if (dialogueStatus === cancel) {
          this.widgetFilterData = result;
          this.obj[formData] = undefined;
          } else {
            this.widgetFilterData = result;
            this.obj[formData] = undefined;
            this.componentService.lazy = undefined;
            this.handleApply(event, result);
          }
          this.getFormValue(null, true);
      });
  }

  clearFilterData(event: Event) {
    const formData = 'formData';
    this.formValuesBinding = null;
    this.showWidgetFilter = false;
    this.widgetFilterData = undefined;
    this.obj[formData] = undefined;
    this.formValues = [];
    this.handleApply(event);
  }

    doNothing(event: Event) {
      event.preventDefault();
      event.stopPropagation();
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    public getMetadata(xmlName: string, productCode: string, filterParams?: string) {
      if (this.inputParams && this.inputParams.activeTab && this.inputParams.activeTab.displayInputSwitch &&
        this.inputParams.activeTab.displayInputSwitch.listdefName){
          //do nothing
      } else {
        this.formValuesBinding = null;
      }
      this.filterParameters = null;
      let sessionKey = this.inputParams.listdefName.substring(this.inputParams
        .listdefName.lastIndexOf("/") + 1,this.inputParams.listdefName.length)+"_"+"preference_Value";
      if (this.inputParams.activeTab && this.inputParams.activeTab.localizationKey) {
        sessionKey = this.inputParams.listdefName.substring(this.inputParams
          .listdefName.lastIndexOf("/") + 1,this.inputParams.listdefName.length)+"_"+
          this.inputParams.activeTab.localizationKey+"_"+"preference_Value";
      }
      this.flagpreference= sessionStorage.getItem(sessionKey);
      let sessionPreferenceKey = this.inputParams.listdefName.substring(this.inputParams
        .listdefName.lastIndexOf("/") + 1,this.inputParams.listdefName.length)+"_"+"preference";
      if (this.inputParams.activeTab && this.inputParams.activeTab.localizationKey) {
        sessionPreferenceKey = this.inputParams.listdefName.substring(this.inputParams
          .listdefName.lastIndexOf("/") + 1,this.inputParams.listdefName.length)+"_"+
          this.inputParams.activeTab.localizationKey+"_"+"preference";
      }
      sessionStorage.getItem(sessionPreferenceKey);
      if (this.commonService.isNonEmptyValue(this.flagpreference)){
        this.activePreference = this.flagpreference;
      }
      else{
        this.activePreference = this.inputParams?.preferenceName;
      }

      this.listService.getSavedFilterPreference(xmlName, productCode, this.activePreference)
      .subscribe(data => {
        if (data) {
          const subProdCode = this.commonService.isnonEMptyString(this.commonService.getSubProductCode()) ?
          this.commonService.getSubProductCode() : this.commonService.getQueryParametersFromKey(FccGlobalConstant.SUB_PRODUCT_CODE);
          if(!data.body.preferenceName ||data.body.preferenceName==""){
            data.body.preferenceName='Standard';
            if (this.calendarEventFlag ) {
              let sessionKey = xmlName.substring(xmlName.lastIndexOf("/") + 1,xmlName.length)+"_"+"preference";
              if (this.inputParams.activeTab && this.inputParams.activeTab.localizationKey) {
                sessionKey = xmlName.substring(xmlName.lastIndexOf("/") + 1,xmlName.length)+"_"+
                  this.inputParams.activeTab.localizationKey+"_"+"preference";
              }
              const standardFilterData = sessionStorage.getItem(sessionKey + '_' + 'standard');
              this.filterPreferenceData = JSON.parse(standardFilterData);
              this.commonService.filterPreferenceData = this.filterPreferenceData;
            }
            else
            {
              this.filterPreferenceData=null;
            }
            if(this.isNotDrillDownWidget()){
                this.resetFields();
              }
            this.formValues=[];
            this.preferenceArray = [];
          }
          if (this.inputParams.activeTab) {
            this.displayInputSwitch = this.inputParams.activeTab.displayInputSwitch !== null ?
                                      this.inputParams.activeTab.displayInputSwitch : {};
              if(this.displayInputSwitch?.display){
              this.commonService.setFooterSticky(false);
            }
          }
          if (!this.activePreference && data.body.preferenceName) {
            let sessionPreferenceName = this.inputParams.listdefName.substring(this.inputParams
              .listdefName.lastIndexOf("/") + 1,this.inputParams.listdefName.length)+"_"+"preference_Value";
            if (this.inputParams.activeTab && this.inputParams.activeTab.localizationKey) {
              sessionPreferenceName = this.inputParams.listdefName.substring(this.inputParams
                .listdefName.lastIndexOf("/") + 1,this.inputParams.listdefName.length)+"_"+
                this.inputParams.activeTab.localizationKey+"_"+"preference_Value";
            }
             sessionStorage.setItem(sessionPreferenceName, data.body.preferenceName);
          }
          let sessionPreferenceKey = this.inputParams.listdefName.substring(this.inputParams
            .listdefName.lastIndexOf("/") + 1,this.inputParams.listdefName.length)+"_"+"preference";
          if (this.inputParams.activeTab && this.inputParams.activeTab.localizationKey) {
            sessionPreferenceKey = this.inputParams.listdefName.substring(this.inputParams
              .listdefName.lastIndexOf("/") + 1,this.inputParams.listdefName.length)+"_"+
              this.inputParams.activeTab.localizationKey+"_"+"preference";
          }
          if(this.calendarEventFlag && (!this.activePreference || this.activePreference === 'Standard')) {
            sessionPreferenceKey += '_' + 'standard';
          }
          let modifiedFilterData;
          if (!sessionPreferenceKey && data.body.preferenceValues && this.showFilterSection && this.allowPreferenceSave) {
            sessionStorage.setItem(sessionPreferenceKey ,JSON.parse(data.body.preferenceValues).preferenceData.filtervalues);
          }
          modifiedFilterData = sessionStorage.getItem(sessionPreferenceKey);
          let sessionPreferenceName = this.inputParams.listdefName.substring(this.inputParams
            .listdefName.lastIndexOf("/") + 1,this.inputParams.listdefName.length)+"_"+"preference_Value";
          if (this.inputParams.activeTab && this.inputParams.activeTab.localizationKey) {
            sessionPreferenceName = this.inputParams.listdefName.substring(this.inputParams
              .listdefName.lastIndexOf("/") + 1,this.inputParams.listdefName.length)+"_"+
              this.inputParams.activeTab.localizationKey+"_"+"preference_Value";
          }
          const sessionPrefName = sessionStorage.getItem(sessionPreferenceName);

          const filterPreference = this.commonService.getFilterPreference();
          if (this.commonService.isNonEmptyValue(data.body.preferenceValues)) {
            this.filterPreferenceData = JSON.parse(data.body.preferenceValues).preferenceData.filtervalues;
            if (sessionPrefName === this.activePreference && modifiedFilterData) {
              // console.log ('prefer in response ', data.body.preferenceValues);
              modifiedFilterData = modifiedFilterData.replace(/\\/g, '');
              // console.log ('modifiedFilterData ', modifiedFilterData);
              this.filterPreferenceData = JSON.parse(modifiedFilterData);
            }
            this.columnPreferenceData = JSON.parse(data.body.preferenceValues).preferenceData.columns;
            this.inputParams.preferenceData = JSON.parse(data.body.preferenceValues).preferenceData;
            this.filterDataArray = Object.entries(this.filterPreferenceData);
            this.commonService.filterDataAvailable = true;
            this.commonService.filterPreferenceData = this.filterPreferenceData;
            this.getFormValue(null, !this.isaccordionOpen);
          } else if (this.commonService.isnonEMptyString(filterPreference)) {
            this.filterPreferenceData = filterPreference;
            if (Object.keys(filterPreference).length === 0 && modifiedFilterData){
              // console.log ('prefer in else ', data.body.preferenceValues);
              modifiedFilterData = modifiedFilterData.replace(/\\/g, '');
              // console.log ('modifiedFilterData ', modifiedFilterData);
              this.filterPreferenceData = JSON.parse(modifiedFilterData);
            }
            this.commonService.filterDataAvailable = true;
            this.commonService.filterPreferenceData = this.filterPreferenceData;
          } else {
            this.inputParams.preferenceData = undefined;
          }
          if (sessionStorage.getItem(FccConstants.HIDE_PAB_PRODUCTS).indexOf(productCode+subProdCode) > -1) {
            data?.body?.MetaDataResponse?.Column?.forEach((col) => {
              if(col.name === FccGlobalConstant.PAB) {
                col.hidden = true;
              }
            });
          }
          this.displayableJson = this.formService.getFields(data.body.MetaDataResponse, productCode);
          this.removeFilter();
          // this.commonService.filterInputVal = this.displayableJson;
          if (this.commonService.isNonEmptyValue(data.body.preferenceName)) {
            this.selectedPreference = data.body.preferenceName;
          }
          this.inputParams.preferenceName = this.selectedPreference;
          if (this.commonService.isNonEmptyValue(data.body.preferenceList)) {
              for (let i = 0; i < data.body.preferenceList.length; i++) {
                if(data.body.preferenceList[i] == FccGlobalConstant.standardPreference){
                  this.preferenceArray.push(this.translate.instant(data.body.preferenceList[i]));
                }
                else{
                  this.preferenceArray.push(data.body.preferenceList[i]);
                }
              }
              if(this.preferenceArray.length !== 0){
                this.preferenceArray = this.preferenceArray.filter((value, index) => this.preferenceArray.indexOf(value) === index);
              }
          }
          this.setShowFilterSection();
          if (this.commonService.isNonEmptyValue(data.body.MetaDataResponse)) {
            this.setDefaultProperties(data.body.MetaDataResponse);
            this.setSearchProperties(data.body.MetaDataResponse);
            this.getColumns(data.body.MetaDataResponse, xmlName);
            this.getcheckboxPermission(data.body.MetaDataResponse);
          }
          const getFilterPrefDataKeys = Object.keys(this.filterPreferenceData);
          const arr = [];
          if (getFilterPrefDataKeys.length != 0) {
            for (let i = 0; i < getFilterPrefDataKeys.length; i++) {
              this.displayableJson.forEach(element => {
                if (element.name && getFilterPrefDataKeys[i] &&
                  (element.name === getFilterPrefDataKeys[i]
                    || element.name.toLowerCase() === getFilterPrefDataKeys[i].toLowerCase())) {
                  if (this.filterPreferenceData[getFilterPrefDataKeys[i]] === "*") {
                    this.filterPreferenceData[getFilterPrefDataKeys[i]] = "ALL";
                    element.value = this.translateService.instant('all');
                    element.name = element.name.toUpperCase();
                  }
                  else if (element.options && element.options.length > 0 && this.filterPreferenceData[getFilterPrefDataKeys[i]]) {
                    // console.log('prod status ', element);
                    if (this.filterPreferenceData[getFilterPrefDataKeys[i]].includes('|')) {
                      // element.actualValue = this.filterPreferenceData[getFilterPrefDataKeys[i]];
                      let arr = this.filterPreferenceData[getFilterPrefDataKeys[i]].split('|');
                      if(element.name === FccGlobalConstant.tnxStatusCode){
                        arr = this.filterName(arr);
                      }
                      element.value = arr;
                      element.value = this.getMultiSelectFormControlFormValues(element, this.underscoreToCamelcase(element.name));
                      // element.value = this.filterPreferenceData[getFilterPrefDataKeys[i]];
                    } else {
                      // element.actualValue = this.filterPreferenceData[getFilterPrefDataKeys[i]];
                      element.value = [this.filterPreferenceData[getFilterPrefDataKeys[i]]];
                      element.value = this.getMultiSelectFormControlFormValues(element, this.underscoreToCamelcase(element.name));
                    }
                    if(element.productCode === FccGlobalConstant.PRODUCT_SE
                      && this.translateService.instant(element.localizationkey) ===
                      this.translateService.instant(FccGlobalConstant.REQUEST_TYPE_SE)){
                        element.name = this.translateService.instant(element.localizationkey);
                      }
                    // element.name = element.name.toUpperCase();
                  }
                  else if (this.filterPreferenceData[getFilterPrefDataKeys[i]]
                    && (this.filterPreferenceData[getFilterPrefDataKeys[i]]).includes('|')) {
                    element.value = this.filterdata(this.filterPreferenceData[getFilterPrefDataKeys[i]]);
                  }
                  else {
                    element.value = this.filterPreferenceData[getFilterPrefDataKeys[i]];
                    if (this.commonService.isnonEMptyString(element.value) && element.type === FccGlobalConstant.inputDate
                    && this.filterPreferenceData[element.key+2]) {
                      // handling it differntly for bo_release_date since its key and localisation is different.
                      if (element.name === 'bo_release_dttm') {
                        element.name = 'dateOfDiscrepancyInitiated';
                      }
                      element.value = [];
                      element.value.push(this.filterPreferenceData[getFilterPrefDataKeys[i]]);
                      element.value.push(this.filterPreferenceData[element.key+2]);
                      let elementValues = '';
                      for (let i = 1; i <= element.value.length; i++) {
                          if (element.value[i - 1] !== null) {
                            elementValues = elementValues + element.value[i - 1] + ' - ';
                          }
                        }
                      elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
                      element.value = elementValues;
                    }
                  }
                  arr.push(element);
                }
              });
            }
            const finalData = arr.filter(ele => ele.value != '');
            this.formValues = [];
            finalData.forEach(data => {
              this.formValues.push({
                name: this.translateService.instant((data.name)),
                value: data.value,
                actualValue: data.value,
                controlName: data.name,
                localizationKey: data.localizationkey ? data.localizationkey : this.translateService.instant((data.name))
              });
            });
          }
          return data;
        }
      });


    }

    filterdata(value) {
      const arr = value.split('|');
      if (arr) {
        length = arr.length - 2;
      }
      const val = value.replaceAll('|', ', ');
      if (length > 0) {
        return arr[0] + ', ' + arr[1]
          + ' ' + '& ' + length + ' more';
      } else {
        const array = val.split(',');
        if(array && array.length > 1){
          return `${this.translateService.instant(array[0])}` + ', ' + `${this.translateService.instant(array[1].trim())}`;
        }
        return `${this.translateService.instant(val)}`;
      }
    }
    setDefaultProperties(metadata: any) {
      if (metadata.ListDefDefaultProperties.length) {
        this.defaultSortOrder = metadata.ListDefDefaultProperties[0].default_order_type === 'd' ? -1 : 1;
        this.defaultSortField = metadata.ListDefDefaultProperties[0].default_order;
        this.datakey = metadata.ListDefDefaultProperties[0].dataKey;
        this.defaultRow = metadata.ListDefDefaultProperties[0].page;
        this.defaultFilter = metadata.ListDefDefaultProperties[0].defaultFilter;
        this.drilldownEnabled = metadata.ListDefDefaultProperties[0].drilldownEnabled;
        this.childListdef = metadata.ListDefDefaultProperties[0].childListdef;
        this.componentService.frozenColMaxLimit = metadata.ListDefDefaultProperties[0].freezeColMaxLimit;
        this.inputParams.showPaginator = !metadata.ListDefDefaultProperties[0].hidePaginator;
        this.inputParams.paginator = !metadata.ListDefDefaultProperties[0].hidePaginator;
        this.enableFilterPopup = metadata.ListDefDefaultProperties[0].enableFilterPopup;
        if(localStorage.getItem(FccConstants.VIEW_VERIFY_DETAILS_BATCH_ACTION) === FccConstants.STRING_TRUE ||
        localStorage.getItem(FccConstants.BATCH_DETAILS) === FccConstants.STRING_TRUE ||
        localStorage.getItem(FccConstants.VIEW_AUTH) === FccConstants.STRING_TRUE ||
        localStorage.getItem(FccConstants.VIEW_SEND) === FccConstants.STRING_TRUE) {
          this.enableFilterPopup = false;
        }
        if (this.widgetFilter || this.customFilter || this.enableFilterPopup) {
          this.formModelService.getSubSectionModelAPI().subscribe(model => {
             this.dialogmodel = model[FccGlobalConstant.FILTER_DIALOG_MODEL];
            });
        }
      }
    }

    setSearchProperties(metadata: any) {
      if (metadata.Search.length) {
        metadata.Search.forEach(element => {
          if(element.type == "AvailableTimeFrames") {
            this.dateParam = element.name;
          }
        });
      }
    }

    getColumns(data: any, xmlName: string) {
      this.defaultRow = this.defaultRow || FccGlobalConstant.LENGTH_10;
      if (data.Column) {
        const tempCols = [];
        const expandTempCols = [];
        data.Column.forEach(element => {
          if (!element.hidden) {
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
        this.loading = true;
        this.cols = tempCols;
        this.expandRowCols = expandTempCols;
        if (tempCols && !this.isRecordsFetched) {
          this.updateListdefData = true;
            this.fetchRecords(xmlName, '', '', this.enableMasking);
        }
      }
    }
    getSortingOrder(orderType){
      return orderType ? (orderType === 'a' ? 'asc' : 'desc') : '';
    }
    getHeader(element) {
      if(this.commonService.isnonEMptyString(this.commonService.getAccountSummaryFilter())){
        const appliedFilter = this.commonService.getAccountSummaryFilter();
        Object.keys(appliedFilter).forEach(filter => {
          if (filter === 'account_ccy'){
            if(appliedFilter[filter] !== ''){
              this.equivalentCurrency = appliedFilter[filter];
            } else {
              this.equivalentCurrency = this.commonService.getBaseCurrency();
            }
          }
        });
      }
      const baseCurrency = this.equivalentCurrency ? this.equivalentCurrency : this.commonService.getBaseCurrency();
      if (element.localizationkey) {
        if ((this.showColumnsWithCurrency.indexOf(element.localizationkey) > -1) && baseCurrency) {
          return this.translateService.instant(element.localizationkey) + ' (' + baseCurrency + ')';
        } else {
          return this.translateService.instant(element.localizationkey);
        }
      } else {
          return '';
      }
    }

    retainFilterValForViewMore(eventFilterValue: any, filterDataParam?: any){
      if (eventFilterValue) {
        const filterParams = eventFilterValue;
        if (filterParams.favourite === 'all') {
          filterParams.favourite = '';
        }
        const transformedParameters = {};
        Object.keys(filterParams).forEach(element => {
          if (filterParams[element] instanceof Array) {
            const pipedValue = filterParams[element].toString().replaceAll(',', '|');
            transformedParameters[filterDataParam.controls[element][FccGlobalConstant.PARAMS].srcElementId] = pipedValue;
          } else {
            transformedParameters[filterDataParam.controls[element][FccGlobalConstant.PARAMS].srcElementId] = filterParams[element];
          }
        });
        this.inputParams.retainFilterValues = transformedParameters;
      }
    }

    fetchRecords(xmlName, paginatorParams, exportType, enableMasking: boolean, filterDataParam?: any) {
      if ((xmlName === FccConstants.BATCH_DETAILS_LISTDEF
      && this.inputParams.listdefName !== FccConstants.BATCH_DETAILS_LISTDEF) ||
      (xmlName === FccConstants.FCM_PAYMENT_APPROVAL_WIDGET_LISTDEF
        && this.inputParams.listdefName !== FccConstants.FCM_PAYMENT_APPROVAL_WIDGET_LISTDEF 
        && this.inputParams.listdefName !== FccConstants.FCM_PAYMENT_APPROVAL_DRILL_LISTDEF) ||
        (xmlName === FccConstants.FCM_SEND_SCRAP_WIDGET_LISTDEF
          && this.inputParams.listdefName !== FccConstants.FCM_SEND_SCRAP_WIDGET_LISTDEF)) {
        return;
      }
      this.commonService.getConfiguredValues('DASHBOARD_TYPE')
        .subscribe(resp => {
      if (this.inputParams.dashboardTypeValue !== resp?.DASHBOARD_TYPE) {
        if (this.subscriptions && this.subscriptions.length > 0) {
          this.subscriptions.forEach(sub => {
            if (sub) {
              sub.unsubscribe();
            }
          });
        }
      }
      if (!enableMasking || enableMasking === null || enableMasking === undefined) {
        enableMasking = false;
      }
      if (this.commonService.isNonEmptyValue(this.formValuesBinding)
        && this.commonService.isnonEMptyString(this.formValuesBinding.exportFileName)) {
        this.componentService.fileName = this.formValuesBinding.exportFileName;
      } else if (this.commonService.isNonEmptyValue(this.inputParams.exportFileName)) {
        this.componentService.fileName = this.inputParams.exportFileName;
      }
      if (paginatorParams === '') {
        this.defaultRow = this.componentService?.rows ? this.componentService?.rows : this.defaultRow;
        paginatorParams = { first: 0, rows: this.defaultRow, sortOrder: this.sortOrder, filters: {}, globalFilter: null };
      }
      if (this.commonService.defaultLicenseFilter || this.commonService.backTobackExpDateFilter ||
        (this.inputParams && (this.inputParams.defaultFilterCriteria || this.inputParams.defaultLicenseFilter))) {
          this.isFilterValuesRequired = true;
      }
      this.filterParams = undefined;
      if (this.commonService.isNonEmptyValue(this.filterPreferenceData) && this.commonService.filterDataAvailable
      && Object.keys(this.filterPreferenceData).length !== FccGlobalConstant.LENGTH_0) {
        if(this.displayInputSwitch && this.displayInputSwitch.display){
          this.filterParams = this.isFilterValuesRequired ? this.transformFilterParams(filterDataParam) : '';
        }else{
          this.filterParams = JSON.stringify(this.filterPreferenceData);
        }
      } else {
        this.filterParams = this.isFilterValuesRequired ? this.transformFilterParams(filterDataParam) : '';
      }
      this.subscriptions.push(this.tableRecordsSubject$.pipe(
        switchMap(() =>
        this.listService.getTableData(xmlName, this.filterParams , this.paginatorParamsValue, enableMasking)
        )
        )
        .subscribe(result => {
          this.paginatorParamsValue = JSON.stringify(paginatorParams);
          if(this.router.url.indexOf('/dashboard/accSummary') > -1) {
            this.commonService.getTableData(this.inputParams, FccConstants.ACC_SUMMARY, FccGlobalConstant.LENGTH_100)
            .subscribe((data) => {
              let totalAmount: any = FccGlobalConstant.REPAYMENT_ZERO;
              if(result && result.count === 0 && this.inputParams.favourite !== 'Y') {
                totalAmount = FccGlobalConstant.REPAYMENT_ZERO;
                const tableWidget = document.getElementById(this.inputParams.widgetName);
                if(tableWidget) {
                  this.commonService.noOfTablesLoaded.next(this.dashboardWidgetCount - 1);
                  tableWidget.remove();
                }
              } else {
                if(xmlName == FccGlobalConstant.DEPOSIT_ACCNT_SUMMARY_XML){
                  totalAmount = data.rowDetails[data.rowDetails.length-1].index.filter(item => item.name == 'aggregate-1');
                } else {
                  totalAmount = data.rowDetails[data.rowDetails.length-1].index.filter(item => item.name == FccGlobalConstant.AGGREGATE2);
                }

                const obj = {
                  name: this.inputParams.widgetName,
                  value: totalAmount && totalAmount.length ?
                  parseInt(totalAmount[0].value) ? totalAmount[0].value: FccGlobalConstant.REPAYMENT_ZERO : totalAmount
                };
                this.commonService.hideShowAccountTable.next(obj);
              }
            });

            this.commonService.getDashboardUrl();
          } else if(this.router.url.indexOf(this.commonService.globalDashboardUrl) > -1 &&
            (this.inputParams && this.inputParams.dashboardTypeValue !== 'TRADE')) {
            this.listService.getTableData(xmlName, this.filterParams , JSON.stringify(paginatorParams), enableMasking)
            .subscribe((data) => {
              this.setTableData(data, exportType);
            });
          }
          this.showSpinner = false;
          if (this.updateListdefData) {
            this.selectedAccounts.emit(result);
            this.setTableData(result, exportType);
          } else {
            this.inputParams = JSON.parse(JSON.stringify(this.inputParams));
          }
          this.tabCountCheck.emit(result);
      }));

        if (this.savePreference) {
        this.saveFilterPreferenceData(xmlName, this.filterParams);
        this.tableRequestSubject.next(this.filterParams);
      } else if (this.modifySavedPreference) {
        this.modifyFilterPreferenceData(xmlName, this.filterParams);
        this.tableRequestSubject.next(this.filterParams);
       } else {
        const dashboardTypekey = 'dashboardType';
        const enableListDataDownloadKey = 'enableListDataDownload';
        const sortOrder = 'sortorder';
        const sortField = 'sortfield';
        const sortValue = 'sortValue';
        const sortColumn = 'sortColumn';
        if (!this.commonService.isnonEMptyString(this.filterParams) &&
            this.commonService.isnonEMptyString(this.inputParams?.filterParams?.paymentReferenceNumber)){
          this.filterParams = JSON.stringify(this.inputParams.filterParams);
        }
        if (this.inputParams && (this.filterParams === FccGlobalConstant.EMPTY_STRING ||
          this.filterParams === undefined || this.filterParams === null)) {
            const dashboardType = {};
            if (this.commonService.isnonEMptyString(this.inputParams.dashboardTypeValue)) {
              dashboardType[dashboardTypekey] = this.inputParams.dashboardTypeValue;
            } else if (this.commonService.isnonEMptyString(this.inputParams.dashboardType)) {
              dashboardType[dashboardTypekey] = this.inputParams.dashboardType;
            }
            if (this.inputParams && this.commonService.isNonEmptyValue(this.inputParams.accountType) &&
              this.inputParams.accountType !== FccGlobalConstant.EMPTY_STRING && this.inputParams.accountType instanceof Array) {
              let stringValue = '';
              this.inputParams.accountType.forEach(element => {
                const trimmedValue: string = element;
                stringValue = stringValue + trimmedValue.trim() + '|';
              });
              stringValue = stringValue.substring(0, stringValue.length - 1);
              dashboardType[FccGlobalConstant.ACCOUNT_TYPE] = stringValue;
            } else {
              if (this.commonService.isNonEmptyValue(this.inputParams.accountType) &&
                this.inputParams.accountType !== FccGlobalConstant.EMPTY_STRING) {
                dashboardType[FccGlobalConstant.ACCOUNT_TYPE] = this.inputParams.accountType;
              }
            }
            if (this.inputParams && this.commonService.isNonEmptyValue(this.inputParams.periodConfig) &&
              this.inputParams.periodConfig !== FccGlobalConstant.EMPTY_STRING) {
              dashboardType[FccGlobalConstant.TIMEFRAME] = this.inputParams.periodConfig;
            }
            if (this.inputParams.baseCurrency) {
              dashboardType[FccGlobalConstant.BASE_CURRENCY_APPLICABILITY] = this.inputParams.baseCurrency;
            }
            if (this.inputParams.accountCcy) {
              dashboardType[FccGlobalConstant.ACCOUNT_CURRENCY] = this.inputParams.accountCcy;
            }
            this.setOtherDashboardTypes(dashboardType);
            if (this.inputParams) {
              if (this.commonService.isnonEMptyString(this.inputParams.groupId)) {
                dashboardType[FccGlobalConstant.GROUP_ID] = this.inputParams.groupId;
              }
              if (this.commonService.isnonEMptyString(this.inputParams.amountColumnValue)) {
                dashboardType[FccGlobalConstant.AMOUNT_COLUMN_VALUE] = this.inputParams.amountColumnValue;
              }
              if (this.commonService.isnonEMptyString(this.inputParams.postDate)) {
                dashboardType[FccGlobalConstant.POST_DATE] = this.inputParams.postDate;
              }
              if (this.commonService.isnonEMptyString(this.inputParams.activeFlag)) {
                dashboardType[FccGlobalConstant.ACTIVE_FLAG] = this.inputParams.activeFlag;
              }
              if (this.commonService.isnonEMptyString(this.inputParams.enableListDataDownload)
                && this.inputParams.enableListDataDownload && !this.commonService.isSystemFeaturesScreen(this.inputParams.category)) {
                dashboardType[enableListDataDownloadKey] = this.inputParams.enableListDataDownload;
              }
              if (this.inputParams?.isDashboardWidget
                && FccConstants.VIEW_INFO_POPUP_PAYMENT_WIDGET_LIST.indexOf(this.inputParams?.listdefName) > -1) {
                dashboardType[sortOrder] = '2';
                dashboardType[sortField] = 'initiationDate';
              }
            }
            if (this.inputParams.tabName === 'TOP_BENEFICIARIES' || this.inputParams.tabName === 'FAVORITE_BENEFICIARIES'){
              dashboardType[sortColumn]='topFetch';
              dashboardType[sortValue]= sessionStorage.getItem(FccGlobalConstant.TOP_BENE_FILTER);
            }
            // if (this.inputParams && this.commonService.isnonEMptyString(this.inputParams.activeTab) &&
            // !this.inputParams.activeTab?.localizationKey) {
              this.filterParams = JSON.stringify(dashboardType);
            // }
        } else {
          const filterparamarray = JSON.parse(this.filterParams);
          if (this.inputParams && this.commonService.isNonEmptyValue(this.inputParams?.filterParams) &&
          this.commonService.isNonEmptyValue(this.inputParams?.filterParams?.action &&
            this.inputParams?.filterParams?.action === 'GetStaticData')) {
            this.setOtherDashboardTypes(filterparamarray);
          }
          if (this.commonService.isnonEMptyString(this.inputParams.dashboardTypeValue)) {
            filterparamarray[dashboardTypekey] = this.inputParams.dashboardTypeValue;
          } else if (this.commonService.isnonEMptyString(this.inputParams.dashboardType)) {
            filterparamarray[dashboardTypekey] = this.inputParams.dashboardType;
          }
          if (this.commonService.isnonEMptyString(this.inputParams.enableListDataDownload)
            && this.inputParams.enableListDataDownload) {
              filterparamarray[enableListDataDownloadKey] = this.inputParams.enableListDataDownload;
          }
          if (this.inputParams?.isDashboardWidget
            && FccConstants.VIEW_INFO_POPUP_PAYMENT_WIDGET_LIST.indexOf(this.inputParams?.listdefName) > -1) {
            filterparamarray[sortOrder] = '2';
            filterparamarray[sortField] = 'initiationDate';
          }
          if (this.commonService.isnonEMptyString(this.inputParams.beneBankCodeOption)) {
            filterparamarray[FccGlobalConstant.OPTION] = this.inputParams.beneBankCodeOption;
          }
          if (this.inputParams && this.commonService.isNonEmptyValue(this.inputParams.filterParams)) {

            const filterParamsValue = typeof this.inputParams.filterParams !== 'object' ? JSON.parse(this.inputParams.filterParams) : '';
            if (this.commonService.isnonEMptyString(this.inputParams.filterParams.paymentReferenceNumber)){
              filterparamarray[FccGlobalConstant.PAYMENT_REFERENCE_NUMBER] = this.inputParams.filterParams.paymentReferenceNumber;
            }
            this.updateFilterParam(filterparamarray);
            Object.keys(filterParamsValue).forEach(filter => {
              if (filter === FccConstants.FCM_PAYMENT_PAYMENT_TYPE) {
                filterparamarray[FccConstants.FCM_PAYMENT_PAYMENT_TYPE] = filterParamsValue[filter];
              } else if (filter === FccGlobalConstant.IFSC_VALUE) {
                filterparamarray[FccGlobalConstant.IFSC_VALUE] = filterParamsValue[filter];
              }
            });
          }
          if(this.commonService.getQueryParametersFromKey(FccGlobalConstant.VIEW) === "widgets" && !filterparamarray.timeframe) {
            filterparamarray['timeframe'] = this.displayableJson[0].selected;
            filterparamarray['inp_dttm'] = null;
          }
          this.filterParams = JSON.stringify(filterparamarray);
        }
        //the below code is added to handle any additional filterParams which are
        // getting passed from indivisual product component
        const additionalFilterParams = sessionStorage.getItem('additonalFilterParams');
        if((additionalFilterParams != null && typeof additionalFilterParams != 'undefined')) {
          this.filterParams = JSON.stringify(additionalFilterParams) ;
        }
        if (this.inputParams.filterParamsRequired && this.inputParams.filterParams !== '' &&
          this.inputParams.filterParams !== undefined) {
            const getCircularReplacer = () => {
              const seen = new WeakSet();
              return (key, value) => {
                if (typeof value === 'object' && value !== null) {
                  if (seen.has(value)) {
                    return;
                  }
                  seen.add(value);
                }
                return value;
              };
            };
            this.filterParams = JSON.stringify(this.inputParams.filterParams, getCircularReplacer());
        }
        if (this.commonService.isnonEMptyString(this.isFilterValuesRequired) && this.isFilterValuesRequired === true &&
        this.commonService.isnonEMptyString(this.filterParams)) {
          this.commonService.listDataFilterParams = this.filterParams;
        }

        if (this.inputParams.filterNoEntity !== undefined &&
          this.inputParams.filterNoEntity !== '' &&
          this.inputParams.filterNoEntity !== null &&
          this.inputParams.filterNoEntity === 'true') {
            const filterNoEntity = 'filterNoEntity';
            const filterParamsObj = JSON.parse(this.filterParams);
            filterParamsObj[filterNoEntity] = this.inputParams.filterNoEntity;
            this.filterParams = JSON.stringify(filterParamsObj);
        }
        if (this.filterParams) {
          this.filterParameters = JSON.parse(this.filterParams);
        }
        if (this.inputParams.defaultFilterCriteria && this.filterParameters &&
            this.filterParameters['account_ccy'] !== this.inputParams.defaultFilterCriteria['account_ccy'] &&
            this.router.url.indexOf('/dashboard/accSummary') > -1) {
          this.inputParams.defaultFilterCriteria['account_ccy'] = this.filterParameters['account_ccy'];
        }
        if (this.commonService.isnonEMptyString(this.filterParams) && this.filterParams !== '{}' &&
        this.showFilterSection && this.allowPreferenceSave) {
          let sessionKey = xmlName.substring(xmlName.lastIndexOf("/") + 1,xmlName.length)+"_"+"preference";
          if (this.inputParams.activeTab && this.inputParams.activeTab.localizationKey) {
            sessionKey = xmlName.substring(xmlName.lastIndexOf("/") + 1,xmlName.length)+"_"+
              this.inputParams.activeTab.localizationKey+"_"+"preference";
          }
          this.filterParams = this.filterParams.replace(/\\/g, '');
          sessionStorage.setItem(sessionKey, this.filterParams);
        }
        if(this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT) === FccGlobalConstant.PRODUCT_BK
          && this.commonService.getQueryParametersFromKey(FccGlobalConstant.CATEGORY) === FccGlobalConstant.CATEGORY_CASH){
            const filterParams = JSON.parse(this.filterParams);
            const refid = this.activatedRoute.snapshot.queryParams[FccGlobalConstant.REFERENCE_ID];
            filterParams.referenceid = refid ? refid : this.commonService.getQueryParametersFromKey(FccGlobalConstant.REFERENCE_ID);
            filterParams.bulk_ref_id = filterParams.referenceid ? filterParams.referenceid : this.commonService.referenceId;
            filterParams.bulk_tnx_id = this.commonService.isnonEMptyString(this.commonService.eventId) ? this.commonService.eventId :
              this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNXID) ?
              this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNXID) :
              this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_ID);
            this.filterParams = JSON.stringify(filterParams);
            this.commonService.listDataFilterParams = this.filterParams;
          }
        if (xmlName === FccConstants.BATCH_DETAILS_LISTDEF &&
          this.commonService.isEmptyValue(JSON.parse(this.filterParams)?.paymentReferenceNumber)) {
          return;
        }
      if (xmlName === FccConstants.BATCH_DETAILS_LISTDEF &&
        this.commonService.isEmptyValue(JSON.parse(this.filterParams)?.paymentReferenceNumber)) {
        return;
      }
        this.paginatorParamsValue = JSON.stringify(paginatorParams);
        if(this.inputParams && this.inputParams?.configBasedListDefName && this.inputParams.productCode == FccGlobalConstant.PRODUCT_BK){
          if(this.commonService.isFilterParamsEmpty(this.inputParams.listdefName,this.filterParams)){
            return;
          }
        }
        this.tableRequestSubject.next(this.filterParams);
        if (this.inputParams && this.inputParams.displayTotalBalance === true) {
          this.accountsSummaryService.getAccountDetailsSummary(xmlName, FccGlobalConstant.EMPTY_STRING,
            this.filterParams).then(response => {
              if (response && response.accountTypeList) {
                const accountSummary = response.accountTypeList;
                accountSummary.forEach((data: any) => {
                data.accountType.forEach((accountType: any) => {
                  this.setTotalAmtBalance(accountType.totalAccountTypeBalance);
                });
              });
            }
          });
        }
      }});
  }

  setTotalAmtBalance(totalBal: any) {
    this.viewInCurrency = this.filterParameters && this.filterParameters[FccGlobalConstant.ACCOUNT_CURRENCY] ?
    this.filterParameters[FccGlobalConstant.ACCOUNT_CURRENCY] : this.commonService.getBaseCurrency();
    this.displayTotalAmtBal = totalBal;
  }

  setOtherDashboardTypes(dashboardType: any) {
    let filterParamDetails;
    if (this.commonService.isNonEmptyValue(this.inputParams.filterParams)){
       filterParamDetails = this.inputParams.filterParams;
    }else if (this.commonService.isNonEmptyValue(this.inputParams.retainFilterValues)){
       filterParamDetails = this.inputParams.retainFilterValues;
    }
    if (filterParamDetails && ((Object.keys(filterParamDetails).length) > 0)) {
      for (const [key, value] of Object.entries(filterParamDetails)) {
        dashboardType[key] = value;
      }
    }
  }

  saveFilterPreferenceData(xmlName: any, filterParams: any) {
    let columns = [];
    if (this.columnPreferenceData !== undefined && this.columnPreferenceData.length > 0){
      columns = this.columnPreferenceData;
    } else {
      columns = this.listService.preferenceData?.columns !== undefined ?
        JSON.parse(JSON.stringify(this.listService.preferenceData?.columns)) : [];
    }
    if (columns && columns.length) {
      columns.forEach(pref => {
        pref.header = encodeURIComponent(pref.header);
      });
    }
    const filterValue = filterParams ? JSON.parse(filterParams) : '';
    this.filterPreferenceValues = { filtervalues: filterValue, columns };
    this.inputParams.productCode = this.commonService.isnonEMptyString(this.inputParams.productCode) ? this.inputParams.productCode : '';
    const loginUserCompanyType : string = window['LOGIN_USER_COMPANY_TYPE'];
    const screenType : string = window['SYSTEM_FEATURE_TYPE'];
    const isBSFPage = ((loginUserCompanyType === "01" || loginUserCompanyType === "02")
                      && FccGlobalConstant.BSF_SCREEN === screenType);
    this.listService.saveFilterDataPreference(xmlName, this.inputParams.preferenceName.toUpperCase(), this.filterPreferenceValues,
      this.inputParams.productCode, this.inputParams.subProductCode, this.inputParams.defaultPreference).subscribe(result => {
        if (result) {
          let message;
          if (this.commonService.isnonEMptyString(result.body.errorMessage)) {
            message = result.body.errorMessage;
            this.updateListdefData = false;
          } else if (this.commonService.isnonEMptyString(result.body.successMessage)) {
            message = result.body.successMessage;
            this.updateListdefData = true;
          }
          if (this.updateListdefData)
          {this.preferenceArray.push(result.body.preferenceName);
           this.selectedPreference = result.body.preferenceName; }
          const tosterObj = {
            life : 5000,
            key: isBSFPage ? 'ar' : 'tc',
            severity: 'success',
            detail: `${this.translate.instant(message)}`
          };
          this.messageService.add(tosterObj);
          this.refreshList.emit();
          if (result.body.preferenceName && this.inputParams && this.inputParams.listdefName) {
            this.setPreferenceNameInSessionStorage(result.body.preferenceName);
          }
          setTimeout(() => {
            //eslint : no-empty-function
          }, FccGlobalConstant.LENGTH_2000);
        }
      }, error => {
          const tosterObj = {
            life : 5000,
            key: isBSFPage ? 'ar' : 'tc',
            severity: 'error',
            detail: `${this.translate.instant(error.error.causes[0].title)}`
          };
          this.messageService.add(tosterObj);
          this.refreshList.emit();
          setTimeout(() => {
            //eslint : no-empty-function
          }, FccGlobalConstant.LENGTH_2000);
      });
    this.savePreference = false;
  }

  modifyFilterPreferenceData(xmlName: any, filterParams: any) {
    const preferenceData = JSON.parse(filterParams);
    this.filterPreferenceValues = { filtervalues: preferenceData, columns: this.columnPreferenceData };
    this.listService.modifyFilterDataPreference(xmlName, this.inputParams.productCode, this.inputParams.preferenceName,
      this.filterPreferenceValues, this.inputParams.subProductCode).subscribe(result => {
        if (result) {
          const loginUserCompanyType : string = window['LOGIN_USER_COMPANY_TYPE'];
          const screenType : string = window['SYSTEM_FEATURE_TYPE'];
          const isBSFPage = ((loginUserCompanyType === "01" || loginUserCompanyType === "02")
                      && FccGlobalConstant.BSF_SCREEN === screenType);
          const tosterObj = {
            life : 5000,
            key: isBSFPage ? 'ar' : 'tc',
            severity: 'success',
            detail: `${this.translate.instant(result.body.successMessage)}`
          };
          this.messageService.add(tosterObj);
          this.refreshList.emit();
          setTimeout(() => {
            //eslint : no-empty-function
          }, FccGlobalConstant.LENGTH_2000);

        }
      });
    this.modifySavedPreference = false;
  }

  convertAmountByPipeOrCustom(amount, currencyCode) {
    let convertedAmount;
    if (amount && currencyCode) {
      convertedAmount = this.convertAmountByPipe(amount, currencyCode);
    } else if (amount) {
      convertedAmount = this.convertAmountByCustom(amount);
    }
    return convertedAmount;
  }

  convertAmountByPipe(amount, currencyCode) {
    const convertedAmountByPipe = this.currencyConverterPipe.transform(amount, currencyCode);
    return convertedAmountByPipe;
  }

  convertAmountByCustom(amount) {
    const amountSplits = amount.split('.');
    let realPart = amount;
    let decimalPart = '00';
    let convertedAmountByCustom = realPart;
    if (amountSplits.length === 2) {
      realPart = amountSplits[0];
      decimalPart = amountSplits[1].substr(0, 2);
      convertedAmountByCustom = realPart + '.' + decimalPart;
    }
    return convertedAmountByCustom;
  }

  setTableData(tableresponse, exportType) {
    const presentColums = [];
    for (const i of this.cols) {
      presentColums.push(i.field);
    }
    const passbackParameters = 'passbackParameters';
    const tnxCcy = this.inputParams[FccGlobalConstant.CURRENCY];
    const amt = 'amt';
    const curCode = 'cur_code';
    const finCurCode = 'fin_cur_code';
    const tnxAmt = 'tnx_amt';
    const liabAmt = 'liab_amt';
    const finLiabAmt = 'fin_liab_amt';
    const topic = 'topic';
    const subProductCode = 'sub_product_code';
    const sgLiabAmt = 'sg_liab_amt';
    const bgAmt = 'bg_amt';
    const finAmt = 'fin_amt';
    const finOutAmt = 'fin_outstanding_amt';
    const icOutAmt = 'ic_outstanding_amt';
    const ecOutAmt = 'ec_outstanding_amt';
    const lnAmt = 'ln_amt';
    const colorCode = 'colorCode_';
    const sum = 'controlSum';
    const thresholdAmt = 'threshold_amt';
    const ccy = 'debtorAccount@currency';
    const matAmount = 'maturity_amount';
    const prinAmount = 'principal_amount';
    const instructedAmt = 'instructedAmountCurrencyOfTransfer2@amount';
    const instructedAmtCurr = 'instructedAmountCurrencyOfTransfer2@currencyOfTransfer';
    const balAmt = 'RunningStatement@AvailableBalance@amt';
    const baseCurrency = this.equivalentCurrency ? this.equivalentCurrency : this.commonService.getBaseCurrency();
    const convertedPrincipalAmount = 'convertedPrincipal_amount';
    const reqAmt = 'req_amt';
    const tnxCurCode = 'tnx_cur_code';
    const reqCurCode = 'req_cur_code';
    const convertedAmount = 'RunningStatement@AvailableBalance@convertedAmt';
    const convertedMaturityAmount= 'convertedMaturity_amount';
    const packageTotalAmount = 'packageTotalAmount';
    const clientTotalAmount = 'clientTotalAmount';
    const paymentCcy = 'ccy';
    const unpaidInterestAmount = 'unpaidInterestAmt';
    const currencyCodeKeys = ['ft_cur_code', 'ccy', 'curr_code', 'threshold_cur_code'];
    const amtKeys = ['ft_amt','totalAmount','total_amount','threshold_amt'];
    localStorage.setItem(FccGlobalConstant.CUR_SYMBOL_ENABLED, this.currencySymbolDisplayEnabled ? 'y' : 'n');
    if (tableresponse.defaultDaysCount) {
    this.defaultDaysCount = tableresponse.defaultDaysCount;
    }
    if(tableresponse.expandFilterSection){
      this.commonService.expandFilterSection = tableresponse.expandFilterSection;
      this.setShowFilterSection();
    }

    this.commonService?.currentActiveTab.subscribe( (ref: any) => {
        this.currentActiveTab = ref;
    });

    this.tempTableData = tableresponse.rowDetails;
    if (this.tempTableData) {
      this.tabledata = [];
      this.numRows = tableresponse.count;
      this.showTotalCount.emit(this.numRows);
      this.commonService.listdefCount.next(this.numRows);
      this.tempTableData.forEach(element => {
        const obj = {};
        let amount;
        let currencyCode;
        let amountField;
        let tnxAmountField;
        let tnxAmount;
        let originalGroupedVal = '';
        const originalGroupValMap = new Map();
        if (element && element.index && element.index.length > 0) {
        element.index.forEach(ele => {
          if (ele.colorCode) {
            obj[colorCode + ele.name] = ele.colorCode;
          }
          if (amt === ele.name || tnxAmt === ele.name || amtKeys.includes(ele.name)) {
          // || (lcProductAmount.indexOf(ele.name) > -1)) {
            amountField = ele.name;
            amount = ele.value;
          }
          if(tnxAmt === ele.name){
            tnxAmountField = ele.name;
            tnxAmount = ele.value;
          }
          if (curCode === ele.name || currencyCodeKeys.includes(ele.name)) {
            currencyCode = ele.value;
          }
          if (this.passbackField === ele.name && ele.value) {
            const fieldValue = JSON.parse(ele.value);
            if (!this.commonService.defaultLicenseFilter && this.inputParams && !this.inputParams.defaultLicenseFilter) {
              this.selectMode = 'single';
            }
            obj[ele.name] = fieldValue.displayedFieldValue;
            obj[passbackParameters] = fieldValue.fieldValuePassbackParameters;
          } else if (ele.name === 'action') {
            const actionArray = ele.value.split(',');
            const actionsList = [];
            for (let i = 0 ; i < actionArray.length; i++) {
              if (actionArray[i] !== 'Action') {
                actionsList.push(actionArray[i]);
              }
            }
            obj[ele.name] = actionsList.toString();
          }else {
            // const valueMap = { value: this.commonService.decodeHtml(ele.value),
            //   displayValue : this.commonService.decodeHtml(ele.displayValue) };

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
              obj[ele.name] = this.commonService.decodeHtml(ele.value);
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
          const amountVal = obj[amountField];
          obj[amountField] = this.currencySymbolDisplayEnabled ? this.commonService.getCurrencySymbolForListdef(
            currencyCode, amount, localStorage.getItem(FccGlobalConstant.LANGUAGE)) : obj[amountField];
          obj[amountField !== amt ? tnxAmt : amt] = obj[amountField];
          if (obj[FccGlobalConstant.PRODUCTCODE] == FccGlobalConstant.PRODUCT_FT) {
            obj[amountField !== 'ft_amt' ? tnxAmt : 'ft_amt'] = obj[amountField];
          }
          if (amountField === thresholdAmt) {
            obj[amountField] = this.currencySymbolDisplayEnabled ? this.commonService.getCurrencySymbolForListdef(
              currencyCode, amount, localStorage.getItem(FccGlobalConstant.LANGUAGE),true) : amountVal;
            obj[amountField] = obj[amountField] ? currencyCode + ' ' + obj[amountField] : '-';
          }
        }
        if (this.commonService.isNonEmptyValue(currencyCode) && this.commonService.isNonEmptyValue(tnxAmount)
        && (amt in obj)) {
          obj[tnxAmountField] = this.currencySymbolDisplayEnabled ? this.commonService.getCurrencySymbolForListdef(
            currencyCode, tnxAmount, localStorage.getItem(FccGlobalConstant.LANGUAGE)) : tnxAmount;
        }
        // This statement is to make auto select first radio button in table based on conditions
        if (this.inputParams && this.inputParams.selectedRow && tableresponse.count > 0 &&
          (this.firstRowSelected.length > 0) ) {
          this.firstRowSelected.push(obj);
          const eventObj = { data: {} };
          eventObj.data = obj;
          this.rowSelectEventListdef.emit(eventObj); // Emitting the object with data
        }

        if (this.isParamValid(tnxCcy) && this.isParamValid(obj[FccGlobalConstant.ALLOW_MULTI_CUR]) &&
              this.isParamValid(obj[FccGlobalConstant.LICENSE_PRODUCT_CODE])) {
          this.checkLicenseDetails(this.tabledata, obj, tnxCcy);
        } else {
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
          if (this.commonService.isNonEmptyValue(obj[topic]) && this.commonService.isNonEmptyValue(obj[subProductCode])
            && obj[topic] != '-' && obj[subProductCode] === 'SEEML') {
            obj[topic] = this.translateService.instant('P321_' + obj[topic]);
          }
          else if (this.commonService.isNonEmptyValue(obj[topic]) && this.commonService.isNonEmptyValue(obj[subProductCode])
            && obj[topic] != '-' && obj[subProductCode] === 'CTCHP') {
            obj[topic] = this.translateService.instant('P320_' + obj[topic]);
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
          if ((this.commonService.isEmptyValue(obj[icOutAmt]) || obj[icOutAmt] === '0.00')
            && this.currentActiveTab === 'Outstanding') {
            obj[icOutAmt] = '-';
          }
          if ((this.commonService.isEmptyValue(obj[ecOutAmt]) || obj[ecOutAmt] === '0.00')
            && this.currentActiveTab === 'Outstanding') {
            obj[ecOutAmt] = '-';
          }
          if ((this.commonService.isEmptyValue(obj[unpaidInterestAmount]) || obj[unpaidInterestAmount] === '0.00')) {
            obj[unpaidInterestAmount] = '-';
          }
          this.tabledata.push(obj);
        }
      });
      this.finalData = this.tabledata;
      this.setColumnHeaders();
      this.exportValues(exportType);
    }
    else if (tableresponse) {
      this.tabledata = tableresponse;
      this.finalData = this.tabledata;
      this.setColumnHeaders();
      this.exportValues('');
      this.componentService.paginator = false;
      this.componentService.allowColumnCustomization = true;
      this.componentService.colFilterIconEnabled = false;
      this.componentService.downloadIconEnabled = false;
      this.inputParams.showPaginator = false;
    }
  }


  setColumnHeaders() {
    if (this.cols && this.commonService.isnonEMptyString(this.inputParams) &&
    this.commonService.isnonEMptyString(this.inputParams.displayTotalBalance) &&
    this.inputParams.displayTotalBalance === true) {
      this.cols.forEach(column => {
        column.header = this.getHeader(column);
      });
    }
  }
  updateColumns(event){
    this.cols = event;
  }
  exportValues(exportType) {
    if (exportType !== '') {
      this.addExportValuesToTableComponent(this.finalData, this.cols, exportType);
      this.table.exportDataBasedOnType(exportType);
    } else {
      if (this.rowCheckBoxEvent && this.rowCheckBoxEvent.selected) {
        this.firstRowSelected.push(this.rowCheckBoxEvent.data);
      }
      this.addValuesToTableComponent();
    }
  }
    resetFields() {
      this.inputParams.metadata = undefined;
      this.displayableJson = undefined;
      if (this.subscriptions && this.subscriptions.length > 0) {
        this.subscriptions.forEach(sub => {
          if (sub) {
            sub.unsubscribe();
          }
        });
      }
    }

    getFormValue($event: Event, showContent: boolean, filterDataParam?: any) {
      if (this.activeState === true) {
      this.isaccordionOpen = showContent;
      }
      else {
        this.isaccordionOpen = !showContent;
      }
      this.toggleAdvancedFilter();
      this.commonService.advancefilterClicked.next(true);
      this.formValues = [];
      let bindingValues;
      let resultArray;
      if(this.filterDataClearFlag){
        filterDataParam = {};
      }
      this.filterDataClearFlag = false;
      if ((filterDataParam && Object.keys(filterDataParam).length >0) || this.widgetFilterData) {
        bindingValues = this.commonService.isNonEmptyValue(filterDataParam) ? filterDataParam : this.widgetFilterData;
        if (this.commonService.isNonEmptyValue(filterDataParam) && this.commonService.isNonEmptyValue(filterDataParam.value)) {
          resultArray = Object.keys(filterDataParam.value);
        } else {
          resultArray = this.widgetFilterData? Object.keys(this.widgetFilterData.value) : undefined;
        }
      } else {
        bindingValues = this.commonService.isNonEmptyValue(this.formValuesBinding) ? this.formValuesBinding.form : undefined;
        if (this.commonService.isNonEmptyValue(bindingValues)) {
          resultArray = Object.keys(this.formValuesBinding.form.value);
        }
      }
      if (showContent && resultArray) {
        resultArray.forEach(subele => {
           const element = bindingValues.controls[subele];
            if (element instanceof MultiSelectFormControl && element.value instanceof Array && element.value.length > 0) {
              if( subele === FccGlobalConstant.TRANSACTION_STAT_CODE){
                 this.filterName(element.value);
              }
            this.getMultiSelectFormControlFormValues(element, subele, bindingValues);
          } else if (element instanceof InputDateControl && element.value instanceof Array && element.value.length > 0) {
            this.getInputDateControlFormValues(element, subele, bindingValues);
          } else if (element instanceof DropdownFilterFormControl && element.value != null) {
            this.getDropdownFilterFormControl(element);
          } else if ((element.value !== '' && element.value !== null) && element.value.length > 0) {
            this.getDefaultFormValues(element, subele, bindingValues);
          }
      });
    }
    this.commonService.advanceFilterArr.next(this.formValues);
      return this.formValues;
    }

  checkItemtoBeTranslated(value: any){
    if (this.API_ERROR_CODES.includes(value)){
      this.checkItemNottoBeTranslated = true;
      return false;
    } else {
      this.checkItemNottoBeTranslated = false;
      return true;
    }
  }

  checkItemforTnxCode(value: any){
    const productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
    let tnxArr = this.TNX_CODES;
    if( productCode === FccGlobalConstant.PRODUCT_BM) {
      if (value === FccGlobalConstant.update) {
        return true;
      }
      this.STATUS_PREFIX = 'N004_';
      tnxArr = this.TNX_CODES_BM;
    }

    // executes only of multiple value has been selected from status dropdown advance filter FT under BULK - cash product
    const valArr = value.split(',');
    if (valArr && valArr.length) {
      let allStatusPresent = false;
      valArr.forEach((item) => {
        if (tnxArr.indexOf(item.trim()) > -1){
          allStatusPresent = true;
        } else {
          allStatusPresent = false;
        }
      });
      return allStatusPresent;
    }
    // executes only of single value has been selected from status dropdown advance filter FT under BULK - cash product
    if (tnxArr.indexOf(value.trim()) > -1){
      return true;
    } else {
      return false;
    }
  }

  getStatusPrefix(value) {
    // construct and return localized string if multiple status has been selected
    const productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
    let tnxArr = this.TNX_CODES;
    if( productCode === FccGlobalConstant.PRODUCT_BM) {
      if (value === FccGlobalConstant.update) {
        return this.translateService.instant("N002_BM_02");
      }
      this.STATUS_PREFIX = 'N004_';
      tnxArr = this.TNX_CODES_BM;
    }
    const valArr = value.split(',');
    if (valArr && valArr.length) {
      let multipleStatusDisplay = '';
      valArr.forEach((item) => {
        if (tnxArr.indexOf(item.trim()) > -1){
          multipleStatusDisplay = multipleStatusDisplay + this.translateService.instant(this.STATUS_PREFIX+item.trim()) + ', ';
        }
      });
      return multipleStatusDisplay.substring(0, multipleStatusDisplay.length - 2);
    } else {
      // return localized if single status has been selected
      return this.translateService.instant(this.STATUS_PREFIX+value);
    }
  }

  getActualValue(element, codeId?: any) {
    codeId = codeId ? codeId + '_' : codeId;
    let actualValue = '';
    element.value.forEach(element => {
      actualValue = actualValue ? actualValue + ', ' + this.translateService.instant(codeId + element.trim())
      : this.translateService.instant(codeId + element.trim());
    });
    return actualValue;
  }

  getValuesFromElementOptions(element) {
    let actualValue = '';
    element?.value?.forEach(ele => {
      const index = element.options?.findIndex(x => x.value == ele);
      if(index > -1){
        actualValue = actualValue ? actualValue + ', ' + element.options[index].label :
        element.options[index].label;
      }
    });
    return actualValue;
  }

  getMultiSelectFormControlFormValues(element: any, subele: any, bindingValues?: any) {
    let elementValues = '';
    let actualValue = '';
    const category = this.commonService.getQueryParametersFromKey(FccGlobalConstant.CATEGORY);
    if (element.value.length > FccGlobalConstant.LENGTH_2) {
    if (subele === FccGlobalConstant.TNX_TYPE_CODE) {
      elementValues = this.translateService.instant('N002_' + element.value[0]) + ' , ' +
      this.translateService.instant('N002_' + element.value[1]) + ' & ' + (element.value.length - FccGlobalConstant.LENGTH_2) + ' '
      + this.translateService.instant('more');
      actualValue = this.getActualValue(element, 'N002');
      } else if (subele === FccGlobalConstant.PROD_STATUS) {
        if (category !== FccGlobalConstant.CATEGORY_CASH) {
          elementValues = this.translateService.instant('N005_' + element.value[0]) + ' , ' +
        this.translateService.instant('N005_' + element.value[1]) + ' & ' + (element.value.length - FccGlobalConstant.LENGTH_2) + ' '
        + this.translateService.instant('more');
        actualValue = this.getActualValue(element, 'N005');
        } else {
          const optionsAvailable = {};
          for (const option of element.options) {
            optionsAvailable[option.value] = option.label;
          }
          elementValues = optionsAvailable[element.value[0]] + ' , ' +
          optionsAvailable[element.value[1]] + ' & ' + (element.value.length - FccGlobalConstant.LENGTH_2) + ' '
        + this.translateService.instant('more');
        actualValue = this.getValuesFromElementOptions(element);
        }

      } else if (subele === FccGlobalConstant.TNX_TYPE_CODE_DROPDOWN) {
        elementValues = this.translateService.instant(element.value[0].trim()) + ' , ' +
        this.translateService.instant(element.value[1].trim()) + ' & ' + (element.value.length - FccGlobalConstant.LENGTH_2) + ' '
        + this.translateService.instant('more');
        actualValue = this.getActualValue(element);
      } else if (subele === FccGlobalConstant.PARAMETER1) {
        const element0 = element.value[0].trim().substring(0, 2);
        const element1 = element.value[1].trim().substring(0, 2);
        const value0 = this.translateService.instant(element0.trim());
        const value1 = this.translateService.instant(element1.trim());
        elementValues = value0 + ' , ' + value1
        + ' & ' + (element.value.length - FccGlobalConstant.LENGTH_2) + ' '
        + this.translateService.instant(FccGlobalConstant.MORE);
        actualValue = this.getActualValue(element);
    } else if (subele === FccGlobalConstant.SUB_PRODUCT_CODE || subele === 'cashFundTransferType' ||
      subele === FccGlobalConstant.PRODUCT_TYPE_BENE) {
        elementValues = this.translateService.instant('N047_' + element.value[0].trim()) + ' , ' +
        this.translateService.instant('N047_' + element.value[1].trim()) + ' & ' + (element.value.length - FccGlobalConstant.LENGTH_2) + ' '
        + this.translateService.instant('more');
        actualValue = this.getActualValue(element, 'N047');
      } else if (subele === FccGlobalConstant.EVENT) {
        elementValues = this.translateService.instant('EVENT_' + element.value[0].trim()) + ' , ' +
        this.translateService.instant("EVENT_" + element.value[1].trim()) +
        " & " +
        (element.value.length - FccGlobalConstant.LENGTH_2) +
        " " +
        this.translateService.instant("more");
        actualValue = this.getActualValue(element, 'EVENT');
      } else if (subele === FccGlobalConstant.TRANSACTION_STAT_CODE) {
        elementValues = this.translateService.instant('N004_' + element.value[0].trim()) + ' , ' +
        this.translateService.instant('N004_' + element.value[1].trim()) + ' & ' + (element.value.length - FccGlobalConstant.LENGTH_2) + ' '
        + this.translateService.instant('more');
        actualValue = this.getActualValue(element, 'N004');
      } else if (subele === FccGlobalConstant.SUB_TRANSACTION_STAT_CODE) {
        elementValues = this.translateService.instant('N015_' + element.value[0].trim()) + ' , ' +
        this.translateService.instant('N015_' + element.value[1].trim()) + ' & ' + (element.value.length - FccGlobalConstant.LENGTH_2) + ' '
        + this.translateService.instant('more');
        actualValue = this.getActualValue(element, 'N015');
      } else if (subele === FccGlobalConstant.SUB_TRANSACTION_TYPE_CODE) {
        elementValues = this.translateService.instant('N003_' + element.value[0].trim()) + ' , ' +
        this.translateService.instant('N003_' + element.value[1].trim()) + ' & ' + (element.value.length - FccGlobalConstant.LENGTH_2) + ' '
        + this.translateService.instant('more');
        actualValue = this.getActualValue(element, 'N003');
      } else if (subele === 'instrumentstatus') {
        elementValues = this.translateService.instant(element.value[0].trim()) + ' , ' +
        this.translateService.instant(element.value[1].trim()) + ' & ' + (element.value.length - FccGlobalConstant.LENGTH_2) + ' '
        + this.translateService.instant('more');
        element.value.forEach(element => {
          actualValue = actualValue ? actualValue + ', ' + this.translateService.instant(element) : this.translateService.instant(element);
        });
      } else if (subele === FccGlobalConstant.PAYMENTSTATUS || subele === FccGlobalConstant.BENEFICIARYSTATUS) {
        for (let i = 0; i < FccGlobalConstant.LENGTH_2; i++) {
          elementValues = elementValues + this.translateService.instant(element.value[i]) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3) + ' & '
        + (element.value.length - FccGlobalConstant.LENGTH_2) + ' '
        + this.translateService.instant('more');
        element.value.forEach(element => {
          actualValue = actualValue ? actualValue + ', ' + this.translateService.instant(element) : this.translateService.instant(element);
        });
      } else if (subele === FccGlobalConstant.BENE_ID) {
        for (let i = 0; i < FccGlobalConstant.LENGTH_2; i++) {
          elementValues = elementValues + element.value[i].replace('|','/') + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3) + ' & '
        + (element.value.length - FccGlobalConstant.LENGTH_2) + ' '
        + this.translateService.instant('more');
      } else if (subele === FccGlobalConstant.ACTION_REQUIRED_CODE) {
        const more = this.translateService.instant('more');
        for (let i = 0; i < FccGlobalConstant.LENGTH_2; i++) {
          elementValues = elementValues + this.translateService.instant('N042_' + element.value[i].trim()) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3) +
        ' & ' + (element.value.length - FccGlobalConstant.LENGTH_2) +
        ' ' + more;
        actualValue = this.getActualValue(element, 'N042');
      } else if (subele === FccGlobalConstant.FILE_UPLOAD_STATUS) {
        for (let i = 0; i < FccGlobalConstant.LENGTH_2; i++) {
          elementValues = elementValues + this.translateService.instant(element.value[i] + "_ASTMT") + ' , ';
          if(element.value[i].length > FccGlobalConstant.LENGTH_10){
            element.value[i] = element.value[i].substring(FccGlobalConstant.LENGTH_0,FccGlobalConstant.LENGTH_10) + '...';
          }
          elementValues = elementValues ? elementValues + ', ' + this.translateService.instant(element.value[i].replace("|", "/")) :
          this.translateService.instant(element.value[i].replace("|", "/"));
        }
        elementValues = elementValues + ' & '
        + (element.value.length - FccGlobalConstant.LENGTH_2) + ' '
        + this.translateService.instant('more');
        element.value.forEach(value => {
          actualValue = actualValue ? actualValue + ', ' + this.translateService.instant(value.replace("|", "/")) :
          this.translateService.instant(value.replace("|", "/"));
        });
      } else if (subele === FccGlobalConstant.CATEGORY) {
        const more = this.translateService.instant('more');
        for (let i = 0; i < FccGlobalConstant.LENGTH_2; i++) {
          elementValues = elementValues + this.translateService.instant('CATEGORY_' + element.value[i].trim()) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3) +
        ' & ' + (element.value.length - FccGlobalConstant.LENGTH_2) +
        ' ' + more;
        actualValue = this.getActualValue(element, 'CATEGORY');
      }else if (subele === FccGlobalConstant.TOPIC) {
        for (let i = 0; i < element.value.length; i++) {
          elementValues = elementValues + this.translateService.instant('P321_' + element.value[i]) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      }else if (subele === FccGlobalConstant.SUBTOPIC) {
        for (let i = 0; i < element.value.length; i++) {
          elementValues = elementValues + this.translateService.instant('P812_' + element.value[i]) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      } else if (subele === FccGlobalConstant.TENORTYPE) {
        const more = this.translateService.instant('more');
        for (let i = 0; i < FccGlobalConstant.LENGTH_2; i++) {
          elementValues = elementValues + this.translateService.instant(element.value[i].trim()) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3) +
        ' & ' + (element.value.length - FccGlobalConstant.LENGTH_2) +
        ' ' + more;
        actualValue = this.getActualValue(element);
      } else if (subele === FccGlobalConstant.TYPE ) {
        const more = this.translateService.instant('more');
        for (let i = 0; i < FccGlobalConstant.LENGTH_2; i++) {
          elementValues = elementValues + this.translateService.instant('EVENTTYPE_'+element.value[i]) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3) +
        ' & ' + (element.value.length - FccGlobalConstant.LENGTH_2) +
        ' ' + more;
        actualValue = this.getActualValue(element);
      } else if (subele === FccGlobalConstant.STATUS_FT || subele === FccGlobalConstant.BENEFICIARY_MASTER_STATUS) {
        const more = this.translateService.instant('more');
        for (let i = 0; i < FccGlobalConstant.LENGTH_2; i++) {
          elementValues = elementValues + this.translateService.instant(this.STATUS_PREFIX + "N004_" + element.value[i].trim()) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3) +
        ' & ' + (element.value.length - FccGlobalConstant.LENGTH_2) +
        ' ' + more;
        actualValue = this.getActualValue(element);
      } else if (subele === FccGlobalConstant.TERM_CODE) {
        const more = this.translateService.instant('more');
        for (let i = 0; i < FccGlobalConstant.LENGTH_2; i++) {
          elementValues = elementValues + this.translateService.instant('ecTermCode_' + element.value[i].trim()) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3) +
        ' & ' + (element.value.length - FccGlobalConstant.LENGTH_2) +
        ' ' + more;
        element.value.forEach(element => {
          actualValue = actualValue ? actualValue + ', ' + element : element;
        });
      } else if (subele === FccGlobalConstant.ALERT_COMPANY_TYPE) {
        if (element?.value?.length === 1) {
          elementValues = elementValues + this.translateService.instant('alertCompanyType_' + element.value[0].trim());
        } else {
          for (let i = 0; i < element.value.length; i++) {
            elementValues = elementValues + this.translateService.instant('alertCompanyType_' + element.value[i].trim()) + ' , ';
          }
          elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
        }
      }else if (subele === FccGlobalConstant.FILTER_ALERT_TYPE) {
        if (element?.value?.length === 1) {
          elementValues = elementValues + this.translateService.instant('typeOfAlert_' + element.value[0].trim());
        } else {
          for (let i = 0; i < element.value.length; i++) {
            elementValues = elementValues + this.translateService.instant('typeOfAlert_' + element.value[i].trim()) + ' , ';
          }
          elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
        }
      }else if (subele === FccGlobalConstant.ALERT_ACTIVE_FLAG) {
        if (element?.value?.length === 1) {
          elementValues = elementValues + this.translateService.instant('activeFlag_' + element.value[0].trim());
        } else {
          for (let i = 0; i < element.value.length; i++) {
            elementValues = elementValues + this.translateService.instant('activeFlag_' + element.value[i].trim()) + ' , ';
          }
          elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
        }
      }else if (subele === FccGlobalConstant.CHANNELS) {
        if (element?.value?.length === 1) {
          elementValues = elementValues + this.translateService.instant('N050_' + element.value[0].trim());
        } else {
          for (let i = 0; i < element.value.length; i++) {
            elementValues = elementValues + this.translateService.instant('N050_' + element.value[i].trim()) + ' , ';
          }
          elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
        }
      } else if (subele === FccGlobalConstant.ALERT_PRODUCT_CODE) {
        if (element?.value?.length === 1) {
          elementValues = elementValues + this.translateService.instant('N001_' + element.value[0].trim());
        } else {
          for (let i = 0; i < element.value.length; i++) {
            elementValues = elementValues + this.translateService.instant('N001_' + element.value[i].trim()) + ' , ';
          }
          elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
        }
      } else if (subele === FccGlobalConstant.FILE_STATUS_VALUE) {
      elementValues = this.translateService.instant('N801_' + element.value[0]) + ' , ' +
      this.translateService.instant('N801_' + element.value[1]) + ' & ' + (element.value.length - FccGlobalConstant.LENGTH_2) + ' '
      + this.translateService.instant('more');
      actualValue = this.getActualValue(element, 'N801');
      } else if (subele === FccGlobalConstant.PRODUCT_TYPE) {
        elementValues = this.translateService.instant('C017_' + element.value[0]) + ' , ' +
        this.translateService.instant('C017_' + element.value[1]) + ' & ' + (element.value.length - FccGlobalConstant.LENGTH_2) + ' '
        + this.translateService.instant('more');
        actualValue = this.getActualValue(element, 'C017');
      }
      else {
      for (let i = 0; i < FccGlobalConstant.LENGTH_2; i++) {
        elementValues = elementValues + element.value[i] + ' , ';
      }
      elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3) + ' & '
      + (element.value.length - FccGlobalConstant.LENGTH_2) + ' '
      + this.translateService.instant('more');
      element.value.forEach(element => {
        actualValue = actualValue ? actualValue + ', ' + element : element;
      });
      }
    } else {
      if (subele === FccGlobalConstant.TNX_TYPE_CODE) {
        for (let i = 0; i < element.value.length; i++) {
          elementValues = elementValues + this.translateService.instant('N002_' + element.value[i]) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      } else if (subele === FccGlobalConstant.PROD_STATUS) {
        if (category !== FccGlobalConstant.CATEGORY_CASH ) {
          for (let i = 0; i < element.value.length; i++) {
              elementValues = elementValues + this.translateService.instant('N005_' + element.value[i]) + ' , ';
          }
        }else {
          for (let i = 0; i < element.value.length; i++) {
            const index = element.options?.findIndex(x => x.value == element.value[i]);
            if(index > -1){
              elementValues = elementValues + element.options[index].label + ' , ';
            }
          }
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      } else if (subele === 'ftType') {
        for (let i = 0; i < element.value.length; i++) {
          elementValues = elementValues + this.translateService.instant('N029_' + element.value[i]) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      } else if (subele === 'transactionType') {
        for (let i = 0; i < element.value.length; i++) {
          elementValues = elementValues + this.translateService.instant('C818_' + element.value[i]) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      } else if (subele === 'cashFundTransferType' ||subele === FccGlobalConstant.PRODUCT_TYPE_BENE) {
        for (let i = 0; i < element.value.length; i++) {
          elementValues = elementValues + this.translateService.instant('N047_' + element.value[i]) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      }
       else if (subele === 'lcExpDateTypeCode') {
        for (let i = 0; i < element.value.length; i++) {
          elementValues = elementValues + this.translateService.instant('C085_' + element.value[i]) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      } else if (subele === 'productTypeCode') {
        for (let i = 0; i < element.value.length; i++) {
          elementValues = elementValues + this.translateService.instant('C010_' + element.value[i]) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      } else if (subele === 'tnxTypeCodeDropdown') {
        for (let i = 0; i < element.value.length; i++) {
          elementValues = elementValues + this.translateService.instant(element.value[i].trim()) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      } else if (subele === FccGlobalConstant.PARAMETER1) {
        for (let i = 0; i < element.value.length; i++) {
            const eleValue = element.value[i].trim().substring(0, 2);
            elementValues = elementValues + this.translateService.instant(eleValue) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      } else if (subele === FccGlobalConstant.SUB_PRODUCT_CODE) {
        for (let i = 0; i < element.value.length; i++) {
          elementValues = elementValues + this.translateService.instant('N047_' + element.value[i].trim()) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      } else if (subele === FccGlobalConstant.TRANSACTION_STAT_CODE) {
        for (let i = 0; i < element.value.length; i++) {
          elementValues = elementValues + this.translateService.instant('N004_' + element.value[i].trim()) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      } else if (subele === FccGlobalConstant.SUB_TRANSACTION_STAT_CODE) {
        for (let i = 0; i < element.value.length; i++) {
          elementValues = elementValues + this.translateService.instant('N015_' + element.value[i].trim()) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      } else if (subele === FccGlobalConstant.SUB_TRANSACTION_TYPE_CODE) {
        for (let i = 0; i < element.value.length; i++) {
          elementValues = elementValues + this.translateService.instant('N003_' + element.value[i].trim()) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      } else if (subele === FccGlobalConstant.EVENT) {
        if (element?.value?.length === 1) {
          elementValues = elementValues + this.translateService.instant('EVENT_' + element.value[0].trim());
        } else {
          for (let i = 0; i < element.value.length; i++) {
            elementValues = elementValues + this.translateService.instant('EVENT_' + element.value[i].trim()) + ' , ';
          }
        }
      } else if (subele === 'instrumentstatus') {
        for (let i = 0; i < element.value.length; i++) {
          if (i < element.value.length -1){
            elementValues = elementValues + this.translateService.instant(element.value[i].trim()) + ' , ';
          } else {
            elementValues = elementValues + this.translateService.instant(element.value[i].trim());
          }
        }
      } else if (subele === FccGlobalConstant.PAYMENTSTATUS) {
        element.value.forEach(value => {
          elementValues = elementValues ? elementValues + ', ' + this.translateService.instant(value) :
          this.translateService.instant(value);
        });
      } else if (subele === FccGlobalConstant.BILL_STATUS) {
        element.value.forEach(value => {
          elementValues = elementValues ? elementValues + ', ' + this.translateService.instant(value) :
          this.translateService.instant(value);
        });
      }else if (subele === FccGlobalConstant.BENE_ID) {
        element.value.forEach(value => {
          if(value.length > FccGlobalConstant.LENGTH_10){
            value = value.substring(FccGlobalConstant.LENGTH_0,FccGlobalConstant.LENGTH_10) + '...';
          }
          elementValues = elementValues ? elementValues + ', ' + this.translateService.instant(value.replace("|", "/")) :
          this.translateService.instant(value.replace("|", "/"));
        });
      } else if (subele === FccGlobalConstant.FILE_UPLOAD_STATUS) {
        element.value.forEach(value => {
          elementValues = elementValues ? elementValues + ', ' + this.translateService.instant(value + "_ASTMT") :
          this.translateService.instant(value + "_ASTMT");
        });
      } else if (subele === FccGlobalConstant.CATEGORY) {
        for (let i = 0; i < element.value.length; i++) {
          elementValues = elementValues + this.translateService.instant('CATEGORY_' + element.value[i]) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      } else if (subele === FccGlobalConstant.TIMEFRAME) {
        elementValues = this.translateService.instant('repricingFrequency_' + element.value[0].trim());
        actualValue = this.getActualValue(element, 'repricingFrequency');
        element.name = element.name.toUpperCase();
      } else if (subele === FccGlobalConstant.ACTION_REQUIRED_CODE) {
        elementValues = this.translateService.instant('N042_' + element.value[0].trim());
        actualValue = this.getActualValue(element, 'N042');
      }else if (subele === FccGlobalConstant.TOPIC) {
        for (let i = 0; i < element.value.length; i++) {
          elementValues = elementValues + this.translateService.instant('P321_' + element.value[i]) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      }else if (subele === FccGlobalConstant.SUBTOPIC) {
        for (let i = 0; i < element.value.length; i++) {
          elementValues = elementValues + this.translateService.instant('P812_' + element.value[i]) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      }else if (subele === FccGlobalConstant.TENORTYPE) {
        for (let i = 0; i < element.value.length; i++) {
          elementValues = elementValues + this.translateService.instant(element.value[i]) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      }else if (subele === FccGlobalConstant.BKTYPE) {
        for (let i = 0; i < element.value.length; i++) {
          elementValues = elementValues + this.translateService.instant(FccGlobalConstant.CODEDATA_SUB_PROD_CODE_N047+'_'
          +element.value[i]) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      } else if (subele === FccGlobalConstant.TERM_CODE) {
        const optionsAvailable = {};
        for (const option of element.options) {
          optionsAvailable[option.value] = option.label;
        }
        for (let i = 0; i < element.value.length; i++) {
          elementValues = elementValues + optionsAvailable[element.value[i]] + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      } else if (subele === FccGlobalConstant.COUNTRY){
        element.value.forEach(value => {
          elementValues = elementValues ? elementValues + ', ' + value : value;
        });
        elementValues = elementValues + " ";
      } else if (subele === FccGlobalConstant.BENEFICIARY_PAB) {
        for (let i = 0; i < element.value.length; i++) {
          elementValues = elementValues + this.translateService.instant('activeFlag_' + element.value[i].trim()) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      } else if (subele === FccGlobalConstant.ALERT_ACTIVE_FLAG) {
        for (let i = 0; i < element.value.length; i++) {
          elementValues = elementValues + this.translateService.instant(FccGlobalConstant.ALERT_ACTIVE_FLAG + '_'
              + element.value[i].trim()) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      } else if (subele === FccGlobalConstant.ALERT_PRODUCT_CODE) {
          for (let i = 0; i < element.value.length; i++) {
            elementValues = elementValues + this.translateService.instant('N001_' + element.value[i].trim()) + ' , ';
          }
          elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      } else if (subele === FccGlobalConstant.FILTER_ALERT_TYPE) {
        for (let i = 0; i < element.value.length; i++) {
          elementValues = elementValues + this.translateService.instant(element.value[i].trim()) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      } else if (subele === FccGlobalConstant.ALERT_COMPANY_TYPE) {
        for (let i = 0; i < element.value.length; i++) {
          elementValues = elementValues + this.translateService.instant(FccGlobalConstant.ALERT_COMPANY_TYPE + '_'
              + element.value[i].trim()) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      } else if (subele === FccGlobalConstant.CHANNELS) {
        for (let i = 0; i < element.value.length; i++) {
          elementValues = elementValues + this.translateService.instant('N050_' + element.value[i].trim()) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      }
      else if (subele === FccGlobalConstant.FILE_STATUS_VALUE) {
        for (let i = 0; i < element.value.length; i++) {
          elementValues = elementValues + this.translateService.instant('N801_' + element.value[i]) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      }
      else if (subele === FccGlobalConstant.PRODUCT_TYPE) {
        for (let i = 0; i < element.value.length; i++) {
          elementValues = elementValues + this.translateService.instant('C017_' + element.value[i]) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      }
      else if (subele === FccGlobalConstant.STATUS_FT || subele === FccGlobalConstant.BENEFICIARY_MASTER_STATUS) {
        for (let i = 0; i < element.value.length; i++) {
          elementValues = elementValues + this.translateService.instant(this.STATUS_PREFIX + "N004_" + element.value[i].trim()) + ' , ';
        }
        elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);
      }
      else {
        element.value.forEach(value => {
          elementValues = elementValues ? elementValues + ', ' + value : value;
        });
      }
      actualValue = elementValues;
    }
    if (bindingValues) {
      const option = this.activatedRoute.snapshot.queryParams[FccGlobalConstant.OPTION];
      if((option === FccGlobalConstant.CALENDAR_EVENTS &&
        this.translateService.instant(element.params.placeholder) ===
      this.translateService.instant(FccGlobalConstant.EVENT_TYPE))
        || (element.params.productCode === FccGlobalConstant.PRODUCT_SE
        && ((this.translateService.instant(element.params.placeholder) ===
        this.translateService.instant(FccGlobalConstant.REQUEST_TYPE_SE)
        || this.translateService.instant(element.params.placeholder) ===
         this.translateService.instant(FccGlobalConstant.ACCOUNT_NUMBER_SE))))){
        this.formValues.push({
          name: this.translateService.instant(
            (element.params.placeholder)),
          value: elementValues,
          actualValue: actualValue,
          controlName: bindingValues.controls[subele][FccGlobalConstant.PARAMS].srcElementId
        });
      }else{
      this.formValues.push({
        name: this.translateService.instant(
          (bindingValues.controls[subele][FccGlobalConstant.PARAMS].srcElementId).toUpperCase()),
        value: elementValues,
        actualValue: actualValue,
        controlName: bindingValues.controls[subele][FccGlobalConstant.PARAMS].srcElementId
      });
    }
    }
    else {
      return elementValues;
    }
   }

  getInputDateControlFormValues(element: any, subele: any, bindingValues?: any) {
    let elementValues = '';
    for (let i = 1; i <= element.value.length; i++) {
        if (element.value[i - 1] !== null) {
          elementValues = elementValues + this.utilityService.transformDateFormat(element.value[i - 1]) + ' - ';
        }
      }
    elementValues = elementValues.substring(0, elementValues.length - FccGlobalConstant.LENGTH_3);

    const option = this.activatedRoute.snapshot.queryParams[FccGlobalConstant.OPTION];
    // handling it differntly for bo_release_date since its key and localisation is diffferent.
    if (bindingValues.controls[subele][FccGlobalConstant.PARAMS].srcElementId === 'bo_release_dttm') {
      this.formValues.push({
        name: this.translateService.instant('dateOfDiscrepancyInitiated'),
        value: elementValues,
        controlName: bindingValues.controls[subele][FccGlobalConstant.PARAMS].srcElementId
      });
    } else if(option === FccGlobalConstant.CALENDAR_EVENTS &&
      this.translateService.instant(element.params.label) ===
      this.translateService.instant(FccGlobalConstant.CAL_EVENT_DATE)){
      this.formValues.push({
        name: this.translateService.instant(
          (element.params.label)),
          value: elementValues,
          controlName: bindingValues.controls[subele][FccGlobalConstant.PARAMS].srcElementId
      });
    }
      else if(bindingValues.controls[subele][FccGlobalConstant.PARAMS].srcElementId === FccGlobalConstant.CREATION_DATE){
        this.formValues.push({
          name: this.translateService.instant(
            (bindingValues.controls[subele][FccGlobalConstant.PARAMS].srcElementId)),
          value: elementValues,
          controlName: bindingValues.controls[subele][FccGlobalConstant.PARAMS].srcElementId
        });
    } else {
        this.formValues.push({
          name: this.translateService.instant(
            (bindingValues.controls[subele][FccGlobalConstant.PARAMS].srcElementId).toUpperCase()),
          value: elementValues,
          controlName: bindingValues.controls[subele][FccGlobalConstant.PARAMS].srcElementId
        });
    }
  }

  getDropdownFilterFormControl(element: any){
    if(element?.value && element?.value?.label){
      this.formValues.push({
        name: this.translateService.instant((element[FccGlobalConstant.PARAMS]?.srcElementId)),
        value: element?.value?.label,
        controlName: element[FccGlobalConstant.PARAMS]?.srcElementId
      });
    } else if(element?.value && this.drillDownNavigation) {
      this.formValues.push({
        name: this.translateService.instant((element[FccGlobalConstant.PARAMS]?.srcElementId)),
        value: element?.value,
        controlName: element[FccGlobalConstant.PARAMS]?.srcElementId
      });
    }
  }
  isFieldDateRange(item) {
    if(item && !(item.name.includes(this.translateService.instant('RANGE')))){
    return (item.controlName === 'exp_date' || item.controlName === 'iss_date' || item.controlName === 'creation_date' || 
      item.controlName === 'value_date');
    }
  }
  getDefaultFormValues(element: any, subele: any, bindingValues?: any) {
    let timeframeValue;
    if (element.key === FccGlobalConstant.TIMEFRAME) {
      for (const optionValue of element.options) {
        if (element.value === optionValue.value) {
          timeframeValue = optionValue.displayedValue;
        }
      }
    } else if (element.key === FccGlobalConstant.BO_RELEASE_DTTM && element.value !== '') {
      element.value = element.value.slice(0, 4);
    }
    const option = this.activatedRoute.snapshot.queryParams[FccGlobalConstant.OPTION];
    // handling it differntly for bo_release_date since its key and localisation is diffferent.
    if (bindingValues.controls[subele][FccGlobalConstant.PARAMS].srcElementId === 'dateOfDiscrepancyInitiated') {
      this.formValues.push({
        name: this.translateService.instant(
          (bindingValues.controls[subele][FccGlobalConstant.PARAMS].srcElementId)),
        value: timeframeValue ? timeframeValue : element.value,
        controlName: bindingValues.controls[subele][FccGlobalConstant.PARAMS].srcElementId
      });
    } else if(option === FccGlobalConstant.CALENDAR_EVENTS &&
      this.translateService.instant(element.params.label) ===
      this.translateService.instant(FccGlobalConstant.CAL_EVENT_DATE)){
      this.formValues.push({
        name: this.translateService.instant(
          (element.params.label)),
          value: element.value,
          controlName: bindingValues.controls[subele][FccGlobalConstant.PARAMS].srcElementId
      });
    }else {
      this.formValues.push({
        name: bindingValues.controls[subele][FccGlobalConstant.PARAMS].label,
        value: timeframeValue ? timeframeValue : element.value,
        controlName: bindingValues.controls[subele][FccGlobalConstant.PARAMS].srcElementId
      });
    }
  }

  getLazyEvent(event: Event) {
    this.inputParams.paginatorParams = event;
    this.updateListdefData = true;
    if (this.displayInputSwitch && this.displayInputSwitch.listdefName && this.displayInputSwitch.listdefName !== ''
            && this.displayInputSwitch.listdefName !== null && this.table.hideActionsShowCheckBox) {
        this.fetchRecords(this.displayInputSwitch.listdefName, event, '', this.enableMasking);
      } else if (this.commonService.isnonEMptyString(this.inputParams.listdefName)){
        this.fetchRecords(this.inputParams.listdefName, event, '', this.enableMasking);
      }
      if (this.inputParams.listdefName === FccConstants.BATCH_DETAILS_LISTDEF){
        const paymentReferenceNumber = this.inputParams.filterParams.paymentReferenceNumber;
        const eventValue = JSON.stringify(event);
        const value = JSON.parse(eventValue);
        this.defaultRow = value?.rows;
        const req = { paymentReferenceNumber : paymentReferenceNumber, pageSize: value?.rows, first: value?.first };
        this.subscriptions.push(this.commonService.getPaymentDetails(req).subscribe(response => {
          this.commonService.paymentResponse.next(response);
        }));
        this.resolverService.selectedRowsdata = [];
      }
  }

  getRowSelectEvent(event) {
    const filterParams = 'filterParams';
    if (this.displayInputSwitch && this.displayInputSwitch.display && event.fetchRecords) {
      this.rowCheckBoxEvent = event;
      this.filterCriteriaOnCheckBox = event[filterParams];
      this.isFilterValuesRequired = true;
      this.updateListdefData = true;
      if (this.displayInputSwitch.listdefName && this.displayInputSwitch.listdefName !== ''
            && this.displayInputSwitch.listdefName !== null) {
        this.fetchRecords(this.displayInputSwitch.listdefName, '', '', this.enableMasking);
      } else {
        this.fetchRecords(this.inputParams.listdefName, '', '', this.enableMasking);
      }
    }
   this.redirectForPaymentApprovalWidget(event);
    if (this.inputParams?.isDashboardWidget && (this.drilldownEnabled === 'true' || this.inputParams?.drillDownEnabled)) {
      this.isRecordsFetched = true;
      this.isFilterValuesRequired = true;
      const filterDataParam = {};
      filterDataParam[this.defaultFilter] = event.selectedRowsData[this.defaultFilter];
      this.commonService.paymentWidgetListdefFilter = event.selectedRowsData[this.defaultFilter];
      this.drilldownEnabled = 'false';
      if(this.inputParams.childTableConfig){
        if(this.inputParams.childTableConfig.isViewMore){
          this.parentWidgetConfig.isViewMore = this.inputParams.isViewMore;
          this.parentWidgetConfig.listdefName = this.inputParams.listdefName;
          this.inputParams.isViewMore = this.inputParams.childTableConfig.isViewMore;
          this.inputParams.listdefName = this.childListdef;
          filterDataParam[FccConstants.IS_CHILDGRID_HAS_VIEWMORE] = true;
          filterDataParam[FccConstants.IS_VIEWMORE_CLICKED] = false;
        }
      }
      this.filterDataParam = filterDataParam;
      this.commonService.setIsChildList(true);
      this.commonService.setIsViewMore(false);
      if (this.commonService.isNonEmptyValue(this.childListdef)){
        this.fetchRecords(this.childListdef, '', '', this.enableMasking,filterDataParam);
      } else {
        this.fetchRecords(this.inputParams.drillDownTableConfig.listdefName, '', '', this.enableMasking,filterDataParam);
      }
    }
    this.rowSelectEventListdef.emit(event);
  }

  switchToParentWidget(){
    this.isParentList = true;
    this.commonService.setIsChildList(false);
    this.commonService.setIsViewMore(false);
    this.filterDataParam = {};
    if(this.parentWidgetConfig){
      if(this.parentWidgetConfig.isViewMore){
        this.inputParams.isViewMore = this.parentWidgetConfig.isViewMore;
        this.inputParams.listdefName = this.parentWidgetConfig.listdefName;
      }
    }
    this.getMetadata(this.inputParams.listdefName, this.inputParams.productCode, JSON.stringify({}));
    this.fetchRecords(this.inputParams.listdefName, '', '', this.enableMasking);
  }

  getRowUnSelectEvent(event) {
    if (this.displayInputSwitch && this.displayInputSwitch.display) {
      this.rowCheckBoxEvent = event;
      this.firstRowSelected = this.firstRowSelected.filter(entry => entry.ref_id !== event.data.ref_id);
      this.filterCriteriaOnCheckBox = {};
      if (event.fetchRecords) {
        this.isFilterValuesRequired = false;
        this.updateListdefData = true;
        if (this.displayInputSwitch.listdefName && this.displayInputSwitch.listdefName !== ''
            && this.displayInputSwitch.listdefName !== null) {
          this.fetchRecords(this.displayInputSwitch.listdefName, '', '', this.enableMasking);
        } else {
          this.fetchRecords(this.inputParams.listdefName, '', '', this.enableMasking);
        }
      }
    }
    this.rowUnSelectEventListdef.emit(event);
  }

  transformFilterParams(filterDataParam?: any) {
    let bindingValues;
    if (filterDataParam) {
      bindingValues = filterDataParam;
    } else {
      if (this.inputParamsList && (this.inputParamsList.length > 1 || this.commonService.multipleablesInaPage)) {
        bindingValues = this.commonService.bindingValue;
      } else {
        bindingValues = this.formValuesBinding ? this.formValuesBinding.form : undefined;
      }
    }
    const bindingFormValues = {};
    const params = 'params';
    const tnxTypeCodeParam = 'tnx_type_code_parameter';
    const subTnxTypeCodeParam = 'sub_tnx_type_code_parameter';
    if (this.inputParams) {
      if (this.inputParams && this.commonService.isNonEmptyValue(this.inputParams.accountType) &&
        this.inputParams.accountType !== FccGlobalConstant.EMPTY_STRING && this.inputParams.accountType instanceof Array) {
        let stringValue = '';
        this.inputParams.accountType.forEach(element => {
          const trimmedValue: string = element;
          stringValue = stringValue + trimmedValue.trim() + '|';
        });
        stringValue = stringValue.substring(0, stringValue.length - 1);
        bindingFormValues[FccGlobalConstant.ACCOUNT_TYPE] = stringValue;
      } else if (this.commonService.isnonEMptyString(this.inputParams.accountType)) {
        bindingFormValues[FccGlobalConstant.ACCOUNT_TYPE] = this.inputParams.accountType;
      }
      if (this.commonService.isnonEMptyString(this.inputParams.favourite) &&
        this.inputParams.favourite === FccGlobalConstant.CODE_Y) {
        bindingFormValues[FccGlobalConstant.FAVOURITE] = this.inputParams.favourite;
      }
      if (this.commonService.isnonEMptyString(this.inputParams.baseCurrency)) {
        bindingFormValues[FccGlobalConstant.BASE_CURRENCY_APPLICABILITY] = this.inputParams.baseCurrency;
      }
      if (this.commonService.isnonEMptyString(this.inputParams.accountCcy)) {
        bindingFormValues[FccGlobalConstant.ACCOUNT_CURRENCY] = this.inputParams.accountCcy;
      }
      if (this.commonService.isnonEMptyString(this.inputParams.periodConfig)) {
          bindingFormValues[FccGlobalConstant.TIMEFRAME] = this.inputParams.periodConfig;
      }
      if (this.commonService.isnonEMptyString(this.inputParams.parmid)) {
        bindingFormValues[FccConstants.PARAM_ID] = this.inputParams.parmid;
      }
      if (this.commonService.isnonEMptyString(this.inputParams.intermediateBankFlag)) {
        bindingFormValues[FccConstants.DATA_8] = this.inputParams.intermediateBankFlag;
      }
    }

    if (bindingValues && bindingValues.value) {
      const fields = Object.keys(bindingValues.value);
      fields.forEach(element => {
        const controlElement = bindingValues.controls[element];
        let stringValue = '';
        let tnxTypeCode = '';
        let subTnxTypeCode = '';
        const keyName = bindingValues.controls[element][params].srcElementId;
        if (controlElement instanceof MultiSelectFormControl && controlElement.value instanceof Array) {
            controlElement.value .forEach(value => {
              const trimmedValue: string = value;
              stringValue = stringValue + trimmedValue.trim() + '|';

              if (keyName === 'tnx_type_code_dropdown') {
                const tnxTypeCodeArray = trimmedValue.split(':');
                tnxTypeCode = tnxTypeCode + tnxTypeCodeArray[0].trim() + '|';
                if (tnxTypeCodeArray.length === 2) {
                  subTnxTypeCode = subTnxTypeCode + tnxTypeCodeArray[1] + '|';
                }
              }
            });

            stringValue = stringValue.substring(0, stringValue.length - 1);
            bindingFormValues[keyName] = stringValue;
            if (keyName === 'tnx_type_code_dropdown') {
              tnxTypeCode = tnxTypeCode.substring(0, tnxTypeCode.length - 1);
              subTnxTypeCode = subTnxTypeCode.substring(0, subTnxTypeCode.length - 1);
              bindingFormValues[tnxTypeCodeParam] = tnxTypeCode;
              bindingFormValues[subTnxTypeCodeParam] = subTnxTypeCode;
            }

        } else if (controlElement instanceof InputDateControl && controlElement.value instanceof Array) {
            for (let i = 1; i <= controlElement.value.length; i++) {
              if (i === 1) {
                bindingFormValues[keyName] = this.utilityService.transformDateFormat(controlElement.value[i - 1]);
              } else if (controlElement.value[i - 1] !== null && controlElement.value[i - 1] !== '' &&
                 controlElement.value[i - 1] !== undefined) {
                  bindingFormValues[keyName + i] = this.utilityService.transformDateFormat(controlElement.value[i - 1]);
                 }
            }
        } else if (keyName === FccGlobalConstant.PARAMETER1 && controlElement.value !== null && controlElement.value !== '') {
          bindingFormValues[keyName] = FccGlobalConstant.PRODUCT_DEFAULT;
        } else if (keyName === FccGlobalConstant.PRODUCTCODE
          && keyName.value === undefined) {
          bindingFormValues[keyName] = this.inputParams.filterParams[FccGlobalConstant.PRODUCTCODE];
        } else if (keyName === FccGlobalConstant.CATEGORY && keyName.value === undefined) {
            bindingFormValues[keyName] = this.inputParams.filterParams[FccGlobalConstant.CATEGORY];
        } else if ( keyName === FccGlobalConstant.ACCOUNTTYPE && controlElement.value === '' && !this.commonService.allAccountType){
          bindingFormValues[keyName] = this.inputParams.accountType;
        } else if ( keyName === FccGlobalConstant.ACCOUNTTYPE && this.commonService.allAccountType) {
          bindingFormValues[keyName] = this.inputParams.accountType;
        } else if (keyName === FccGlobalConstant.FAVOURITE && controlElement.value !== ''
                   && controlElement.value !== FccGlobalConstant.ALL) {
          bindingFormValues[keyName] = controlElement.value;
        }else if (keyName === FccGlobalConstant.FAVOURITE && controlElement.value !== ''
                  && controlElement.value === FccGlobalConstant.ALL) {
          bindingFormValues[keyName] = '';
        } else if (keyName === FccGlobalConstant.BO_RELEASE_DTTM && controlElement.value
          && controlElement.value !== '') {
          bindingFormValues[keyName] = controlElement.value.slice(0, 4);
        } else if ((keyName === FccGlobalConstant.PAYMENT_BULK_ID_FILTER
        || keyName === FccGlobalConstant.BENE_CLIENT_ID_FILTER
        || keyName === FccGlobalConstant.BENE_NAME_FILTER
        || keyName === FccGlobalConstant.BENE_ID_FILTER) && controlElement.value) {
          bindingFormValues[keyName] = controlElement?.value.label ? controlElement?.value.label : controlElement?.value;
        }
        else {
          bindingFormValues[keyName] = controlElement.value;
        }
      });
      if (bindingFormValues && bindingFormValues[FccGlobalConstant.ACCOUNT_CURRENCY]) {
        this.equivalentCurrency = bindingFormValues[FccGlobalConstant.ACCOUNT_CURRENCY];
      }
      this.setFilterCriteriaOnCheckbox(bindingFormValues);
      this.setDefaultFilterCriteria(bindingFormValues);
      this.defaultLicenseFilters(bindingFormValues);
      return JSON.stringify(bindingFormValues);
    } else if (this.inputParams.defaultFilterCriteria) {
      this.setDefaultFilterCriteria(bindingFormValues);
      return JSON.stringify(bindingFormValues);
    } else if (this.inputParams && this.inputParams.defaultLicenseFilter) {
      this.defaultLicenseFilters(bindingFormValues);
      return JSON.stringify(bindingFormValues);
    } else if (this.commonService.defaultLicenseFilter) {
      this.checkProductAndSubProductCode(bindingFormValues);
      bindingFormValues[FccGlobalConstant.COUNTERPARTY_ABBV_NAME] = this.inputParams[FccGlobalConstant.CPTY_NAME];
      bindingFormValues[FccGlobalConstant.VALID_TO_DATE] = this.inputParams[FccGlobalConstant.EXPIRY_DATE_FIELD];
      bindingFormValues[FccGlobalConstant.ACCOUNT_CURRENCY] = this.inputParams[FccGlobalConstant.CURRENCY];
      bindingFormValues[FccGlobalConstant.BENE_NAME] = this.inputParams[FccGlobalConstant.BENEFICIARY_NAME];
      bindingFormValues[FccGlobalConstant.FIN_TYPE] = this.inputParams[FccGlobalConstant.FIN_TYPE];
      if ( this.inputParams[FccGlobalConstant.ENABLE_RADIO_BUTTON]) {
        bindingFormValues[FccGlobalConstant.ALLOW_MULTIPLE_LS] = 'Y';
        } else {
        bindingFormValues[FccGlobalConstant.ALLOW_MULTIPLE_LS] = 'N';
        this.commonService.licenseCheckBoxRequired = 'N';
      }
      return JSON.stringify(bindingFormValues);
    } else if (this.commonService.backTobackExpDateFilter) {
      bindingFormValues[FccGlobalConstant.CURRENT_DATE_VALUE] = this.inputParams[FccGlobalConstant.CURRENT_DATE];
      return JSON.stringify(bindingFormValues);
    } else if (bindingValues) {
      return JSON.stringify(bindingValues);
    } else if (this.filterParameters) {
      return JSON.stringify(this.filterParameters);
    } else {
      return '';
    }
  }
  setFilterCriteriaOnCheckbox(bindingFormValues: any) {
    if (this.filterCriteriaOnCheckBox) {
      Object.keys(this.filterCriteriaOnCheckBox).forEach(filter => {
        if (filter === FccGlobalConstant.REPRICING_DATE) {
          bindingFormValues[filter] = this.filterCriteriaOnCheckBox[filter];
          bindingFormValues[filter + '2'] = this.filterCriteriaOnCheckBox[filter];
        } else{
          bindingFormValues[filter] = this.filterCriteriaOnCheckBox[filter];
        }
      });
    }
  }

  protected checkProductAndSubProductCode(bindingFormValues: any) {
    if (this.inputParams[FccGlobalConstant.PRODUCT] !== '' &&
      this.commonService.isNonEmptyValue(this.inputParams[FccGlobalConstant.PRODUCT])) {
      bindingFormValues[FccGlobalConstant.PRODUCTCODE] = this.inputParams[FccGlobalConstant.PRODUCT];
    } else {
      const productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
      bindingFormValues[FccGlobalConstant.PRODUCTCODE] = productCode;
    }
    if (this.inputParams[FccGlobalConstant.SUB_PRODUCT_CODE] !== '' &&
      this.commonService.isNonEmptyValue(this.inputParams[FccGlobalConstant.SUB_PRODUCT_CODE])) {
      bindingFormValues[FccGlobalConstant.subProductCode] = this.inputParams[FccGlobalConstant.SUB_PRODUCT_CODE];
    } else {
      const subProduct = this.commonService.getQueryParametersFromKey(FccGlobalConstant.SUB_PRODUCT_CODE);
      const subProductCode = (subProduct !== undefined && subProduct !== null) ? subProduct : '';
      bindingFormValues[FccGlobalConstant.subProductCode] = subProductCode;
    }
  }

  private handleMultipleLicenseFilter(bindingFormValues: any) {
    if (this.inputParams[FccGlobalConstant.MULTIPLE_LICENSE] === 'Y') {
      bindingFormValues[FccGlobalConstant.ALLOW_MULTIPLE_LS] = this.inputParams[FccGlobalConstant.MULTIPLE_LICENSE];
    }
  }
  private setDefaultFilterCriteria(bindingFormValues) {
    if (this.inputParams.defaultFilterCriteria) {
      Object.keys(this.inputParams.defaultFilterCriteria).forEach(filter => {
        bindingFormValues[filter] = this.inputParams.defaultFilterCriteria[filter];
      });
    }
  }

  private defaultLicenseFilters(bindingFormValues: any) {
    if (this.commonService.defaultLicenseFilter || (this.inputParams && this.inputParams.defaultLicenseFilter)) {
      this.checkProductAndSubProductCode(bindingFormValues);
      bindingFormValues[FccGlobalConstant.COUNTERPARTY_ABBV_NAME] = this.inputParams[FccGlobalConstant.CPTY_NAME];
      bindingFormValues[FccGlobalConstant.VALID_TO_DATE] = this.inputParams[FccGlobalConstant.EXPIRY_DATE_FIELD];
      bindingFormValues[FccGlobalConstant.ACCOUNT_CURRENCY] = this.inputParams[FccGlobalConstant.CURRENCY];
      bindingFormValues[FccGlobalConstant.CUR_CODE] = this.inputParams[FccGlobalConstant.CURRENCY];
      bindingFormValues[FccGlobalConstant.BENE_NAME] = this.inputParams[FccGlobalConstant.BENEFICIARY_NAME];
      bindingFormValues[FccGlobalConstant.ALLOW_MULTIPLE_LS] = this.inputParams[FccGlobalConstant.MULTIPLE_LICENSE];
      bindingFormValues[FccGlobalConstant.FIN_TYPE] = this.inputParams[FccGlobalConstant.FIN_TYPE];
    }
  }

  addValuesToTableComponent() {
    this.componentService = new ComponentService();
    this.componentService.enableFilterPopup = this.enableFilterPopup;
    this.addColumnDetails();
    this.addPaginatorDetails();
    this.addSortingDetails();
    this.addOtherTableDetails();
    this.addWildSearchDetailsToTableComponent();
    this.addActionConfigDetailsToTableComponent();
    this.addPaginatorDetailsTOTableComponent();
    this.addColumnCustomizationAttributes();
    this.componentService.displayDashboard = (this.inputParams.displayDashboard !== undefined &&
      this.inputParams.displayDashboard !== '') ?
    (this.inputParams.displayDashboard === true ? true : false) : false;
    this.componentService.fileName = this.inputParams.exportFileName ? this.inputParams.exportFileName : null;
    this.addIsActionIconsRequired();
    this.addIsButtonRequired();
    this.inputParams['showSpinner'] = false;
  }

  addIsActionIconsRequired() {
    this.componentService.isActionIconsRequired = (this.inputParams.isActionIconsRequired !== undefined &&
      this.inputParams.isActionIconsRequired !== '') ?
    (this.inputParams.isActionIconsRequired === true ? true : false) : false;
  }

  addIsButtonRequired() {
    this.componentService.showButton = (this.inputParams.showButton !== undefined &&
      this.inputParams.showButton !== '') ?
    (this.inputParams.showButton === true ? true : false) : false;
  }
  addColumnDetails() {
    this.componentService.columns = this.cols;
    this.componentService.expandRowCols = this.expandRowCols;
    this.componentService.values = this.finalData;
  }

  addPaginatorDetails() {
    this.componentService.paginator = (this.inputParams.paginator !== undefined &&
      this.inputParams.paginator !== '') ?
    (this.inputParams.paginator === true ? true : false) : true;
    this.componentService.rows = this.defaultRow;
    this.componentService.responsive = true;
    this.componentService.lazy = true;
    this.componentService.totalRecords = this.numRows > 0 ? this.numRows : 0;
    this.componentService.rppOptions = this.rppOptions;
  }

  addSortingDetails() {
    this.componentService.columnSort = (this.inputParams.columnSort !== undefined &&
      this.inputParams.columnSort !== '') ?
    (this.inputParams.columnSort === true ? true : false) : true;
    if (this.widgetFilter || this.customFilter) {
      this.componentService.columnSort = false;
    }
    this.componentService.sortfield = this.defaultSortField;
    this.componentService.sortOrder = this.defaultSortOrder;
    this.componentService.datakey = this.datakey;
    // this.componentService.rowexpansion = (this.datakey && this.datakey !== '') ? true : false;
    this.componentService.rowexpansion = false;
    this.componentService.selectMode = this.selectMode;
    this.componentService.selectedRow = this.firstRowSelected;
  }

  addOtherTableDetails() {
    this.componentService.columnActions = (this.inputParams.columnActions !== undefined &&
      this.inputParams.columnActions !== '') ?
    (this.inputParams.columnActions === true ? true : false) : true;
    this.componentService.passBackEnabled = (this.inputParams.passBackEnabled !== undefined &&
      this.inputParams.passBackEnabled !== '') ?
    (this.inputParams.passBackEnabled === true ? true : false) : true;
    this.componentService.showButton = (this.inputParams.showButton !== undefined &&
      this.inputParams.showButton !== '') ?
    (this.inputParams.showButton === true ? true : false) : true;
    this.componentService.selectionEnabled = (this.inputParams.passBackEnabled === true || (this.passbackField !== undefined &&
        this.passbackField !== '')) ? true : false;
    this.componentService.downloadIconEnabled = (this.inputParams.downloadIconEnabled !== undefined &&
      this.inputParams.downloadIconEnabled !== '') ?
    (this.inputParams.downloadIconEnabled === true ? true : false) : true;
    this.componentService.colFilterIconEnabled = (this.inputParams.colFilterIconEnabled !== undefined &&
      this.inputParams.colFilterIconEnabled !== '') ?
    (this.inputParams.colFilterIconEnabled === true ? true : false) : true;
    this.componentService.enhancedUXTable = (this.inputParams.enhancedUXTable === undefined ||
      this.inputParams.enhancedUXTable === '' || this.inputParams.enhancedUXTable === null) ?
      false : this.inputParams.enhancedUXTable;
    this.componentService.checkBoxPermission = (this.inputParams.checkBoxPermission !== undefined &&
      this.inputParams.checkBoxPermission !== '') ?
      (this.inputParams.checkBoxPermission === true ? true : false) : this.checkBoxPermission;
    if (this.enableFilterPopup || this.inputParams.filterChipsRequired) {
      this.componentService.filterChipsRequired = true;
    } else {
      this.componentService.filterChipsRequired = false;
    }
    if (this.inputParams) {
      this.componentService.listDataDownloadWidgetDetails = this.inputParams;
    }
    if (this.commonService.isEmptyValue(this.componentService.fileName)) {
      if (this.commonService.isNonEmptyValue(this.formValuesBinding)
        && this.commonService.isnonEMptyString(this.formValuesBinding.exportFileName)) {
        this.componentService.fileName = this.formValuesBinding.exportFileName;
      } else if (this.commonService.isNonEmptyValue(this.inputParams.exportFileName)) {
        this.componentService.fileName = this.inputParams.exportFileName;
      }
    }
    this.componentService.displayInputSwitch = this.displayInputSwitch;
  }

  addWildSearchDetailsToTableComponent() {
    this.componentService.wildsearch = (this.inputParams.wildsearch !== undefined &&
      this.inputParams.wildsearch !== '') ?
      (this.inputParams.wildsearch === true ? true : false) : false;
  }

  addActionConfigDetailsToTableComponent() {
    this.componentService.actionconfig = (this.commonService.isnonEMptyString(this.inputParams.actionconfig)) ?
      (this.inputParams.actionconfig === true ? true : false) : false;
  }

  addPaginatorDetailsTOTableComponent() {
   this.componentService.alignPagination = this.inputParams.alignPagination;
  }

  addColumnCustomizationAttributes() {
    this.componentService.allowColumnCustomization = this.inputParams.allowColumnCustomization ?
    this.inputParams.allowColumnCustomization : false;
    if (this.inputParams?.isDashboardWidget) {
      this.componentService.frozenColMaxLimit = this.inputParams.frozenColMaxLimit ?
      this.inputParams.frozenColMaxLimit : this.componentService.frozenColMaxLimit;
    }
  }

  addExportValuesToTableComponent(tableData: any, columns: any, exportType: string) {
    this.componentService.exportData = tableData;
    this.componentService.exportCols = columns;
    this.componentService.exportType = exportType;
    this.componentService.fileName = this.formValuesBinding === undefined
       ? this.inputParams.exportFileName
       : this.formValuesBinding.exportFileName;
    }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  exportCSV(table: any) {
    const paginatorParams = { first: this.first, rows: this.numRows, sortOrder: this.sortOrder, filters: {}, globalFilter: null };
    if ( this.formValuesBinding !== undefined ) {
      this.filterParameters = JSON.stringify(this.formValuesBinding.form.value);
    }
    if (this.inputParams && this.inputParams.listdefName) {
      this.updateListdefData = true;
      this.fetchRecords(this.inputParams.listdefName, paginatorParams, 'csv', this.enableMasking);
    }
  }

  refreshTransactionList() {
    this.refreshProductList.emit({
      filterCriteria : this.inputParams.filterParams
    });
  }

  refreshDataTableList() {
    this.refreshTableDataList.emit();
  }

  onHeaderCheckboxEvent(event) {
    event[`type`] = FccGlobalConstant.checkBox;
    this.resetTableFiltersOnSwtich(event);
    this.headerCheckboxToggle.emit(event);
  }
  // user to have both batch permission and approve permission for checkbox (MPS-63647)
  getcheckboxPermission(metadata: any) {
    if (this.inputParams?.checkBoxPermissionStatus &&
      this.commonService.getUserPermissionFlag(this.inputParams?.checkBoxPermissionNameStatus)) {
      if(this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION) !== FccGlobalConstant.TEMPLATE){
        this.checkBoxPermission = this.inputParams?.checkBoxPermissionStatus;
      }
    } else if (metadata.BatchProperties && this.inputParams) {
      this.checkBoxPermission = metadata.BatchProperties.permission && this.inputParams.hasSubmissionAccess;
    }
    this.commonService.checkBoxPermission.next(this.checkBoxPermission);

  }
  isParamValid(param: any) {
    let isParamValid = false;
    if (param !== undefined && param !== null && param !== '') {
     isParamValid = true;
    }
    return isParamValid;
  }

  checkLicenseDetails(tabledata: any, obj: any, tnxCcy: any) {
    if (localStorage.getItem(FccGlobalConstant.LANGUAGE) === FccGlobalConstant.LANGUAGE_AR) {
        if ((this.commonService.decodeHtml(obj[FccGlobalConstant.ALLOW_MULTI_CUR]) ===
          this.translateService.instant(FccGlobalConstant.ALLOW_MULTI_CUR_NO) &&
          tnxCcy === obj[FccGlobalConstant.CUR_CODE]) ||
          (this.commonService.decodeHtml(obj[FccGlobalConstant.ALLOW_MULTI_CUR]) ===
          this.translateService.instant(FccGlobalConstant.ALLOW_MULTI_CUR_YES))) {
            this.tabledata.push(obj);
      }
    } else if ((obj[FccGlobalConstant.ALLOW_MULTI_CUR] === this.translateService.instant(FccGlobalConstant.ALLOW_MULTI_CUR_NO) &&
      tnxCcy === obj[FccGlobalConstant.CUR_CODE]) ||
        (obj[FccGlobalConstant.ALLOW_MULTI_CUR] === this.translateService.instant(FccGlobalConstant.ALLOW_MULTI_CUR_YES))) {
          this.tabledata.push(obj);
    }
  }

  setShowFilterSection() {
    const expandMode = this.commonService.expandFilterSection;
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.MaxAdvancedFilter = response.AdvancedFilter === 'true' ? true : false;
      }
    });
    if(this.commonService.isEmptyValue(expandMode)){
      this.activeState = this.MaxAdvancedFilter;
      this.showClearAll = this.activeState;

    }else{
      this.activeState = expandMode === 'true' ? true : false;
      this.showClearAll = this.activeState;
    }

    if(this.activeState)
    {
    this.numberOfDisplayableParams = this.formService.getNoOfDisplayableParams();
    if (this.numberOfDisplayableParams === 0) {
      this.showFilterSection = false;
      } else if (this.numberOfDisplayableParams !== 0 && this.inputParams.productCode === '*') {
      this.showFilterSection = true;
    } else if (this.numberOfDisplayableParams !== 0 && this.inputParams.listdefName === FccConstants.ASYNC_ACCOUNT_SUMMARY_LISTDEF){
      this.showFilterSection = true;
    }
    this.getFormValue(null,true);
    }
  else {
    this.activeState = false;
    this.showClearAll = false;
  }
  }

  ngOnDestroy() {
    this.commonService.expandFilterSection = "false";
    this.commonService.setFooterSticky(false);
    this.showWidgetFilter = false;
    this.showLimit = false;
    this.commonService.filterDataAvailable = false;
    this.inputParams.retainFilterValues = undefined;
    this.inputParams.dashboardType = undefined;
    this.inputParams.dashboardTypeValue = undefined;
    this.inputParams.filterParams = undefined;
    if (this.subscriptions && this.subscriptions.length > 0) {
      this.subscriptions.forEach(subs => subs.unsubscribe());
    }
    this.commonService.moveToExistingBulk = false;
  }

  @HostListener('window:beforeunload', ['$event'])
  clearSessionStorage(event: Event) {
    sessionStorage.removeItem(FccGlobalConstant.TOP_BENE_FILTER);
  }

  viewMoreClicked(event: boolean){
    if (event){
      this.defaultRow = 10;
      const paginatorParams = { first: 0, rows: this.defaultRow, sortOrder: this.sortOrder, filters: {}, globalFilter: null };
      this.inputParams.paginatorParams = paginatorParams;
      this.updateListdefData = true;
      this.fetchRecords(this.inputParams.listdefName, paginatorParams, '', this.enableMasking);
      if(this.filterDataParam && !this.commonService.isObjectEmpty(this.filterDataParam)){
        this.filterDataParam[FccConstants.IS_VIEWMORE_CLICKED] = true;
      }
      this.commonService.setIsViewMore(true);
      this.fetchRecords(this.inputParams.listdefName, paginatorParams, '', this.enableMasking, this.filterDataParam);
      }
  }
  viewListingPage(event){
    this.showViewAllListingPage.emit(event);
  }
  @HostListener('document:keydown.escape', ['$event']) onKeydownHandler(event) {
      if (event && this.filterDialogRef && event.target.localName === 'body'){
          this.filterDialogRef.destroy();
      }
    }

  refreshWidgetList(event) {
    if (this.isParentList) {
      this.updateListdefData = true;
      this.fetchRecords(event.inputParam.listdefName, '', '', this.enableMasking);
    } else {
      const filterDataParam = {};
      filterDataParam[this.defaultFilter] = this.commonService.paymentWidgetListdefFilter;
      this.updateListdefData = true;
      this.fetchRecords(this.childListdef, '', '', this.enableMasking, filterDataParam);
    }
  }

  widgetRefreshList(event) {
      this.fetchRecords(event, '', '', this.enableMasking);
  }
  onClickModifyDefaultPreference(opt){
    this.filterParams = undefined;
    if (this.commonService.isNonEmptyValue(this.filterPreferenceData) && this.commonService.filterDataAvailable
    && Object.keys(this.filterPreferenceData).length !== FccGlobalConstant.LENGTH_0) {
      this.filterParams = JSON.stringify(this.filterPreferenceData);
    }
    this.modifyDefaultFilterDataPreference(this.inputParams.listdefName, this.filterParams,opt);

    }

    onClickDelete(opt){
      this.filterParams = undefined;
      if (this.commonService.isNonEmptyValue(this.filterPreferenceData) && this.commonService.filterDataAvailable
      && Object.keys(this.filterPreferenceData).length !== FccGlobalConstant.LENGTH_0) {
        this.filterParams = JSON.stringify(this.filterPreferenceData);
      }
      this.deleteFilterDataPreference(opt,this.inputParams.listdefName, this.filterParams);

      }

    modifyDefaultFilterDataPreference(xmlName: any, filterParams: any,preferenceName:any) {
      let preferenceData =null;
      if(filterParams){
        preferenceData=JSON.parse(filterParams);
      }
      this.filterPreferenceValues = { filtervalues: preferenceData, columns: this.columnPreferenceData };
      this.listService.modifyDefaultFilterDataPreference(xmlName, this.inputParams.productCode, preferenceName,
        this.filterPreferenceValues, this.inputParams.subProductCode, 'Y').subscribe(result => {
          if (result) {
            const tosterObj = {
              life : 5000,
              key: 'tc',
              severity: 'success',
              detail: `${this.translate.instant(result.body.successMessage)}`
            };
            this.messageService.add(tosterObj);
            this.refreshList.emit();
            setTimeout(() => {
              //eslint : no-empty-function
            }, FccGlobalConstant.LENGTH_2000);
            if (this.inputParams && this.inputParams.listdefName && result.body.preferenceName) {
              this.setPreferenceNameInSessionStorage(result.body.preferenceName);
            }
          }
        });
      this.modifySavedPreference = false;
    }

    setPreferenceNameInSessionStorage(preferenceName){
      let sessionPreferenceName = this.inputParams.listdefName.substring(this.inputParams
        .listdefName.lastIndexOf("/") + 1,this.inputParams.listdefName.length)+"_"+"preference_Value";
      if (this.inputParams.activeTab && this.inputParams.activeTab.localizationKey) {
        sessionPreferenceName = this.inputParams.listdefName.substring(this.inputParams
          .listdefName.lastIndexOf("/") + 1,this.inputParams.listdefName.length)+"_"+
          this.inputParams.activeTab.localizationKey+"_"+"preference_Value";
      }
       sessionStorage.setItem(sessionPreferenceName, preferenceName);
    }
    deleteFilterDataPreference(opt:any,xmlName: any, filterParams: any) {
      let preferenceData =null;
      if(filterParams){
        preferenceData=JSON.parse(filterParams);
      }
      this.filterPreferenceValues = { filtervalues: preferenceData, columns: this.columnPreferenceData };
      this.listService.deleteSavedPreference(xmlName, this.inputParams.productCode, opt,
        this.filterPreferenceValues, this.inputParams.subProductCode).subscribe(result => {
          if (result) {
            if(this.selectedPreference==opt){
              this.clearAll();
            }
            else{
            this.preferenceArray = [];
            this.getMetadata(this.inputParams.listdefName, this.inputParams.productCode);
            this.selectedPreference = result.body.preferenceName;
            }
            const tosterObj = {
              life : 5000,
              key: 'tc',
              severity: 'success',
              detail: `${this.translate.instant(result.body.successMessage)}`
            };
            this.messageService.add(tosterObj);
            this.refreshList.emit();
            setTimeout(() => {
              //eslint : no-empty-function
            }, FccGlobalConstant.LENGTH_2000);
          }
        });
      this.modifySavedPreference = false;

    }
    clearAll(){
      sessionStorage.removeItem(FCMPaymentsConstants.PAGE_DATA);
      this.inputParams.preferenceName = 'Standard';
    let sessionKey = this.inputParams.listdefName.substring(this.inputParams
      .listdefName.lastIndexOf("/") + 1,this.inputParams.listdefName.length)+"_"+"preference_Value";
    if (this.inputParams.activeTab && this.inputParams.activeTab.localizationKey) {
      sessionKey = this.inputParams.listdefName.substring(this.inputParams
        .listdefName.lastIndexOf("/") + 1,this.inputParams.listdefName.length)+"_"+
        this.inputParams.activeTab.localizationKey+"_"+"preference_Value";
    }
    sessionStorage.setItem(sessionKey,'Standard');
    let sessionData = this.inputParams.listdefName.substring(this.inputParams
      .listdefName.lastIndexOf("/") + 1,this.inputParams.listdefName.length)+"_"+"preference";
    if (this.inputParams.activeTab && this.inputParams.activeTab.localizationKey) {
      sessionData = this.inputParams.listdefName.substring(this.inputParams
        .listdefName.lastIndexOf("/") + 1,this.inputParams.listdefName.length)+"_"+
        this.inputParams.activeTab.localizationKey+"_"+"preference";
    }
    sessionStorage.removeItem(sessionData);
     // On clear of advance filter, removing the date route param if its present
     this.isCalendarEventList = FccConstants.CALENDAR_EVENTS_LISTDEFS_ARR
     .filter(listdef => this.inputParams.listdefName.includes(listdef)).length > 0;

    if (this.inputParams && this.inputParams.listdefName && !this.isCalendarEventList) {
      this.getMetadata(this.inputParams.listdefName, this.inputParams.productCode);
      this.resetFields();
    }
    this.selectedPreference='Standard';
    this.filterPreferenceData=null;
    }

    disableSave(item){
      if(item.name=='saveBtn' && this.selectedPreference=='Standard'){
        return false;
      }
      return true;

    }

    onMouseOver(opt) {
      const element=document.getElementById(opt);
      if(element){
      element.classList.remove("hidden");
      element.classList.add("visible");
      }
    }

    onMouseOut(opt) {
      const element=document.getElementById(opt);
      if(element){
      element.classList.remove("visible");
      element.classList.add("hidden");
      }
    }
  onClearAdvncedFilterData(event: Event){
    // In Case of calendar events, we need to retain one date filter
    if (this.isCalendarEventList) {
      this.tabledata = [];
      const paginatorParams = '';
      // reset the advanced filter form with all filters cleared except date.
      if (this.formValuesBinding && this.formValuesBinding.form && this.formValuesBinding.form.controls) {
        Object.keys(this.formValuesBinding.form.controls).forEach(control => {
          if (control !== "date") {
            const formControl = this.formValuesBinding.form.controls[control] as FormControl;
            formControl.setValue("");
          }
        });
      }
      // Reset date filter start date to current date.
      const today = new Date();
      const tempArr = [today];
      this.formValuesBinding.form.controls[FccConstants.DATE].patchValue(tempArr);

      this.fetchRecords(this.inputParams.listdefName, paginatorParams, '', this.enableMasking);
      this.filterAppliedEvent.emit(this.widgetFilterData);
      this.changed = true;
      this.changedetector.detectChanges();
      this.commonService.refreshTable.next(false);
      this.refreshTableDataList.emit();
    } else {
      this.filterDataClearFlag = true;
      const formData = 'formData';
      this.formValuesBinding = null;
      this.showWidgetFilter = false;
      this.widgetFilterData = undefined;
      this.obj[formData] = undefined;
      this.formValues = [];
      this.filterParams = {};
    this.commonService.listDataFilterParams = null;
    let sessionPreferenceKey = this.inputParams.listdefName.substring(this.inputParams
          .listdefName.lastIndexOf("/") + 1,this.inputParams.listdefName.length)+"_"+"preference";
        if (this.inputParams.activeTab && this.inputParams.activeTab.localizationKey) {
          sessionPreferenceKey = this.inputParams.listdefName.substring(
            this.inputParams.listdefName.lastIndexOf("/") + 1,
          this.inputParams.listdefName.length)+"_"+
            this.inputParams.activeTab.localizationKey+"_"+"preference";
        }
        if(sessionPreferenceKey) {
          sessionStorage.removeItem(sessionPreferenceKey);
        }
      if(typeof event.stopPropagation !== "undefined"){
        event.stopPropagation();
      }
      this.fetchTableDataOnClearFilter(event);
    }
  }

// This method have been added in order to give name as "Pending Bank Approval" in Advance Filter because this filter name have three
// filter "Incomplete_Bank" , "Uncontrolled_Bank" and "Controlled" so all of them should fall under "Controlled", i.e. Pending Bank
// Approval
  filterName(arr){
    const index = arr.findIndex(x => x == FccGlobalConstant.N004_INCOMPLETE_BANK);
    if(index>-1)
    {
       arr.splice(index,1);
    }
    const index1 = arr.findIndex(x => x == FccGlobalConstant.N004_UNCONTROLLED_BANK);
    if(index1>-1)
    {
       arr.splice(index1,1);
    }
    if(index>-1 || index1>-1){
      if(arr.findIndex(x => x == FccGlobalConstant.N004_CONTROLLED)=== -1){
        arr.push(FccGlobalConstant.N004_CONTROLLED);
      }
    }
    return arr;
  }

  fetchTableDataOnClearFilter(event?: Event, filterDataParam?: any) {
    if (!this.customFilter) {
      this.changed = false;
      this.isFilterValuesRequired = false;
      if (event && typeof event.preventDefault !== "undefined") {
        event.preventDefault();
      }
      this.tabledata = [];
   
      this.defaultRow = this.componentService?.rows ? this.componentService?.rows : this.defaultRow;
      const paginatorParams = { first: 0, rows: this.defaultRow, sortOrder: this.sortOrder, filters: {}, globalFilter: null };
      
      this.inputParams.filterParamsRequired = false;
      if (this.inputParams && this.inputParams.listdefName) {
        this.updateListdefData = true;
        if (this.commonService.isNonEmptyValue(filterDataParam)){
          this.retainFilterValForViewMore(filterDataParam.value, filterDataParam);
        } else {
          this.inputParams.retainFilterValues = undefined;
        }
        this.commonService.filterDataAvailable = false;

        this.fetchRecords(this.inputParams.listdefName, paginatorParams, '', this.enableMasking, {});
      }
      this.changed = true;
      this.filterAppliedEvent.emit(this.widgetFilterData);
      this.changedetector.detectChanges();
    } else {
      this.retrieveFilterParams.emit(this.widgetFilterData);
    }
    this.resetFilterForm();
  }
  resetFilterForm(){
    const formVal = this.formValuesBinding?.form?.value;
    if(this.commonService.isnonEMptyString(this.selectedPreference)){
      this.selectedPreference = null;
    }
    if(formVal) {
    Object.keys(formVal).forEach(key =>{
      if(key !== 'timeframe'){
        formVal[key] = null;
      }
    });
    this.formValuesBinding.form.setValue(formVal);
    }
  }

  resetInvalidFieldData(){
    const controls = this.formValuesBinding?.form?.controls;
    if(controls){
      Object.keys(controls).forEach(control => {
        if(controls[control].status === FccConstants.STATUS_INVALID){
          controls[control].setValue('');
        }
      });
    }
  }
  // eslint-disable-next-line @angular-eslint/contextual-lifecycle
  ngAfterViewInit(): void {
    setTimeout( ()=>{
      this.filterAsPerQueryParam();
    }, 3000);
    this.activatedRoute.queryParams.subscribe(queryParams => {
      this.option = queryParams[FccGlobalConstant.OPTION] || '';
      let tabToggleA : any = Document;
      let tabToggleB : any = Document;
        tabToggleA = document.getElementsByClassName('preferenceSelect');
        tabToggleB = document.getElementsByClassName('accord-start');
        if(this.option === FccGlobalConstant.LIMIT_DOWNLOAD) {
          tabToggleA[0].classList.add('limitdownload');
          tabToggleB[0].classList.add('limitdownload');
          this.showLimit = true;
        }
    });
  }

  filterAsPerQueryParam(){
     this.activatedRoute.queryParams.subscribe(params => {
      const pendingApprovalSendTabFlag = (this.inputParams.listdefName === FccConstants.FCM_PAYMENT_APPROVAL_LISTDEF
      || this.inputParams.listdefName === FccConstants.FCM_SEND_SCRAP_LISTDEF);
       if ( pendingApprovalSendTabFlag && params.clientCode && params.package) {
         this.drillDownNavigation = true;
         this.getFormValue(null,false);
         this.formValuesBinding.onClickDebtoridentification();
         this.formValuesBinding.form.controls[FccGlobalConstant.DEBTOR_ID].setValue(params.clientCode);
         this.formValuesBinding.onClickDebtorDebtoridentification();
         this.formValuesBinding.form.controls[FccGlobalConstant.PAYMENT_BULK_CLIENT_ID].setValue(params.clientCode);
         this.formValuesBinding.onClickMethodofpayment();
         this.formValuesBinding.form.controls[FccGlobalConstant.METHOD_OF_PAYMENT].setValue([params.package]);
         this.handleApply();
         this.activeState = false;
         this.showClearAll = false;
         this.getFormValue(null,true);
        }

        this.calendarEventFlag = FccConstants.CALENDAR_EVENTS_LISTDEFS_ARR
        .filter(listdef => this.inputParams.listdefName.includes(listdef)).length > 0;

        // On first load, event lisiting -> advance filter -> start date will be current date
        if(this.calendarEventFlag && !params.date
          && this.formValuesBinding && !this.formValuesBinding.form.controls[FccConstants.DATE]?.value){
          const incomingDate = moment(new Date(), "YYYYMMDD").toDate();
          const tempArr = [incomingDate];
          this.formValuesBinding.form.controls[FccConstants.DATE].patchValue(tempArr);
          this.handleApply();
          this.activeState = false;
          this.showClearAll = false;
          this.getFormValue(null,true);
        }
        // Or if route param has date filter applied, it will be in new advance filter
        else if(this.calendarEventFlag && params.date){
          const incomingDate = moment(params.date, "YYYYMMDD").toDate();
          const tempArr = [incomingDate, incomingDate];
          this.formValuesBinding.form.controls[FccConstants.DATE].patchValue(tempArr);
          this.handleApply();
          this.activeState = false;
          this.showClearAll = false;
          this.getFormValue(null,true);
        }

        // On navigation from classic dashboard pending descrepancies, productCode and action type filters are set
        const isActionRequiredListDef = (this.inputParams.listdefName === FccConstants.OPEN_GLOBAL_ACTION_REQUIRED_LISTDEF &&
        params.dashboardType === FccGlobalConstant.GLOBAL_DASHBOARD_TYPE) ||
        (this.inputParams.listdefName === FccConstants.OPEN_TRADE_ACTION_REQUIRED_LISTDEF &&
        params.dashboardType === FccGlobalConstant.TRADE_DASHBOARD_TYPE);
        let fetchRecords = false;
        if(isActionRequiredListDef) {
          if(this.commonService.isnonEMptyString(params.productcode)) {
            this.formValuesBinding.form.controls['parameter1'].patchValue([params.productcode + 'Tnx']);
            fetchRecords = true;
          }
          if(this.commonService.isnonEMptyString(params.actioncode)) {
            this.formValuesBinding.form.controls['actionReqCode'].patchValue([params.actioncode]);
            fetchRecords = true;
          }

          if(fetchRecords) {
            this.handleApply();
            this.activeState = false;
            this.getFormValue(null,true);
          }
        }
      });
    }

    redirectForPaymentApprovalWidget(event){
      const pkg = localStorage.getItem(FccGlobalConstant.PACKAGE_CODE);
      const clientCode = event.selectedRowsData?.clientCode;
      const instrumentVerifyFlag = this.commonService.getUserPermissionFlag(FccGlobalConstant.FCM_VERIFY_INSTRUMENT_PAYMENTS_PERMISSION);
      const approvalFlag = this.commonService.getUserPermissionFlag(FccGlobalConstant.FCM_APPROVE_INSTRUMENT_PAYMENTS_PERMISSION);
      const modificationRequiredFlag = this.commonService.getUserPermissionFlag(FccGlobalConstant.FCM_SAVE_PAYMENTS_INSTRUMENT);
      if (this.inputParams?.isDashboardWidget && this.inputParams?.listdefName === FccConstants.FCM_PAYMENT_APPROVAL_DRILL_LISTDEF) {
        this.commonService.getConfiguredValues('LIST_URL,ACTIVE_TAB_PENDING_MY_APPROVAL_INDEX1,ACTIVE_TAB_PENDING_MY_APPROVAL_INDEX2,'
        + 'ACTIVE_TAB_PENDING_MY_APPROVAL_INDEX3')
        .subscribe(resp => {
          if(resp && resp?.LIST_URL && resp?.ACTIVE_TAB_PENDING_MY_APPROVAL_INDEX1
            && resp?.ACTIVE_TAB_PENDING_MY_APPROVAL_INDEX2 && resp?.ACTIVE_TAB_PENDING_MY_APPROVAL_INDEX3) {
              let activeTab = 0;
              if (instrumentVerifyFlag && modificationRequiredFlag) {
                activeTab = resp.ACTIVE_TAB_PENDING_MY_APPROVAL_INDEX3;
              } else if (instrumentVerifyFlag || modificationRequiredFlag) {
                activeTab = resp.ACTIVE_TAB_PENDING_MY_APPROVAL_INDEX2;
              } else {
                activeTab = resp.ACTIVE_TAB_PENDING_MY_APPROVAL_INDEX1;
              }
            this.router.navigateByUrl(resp.LIST_URL+'?option=PAYMENTS&category=FCM&activeTab='
            +activeTab+'&clientCode='+clientCode+'&package='+pkg);
            localStorage.removeItem(FccGlobalConstant.PACKAGE_CODE);
            localStorage.setItem('activeTabDrill',activeTab.toString());
          }});
      } else if (this.inputParams?.isDashboardWidget && this.inputParams?.listdefName === FccConstants.FCM_SEND_SCRAP_DRILL_LISTDEF) {
        this.commonService.getConfiguredValues('LIST_URL,ACTIVE_TAB_PENDING_SENDING_INDEX1,ACTIVE_TAB_PENDING_SENDING_INDEX2,'
        + 'ACTIVE_TAB_PENDING_SENDING_INDEX3,ACTIVE_TAB_PENDING_SENDING_INDEX4')
        .subscribe(resp => {
          if(resp && resp?.LIST_URL && resp?.ACTIVE_TAB_PENDING_SENDING_INDEX1 && resp?.ACTIVE_TAB_PENDING_SENDING_INDEX2
            && resp?.ACTIVE_TAB_PENDING_SENDING_INDEX3 && resp?.ACTIVE_TAB_PENDING_SENDING_INDEX4) {
              let activeTab = 0;
              if (instrumentVerifyFlag && approvalFlag && modificationRequiredFlag) {
                activeTab = resp.ACTIVE_TAB_PENDING_SENDING_INDEX4;
              } else if ((instrumentVerifyFlag && approvalFlag) || (approvalFlag && modificationRequiredFlag) ||
              (instrumentVerifyFlag && modificationRequiredFlag)) {
                activeTab = resp.ACTIVE_TAB_PENDING_SENDING_INDEX3;
              } else if (instrumentVerifyFlag || approvalFlag || modificationRequiredFlag) {
                activeTab = resp.ACTIVE_TAB_PENDING_SENDING_INDEX2;
              } else {
                activeTab = resp.ACTIVE_TAB_PENDING_SENDING_INDEX1;
              }
            this.router.navigateByUrl(resp.LIST_URL+'?option=PAYMENTS&category=FCM&activeTab='
            +activeTab+'&clientCode='+clientCode+'&package='+pkg);
            localStorage.removeItem(FccGlobalConstant.PACKAGE_CODE);
            localStorage.setItem('activeTabDrill',activeTab.toString());
          }});
      } else if (this.inputParams?.isDashboardWidget &&
        (this.inputParams?.listdefName === FccConstants.FCM_PAYMENT_APPROVAL_WIDGET_LISTDEF
        || this.inputParams?.listdefName === FccConstants.FCM_SEND_SCRAP_WIDGET_LISTDEF)) {
          localStorage.setItem(FccGlobalConstant.PACKAGE_CODE, event.selectedRowsData?.packageCode);
      }

    }

    updateFilterParam(filterparamarray){
      const operation = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPERATION);
      if(operation === FccConstants.VIEW_AUTH){
        filterparamarray[FccGlobalConstant.INSTRUMENT_STATUS] = FccGlobalConstant.PENDINGMYAPPROVAL_FILTER;
        this.inputParams.filterParamsRequired = false;
      } else if(operation === FccConstants.VIEW_SEND){
        filterparamarray[FccGlobalConstant.INSTRUMENT_STATUS] = FccGlobalConstant.PENDINGSEND_FILTER;
        this.inputParams.filterParamsRequired = false;
      } else if(operation === FccConstants.MODIFY_BATCH &&
        this.commonService.isEmptyValue(filterparamarray?.[FccGlobalConstant.INSTRUMENT_STATUS])){
        filterparamarray[FccGlobalConstant.INSTRUMENT_STATUS] = FccGlobalConstant.MODIFY_FILTER;
        this.inputParams.filterParamsRequired = false;
      }
    }

    removeFilter(){
      const operation = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPERATION);
      if(operation === FccConstants.VIEW_AUTH || operation === FccConstants.VIEW_SEND){
        this.displayableJson.forEach((element,i) => {
          if(element.name === FccGlobalConstant.INSTRUMENT_STATUS){
            this.displayableJson.splice(i,1);
          }
        });
      }
    }

    addAccessibilityControl(): void {
      const titleBarCloseList = Array.from(document.getElementsByClassName('ui-dialog-titlebar-close'));
      titleBarCloseList.forEach(element => {
        element[FccGlobalConstant.ARIA_LABEL] = this.translateService.instant('close');
        element[FccGlobalConstant.TITLE] = this.translateService.instant('close');
      });
      const titleList = Array.from(document.getElementsByClassName('ui-dialog-title'));
      titleList.forEach(element => {
        element.setAttribute('tabindex', '0');
      });
    }

    isNotDrillDownWidget(){
     return (this.inputParams.listdefName !== FccConstants.FCM_PAYMENT_APPROVAL_DRILL_LISTDEF
        && this.inputParams.listdefName !== FccConstants.FCM_SEND_SCRAP_DRILL_LISTDEF
        && this.inputParams.listdefName !== FccConstants.FCM_PAYMENT_APPROVAL_WIDGET_LISTDEF
        && this.inputParams.listdefName !== FccConstants.FCM_SEND_SCRAP_WIDGET_LISTDEF);
    }

    listdata() {
      const paginatorParams = {
        "first":0,
        "rows": 10,
        "filters":{},
        "globalFilter":null
      };
      const filterParams = {
        enableListDataDownload :true,
        sortColumn : "topFetch",
        sortValue : null
      };
      this.showSpinner = true;
      this.listService.getTableData(this.inputParams.listdefName, JSON.stringify(filterParams) , JSON.stringify(paginatorParams), false)
      .subscribe(result => {
        this.showSpinner = false;
        if (this.tabName === FccGlobalConstant.FAVORITE_BENEFICIARIES) {
          this.setTableData(result, '');
        }
      });
    }
}



