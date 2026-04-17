import { FccConstants } from '../../../../../../common/core/fcc-constants';
import { Component, EventEmitter, OnInit, Output, OnDestroy, AfterViewInit, Input, AfterViewChecked, Renderer2 } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, SelectItem } from 'primeng';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import moment from 'moment';
import { CommonService } from '../../../../../../common/services/common.service';
import { FormModelService } from '../../../../../../common/services/form-model.service';
import { SearchLayoutService } from '../../../../../../common/services/search-layout.service';
import { LeftSectionService } from '../../../../../common/services/leftSection.service';
import { ProductStateService } from '../../../../../trade/lc/common/services/product-state.service';
import { SaveDraftService } from '../../../../../trade/lc/common/services/save-draft.service';
import { FormControlService } from '../../../../../trade/lc/initiation/services/form-control.service';
import { PrevNextService } from '../../../../../trade/lc/initiation/services/prev-next.service';
import { UtilityService } from '../../../../../trade/lc/initiation/services/utility.service';
import { HOST_COMPONENT } from '../../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { EventEmitterService } from '../../../../../../common/services/event-emitter-service';
import { FccGlobalConstantService } from '../../../../../../common/core/fcc-global-constant.service';
import { FilelistService } from '../../../../../trade/lc/initiation/services/filelist.service';
import { ResolverService } from '../../../../../../common/services/resolver.service';
import { CurrencyConverterPipe } from '../../../../../trade/lc/initiation/pipes/currency-converter.pipe';
import { TransactionDetailService } from '../../../../../../common/services/transactionDetail.service';
import { ProductMappingService } from '../../../../../../common/services/productMapping.service';
import { CustomCommasInCurrenciesPipe } from '../../../../../trade/lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { FCCFormGroup } from '../../../../../../base/model/fcc-control.model';
import { MultiBankService } from '../../../../../../common/services/multi-bank.service';
import { DropDownAPIService } from '../../../../../../common/services/dropdownAPI.service';
import { FccTaskService } from '../../../../../../common/services/fcc-task.service';
import { DashboardService } from '../../../../../../common/services/dashboard.service';
import { FtTptProductService } from '../../services/ft-tpt-product.service';
import { FccGlobalConstant } from '../../../../../../common/core/fcc-global-constants';
import { CashCommonDataService } from './../../../../services/cash-common-data.service';
import { ExchangeRateRequest } from '../../../../../../common/model/xch-rate-request';
import { CurrencyRequest } from '../../../../../../common/model/currency-request';
import { UserData } from '../../../../../../common/model/user-data';
import { SessionValidateService } from '../../../../../../common/services/session-validate-service';
import { DatePipe } from '@angular/common';
import { HolidayCalendarService } from '../../../../../../common/services/holiday-calendar.service';
import { Validators } from '@angular/forms';
import { CorporateCommonService } from '../../../../../../corporate/common/services/common.service';
import { RecurringTransferService } from '../../services/recurring-transfer.service';
import { FtCashProductService } from '../../../../../cash/ft/cash-fund-transfer/services/ft-cash-product.service';
import { EnumMapping } from './../../../../../../base/model/enum-mapping';
import { Subscription } from 'rxjs';
import {
  ConfirmationDialogComponent
} from '../../../../../../../app/corporate/trade/lc/initiation/component/confirmation-dialog/confirmation-dialog.component';
import { FTCommonService } from '../../services/ft-common.service';
import { IntProductComponent } from '../int-product/int-product.component';
import { PhrasesService } from './../../../../../../common/services/phrases.service';
import { AttachmentDetailsService } from '../../../../../cash/common/attachment-details.service';

@Component({
  selector: 'app-int-general-details',
  templateUrl: './int-general-details.component.html',
  styleUrls: ['./int-general-details.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: IntGeneralDetailsComponent }]
})
export class IntGeneralDetailsComponent extends IntProductComponent implements OnInit, OnDestroy , AfterViewInit, AfterViewChecked {
  @Output() messageToEmit = new EventEmitter<string>();
  form: FCCFormGroup;
  module = `${this.translateService.instant('intGeneralDetails')}`;
  contextPath: any;
  progressivebar: number;
  barLength: any;
  mode: any;
  tnxTypeCode: any;
  option: any;
  xchRequest: ExchangeRateRequest = new ExchangeRateRequest();
  curRequest: CurrencyRequest = new CurrencyRequest();
  currency: SelectItem[] = [];
  updatedEmail: boolean;
  productCode: any;
  subProductCode: any;
  enteredCurMethod = false;
  beneIdValidationRegex: any;
  iso: any;
  isoamt: any;
  val: any;
  flagDecimalPlaces: number;
  allowedDecimals = -1;
  beneregex: any;
  maxDate: string;
  dateFormat: string;
  amountValidationConfig : any;
  bankDetails: any;
  dateError: any;
  refId: string;
  @Input()
  childComponentParams: any;
  childProductMode: boolean = false;
  nonNumericCurrencyValidator: any;
  currencyDecimalplacesThree: any;
  currencyDecimalplacesZero: any;
  templteId: any;
  public templateNotMandatoryFieldMap = new Map([
    ['recurringftFrequency', false],
    ['recurringftStartDate', false],
    ['recurringftEndDate', false],
    ['ftTransferDate', false],
    ['recurringftNoOfTransactions', false]
  ]);
  public templateRenderFieldMap = new Map([
    ['templateName', true],
    ['templateDescription', true],
    ['createFrom', false],
    ['createFromOptions', false]
  ]);
  
  category: any;
  templateResponse: any;
  backToBackResponse: any;
  fieldsArray = [];
  sectionsArray = [];
  sectionName = 'tptGeneralDetails';
  provisionalLCToggleValue: string;
  templateIDSubProdCode: any;
  templateKey: string;
  resetFieldsForTemplate = ['ftCurCode','ftAmt','ftTransferDate'];
  recurringFields = ['recurringftFrequency','recurringftStartDate','recurringftEndDate','recurringftNoOfTransactions'];
  errorStatusArr: any = ['Error', 'خطأ', 'Erreur'];
  ftCashResonse: Subscription;
  ftNotifySubscription: Subscription;
  beneDefaultEmailId: any;
  notifyBeneMaxEmailCount: any;
  notifyAfterValuesFetched : Subscription;
  templPrevValue : string;
  isCreateFrom = false;
  resetPhraseSubscription: Subscription;
  attachmentFields = ['attachmentDetailsLabel','attachmentDetails','fileMaxLimits','fileExtnText','fileUploadDragDrop','browseButton']; 
  isAttachmentVisible = false;

  constructor(protected commonService: CommonService, protected leftSectionService: LeftSectionService,
    protected holidayCalendarService: HolidayCalendarService, protected ftCommonService:FTCommonService,
    protected router: Router, protected translateService: TranslateService,
    protected prevNextService: PrevNextService,
    protected utilityService: UtilityService, protected saveDraftService: SaveDraftService,
    protected searchLayoutService: SearchLayoutService,
    protected formModelService: FormModelService, protected formControlService: FormControlService,
    protected stateService: ProductStateService, protected route: ActivatedRoute,
    protected eventEmitterService: EventEmitterService, protected transactionDetailService: TransactionDetailService,
    protected dialogService: DialogService, protected phrasesService: PhrasesService,
    protected translate: TranslateService,
    public fccGlobalConstantService: FccGlobalConstantService, protected productMappingService: ProductMappingService,
    protected fileList: FilelistService, protected dialogRef: DynamicDialogRef,
    protected confirmationService: ConfirmationService, protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe,
    protected resolverService: ResolverService, protected fileListSvc: FilelistService,
    protected currencyConverterPipe: CurrencyConverterPipe,
    protected ftTptProductService: FtTptProductService,
    protected multiBankService: MultiBankService, 
    protected attachmentDetailsService : AttachmentDetailsService,
    protected corporateCommonService: CorporateCommonService,
    protected dropdownAPIService: DropDownAPIService,
    protected taskService: FccTaskService, protected sessionValidation: SessionValidateService,
    protected dashboardService: DashboardService, protected cashCommonDataService: CashCommonDataService,
    protected recurringService: RecurringTransferService,
    public datepipe: DatePipe, protected cashFtService: FtCashProductService,
    protected renderer: Renderer2) {
super(eventEmitterService, stateService, commonService, translateService, confirmationService, customCommasInCurrenciesPipe,
searchLayoutService, utilityService, resolverService, fileList, dialogRef, currencyConverterPipe, ftTptProductService);
}
  ngAfterViewInit(): void {
    const bulkrefId = 'bulkRefId';
    if(this.childComponentParams !== undefined && !this.childComponentParams && !this.childComponentParams[bulkrefId]){
      this.holidayCalendarService.validateDate(this.form,FccGlobalConstant.FT_TRANSFER_DATE);
      this.holidayCalendarService.validateDate(this.form,FccGlobalConstant.FT_START_DATE);
    }
    if (this.form && !this.commonService.isEmptyValue(this.dateError)) {
      this.form.get(FccGlobalConstant.FT_TRANSFER_DATE).setErrors(this.dateError);
      this.form.get(FccGlobalConstant.FT_TRANSFER_DATE).markAsTouched();
    }
    if(this.form && this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).errors !== null &&
      this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).errors.maxlength !== undefined) {
        this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).setErrors(null);
    }
    if (this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION) === FccGlobalConstant.TEMPLATE) {
      this.form.get(FccGlobalConstant.FT_TRANSFER_DATE)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
      this.form.get(FccGlobalConstant.FT_TRANSFER_DATE)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.form.get('ftCurCode')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
      this.form.get('ftAmt')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
    }   
    if(this.commonService.isNonEmptyValue(this.form.get('ftAmt').value)) {
      this.onBlurFtAmt();
    }

    if(this.isAttachmentVisible && (this.mode === 'INITIATE' || (this.childProductMode && this.mode === 'DRAFT')) &&
      this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION) != FccGlobalConstant.TEMPLATE &&
      !this.form.get('attachmentDetailsButton')[FccGlobalConstant.PARAMS]['clicked']) {
      this.form.get('attachmentDetailsButton')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = this.isAttachmentVisible; 
    }
    if(this.isAttachmentVisible && this.childProductMode && this.commonService.isnonEMptyString(this.childComponentParams.childrefId)
    && this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION) != FccGlobalConstant.TEMPLATE){
      this.onClickAttachmentDetailsButton();  
      this.form.get('attachmentDetailsButton')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    }
    this.form.get(FccGlobalConstant.FT_TRNSACTION_REMARKS).markAsDirty();
    this.form.get(FccGlobalConstant.FT_TRNSACTION_REMARKS).markAsTouched();
    this.form.get(FccGlobalConstant.FT_TRNSACTION_REMARKS).updateValueAndValidity();
    const key = this.commonService.amountFieldKey;
    if(key != undefined && this.form.get(key)?.value){
        this.form.addFCCValidators(key, Validators.compose([() => this.commonService.formattedExchangeAmount]), 0);
        this.form.get(key).markAsDirty();
        this.form.get(key).markAsTouched();
        this.form.get(key).updateValueAndValidity();
    }
 }

  ngAfterViewChecked(): void {
    this.resetCreateForm();
  }

  ngOnInit(): void {
    super.ngOnInit();
    this.commonService.setExchangeRateConfiguration(undefined);
    const bulkrefId = 'bulkRefId';
    this.contextPath = this.fccGlobalConstantService.contextPath;
    this.mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    this.corporateCommonService.getValues(this.fccGlobalConstantService.corporateBanks).subscribe(response => {
      if(response.status === 200) {
        this.bankDetails = response.body;
        if(this.refId) {
          if(this.form && this.form.value && this.form.value.ftAmt && this.form.value.ftCurCode &&
          this.form.value.Bank) {
            let amount;
            if(this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).value)){
              amount = this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).value;
              amount = amount.replace(/,/g,'');
              amount = parseInt(amount).toString();
            }
            this.getCutoffTime(this.form.value.ftCurCode.shortName,amount, this.form.value.Bank.shortName);
          }
        }
      }
    });
    if(this.childComponentParams && this.childComponentParams[bulkrefId]){
      this.childProductMode = true;
      this.handlePaymentInBulkMode();
    }else {
      this.handlePaymentInSingleMode();
    }
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.isAttachmentVisible = response.isCashAttachmentVisible;
      }
    });

    this.notifyAfterValuesFetched = this.ftCommonService.notifyAfterValuesFetched.subscribe(data => {
      if(this.form.get(FccGlobalConstant.FT_TRNSACTION_REMARKS) && 
        this.commonService.isNonEmptyValue(this.form.get(FccGlobalConstant.FT_TRNSACTION_REMARKS).value)) {
          this.form.get(FccGlobalConstant.FT_TRNSACTION_REMARKS)[FccGlobalConstant.PARAMS]['enteredCharCount'] = 
          this.form.get(FccGlobalConstant.FT_TRNSACTION_REMARKS).value.length;
      }
      if(this.form.get(FccGlobalConstant.TEMPLATE_DESC).value){
        this.cashCommonDataService.calculateCharacterCount(this.form, FccGlobalConstant.TEMPLATE_DESC, 
              this.form.get(FccGlobalConstant.TEMPLATE_DESC).value.length);
      }
      if(data === FccGlobalConstant.TEMPLATE){
        this.onTemplateValuesFetched();
      }
      if(!this.childProductMode){
        this.form.get('ftRecurringTransferToggle')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
        this.recurringService.recurringftFrequency(this.form);
        this.onClickFtRecurringTransferToggle({ checked: this.form.get('ftRecurringTransferToggle').value === FccGlobalConstant.CODE_Y });
        this.form.updateValueAndValidity();
        }
    });

    this.commonService.resetCurrency.subscribe(data => {
      if (data && data.reset) {
        if (this.currency && this.currency.length != 0 && this.currency.length < 180 &&
          (this.form.get(FccGlobalConstant.FT_CURRCODE)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS]?.length === 0 ||
          data.requestType === FccGlobalConstant.FT_TRANSFER_FROM)) {
        this.patchFieldParameters(this.form.get(FccGlobalConstant.FT_CURRCODE), { options: this.currency });
        } else {
          this.getCurrencyDetail();
        }
        this.form.updateValueAndValidity();
        this.commonService.resetCurrency.next({ reset: false, requestType: '' });
      }
    });
    this.ftNotifySubscription = this.taskService.notifyTaskAfterSaveTnx$.subscribe(data => {
      if(data) {
        if (this.form && this.commonService.isNonEmptyField('removeLabel', this.form)) {
          this.form.get('removeLabel')[this.params]['rendered'] = false;
        }
        if(this.form && this.commonService.isNonEmptyField('removeLabelTemplate', this.form)) {
          this.form.get('removeLabelTemplate')[this.params]['rendered'] = false;
        }
      }
    });
    this.resetPhraseSubscription = this.commonService.resetPhraseErrors.subscribe(data => {
      if (data) {
        delete this.form?.controls?.ftTransactionRemarks?.errors?.rowCountMoreThanAllowed;
        this.form.updateValueAndValidity();
      }
    });

    if(!this.childProductMode && this.mode === FccGlobalConstant.DRAFT_OPTION){
      this.form.get('attachmentDetailsButton')[this.params][FccGlobalConstant.RENDERED] = false;
      if(this.isAttachmentVisible){
        this.onClickAttachmentDetailsButton();
      }
    }
  }

  /**
   * Processing specific for FT opened in Bulk Mode
   */
  handlePaymentInBulkMode(): void {
    this.productCode = this.childComponentParams[FccGlobalConstant.BULK_CHILD_PRODUCT_CODE];
    this.subProductCode = this.childComponentParams[FccGlobalConstant.BULK_CHILD_SUBPRODUCT_CODE];
    this.mode = this.childComponentParams[FccGlobalConstant.MODE];
    this.commonService.setBulkChildProduct(this.productCode);
    const sectionName = FccConstants.FT_INT_GENERAL_DETAILS;
    this.form = this.stateService.getSectionData(sectionName, undefined, false,
                EnumMapping.stateTypeEnum.CHILDPRODUCTSTATE, true);

    if(this.childComponentParams && !this.childComponentParams.childtnxId) {
      this.form.reset();
      this.form.get('foreignExchangeRates').setValue('01');
      this.form.updateValueAndValidity();
    }
    this.initializeFormGroup();
    if(this.mode === FccGlobalConstant.INITIATE || this.mode === FccGlobalConstant.DRAFT_OPTION){
      this.updateBulkFieldsForPayment(this.childComponentParams);
      this.form.get('ftRecurringTransferToggle').setValue('N');
    }
    this.form.updateValueAndValidity();
    this.barLength = this.leftSectionService.progressBarPerIncrease(FccConstants.FT_INT_GENERAL_DETAILS);
    this.recurringService.getstartDateForRecurring(this.form,this.productCode,this.subProductCode);
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.beneregex = response.beneValidationAccNoRegex;
      }
    });
    this.holidayCalendarService.holidaysList.subscribe(
      data => {
        if(data) {
       this.setHolidayList(FccGlobalConstant.FT_START_DATE);
          this.holidayCalendarService.validateDate(this.form,FccGlobalConstant.FT_TRANSFER_DATE);
          this.holidayCalendarService.validateDate(this.form,FccGlobalConstant.FT_START_DATE);
          this.recurringService.validateStartDate(this.form ,FccGlobalConstant.FT_START_DATE);


        this.holidayCalendarService.holidaysList.next(false);
        }
      }
    );
    const mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    if(mode === 'view'){
      this.onClickFtRecurringTransferToggle('');
      this.onClickRecurringftFrequency('');
    } else if (mode === FccGlobalConstant.DRAFT_OPTION) {
      this.dateError = this.form.get(FccGlobalConstant.FT_TRANSFER_DATE).errors;
    }

    if(this.mode === FccGlobalConstant.DRAFT_OPTION){
      this.commonService.valueChangeHandler(this.form);
    }
    this.resetFormFieldValidators(this.recurringFields);
    if(this.childComponentParams && this.childComponentParams.status && 
      this.errorStatusArr.indexOf(this.childComponentParams.status) > -1) {
      this.form.get('ftBeneWarning')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
      this.form.get('ftBeneWarning')[FccGlobalConstant.PARAMS]['message'] = 
      this.translateService.instant(FccGlobalConstant.BENE_WARNING);
    }
    
  }

  resetFormFieldValidators(fields : string[]){
    fields.forEach(field => {
      this.form.get(field)[this.params]['required'] = false;
      this.form.get(field).setErrors(null);
      this.form.get(field).clearValidators();
      this.form.get(field).updateValueAndValidity();
    });
  }

  resetBeneFields(fields : string[]){
    fields.forEach(field => {
      this.form.get(field)[this.params]['required'] = true;
      this.form.get(field).setValue(null);
      this.form.get(field)[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED]= false;
      this.form.get(field)[FccGlobalConstant.PARAMS].readonly = false;
      // this.form.get(field).clearValidators();
      this.form.get(field).updateValueAndValidity();
    });
  }
  /**
   * Processing specific for FT opened in Single Mode
   */
  handlePaymentInSingleMode(): void {
    this.route.queryParams.subscribe((data) => {
      if(data && data.refId) {
        this.refId = data.refId;
      }
    });
    this.productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
    this.subProductCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.SUB_PRODUCT_CODE);
    this.option = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION);
    this.templteId = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TEMPLATE_ID);
    this.holidayCalendarService.option = this.option;
    const sectionName = FccConstants.FT_INT_GENERAL_DETAILS;
    this.form = this.stateService.getSectionData(sectionName);
    this.initializeFormGroup();
    if (this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION) !== FccGlobalConstant.TEMPLATE) {
      this.recurringService.initialize(this.form,this.productCode,this.subProductCode,
        FccGlobalConstant.FT_RECURRING_TRANSFER_TOGGLE);
      this.form = this.recurringService.recurringftFrequency(this.form);
    }
    this.form.updateValueAndValidity();
    this.barLength = this.leftSectionService.progressBarPerIncrease(FccConstants.FT_INT_GENERAL_DETAILS);
    this.recurringService.ValidateNoOfTransactions(this.form);
    this.recurringService.getstartDateForRecurring(this.form,this.productCode,this.subProductCode);
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.beneregex = response.beneValidationAccNoRegex;
        this.beneIdValidationRegex = response.beneNameValidationRegex;
        this.nonNumericCurrencyValidator = response.nonNumericCurrencyValidator;
        this.currencyDecimalplacesThree = response.currencyDecimalplacesThree;
        this.currencyDecimalplacesZero = response.currencyDecimalplacesZero;
      }
    });
    this.leftSectionService.progressBarData.subscribe(
    data => {
    this.progressivebar = data;
    }
    );
    const mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    if (mode === FccGlobalConstant.INITIATE) {
      this.dateError = this.form.get(FccGlobalConstant.FT_TRANSFER_DATE).errors;
    }
    this.onClickFtRecurringTransferToggle('');
  
   this.resolverService.templateChanges(this.option, this.mode,this.form, this.templteId,
    this.templateRenderFieldMap, this.templateNotMandatoryFieldMap, new Map());
   
    this.holidayCalendarService.holidaysList.subscribe(
      data => {
        if(data) {
          this.setHolidayList(FccGlobalConstant.FT_START_DATE);
          if (!(this.form.get(FccGlobalConstant.FT_TRANSFER_DATE)?.status === FccConstants.STATUS_INVALID)) {
            this.holidayCalendarService.validateDate(this.form,FccGlobalConstant.FT_TRANSFER_DATE);
          }
          this.holidayCalendarService.validateDate(this.form,FccGlobalConstant.FT_START_DATE);
          this.recurringService.validateStartDate(this.form ,FccGlobalConstant.FT_START_DATE);
          this.holidayCalendarService.holidaysList.next(false);
        }
      }
    );
    this.form.addFCCValidators(
      'ftBeneficiaryName',
      Validators.pattern(this.beneIdValidationRegex),
          0
      );
    if(mode === 'view'){
      this.onClickFtRecurringTransferToggle('');
      this.onClickRecurringftFrequency('');
    } else if (mode === FccGlobalConstant.DRAFT_OPTION) {
      this.dateError = this.form.get(FccGlobalConstant.FT_TRANSFER_DATE).errors;
    }
  }

  addFccValidation(validationError, validationField:string){
    if(this.commonService.isNonEmptyValue(validationError)){
      this.form.get(validationField).clearValidators();
      this.form.addFCCValidators(validationField, Validators.compose([() => validationError]), 0);
      this.form.get(validationField).updateValueAndValidity();
      this.form.get(validationField).markAsTouched();
      this.form.get(validationField).markAsDirty();
    }
  }

  initializeFormGroup() {
    this.xchRequest.userData = new UserData();
    this.xchRequest.userData.userSelectedLanguage = FccGlobalConstant.LANGUAGE_EN;
    this.curRequest.userData = this.xchRequest.userData;
    this.getCurrencyDetail();
    // const mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    if(this.mode !== FccGlobalConstant.VIEW){
      this.form = this.cashCommonDataService.loadEntity(this.form, FccGlobalConstant.FT_ENTITY, FccGlobalConstant.FT_BANK);
      if(!this.childProductMode) {
        this.form = this.cashCommonDataService.loadBankList(this.form, FccGlobalConstant.FT_BANK, FccGlobalConstant.FT_ENTITY);
      }
    }
    this.form.get('productType').setValue(this.subProductCode);
    this.form.get(FccGlobalConstant.FT_BENE_ACC)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]=false;
    this.form.get(FccGlobalConstant.FT_BENE_CUR_CODE)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]=false;
    this.form.get('baseCurCode').setValue(this.commonService.getBaseCurrency());
    this.form.get('ftType').setValue(FccGlobalConstant.FT_TYPE_CODE);
    if (this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION) === 'TEMPLATE') {
      this.form.get(FccGlobalConstant.FT_TRANSFER_DATE)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
      this.ftCommonService.setTemplateRemarksCount(this.form);
     }
    this.form.updateValueAndValidity();
    if(this.mode !== FccGlobalConstant.DRAFT_OPTION){
      this.templPrevValue = this.form.get(FccGlobalConstant.TEMPLATE_NAME).value;
    }
    window.scroll(0,0);
  }

  toTitleCase(value) {
    return value.replace(
      /\w\S*/g,
      (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
    );
  }

  getCurrencyDetail() {
    const mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    if (this.form.get('ftCurCode')[FccGlobalConstant.OPTIONS] && this.form.get('ftCurCode')[FccGlobalConstant.OPTIONS].length === 0
        && this.currency?.length === 0) {
      this.commonService.userCurrencies(this.curRequest).subscribe(
        response => {
          if (response.errorMessage && response.errorMessage === 'SESSION_INVALID') {
            this.sessionValidation.IsSessionValid();
          } else {
            response.items.forEach(
              value => {
                const ccy: { label: string, value: any } = {
                  label: value.isoCode,
                  value: {
                    label: value.isoCode,
                    iso: `${value.isoCode} - ${this.toTitleCase(value.name)}`,
                    country: value.principalCountryCode,
                    currencyCode: value.isoCode,
                    shortName: value.isoCode,
                    name: value.name
                  }
                };
                this.currency.push(ccy);
              });
              this.commonService.setCurrencyDetails(this.currency);
              if (this.form.get('ftCurCode')[FccGlobalConstant.OPTIONS].length === 0) {
                this.patchFieldParameters(this.form.get('ftCurCode'), { options: this.currency });
              }
          }
          if (this.form.get('ftCurCode').value !== FccGlobalConstant.EMPTY_STRING) {
            const valObj = this.dropdownAPIService.getDropDownFilterValueObj(this.currency, 'ftCurCode', this.form);
            if (valObj) {
              this.form.get('ftCurCode').patchValue(valObj[`value`]);
              if(mode == FccGlobalConstant.DRAFT_OPTION || (this.childProductMode && mode == FccGlobalConstant.INITIATE)){
                this.form = this.cashCommonDataService.updateCurrency(this.form);
                this.commonService.onChangeFtCurrency.next(valObj[`value`]);
              }
            }
          }
        });
    }
  }

  onClickFtEntity(event: any) {
    if (event?.value) {
      this.form.get(FccGlobalConstant.FT_BANK).setValue(null);
      this.resetFields();
      this.form.get(FccGlobalConstant.FT_ENTITY).setValue(event.value);
      this.form.get(FccGlobalConstant.FT_ENTITY_NAME).setValue(event?.value?.name);
      this.form.get(FccGlobalConstant.FT_BANK)[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = false;
      this.form = this.cashCommonDataService.loadBankList(this.form, FccGlobalConstant.FT_BANK, FccGlobalConstant.FT_ENTITY, false);
      this.form.updateValueAndValidity();
      this.taskService.setTaskEntity(event.value);
      this.fetchBankHolidays();
    }
  }

  onClickBank(event: any) {
    if (event?.value) {
      this.resetFields();
      this.form.get(FccGlobalConstant.FT_BANK).setValue(event.value);
    }
    this.form.get(FccGlobalConstant.FT_BANK).updateValueAndValidity();
    this.recurringService.initialize(this.form,this.productCode,this.subProductCode,"ftRecurringTransferToggle");
    this.fetchBankHolidays();
  }

  onClickFtRecurringTransferToggle(event: any) {
   this.recurringService.recurringServiceFtRecurringTransferToggle(this.form,event);
   if(event.checked || this.form.get('ftRecurringTransferToggle').value === 'Y') {
    this.recurringService.validateStartDate(this.form ,FccGlobalConstant.FT_START_DATE);
    this.recurringService.showEndDate(this.form);
   }
   this.fetchBankHolidays();
   if (!(this.form.get(FccGlobalConstant.FT_TRANSFER_DATE).status === FccConstants.STATUS_INVALID)) {
    this.holidayCalendarService.validateDate(this.form,FccGlobalConstant.FT_TRANSFER_DATE);
   }
   this.holidayCalendarService.validateDate(this.form,FccGlobalConstant.FT_START_DATE);
   if(this.option === FccGlobalConstant.TEMPLATE){
    this.resolverService.setRequiredFormElement(this.form, this.templateNotMandatoryFieldMap);
    this.cashCommonDataService.resetFieldValue(this.form, 'recurringftNoOfTransactions');
  }
  }

  onClickRecurringftFrequency(event: any){
    this.recurringService.onclickfrequencyDropdown(event,this.form);
    this.recurringService.ValidateNoOfTransactions(this.form);
    this.recurringService.cleardFieldValueOnstartdateChange(this.form);
    this.recurringService.recurringFreqModeVal = this.form.get('recurringftFrequency')?.value?.value;
    this.recurringService.enableDisableRecurrFields(this.form);
  }

  onClickRecurringftStartDate(){
    this.recurringService.isRecurrValueLoaded = true;
    this.recurringService.validateStartDate(this.form,FccGlobalConstant.FT_START_DATE);
    this.form.get(FccGlobalConstant.FT_TRANSFER_DATE).setValue(
      this.form.get(FccGlobalConstant.FT_START_DATE).value);
    this.form.get(FccGlobalConstant.FT_TRANSFER_DATE).updateValueAndValidity();
    this.recurringService.cleardFieldValueOnstartdateChange(this.form);
    this.recurringService.recurringInitialStartDate = this.form.get('recurringftStartDate').value;
    this.form.get('recurringftEndDate')[FccGlobalConstant.PARAMS]['minDate'] = this.form.get('recurringftStartDate').value;
    this.recurringService.enableDisableRecurrFields(this.form);
  }

  onFocusRecurringftNoOfTransactions(){
    const count = this.recurringService.checkStartDateNfrequency(this.form);
    if(count > 0){
      this.form.get('recurringftNoOfTransactions').setValue(null);
      this.form.get('recurringftNoOfTransactions')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = true;
      return;
    } else {
      this.form.get('recurringftNoOfTransactions')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
    }
  }

  onBlurRecurringftNoOfTransactions(){
    this.recurringService.ValidateNoOfTransactions(this.form);
    const endDate = this.recurringService.calculateRecurringEndDate(
      this.form.get('recurringftStartDate').value, this.form.get('recurringftFrequency').value.value,
    this.form.get('recurringftNoOfTransactions').value, 
    this.form.get('recurringrecuronOptions').value);
    this.form.get('recurringftEndDate').setValue(endDate);
    this.recurringService.validateRecurrEndDate(this.form, this.form.get('recurringftStartDate').value, 
    this.form.get('recurringftEndDate').value, 'recurringftEndDate'); 
  }

  onClickRecurringftNoOfTransactions(){
    this.recurringService.ValidateNoOfTransactions(this.form);
  }

  

  

  onClickFtTransferFromIcons(_event: any) {
    this.cashCommonDataService.getTransferFromLookup(this.form, this.childProductMode, FccGlobalConstant.FT_TRANSFER_FROM);
  }

  onClickFtTransferToIcons(_event: any) {
    this.cashCommonDataService.getTransferFromLookup(this.form, this.childProductMode, FccGlobalConstant.FT_TRANSFER_TO);
    this.commonService.setSubProductCode(this.subProductCode);
  }

  onBlurRecurringftStartDate(){
    this.recurringService.isRecurrValueLoaded = true;
    this.fetchBankHolidays();
    this.holidayCalendarService.validateDate(this.form,FccGlobalConstant.FT_START_DATE);
    this.recurringService.validateStartDate(this.form ,FccGlobalConstant.FT_START_DATE);
    this.recurringService.cleardFieldValueOnstartdateChange(this.form);
    this.recurringService.recurringInitialStartDate = this.form.get('recurringftStartDate').value;
  }

  onClickFtTransferDate() {
    this.holidayCalendarService.validateDate(this.form,FccGlobalConstant.FT_TRANSFER_DATE);
   }
   
   onKeyupFtTransferFromIcons(event: any) {
     const keycodeIs = event.which || event.keyCode;
     if (keycodeIs === FccGlobalConstant.LENGTH_13) {
      this.onClickFtTransferFromIcons(event);
     }
   }

  onKeyupFtTransferToIcons(event: any) {
    const keycodeIs = event.which || event.keyCode;
    if (keycodeIs === FccGlobalConstant.LENGTH_13) {
      this.onClickFtTransferToIcons(event);
    }
  }


  onClickFtCurCode(event){
    this.fetchBankHolidays();
    this.onClickCurrency(event);
    this.holidayCalendarService.validateDate(this.form,FccGlobalConstant.FT_TRANSFER_DATE);
    this.holidayCalendarService.validateDate(this.form,FccGlobalConstant.FT_START_DATE);
    this.recurringService.validateStartDate(this.form ,FccGlobalConstant.FT_START_DATE);
    this.cashCommonDataService.resetAmount(this.form, FccGlobalConstant.FT_CURRCODE, FccGlobalConstant.FT_AMOUNT_FIELD);
  }

  onOpenFtTransferDate(){
    this.fetchBankHolidays();
    this.holidayCalendarService.validateDate(this.form,FccGlobalConstant.FT_TRANSFER_DATE);
  }
  onOpenrecurringftStartDate(){
    this.fetchBankHolidays();
    this.form.get(FccGlobalConstant.FT_START_DATE).updateValueAndValidity();
    this.holidayCalendarService.validateDate(this.form,FccGlobalConstant.FT_START_DATE);
    this.recurringService.validateStartDate(this.form ,FccGlobalConstant.FT_START_DATE);

  }

  fetchBankHolidays(){
    if(!this.childProductMode){
      let currCode = null, bankAbbvName = null;

      if(this.form.get(FccGlobalConstant.FT_CURRCODE) &&
      this.form.get(FccGlobalConstant.FT_CURRCODE).value &&
      this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.FT_CURRCODE).value.label)){
        currCode = this.form.get(FccGlobalConstant.FT_CURRCODE).value.label;
      }

      if(this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.FT_ENTITY).value.label)){
        bankAbbvName = this.form.get(FccGlobalConstant.FT_BANK).value?.label;
      }
      this.holidayCalendarService.prepareHolidayList(this.productCode, this.subProductCode,currCode,null,bankAbbvName);
      this.setHolidayList(FccGlobalConstant.FT_TRANSFER_DATE);
      this.setHolidayList(FccGlobalConstant.FT_START_DATE);
      this.form.get(FccGlobalConstant.FT_START_DATE).updateValueAndValidity();
    }
  }

  setHolidayList(element: string) {
    const today = new Date();
    if(this.form.get(element)) {
      this.form.get(element)[FccGlobalConstant.PARAMS]['holidayList']
      = this.holidayCalendarService.holidayList;
      this.form.get(element)[FccGlobalConstant.PARAMS]['holidayTitleList']
      = this.holidayCalendarService.dateTooltipList;
      if(this.commonService.isNonEmptyValue(this.holidayCalendarService.timeperiod)) {
      this.form.get(element)[FccGlobalConstant.PARAMS]['maxDate']
      = new Date(new Date().setDate(today.getDate() + Number(this.holidayCalendarService.timeperiod)));
      }
    }
  }

  onBlurFtTransferDate() {
    this.validateExpiryDate();
      }

  validateExpiryDate() {
    if (this.form.get(FccGlobalConstant.TRANSFER_DATE).value) {
      this.form.get(FccGlobalConstant.TRANSFER_DATE).updateValueAndValidity();
    }
  }

  onClickCurrency(event) {
    this.cashFtService.onClickCurrency(this.form,FccGlobalConstant.FT_AMOUNT_FIELD ,event);
     this.setAmountLengthValidator(FccGlobalConstant.FT_AMOUNT_FIELD);
     if(event.value?.currencyCode){
       this.checkAmountValidation(event.value?.currencyCode, this.form.get('ftBeneActId').value);
     }
     this.form.addFCCValidators(FccGlobalConstant.FT_AMOUNT_FIELD,
      Validators.compose([Validators.required, Validators.pattern(this.commonService.getRegexBasedOnlanguage())]), 0);
     this.fetchBankHolidays();
      this.form.get('ftAmt').updateValueAndValidity();
    }

    checkAmountValidation(currency, accountId){
      if(this.form.get(FccGlobalConstant.FT_BANK)){
        this.cashCommonDataService.checkAmountValidation(this.form.get(FccGlobalConstant.FT_BANK).value?.label,
          currency, accountId).subscribe(res =>{
            if(res){
              this.amountValidationConfig = res;
              if(this.amountValidationConfig?.error){
                const validationError = { exchangeRateNotFound: { currency : this.amountValidationConfig.currency } };
                this.form.addFCCValidators(FccGlobalConstant.FT_CURRCODE, Validators.compose([() => validationError]), 0);
                this.form.get(FccGlobalConstant.FT_CURRCODE).updateValueAndValidity();
              } else {
                this.form.get(FccGlobalConstant.FT_CURRCODE).clearValidators();
                this.form.get(FccGlobalConstant.FT_CURRCODE).updateValueAndValidity();
                this.validateMaxAmount();
              }
            }
        });
      }
    }

  onClickFtAmt() {
    this.OnClickAmountFieldHandler(FccGlobalConstant.FT_AMOUNT_FIELD);
  }

  onFocusFtAmt() {
    this.OnClickAmountFieldHandler(FccGlobalConstant.FT_AMOUNT_FIELD);
  }

  checkFTAmt(){
    const amountVal = this.form?.get(FccGlobalConstant.FT_AMOUNT_FIELD).value;
    if(!this.commonService.isnonEMptyString(amountVal)){
      this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).setErrors({ required: true });
      this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).updateValueAndValidity();
    }
    this.form.updateValueAndValidity();
  }
  onKeyupFtAmt(){
    if(this.nonNumericCurrencyValidator){
      this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).setValidators([Validators.pattern(this.commonService.getRegexBasedOnlanguage())]);
      if(!this.commonService.isValidAmountValue(this.form, FccGlobalConstant.FT_AMOUNT_FIELD,
        this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).value, this.iso, this.currencyDecimalplacesZero,
        this.currencyDecimalplacesThree)){
        return;
      }
    }
  }

  onBlurFtAmt() {
    let currCode = null;
    let bankAbbvName = null;
    let amount = null;
    if(this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.FT_CURRCODE).value.label)){
      currCode = this.form.get(FccGlobalConstant.FT_CURRCODE).value.label;
    }
    if(this.nonNumericCurrencyValidator){
      if(!this.commonService.isValidAmountValue(this.form, FccGlobalConstant.FT_AMOUNT_FIELD, 
        this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).value, currCode, this.currencyDecimalplacesZero, 
        this.currencyDecimalplacesThree)){
        return;
      }
      this.form.addFCCValidators(FccGlobalConstant.FT_AMOUNT_FIELD,
       Validators.compose([Validators.required, Validators.pattern(this.commonService.getRegexBasedOnlanguage())]), 0);
       this.checkFTAmt();
    }
    if(this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.FT_ENTITY).value.label)){
      bankAbbvName = this.form.get(FccGlobalConstant.FT_BANK).value?.label;
    }

    if(this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).value)){
      amount = this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).value;
      amount = amount.replace(/,/g,'');
      amount = parseInt(amount).toString();
    }
    if(amount && currCode) {
      this.getCutoffTime(currCode,amount, bankAbbvName);
    }

    this.cashFtService.onBlurAmt(this.form,FccGlobalConstant.FT_AMOUNT_FIELD);
    this.setAmountLengthValidator(FccGlobalConstant.FT_AMOUNT_FIELD);
    this.validateMaxAmount();
  }

  getCutoffTime(currCode, amount, bankAbbvName) {
    const bulkrefId = 'bulkRefId';
    this.cashCommonDataService.getHolidayCutoff(currCode,amount,this.productCode, this.subProductCode,bankAbbvName,
      this.bankDetails.timezone).subscribe((response)=>{
      let cutOffTime;
      if (response && response.time && !this.childProductMode) {
        const timeZone = this.bankDetails.bankTimezone? this.bankDetails.bankTimezone : this.bankDetails.timezone;
        cutOffTime = response.time.split(':')
        .map((item) => item.length == 1 ? FccGlobalConstant.ZERO_STRING+item : item).join(':');
        this.form.get(FccGlobalConstant.FT_NOTE)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
        this.form.get(FccGlobalConstant.FT_NOTE).setValue(`${this.translateService.instant(FccGlobalConstant.FT_NOTE,
        { cutOffTime:`${moment().tz(timeZone).
          format(FccGlobalConstant.DATE_FORMAT_1.toUpperCase())} ${cutOffTime}
          ${ moment().tz(timeZone).format('z') }` })}`);
          if(this.childComponentParams && this.childComponentParams[bulkrefId]){
            this.form.get('fiveSpace01')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
          }
      } else {
        this.form.get(FccGlobalConstant.FT_NOTE)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
        this.form.get(FccGlobalConstant.FT_NOTE).setValue(null);
        // Below code added for MPS-77615 commenting for space issue 
        // if(this.childComponentParams && this.childComponentParams[bulkrefId] && 
        //   this.form.get(FccGlobalConstant.FT_NOTE)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] == false){
        //   this.form.get('fiveSpace01')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
        // }
      }
      this.form.updateValueAndValidity();
    });
  }

  validateMaxAmount(){
    const amt = this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD);
    if(this.amountValidationConfig?.maxAmount && amt.value &&
      this.commonService.removeAmountFormatting(amt.value) > this.amountValidationConfig?.maxAmount){
      const validationError = { pabMaxAmountValidation: { currency : this.amountValidationConfig.currency,
        maxAmount: this.currencyConverterPipe.transform(this.amountValidationConfig.maxAmount.toString(),
        this.amountValidationConfig.currency) } };
      this.form.addFCCValidators(FccGlobalConstant.FT_AMOUNT_FIELD, Validators.compose([() => validationError]), 0);
      this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).updateValueAndValidity();
    }
  }

  resetFields() {
    this.form.get(FccGlobalConstant.FT_TRANSFER_FROM).setValue(null);
    this.form.get(FccGlobalConstant.FT_TRANSFER_TO).setValue(null);
  }


  ngOnDestroy(): void {
    this.recurringService.isRecurrValueLoaded = false;
    if(this.nonNumericCurrencyValidator &&
      this.commonService.isnonEMptyString(this.form?.get(FccGlobalConstant.FT_AMOUNT_FIELD)?.value)){
      this.form?.get(FccGlobalConstant.FT_AMOUNT_FIELD)?.setValidators([Validators.pattern(this.commonService.getRegexBasedOnlanguage())]);
      this.iso = this.commonService.isNonEmptyValue(this.form.get(FccGlobalConstant.FT_CURRCODE).value) &&
      this.commonService.isNonEmptyValue(this.form.get(FccGlobalConstant.FT_CURRCODE).value.currencyCode) ?
      this.form.get(FccGlobalConstant.FT_CURRCODE).value.currencyCode : null;
      if(!this.commonService.isValidAmountValue(this.form, FccGlobalConstant.FT_AMOUNT_FIELD, 
        this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).value, this.iso, 
        this.currencyDecimalplacesZero, 
        this.currencyDecimalplacesThree)){
        return;
      }
    }
    this.recurringService.ValidateNoOfTransactions(this.form);
    this.stateService.setStateSection(FccConstants.FT_INT_GENERAL_DETAILS, this.form);
    if(this.notifyAfterValuesFetched !== null && this.notifyAfterValuesFetched !== undefined){
      this.notifyAfterValuesFetched.unsubscribe();
    }
    if (this.childProductMode) {
      this.commonService.announceMission(this.form?.valid ? FccGlobalConstant.no : FccGlobalConstant.CONFIRMATION_YES);
    }
    if(this.ftNotifySubscription != null && this.ftNotifySubscription != undefined){
      this.ftNotifySubscription.unsubscribe();
     }
     this.commonService.setSubProductCode(null);
     this.resetPhraseSubscription?.unsubscribe();
     this.commonService.setBulkChildProduct(undefined);
  }

  onChangeAmountToUtilise(event){
    this.commonService.amountValidation(this.form, this.form.get(FccGlobalConstant.AMOUNT_TO_UTILISE_CURRENCY+1)?.value);
    this.commonService.onChangeAmountToUtilise.next(event.target.id);
  }

  patchDropdownValues() {
    Object.keys(this.form.controls).forEach(control => {
      if (this.form.get(control) && this.form.get(control)[FccGlobalConstant.PARAMS]
        && this.form.get(control)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS]
          && (this.form.get(control)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS].length > 0)
            && this.form.get(control).value !== FccGlobalConstant.EMPTY_STRING) {
        const valObj = this.dropdownAPIService.getDropDownFilterValueObj(this.form.controls[control]['options'], control, this.form);
        if (valObj) {
          this.form.get(control).patchValue(valObj[`value`]);
        }
      }
    });
  }

  onTemplateValuesFetched(){
    if(this.form.get('ftNotifyBeneficiaryToggle') && this.commonService.isNonEmptyValue(this.form.get('ftNotifyBeneficiaryToggle').value)
      && this.form.get('ftNotifyBeneficiaryToggle').value === 'Y') {
        const event = {
          checked: true
        };
    }
  }

  resetRenderOnlyFields(form, fields){
    fields.forEach(field => {
      this.resetValue(form, field, null);
      form.get(field).markAsUntouched();
      form.get(field).markAsPristine();
      form.get(field).updateValueAndValidity();
    });
  }

  resetCreateForm() {
    if (this.form.get('fetchedTemplate') && this.form.get('fetchedTemplate').value) {
      this.form.get('createFromOptions').setValue('template');
    }
    if (this.form.get('fetchedRefValue') && this.form.get('fetchedRefValue').value) {
      this.form.get('createFromOptions').setValue('ftCopyFrom');
    }
    if ( (!(this.form.get('fetchedTemplate') && this.form.get('fetchedTemplate').value)) &&
     (!(this.form.get('fetchedRefValue') && this.form.get('fetchedRefValue').value))) {
      this.form.get('createFromOptions').setValue('');
    }
  }

  onBlurTemplateName() {
    if (!this.form.get('templateName')[this.params][FccGlobalConstant.READONLY]) {
      const templateName = this.form.get('templateName').value;
      this.form.get('templateName').setValue(templateName.trim());
      this.commonService.isTemplateNameExists(templateName, FccGlobalConstant.PRODUCT_FT).subscribe( res => {
        const jsonContent = res.body as string[];
        const isTemplateIdExists = jsonContent[`isTemplateIdExists`];
        if (isTemplateIdExists && this.templPrevValue !== this.form.get('templateName').value) {
          this.form.get('templateName').setErrors({ duplicateTemplateName: { templateName } });
          this.hideNavigation();
        } else {
          if (this.commonService.isEmptyValue(this.form.get('templateName')?.errors)) {
            this.form.get('templateName').setErrors(null);
          }
          this.commonService.announceMission('no');
        }
      });
    }
  }

  hideNavigation() {
    setTimeout(() => {
      const ele = document.getElementById('next');
      if(ele && this.isCreateFrom && this.commonService.isNonEmptyValue(this.commonService.referenceId)){
        this.commonService.announceMission('no');
      } else if (ele && !this.form.valid) {
        this.commonService.announceMission('yes');
      } else {
        this.hideNavigation();
      }
    }, FccGlobalConstant.LENGTH_500);
  }

  onClickCreateFromOptions(data: any) {
    this.productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
    this.subProductCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.SUB_PRODUCT_CODE);
    this.category = this.commonService.getQueryParametersFromKey(FccGlobalConstant.CATEGORY);
    const params: any = {
      productCode: this.productCode,
      category: this.category,
      sectionName: FccConstants.FT_INT_GENERAL_DETAILS
    }; 
    if(data.value === 'ftCopyFrom') {
      params.value = data.value;
      params.title = 'existingFtIntList';
      params.subProductCode = this.subProductCode;
      params.fieldsArray = ['ftTransferDate', 'ftCurCode', 'ftAmt', ...this.recurringFields];
      this.onClickCreateOptionButton(params);
    } else {
      params.value = data.value;
      params.title = 'FT_TEMPLATE_LISTING';
      params.fieldsArray = ['ftEntityName','ftCurCode','ftAmt','ftTransferDate',...this.recurringFields];
      params.subProductCode = 'SUB';
      params.defaultFilterParams = { sub_product_code : this.subProductCode };
      this.onClickCreateOptionButton(params);
    }
  }

  onClickCreateOptionButton(params) {
    const header = `${this.translateService.instant(params.title)}`;
    const obj = {};
    obj[FccConstants.PRODUCT_CODE] = this.productCode;
    obj[FccGlobalConstant.OPTION] = params.value;
    obj[FccGlobalConstant.SUB_PRODUCT_CODE] = params.subProductCode;
    obj[FccGlobalConstant.BUTTONS] = false;
    obj[FccGlobalConstant.CATEGORY] = this.category;
    obj[FccGlobalConstant.SAVED_LIST] = false;
    obj[FccGlobalConstant.HEADER_DISPLAY] = false;
    obj[FccGlobalConstant.DOWNLOAD_ICON_ENABLED] = false;
    obj[FccGlobalConstant.DEFAULT_CRITERIA] = params.defaultFilterParams;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    this.resolverService.getSearchData(header, obj);
    this.form.get('createFromOptions').setValue('');
    this.ftCashResonse = this.searchLayoutService.searchLayoutDataSubject.subscribe((response) => {
      if (response !== null) {
        this.resetFieldsForCopyFromTemplate();
        this.searchLayoutService.searchLayoutDataSubject.next(null);
        this.isCreateFrom = true;
        if(params.value === 'ftCopyFrom') {
          const prodCode = (response.responseData.TNX_ID !== undefined && response.responseData.TNX_ID !== null
            && response.responseData.TNX_ID !== FccGlobalConstant.EMPTY_STRING ) ?
            FccGlobalConstant.PRODUCT_FT : undefined;
          const eventIdToPass = (response.responseData.TNX_ID !== undefined && response.responseData.TNX_ID !== null
            && response.responseData.TNX_ID !== FccGlobalConstant.EMPTY_STRING ) ?
            response.responseData.TNX_ID : response.responseData.REF_ID;
            params.prodCode = prodCode;
            params.isTemplate = false;
            this.ftCommonService.mapFormValues(params, eventIdToPass, response, this.form);
        } else {
          params.prodCode = FccGlobalConstant.PRODUCT_FT;
          params.subProductCode = response.responseData.SUB_PRODUCT_CODE;
          params.isTemplate = true;
          const templateID = response.responseData.TEMPLATE_ID;
          this.ftCommonService.mapFormValues(params, templateID, response, this.form);
        }
      }
    });
  }

  resetFieldsForCopyFromTemplate(): void {
    if(this.ftCashResonse) {
      this.ftCashResonse.unsubscribe();
    }
    this.productStateService.clearState();
    this.formModelService.getFormModel(FccGlobalConstant.PRODUCT_FT).subscribe(modelJson => {
      this.productStateService.initializeProductModel(modelJson);
      this.productStateService.initializeState(FccGlobalConstant.PRODUCT_FT);
      this.productStateService.populateAllEmptySectionsInState();
      this.form = this.stateService.getSectionData(FccGlobalConstant.FT_INT_GENERAL_DETAILS);
      this.form.get('createFromOptions')[this.params]['rendered'] = true;
      this.form.get('referenceSelected')[this.params]['rendered'] = false;
      this.form.get('fetchedRefValue')[this.params]['rendered'] = false;
      this.form.get('removeLabel')[this.params]['rendered'] = false;
      this.form.get('fetchedRefValue').setValue('');
      this.form.get('customerReference').setValue('');
      this.form.get('createFromOptions').setValue('');
      this.form.get('attachmentDetailsButton')[this.params][FccGlobalConstant.RENDERED] = this.isAttachmentVisible;
    });
    this.currency = [];
    this.initializeFormGroup();
    this.recurringService.initialize(this.form,this.productCode,this.subProductCode,"ftRecurringTransferToggle");
  }

  onKeyupRemoveLabelTemplate(event) {
    if (event.keyCode === FccGlobalConstant.LENGTH_13){
      this.templateKey = FccGlobalConstant.TEMPLATEFROM_KEY;
      this.onClickRemoveLabelTemplate();
    }
  }

  onKeyupRemoveLabel(event) {
    if (event.keyCode === FccGlobalConstant.LENGTH_13){
      this.onClickRemoveLabel();
    }
  }

  onClickRemoveLabel() {
    this.commonService.setParentReference(null);
    const dir = localStorage.getItem('langDir');
    const obj = {};
    const locaKey = 'locaKey';
    if (this.templateKey) {
      obj[locaKey] = this.templateKey;
      obj['headerField'] = `${this.translateService.instant('removeSelectedTemplate')}`;
    } else {
      obj[locaKey] = FccGlobalConstant.COPYFROM_FT_KEY;
      obj['headerField'] = `${this.translateService.instant('removeSelectedTransaction')}`;
    }
    const dialogRef = this.dialogService.open(ConfirmationDialogComponent, {
      data: obj,
      header: obj['headerField'],
      width: '35em',
      styleClass: 'fileUploadClass',
      style: { direction: dir }
    });
    dialogRef.onClose.subscribe((result: any) => {
      if (result.toLowerCase() === 'yes') {
        this.isCreateFrom = false;
        if (this.templateKey) {
          this.resetRemoveLabelTemplate();
        } else {
          this.resetFieldsForCopyFromTemplate();
        }
      }
      this.templateKey = null;
    });
  }

  resetRemoveLabelTemplate() {
    if(this.templateResponse){
      this.templateResponse.unsubscribe();
    }
    this.form.get('createFromOptions').setValue('');
    this.productStateService.clearState();
    this.formModelService.getFormModel(FccGlobalConstant.PRODUCT_FT).subscribe(modelJson => {
      this.productStateService.initializeProductModel(modelJson);
      this.productStateService.initializeState(FccGlobalConstant.PRODUCT_FT);
      this.productStateService.populateAllEmptySectionsInState();

      this.form = this.stateService.getSectionData(FccGlobalConstant.FT_INT_GENERAL_DETAILS);
      this.form.get('createFromOptions')[this.params]['rendered'] = true;
      this.form.get('templateSelection')[this.params][FccGlobalConstant.RENDERED] = false;
      this.form.get('removeLabel')[this.params]['rendered'] = false;
      this.form.get('fetchedTemplate')[this.params][FccGlobalConstant.RENDERED] = false;
      this.form.get('removeLabelTemplate')[this.params][FccGlobalConstant.RENDERED] = false;
      this.form.get('fetchedTemplate').setValue('');
      this.form.get('customerReference').setValue('');
      this.form.get('createFromOptions').setValue('');
      this.form.get('attachmentDetailsButton')[this.params][FccGlobalConstant.RENDERED] = this.isAttachmentVisible;
    });
    this.initializeFormGroup();
    this.recurringService.initialize(this.form,this.productCode,this.subProductCode,"ftRecurringTransferToggle");
   }

   onClickRemoveLabelTemplate() {
    this.templateKey = FccGlobalConstant.TEMPLATEFROM_KEY;
    this.onClickRemoveLabel();
  }

  onClickRecurringrecuronOptions(){
    const date = new Date(this.form.get('recurringftStartDate').value);
    const exactDate = date.getDate();
    this.recurringService.openConfirmationPopup(this.form, exactDate);
    const endDate = this.recurringService.calculateRecurringEndDate(
      this.form.get('recurringftStartDate').value, this.form.get('recurringftFrequency').value.value,
    this.form.get('recurringftNoOfTransactions').value, 
    this.form.get('recurringrecuronOptions').value);
    this.form.get('recurringftEndDate').setValue(endDate);
  }
  onClickRecurringftEndDate(){
    const count = this.recurringService.checkStartDateNfrequency(this.form);
    this.recurringService.recurrEndDateSelectedVal = this.form.get('recurringftEndDate').value;
    if(count > 0){
      this.form.get('recurringftEndDate').setValue(null);
      return;
    }
    this.recurringService.validateStartDate(this.form,'recurringftEndDate');
    this.onBlurRecurringftEndDate();
    
  }
  onBlurRecurringftEndDate() {
    const recurrOnOptValue = this.form.get('recurringrecuronOptions').value;
    this.recurringService.validateRecurrEndDate(this.form, this.form.get('recurringftStartDate').value, 
    this.form.get('recurringftEndDate').value, 'recurringftEndDate');
    const noOfTransactions = this.recurringService
      .calculateRecurringNoOfTransfers(this.form.get('recurringftStartDate').value, this.form.get('recurringftEndDate').value,
        this.form.get('recurringftFrequency').value.value, recurrOnOptValue === '01');
    this.form.get('recurringftNoOfTransactions').setValue(noOfTransactions);
      this.onBlurRecurringftNoOfTransactions();
  }

  onClickPhraseIcon(_event, key) {
    this.phrasesService.getPhrasesDetails(this.form, FccGlobalConstant.PRODUCT_FT, key, '', true);
  }

  onClickBrowseButton(){
    this.attachmentDetailsService.onBrowseButtonClick.next(true);
  }

  async onAutoUploadHandler(event, uploader){
    const uploadData = {
      event : event,
      uploader : uploader
    };
    this.attachmentDetailsService.onAutoUploadHandler.next(uploadData);
  }

  onClickDownloadIcon(event, key, index){
    const downloadData = {
      event : event,
      key : key,
      index : index
    };
    this.attachmentDetailsService.onDownloadIconClick.next(downloadData);
  }

  onClickTrashIcon(event, key, index){
    const data = {
      event : event,
      key : key,
      index : index
    };
    this.attachmentDetailsService.onTrashIconClick.next(data);
  }

  onClickAttachmentDetailsButton(){
    this.commonService.setRemoveChildAttachmentsFlag(false);
    if(!this.childProductMode && this.commonService.isnonEMptyString(this.commonService.referenceId)){
      this.showAttachmentFields(true);
    } else if(this.childProductMode && this.commonService.isnonEMptyString(this.childComponentParams.childrefId)){
      this.showAttachmentFields(true);
    } else {
      if(this.childProductMode){
        this.commonService.triggerChildSaveData.next(true);
      } else {
        this.commonService.triggerSaveData.next(true);
      }
      this.commonService.savedResponse$.subscribe(response => {
        if(this.commonService.isnonEMptyString(response.body.ref_id)){
          this.showAttachmentFields(true);
          this.form.get('attachmentDetailsButton')[this.params][FccGlobalConstant.RENDERED] = false;
          this.form.get('attachmentDetailsButton').setErrors(null);
          this.form.updateValueAndValidity();
        }
      });
      this.commonService.errorResponse$.subscribe(response => {
        if(response && !this.childProductMode){
          this.form.get('attachmentDetailsButton').markAsTouched();
          this.form.get('attachmentDetailsButton').setErrors({ GenericSaveError : true });
          this.form.updateValueAndValidity();
        }
      });
    }
    this.form.get('attachmentDetailsButton')[FccGlobalConstant.PARAMS]['clicked'] = true;
  }

  showAttachmentFields(showAttachmentSection){
    this.form.get('attachmentDetailsButton')[this.params][FccGlobalConstant.RENDERED] = false;
    this.form.get('attachmentDetailsButton').setErrors(null);
    this.attachmentFields.forEach(ele => {
      this.form.get(ele)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = showAttachmentSection;
    });
    this.form.updateValueAndValidity();
  }

  onBlurAmountToUtilise1(){
    if(!this.form.get(FccGlobalConstant.FX_AMOUNT_TO_UTILISE_FIELD).value) {
      this.form.get(FccGlobalConstant.FX_AMOUNT_TO_UTILISE_FIELD).clearValidators();
      this.form.get(FccGlobalConstant.FX_AMOUNT_TO_UTILISE_FIELD).setErrors({ required: true });
      this.form.get(FccGlobalConstant.FX_AMOUNT_TO_UTILISE_FIELD).markAsDirty();
      this.form.get(FccGlobalConstant.FX_AMOUNT_TO_UTILISE_FIELD).markAsTouched();
    }
  }

}

