import { FccConstants } from '../../../../../../common/core/fcc-constants';
import { DomProductComponent } from '../dom-product/dom-product.component';
import { Component, EventEmitter, OnInit, Output, OnDestroy, AfterViewInit, Input, AfterViewChecked, Renderer2 } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, SelectItem } from 'primeng';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import moment from 'moment';
import { CommonService } from '../../../../../../common/services/common.service';
import { ListDefService } from '../../../../../../common/services/listdef.service';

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
import {
  ConfirmationDialogComponent
} from '../../../../../../../app/corporate/trade/lc/initiation/component/confirmation-dialog/confirmation-dialog.component';
import { FTCommonService } from '../../services/ft-common.service';
import { AccountLookupService } from '../../../../../../common/services/accounts-lookup.service';
import { PhrasesService } from './../../../../../../common/services/phrases.service';
import { Subscription } from 'rxjs';
import { AttachmentDetailsService } from '../../../../../cash/common/attachment-details.service';

@Component({
  selector: 'app-dom-general-detail',
  templateUrl: './dom-general-detail.component.html',
  styleUrls: ['./dom-general-detail.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: DomGeneralDetailComponent }]
})
export class DomGeneralDetailComponent extends DomProductComponent implements OnInit, OnDestroy , AfterViewInit, AfterViewChecked {

  @Output() messageToEmit = new EventEmitter<string>();
  form: FCCFormGroup;
  module = `${this.translateService.instant('domGeneralDetails')}`;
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
  category: any;
  resetFieldsForTemplate = ['ftCurCode','ftAmt','ftTransferDate'];
  recurringFields = ['recurringftFrequency','recurringftStartDate','recurringftEndDate','recurringftNoOfTransactions'];
  beneFields = ['ftBeneficiaryName', 'ftBeneficiaryCurCode', 'ftBeneficiaryAccount',
  'ftBankBranchCode','ftbankName','ftbranchName'];
  beneDefaultEmailId: any;
  notifyBeneMaxEmailCount: any;
  bankCode: string = '';
  branchCode: string = '';
  isCreateFrom = false;
  ftCashResonse: Subscription;
  templateResponse: any;
  templateKey: string;
  templPrevValue : string;
  notifyAfterValuesFetched : Subscription;
  notifySubscription : Subscription;
  resetPhraseSubscription: Subscription;
  attachmentFields = ['attachmentDetailsLabel','attachmentDetails','fileMaxLimits','fileExtnText','fileUploadDragDrop','browseButton'];
  isAttachmentVisible = false;
  public templateRenderFieldMap = new Map([
    ['templateName', true],
    ['templateDescription', true],
    ['createFrom', false],
    ['createFromOptions', false]
  ]);
  constructor(protected commonService: CommonService, protected leftSectionService: LeftSectionService,
    protected holidayCalendarService: HolidayCalendarService, protected ftCommonService:FTCommonService,
    protected router: Router, protected translateService: TranslateService,
    protected listService: ListDefService,
    protected prevNextService: PrevNextService, 
    protected utilityService: UtilityService, protected saveDraftService: SaveDraftService,
    protected searchLayoutService: SearchLayoutService,
    protected formModelService: FormModelService, protected formControlService: FormControlService,
    protected stateService: ProductStateService, protected route: ActivatedRoute,
    protected eventEmitterService: EventEmitterService, protected transactionDetailService: TransactionDetailService,
    protected dialogService: DialogService, protected phrasesService: PhrasesService,
    protected translate: TranslateService, 
    protected attachmentDetailsService : AttachmentDetailsService,
    public fccGlobalConstantService: FccGlobalConstantService, protected productMappingService: ProductMappingService,
    protected fileList: FilelistService, protected dialogRef: DynamicDialogRef,
    protected confirmationService: ConfirmationService, protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe,
    protected resolverService: ResolverService, protected fileListSvc: FilelistService,
    protected currencyConverterPipe: CurrencyConverterPipe,
    protected ftTptProductService: FtTptProductService,
    protected multiBankService: MultiBankService,
    protected corporateCommonService: CorporateCommonService,
    protected dropdownAPIService: DropDownAPIService,
    protected taskService: FccTaskService, protected sessionValidation: SessionValidateService,
    protected dashboardService: DashboardService, protected cashCommonDataService: CashCommonDataService,
    protected recurringService: RecurringTransferService,
    public datepipe: DatePipe, protected cashFtService: FtCashProductService,
    protected accountLookupService: AccountLookupService,
    protected renderer: Renderer2) {
super(eventEmitterService, stateService, commonService, translateService, confirmationService, customCommasInCurrenciesPipe,
searchLayoutService, utilityService, resolverService, fileList, dialogRef, currencyConverterPipe, ftTptProductService);
}
  ngAfterViewInit(): void {
    // Add copy from and template selection logic over here in edit mode.
    if (this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE) === FccGlobalConstant.DRAFT_OPTION) {
      this.form.get(FccGlobalConstant.FT_TRANSFER_DATE).markAsDirty();
      this.form.get(FccGlobalConstant.FT_TRANSFER_DATE).markAsTouched();
    }  
    if (this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION) === FccGlobalConstant.TEMPLATE) {
      this.form.get(FccGlobalConstant.FT_TRANSFER_DATE)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
      this.form.get(FccGlobalConstant.FT_TRANSFER_DATE)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.ftCommonService.setTemplateRemarksCount(this.form);
    }
    if(this.commonService.isNonEmptyValue(this.form.get('ftAmt').value)) {
      this.onBlurFtAmt();
    }
    const amountField = this.form?.get(FccGlobalConstant.FT_AMOUNT_FIELD);
    if (amountField?.errors?.maxlength) {
      amountField.setErrors(null);
    }
    const amountToUtiliseField = this.form?.get(FccGlobalConstant.FX_AMOUNT_TO_UTILISE_FIELD);
    if (amountToUtiliseField?.errors?.maxlength) {
      amountToUtiliseField.setErrors(null);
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
    if (this.mode === FccGlobalConstant.DRAFT_OPTION &&
      this.form.get('ftNotifyBeneficiaryEmailOptions')?.value === 'email_alternative') {
      const emailAddresses = this.form.get('ftEmailAddressChips')?.value?.split(';') || [];
      this.setEmailAddresses(emailAddresses);
      this.form.get('ftEmailAddressChips').updateValueAndValidity();
    }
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
    if(this.form.get(FccGlobalConstant.TEMPLATE_DESC) && 
        this.commonService.isNonEmptyValue(this.form.get(FccGlobalConstant.TEMPLATE_DESC).value)) {
        this.form.get(FccGlobalConstant.TEMPLATE_DESC)[FccGlobalConstant.PARAMS]['enteredCharCount'] = 
        this.form.get(FccGlobalConstant.TEMPLATE_DESC).value.length;
      }

    this.notifyAfterValuesFetched = this.ftCommonService.notifyAfterValuesFetched.subscribe(data => {
      if(this.form.get(FccGlobalConstant.FT_TRNSACTION_REMARKS) && 
        this.commonService.isNonEmptyValue(this.form.get(FccGlobalConstant.FT_TRNSACTION_REMARKS).value)) {
        this.form.get(FccGlobalConstant.FT_TRNSACTION_REMARKS)[FccGlobalConstant.PARAMS]['enteredCharCount'] = 
        this.form.get(FccGlobalConstant.FT_TRNSACTION_REMARKS).value.length;
      }
      if(data === FccGlobalConstant.TEMPLATE || data === FccGlobalConstant.COPY_FROM){
        if(this.form.get('ftbankName') && this.commonService.isNonEmptyValue(this.form.get('ftbankName').value)) {
          this.form.get('ftbankName')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
          this.form.get('ftBankBranchCode')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = true;
          this.form.get('ftBankBranchCode')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = 'readonly-input';
          this.form.get('ftBankBranchCodeLookUpIcon')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
          this.form.get('ftbranchName')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
        }
        this.onTemplateValuesFetched();
        
      }
      if(!this.childProductMode){
        this.form.get('ftRecurringTransferToggle')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
        this.recurringService.recurringftFrequency(this.form);
        this.onClickFtRecurringTransferToggle({ checked: this.form.get('ftRecurringTransferToggle').value === FccGlobalConstant.CODE_Y });
        this.ftCommonService.checkNotifyBeneSection(this.form,this.notifyBeneMaxEmailCount);
        this.ftCommonService.checkIfBenePAB(this.form);
        this.form.updateValueAndValidity();
        }
    });

    this.notifySubscription = this.taskService.notifyTaskAfterSaveTnx$.subscribe(data => {
      if(data) {
        if (this.form && this.commonService.isNonEmptyField(FccGlobalConstant.REMOVE_LABEL, this.form)) {
          this.form.get(FccGlobalConstant.REMOVE_LABEL)[this.params][FccGlobalConstant.RENDERED] = false;
        }
        if(this.form && this.commonService.isNonEmptyField(FccGlobalConstant.REMOVE_LABEL_TEMPLATE, this.form)) {
          this.form.get(FccGlobalConstant.REMOVE_LABEL_TEMPLATE)[this.params][FccGlobalConstant.RENDERED] = false;
        }
      }
    });
    
    this.resetPhraseSubscription = this.commonService.resetPhraseErrors.subscribe(data => {
      if (data) {
        delete this.form?.controls?.ftTransactionRemarks?.errors?.rowCountMoreThanAllowed;
        this.form.updateValueAndValidity();
      }
    });

    this.commonService.beneDefaultEmailId.subscribe((value) => {
      this.beneDefaultEmailId = value;
      this.form.get('maxEmailMsg')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      if (this.form.get('ftNotifyBeneficiaryToggle').value === 'Y') {
        this.onClickFtNotifyBeneficiaryToggle(null, true);
      }
    });

    if(!this.childProductMode && this.mode === FccGlobalConstant.DRAFT_OPTION){
      this.form.get('attachmentDetailsButton')[this.params][FccGlobalConstant.RENDERED] = false;
      if(this.isAttachmentVisible){
        this.onClickAttachmentDetailsButton();
      }
    }

    
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.beneregex = response.beneValidationAccNoRegex;
        this.beneIdValidationRegex = response.beneNameValidationRegex;
        this.nonNumericCurrencyValidator = response.nonNumericCurrencyValidator;
        this.currencyDecimalplacesThree = response.currencyDecimalplacesThree;
        this.currencyDecimalplacesZero = response.currencyDecimalplacesZero;
        this.notifyBeneMaxEmailCount = response.notifyBeneMaxEmailCount;
        this.isAttachmentVisible = response.isCashAttachmentVisible;
        this.form.get(FccGlobalConstant.FT_BENE_EMAIL_TEXT)[this.params][FccGlobalConstant.LABEL] = 
        `${this.translate.instant(FccGlobalConstant.FT_BENE_EMAIL_TEXT,
          { maxEmailCount: this.notifyBeneMaxEmailCount })}`;
        const opts = this.form.get(FccGlobalConstant.FT_BENE_EMAIL)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS];
        if (opts?.length === this.notifyBeneMaxEmailCount) {
          this.form.get(FccGlobalConstant.MAX_EMAIL_MSG)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= true;
          this.form.get(FccGlobalConstant.FT_BENE_EMAIL_TEXT)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
          this.form.get(FccGlobalConstant.FT_BENE_EMAIL_ADDRESS_ADD_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
        }
      }
    });

    // this.resetBeneFields(this.beneFields);
  }


  /**
   * Processing specific for FT opened in Bulk Mode
   */
  handlePaymentInBulkMode(): void {
    this.productCode = this.childComponentParams[FccGlobalConstant.BULK_CHILD_PRODUCT_CODE];
    this.subProductCode = this.childComponentParams[FccGlobalConstant.BULK_CHILD_SUBPRODUCT_CODE];
    this.mode = this.childComponentParams[FccGlobalConstant.MODE];
    this.commonService.setBulkChildProduct(this.productCode);
    const sectionName = FccConstants.FT_DOM_GENERAL_DETAILS;
    this.form = this.stateService.getSectionData(sectionName, undefined, false,
                EnumMapping.stateTypeEnum.CHILDPRODUCTSTATE, true);

    if(this.childComponentParams && !this.childComponentParams.childtnxId) {
      this.form.reset();
      this.form.get('foreignExchangeRates').setValue('01');
      this.form.updateValueAndValidity();
    }

    if (this.childComponentParams && this.childComponentParams['bulkGeneralDetails']) {
      this.form.get('applicantActPAB').setValue(this.childComponentParams['bulkGeneralDetails']['applicantActPAB']);
    }
    
    this.initializeFormGroup();
    if(this.mode === FccGlobalConstant.INITIATE || this.mode === FccGlobalConstant.DRAFT_OPTION){
      this.updateBulkFieldsForPayment(this.childComponentParams);
      this.form.get('ftRecurringTransferToggle').setValue('N');
    }
    this.form.updateValueAndValidity();
    this.barLength = this.leftSectionService.progressBarPerIncrease(FccConstants.FT_DOM_GENERAL_DETAILS);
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
    this.setBankBranchCodeValues();
    this.setBeneNotifyEmailOption();
    const mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    if(mode === 'view'){
      this.onClickFtRecurringTransferToggle('');
      this.onClickRecurringftFrequency('');
    } else if (mode === FccGlobalConstant.DRAFT_OPTION) {
      this.dateError = this.form.get(FccGlobalConstant.FT_TRANSFER_DATE).errors;
    }
    const childComponentmode = this.childComponentParams[FccGlobalConstant.MODE];
    if(childComponentmode === FccGlobalConstant.DRAFT_OPTION){
      this.commonService.valueChangeHandler(this.form);
    }
    
    this.resetFormFieldValidators(this.recurringFields);
    if(this.childComponentParams && this.childComponentParams.status && 
      (this.childComponentParams.status == this.translateService.instant('N004_07'))) {
      this.form.get('ftBeneWarning')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
      this.form.get('ftBeneWarning')[FccGlobalConstant.PARAMS]['message'] = 
      this.translateService.instant(FccGlobalConstant.BENE_WARNING);
      this.form.get(FccGlobalConstant.FT_BENE_NAME)['params']['shortDescription'] = '';
      this.form.get(FccGlobalConstant.FT_BENE_NAME)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = '';
      this.form.get(FccGlobalConstant.FT_BENE_ACC)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = '';
      this.toggleControls(this.form,[FccGlobalConstant.FT_BANK_NAME,FccGlobalConstant.FT_BRANCH_NAME],false);
      this.resetBeneFields(this.beneFields);
    }

    if (this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION) === 'TEMPLATE') {
      this.form.get(FccGlobalConstant.TEMPLATE_NAME)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.form.get(FccGlobalConstant.TEMPLATE_DESC)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    }

    this.cashCommonDataService.setReadOnlyBasedOnPAB(this.form);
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

  setBankBranchCodeValues() {
    if(this.form.get(FccGlobalConstant.FT_BANK_NAME) && 
    this.commonService.isNonEmptyValue(this.form.get(FccGlobalConstant.FT_BANK_NAME).value)) {
      this.toggleControls(this.form,[FccGlobalConstant.FT_BANK_NAME,FccGlobalConstant.FT_BANK_BRANCH_CODE,
        FccGlobalConstant.FT_BRANCH_NAME],true);
      if(this.form.get('applicantActPAB').value === 'Y'){
        this.setReadOnly(this.form , FccGlobalConstant.FT_BANK_BRANCH_CODE, true);
        this.toggleControl(this.form,FccGlobalConstant.FT_BANK_BRANCH_CODE_LOOKUP_ICON,false);
        this.setReadonlyClass(this.form,[FccGlobalConstant.FT_BANK_BRANCH_CODE],FccGlobalConstant.READONLY_INPUT_CLASS);
      }else{
        this.setReadOnly(this.form , FccGlobalConstant.FT_BANK_BRANCH_CODE, false);
        this.toggleControl(this.form,FccGlobalConstant.FT_BANK_BRANCH_CODE_LOOKUP_ICON,true);
        this.setReadonlyClass(this.form,[FccGlobalConstant.FT_BANK_BRANCH_CODE],'');
      }
      this.form.get(FccGlobalConstant.FT_BANK_BRANCH_CODE).
        setValue(`${this.form.get(FccGlobalConstant.FT_BANK_CODE).value}/${this.form.get(FccGlobalConstant.FT_BRANCH_CODE).value}`);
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
    const sectionName = FccConstants.FT_DOM_GENERAL_DETAILS;
    this.form = this.stateService.getSectionData(sectionName);
    this.initializeFormGroup();
    if (this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION) !== FccGlobalConstant.TEMPLATE) {
      this.recurringService.initialize(this.form,this.productCode,this.subProductCode,
        FccGlobalConstant.FT_RECURRING_TRANSFER_TOGGLE);
      this.form = this.recurringService.recurringftFrequency(this.form);
    }
    this.form.updateValueAndValidity();
    this.barLength = this.leftSectionService.progressBarPerIncrease(FccConstants.FT_DOM_GENERAL_DETAILS);
    this.recurringService.ValidateNoOfTransactions(this.form);
    this.recurringService.getstartDateForRecurring(this.form,this.productCode,this.subProductCode);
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
      this.templateRenderFieldMap, new Map(), new Map());
   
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
      if(this.form.get('applicantActPAB').value === 'Y'){
        this.form.get('ftBankBranchCode')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = true;
        this.form.get('ftBankBranchCode')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = 'readonly-input';
        this.form.get('ftBankBranchCodeLookUpIcon')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      }
      if(this.form.get('ftBankCode').value && this.form.get('ftBranchCode').value){
        this.form.get('ftbankName')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
        this.form.get('ftbranchName')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
      }
      for(const field of this.beneFields){
        this.form.get(field).markAsTouched();
      }
      
    }
    this.cashCommonDataService.setReadOnlyBasedOnPAB(this.form);
  }

  onClickFtBeneficiaryLookUpIcon(_event: any) {
    if (this.commonService.isEmptyValue(this.form.get(FccGlobalConstant.FT_TRANSFER_FROM).value)) {
      this.form.get(FccGlobalConstant.FT_BENE_NAME).clearValidators();
      this.form.get(FccGlobalConstant.FT_BENE_NAME).setErrors({ invalidBeneNameField: true });
      this.form.get(FccGlobalConstant.FT_BENE_NAME).markAsDirty();
      this.form.get(FccGlobalConstant.FT_BENE_NAME).markAsTouched();
    } else {
      this.form.get(FccGlobalConstant.FT_BENE_NAME).setErrors(null);
      this.form.get(FccGlobalConstant.FT_BENE_NAME).updateValueAndValidity();
      this.cashCommonDataService.getTranserToLookup(this.form, this.childProductMode);
      if (this.form.get('ftBeneActPab').value === 'Y') {
        this.form.get(FccGlobalConstant.FT_BENE_NAME)['params']['shortDescription']
          = `${this.translateService.instant(FccGlobalConstant.FT_PAB_MESSAGE)}`;
      }
      this.form.get('applicantActPAB').setValue(this.form.get('ftBeneActPab').value);
    }
  }

  onKeyupFtBankBranchCodeLookUpIcon() {
    this.onClickFtBankBranchCodeLookUpIcon();
  }

  onClickFtBankBranchCodeLookUpIcon() {
    this.cashCommonDataService.bankBranchLookup(this.form,this.childProductMode);
  }

  onKeyupFtBankBranchCode($event) {
    if($event.target.value && $event.target.value.trim() 
        && $event.target.value.length == 4 && $event.keyCode == 8) {
      this.form.get('ftBankBranchCode').
          setValue(`${$event.target.value.substr(0,3)}`);
    } else if($event.target.value && $event.target.value.trim() && $event.target.value.length == 4) {
      this.form.get('ftBankBranchCode').
          setValue(`${$event.target.value}/`);
    }
  }

  onBlurFtBankBranchCode($event) {
    let bankCode;
    let branch;
    let value = $event.target.value.replace(' ', '');
    value = value.split('/');
    if(value.length && value.length == 2) {
      bankCode = value[0];
      branch = value[1];
    }
    const listdefName = 'core/listdef/customer/MC/bankBranchCode';
    const filterValues = {
      bank_code: bankCode,
      branch,
      action: FccGlobalConstant.STATIC_DATA_ACTION,
      internal: "N",
      branchindicators: FccGlobalConstant.EMPTY_STRING,
    };
    if(bankCode && bankCode.length && branch && branch.length) {
      this.listService.getTableData(listdefName, JSON.stringify(filterValues), '', false).subscribe((data) => {
        if(data && data.rowDetails && data.rowDetails.length) {
          const response = JSON.parse(data.rowDetails[0].index[0].value).fieldValuePassbackParameters;
          this.form.get('ftbankName')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
          this.form.get('ftbankName').setValue(response[FccGlobalConstant.BANK_NAME]);
          this.form.get('ftbranchName')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
          this.form.get('ftbranchName').setValue(response['NAME']);
          this.form.get('ftBankCode').setValue(response['BANK_CODE']);
          this.form.get('ftBranchCode').setValue(response['BRANCH']);

        } else {
          this.form.get('ftbankName')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
          this.form.get('ftbankName').setValue(null);
          this.form.get('ftbranchName')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
          this.form.get('ftbranchName').setValue(null);
        }
      });
    }
    this.validateBankBranchCode();
  }
  validateBankBranchCode() {
    const val = this.form.get('ftBankBranchCode').value;
    const regex = new RegExp(FccGlobalConstant.BANK_CODE_BRANCH_REGEX);
    if (!regex.test(val)) {
      this.form.get('ftBankBranchCode').setErrors({ invalidBranchCode: true });
      this.form.get('ftBankBranchCode').markAsDirty();
      this.form.get('ftBankBranchCode').markAsTouched();
    } else {
      if (this.commonService.isEmptyValue(this.form.get('ftbankName').value)) {
        this.form.get('ftBankBranchCode').setErrors({ invalidBankCode: true });
        this.form.get('ftBankBranchCode').markAsDirty();
        this.form.get('ftBankBranchCode').markAsTouched();
      } else {
        this.form.get('ftBankBranchCode').setErrors(null);
        this.form.get('ftBankBranchCode').updateValueAndValidity();
      }
    }
  }

  onClickFtNotifyBeneficiaryToggle(event?: any, checked?: any) {
    const opts = this.form.get('ftEmailAddressChips')[FccGlobalConstant.PARAMS]['options'];
    if (this.commonService.isEmptyValue(this.form.get('ftNotifyBeneficiaryEmailOptions').value)) {
      this.form.get('ftNotifyBeneficiaryEmailOptions').setValue('default_email');
      this.form.updateValueAndValidity();
    }

    if (opts?.length === this.notifyBeneMaxEmailCount) {
      this.form.get('maxEmailMsg')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= true;
      this.form.get('ftEmailAddressText')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
      this.form.get('ftEmailAddressAddButton')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
    }

    if (event?.checked === false && (!this.commonService.isEmptyValue(this.form.get('ftEmailAddressText').value) ||
     opts?.length > 0) && this.form.get('ftNotifyBeneficiaryEmailOptions').value === 'email_alternative') {
      this.onClickFtNotifyBeneficiaryEmailOptions(null, true);
    } else {

    const children = [
      'ftNotifyBeneficiaryEmailOptions',
      'ftEmailAddressText',
      'ftEmailAddressAddButton',
      'ftEmailAddressChips'
    ];    
    if(event?.checked || checked) {
      if (this.commonService.isnonEMptyString(this.beneDefaultEmailId) && 
      this.commonService.isEmptyValue(this.form.get('ftEmailAddressText').value) && opts?.length === 0) {
        this.form.get('ftEmailAddressTextView').setValue(this.beneDefaultEmailId);
        this.form.get('ftNotifyBeneficiaryEmailOptions').setValue('default_email');
      } else {
        this.form.get('ftNotifyBeneficiaryEmailOptions').setValue('email_alternative');
      }

      if(this.commonService.isEmptyValue(this.beneDefaultEmailId)) {
        this.form.get('ftNotifyBeneficiaryEmailOptions')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = true;
      } else {
        this.form.get('ftNotifyBeneficiaryEmailOptions')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
      }

      if (this.form.get('ftNotifyBeneficiaryEmailOptions').value === 'default_email') {
        this.form.get('ftEmailAddressTextView')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= true;
        this.form.get('ftEmailAddressText')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
        this.form.get('ftNotifyBeneficiaryEmailOptions')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= true;
        this.form.get('ftEmailAddressAddButton')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
        this.form.get('ftEmailAddressChips')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
        this.form.get('ftEmailAddressTextDummy').setValue(this.beneDefaultEmailId);
        this.patchFieldParameters(this.form.get('ftEmailAddressChips'), { options: [] });
      } else {
        this.form.get('ftEmailAddressTextView')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
        children.forEach((key) => {
          this.form.get(key)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= true;
          this.form.get(key).updateValueAndValidity();
        });
      }
    } else {
      this.form.get('ftEmailAddressTextView')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
      children.forEach((key) => {
        this.form.get(key)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
        this.form.get(key).updateValueAndValidity();
      });
    }
  }
    this.form.updateValueAndValidity();
  }

  onClickFtNotifyBeneficiaryEmailOptions(event?: any,ftToggle?: any){
    const keys = ['ftEmailAddressAddButton', 'ftEmailAddressChips'];
    //this.patchFieldParameters(this.form.get('ftEmailAddressChips'), { options: [] });
    const opts = this.form.get('ftEmailAddressChips')[FccGlobalConstant.PARAMS]['options'];
    if(!this.commonService.isnonEMptyString(this.beneDefaultEmailId) && !ftToggle) {
      const dialogRef = this.dialogService.open(ConfirmationDialogComponent, {
        header: `${this.translateService.instant('errorTitle')}`,
        width: '40em',
        styleClass: 'fileUploadClass',
        style: { direction: localStorage.getItem('langDir') },
        modal: true,
        closeOnEscape: true,
        data: { 
          locaKey: `${this.translateService.instant('noDefaultEmailErrMsg')}`, 
          showCancelButton: false,
          showYesButton: false,
          showNoButton: false,
          showOkButtonPrimary: true
         },
        baseZIndex: 9999,
        autoZIndex: true
      });

      dialogRef.onDestroy.subscribe((result: any) => {
        this.form.get('ftNotifyBeneficiaryEmailOptions').setValue('email_alternative');
        this.form.updateValueAndValidity();
      });
      
    } else if (opts?.length > 0 || (this.form.get('ftNotifyBeneficiaryEmailOptions').value ==='default_email' &&
      this.commonService.isnonEMptyString(this.form.get('ftEmailAddressText').value)) || ftToggle) {
      const headerField = `${this.translate.instant('confirmation')}`;
      const message = `${this.translate.instant('notifyBeneEmailConfimartionMsg')}`;
      let confirmResult = false;
      const dir = localStorage.getItem('langDir');
      const dialogRef = this.dialogService.open(ConfirmationDialogComponent, {
        header: headerField,
        width: '35em',
        styleClass: 'fileUploadClass',
        style: { direction: dir },
        data: { locaKey: message }
      });

      dialogRef.onDestroy.subscribe((result: any) => {
        if (!confirmResult) {
          this.form.get('ftNotifyBeneficiaryEmailOptions').setValue('email_alternative');
          if (ftToggle) {
            this.form.get('ftNotifyBeneficiaryToggle').setValue('Y');
          }
        }
      });

      dialogRef.onClose.subscribe((result: any) => {
        if (result.toLowerCase() !== 'yes') {
          this.form.get('ftNotifyBeneficiaryEmailOptions').setValue('email_alternative');
          if(ftToggle) {
            this.form.get('ftNotifyBeneficiaryToggle').setValue('Y');
          }
        } else {
          confirmResult = true;
          this.form.get('maxEmailMsg')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
          this.patchFieldParameters(this.form.get('ftEmailAddressChips'), { options: [] });
          this.form.get('ftEmailAddressChips').setValue(null);
          this.form.get('ftEmailAddressAddButton')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = 'iconStyleFtAddEmailDisable';
          this.form.get('ftEmailAddressText').reset();
          if(!ftToggle) {
            this.onClickFtNotifyBeneficiaryEmailOptions();
          } else {
            this.form.get('ftEmailAddressText').setValue(null);
            const children = ['ftNotifyBeneficiaryEmailOptions', 'ftEmailAddressText',
              'ftEmailAddressAddButton', 'ftEmailAddressChips'];
            children.forEach((key) => {
              this.form.get(key)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
              this.form.get(key).updateValueAndValidity();
            });
          }
          
        }
      });
    } else if (this.form.get('ftNotifyBeneficiaryEmailOptions').value === 'default_email') {
        keys.forEach((key) => {
          this.form.get(key)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
          if (key === keys[1]) {
            this.patchFieldParameters(this.form.get(key), { options: [] });
          }
          this.form.get(key).updateValueAndValidity();
        });
        if(this.commonService.isnonEMptyString(this.beneDefaultEmailId)){
          this.form.get('ftEmailAddressTextView').setValue(this.beneDefaultEmailId);
          this.form.get('ftEmailAddressText')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
          this.form.get('ftEmailAddressTextView')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= true;
        }
        this.form.get('ftEmailAddressTextDummy').setValue(this.beneDefaultEmailId);
        this.form.get('ftEmailAddressTextView')[FccGlobalConstant.PARAMS][FccGlobalConstant.PREVIEW_SCREEN] = true;
    } else {
        this.form.get('ftEmailAddressText')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= true;
        this.form.get('ftEmailAddressTextView')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
        keys.forEach((key) => {
          this.form.get(key)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= true;
          this.form.get(key).updateValueAndValidity();
        });
        if(this.commonService.isnonEMptyString(this.beneDefaultEmailId)){
          this.form.get('ftEmailAddressText').setValue(null);
        }
        this.form.get('ftEmailAddressTextView')[FccGlobalConstant.PARAMS][FccGlobalConstant.PREVIEW_SCREEN] = false;
        this.form.get('ftEmailAddressTextDummy').setValue(this.form.get('ftEmailAddressText').value);
      }
    
    this.form.updateValueAndValidity();
  }

  initializeFormGroup() {
    this.mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    if(this.form.get('applicantActPAB').value === 'Y') {
      if(this.form.get('ftBeneActPab').value === 'Y') {
        this.form.get(FccGlobalConstant.FT_BENE_NAME)['params']['shortDescription']
        = `${this.translateService.instant(FccGlobalConstant.FT_PAB_MESSAGE)}`;
      }
      this.setReadOnly(this.form,FccGlobalConstant.FT_BENE_CUR_CODE,true);
      this.setReadonlyClass(this.form,[FccGlobalConstant.FT_BENE_ACC,FccGlobalConstant.FT_BENE_NAME,
        FccGlobalConstant.FT_BANK_BRANCH_CODE],FccGlobalConstant.READONLY_INPUT_CLASS);
      this.toggleControls(this.form,[FccGlobalConstant.FT_BENE_NAME,
        FccGlobalConstant.FT_BENE_ACC,FccGlobalConstant.FT_BENE_CUR_CODE,FccGlobalConstant.FT_BANK_BRANCH_CODE],true);
      this.form.get(FccGlobalConstant.FT_BENE_CUR_CODE)[FccGlobalConstant.PARAMS].disabled = true; 
      this.toggleControl(this.form,FccGlobalConstant.FT_BANK_BRANCH_CODE_LOOKUP_ICON,false);
    } else {
      this.setReadonlyClass(this.form,[FccGlobalConstant.FT_BENE_ACC,
        FccGlobalConstant.FT_BENE_NAME,FccGlobalConstant.FT_BANK_BRANCH_CODE],FccGlobalConstant.EMPTY_STRING);
      this.setReadOnlyFields(this.form,[FccGlobalConstant.FT_BENE_NAME,
        FccGlobalConstant.FT_BENE_ACC,FccGlobalConstant.FT_BENE_CUR_CODE,FccGlobalConstant.FT_BANK_BRANCH_CODE],false);
      this.form.get(FccGlobalConstant.FT_BENE_CUR_CODE)[FccGlobalConstant.PARAMS].disabled = false; 
      this.toggleControl(this.form,FccGlobalConstant.FT_BANK_BRANCH_CODE_LOOKUP_ICON,true);
    }
    this.xchRequest.userData = new UserData();
    this.xchRequest.userData.userSelectedLanguage = FccGlobalConstant.LANGUAGE_EN;
    this.curRequest.userData = this.xchRequest.userData;
    this.getCurrencyDetail();
    if(this.ftCommonService.checkCopyFromTemplateRefValue(this.form)){
      this.setBeneNotifyEmailOption();
    }
    if(this.mode !== FccGlobalConstant.VIEW){
      this.form = this.cashCommonDataService.loadEntity(this.form, FccGlobalConstant.FT_ENTITY, FccGlobalConstant.FT_BANK);
      if(!this.childProductMode) {
        this.form = this.cashCommonDataService.loadBankList(this.form, FccGlobalConstant.FT_BANK, FccGlobalConstant.FT_ENTITY);
      }
    }
    this.form.get('productType').setValue(this.subProductCode);
    this.form.get('baseCurCode').setValue(this.commonService.getBaseCurrency());
    this.form.get('ftType').setValue(FccGlobalConstant.FT_TYPE_CODE);
    this.form.updateValueAndValidity();
    if(this.commonService.isnonEMptyString(this.form.get('ftBeneWarning').value)){
      this.form.get('ftBeneWarning')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
      this.form.get('ftBeneWarning')[FccGlobalConstant.PARAMS]['message'] = 
      this.translateService.instant(FccGlobalConstant.BENE_WARNING);
      if(this.mode === 'INITIATE' || this.mode === 'DRAFT'){
        this.form.get('ftBeneficiaryName').setValue(null);
        this.form.get(FccGlobalConstant.FT_BENE_NAME)['params']['shortDescription']
        = null;
        this.form.get('ftBeneficiaryAccount').setValue(null);
        this.form.get('ftBeneficiaryCurCode').setValue(null);
        this.form.get('ftBeneActPab').setValue(null);
        this.form.get('ftBeneficiaryCurCode').markAsUntouched();
      }
    }
    const mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    if (mode == FccGlobalConstant.DRAFT_OPTION || (this.commonService.isNonEmptyValue(this.childComponentParams) &&
      this.childComponentParams[FccGlobalConstant.MODE]) == FccGlobalConstant.DRAFT_OPTION) {
      this.setBeneNotifyEmailOption();
    }
    window.scroll(0,0);
  }

  setBeneNotifyEmailOption(){
    if(this.commonService.isNonEmptyValue(this.form.get(FccGlobalConstant.FT_BENE_NOTIFY_TOGGLE).value)
    && this.form.get(FccGlobalConstant.FT_BENE_NOTIFY_TOGGLE).value === FccGlobalConstant.CODE_Y){
    if (this.form.get([FccGlobalConstant.FT_BENE_NOTIFY_EMAIL_OPTION]).value == FccGlobalConstant.DEFAULT_EMAIL &&
      this.commonService.isNonEmptyValue(this.form.get([FccGlobalConstant.FT_BENE_EMAIL_ADDRESS_TEXT_VIEW]).value)) {
      this.beneDefaultEmailId = this.form.get([FccGlobalConstant.FT_BENE_EMAIL_ADDRESS_TEXT_VIEW]).value;
      this.commonService.beneDefaultEmailId.next(this.beneDefaultEmailId);
    } else if (this.form.get([FccGlobalConstant.FT_BENE_NOTIFY_EMAIL_OPTION]).value == FccGlobalConstant.EMAIL_ALTERNATIVE){
      this.commonService.beneDefaultEmailId.next(null);
    }
    this.getBeneNotifyEmailOptions();
    }
  }

  getBeneNotifyEmailOptions() {
    const opts = [];
    if (this.form.get(FccGlobalConstant.FT_BENE_NOTIFY_EMAIL_OPTION).value == FccGlobalConstant.EMAIL_ALTERNATIVE &&
      this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.FT_BENE_EMAIL).value) &&
      this.form.get(FccGlobalConstant.FT_BENE_EMAIL)[FccGlobalConstant.OPTIONS].length == 0) {
      this.form.get(FccGlobalConstant.FT_BENE_EMAIL).value.split(';').forEach((ele, i) => {
        opts.push({
          label: ele,
          value: ele,
          disabled: false,
          icon: undefined
        });
      });
      this.patchFieldParameters(this.form.get(FccGlobalConstant.FT_BENE_EMAIL), { options: opts });
      this.beneDefaultEmailId = this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.BENE_EMAIL_1).value) ?
      this.form.get(FccGlobalConstant.BENE_EMAIL_1).value : this.form.get(FccGlobalConstant.BENE_EMAIL_2).value;
      this.form.get(FccGlobalConstant.FT_BENE_EMAIL_ADDRESS_TEXT_VIEW).setValue(this.beneDefaultEmailId);
      this.form.get(FccGlobalConstant.FT_BENE_EMAIL_TEXT).setValue(null);
    }
  }
  
  toTitleCase(value) {
    return value.replace(
      /\w\S*/g,
      (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
    );
  }

  getCurrencyDetail() {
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
            this.patchFieldParameters(this.form.get('ftCurCode'), { options: this.currency });
            this.patchFieldParameters(this.form.get(FccGlobalConstant.FT_BENE_CUR_CODE), { options: this.currency });
          }
          if (this.form.get('ftCurCode').value !== FccGlobalConstant.EMPTY_STRING) {
            const valObj = this.dropdownAPIService.getDropDownFilterValueObj(this.currency, 'ftCurCode', this.form);
            this.patchFieldParameters(this.form.get('ftBeneficiaryCurCode'), { options: this.currency });
            if (valObj) {
              this.form.get('ftCurCode').patchValue(valObj[`value`]);
              this.commonService.onChangeFtCurrency.next(valObj[`value`]);
            }
          }
          if (this.form.get('ftBeneficiaryCurCode').value !== FccGlobalConstant.EMPTY_STRING) {
            const valObj = this.dropdownAPIService.getDropDownFilterValueObj(this.currency, 'ftBeneficiaryCurCode', this.form);
            if (valObj) {
              this.form.get('ftBeneficiaryCurCode').patchValue(valObj[`value`]);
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
    this.form.get(FccGlobalConstant.FT_START_DATE).markAsTouched();
    this.form.get(FccGlobalConstant.FT_START_DATE).updateValueAndValidity();
    this.recurringService.showEndDate(this.form);
   }
   this.fetchBankHolidays();
   if (!(this.form.get(FccGlobalConstant.FT_TRANSFER_DATE).status === FccConstants.STATUS_INVALID)) {
    this.holidayCalendarService.validateDate(this.form,FccGlobalConstant.FT_TRANSFER_DATE);
   }
   this.holidayCalendarService.validateDate(this.form,FccGlobalConstant.FT_START_DATE);
   if (this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION) === 'TEMPLATE') {
    this.form.get(FccGlobalConstant.FT_TRANSFER_DATE)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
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
      this.cashCommonDataService.getTransferFromLookup(this.form);
    }
  }

  onKeyupFtBeneficiaryLookUpIcon(event: any) {
    const keycodeIs = event.which || event.keyCode;
    if (keycodeIs == FccGlobalConstant.LENGTH_13) {
      this.cashCommonDataService.getTranserToLookup(this.form, this.childProductMode);
    }
    if (this.form.get('ftBeneActPab').value === 'Y') {
      this.form.get(FccGlobalConstant.FT_BENE_NAME)['params']['shortDescription']
        = `${this.translateService.instant(FccGlobalConstant.FT_PAB_MESSAGE)}`;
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

  onKeyupFtBeneficiaryName(){
    if (this.form.get(FccGlobalConstant.FT_BENE_ACC).value){
      this.form.get(FccGlobalConstant.FT_BENE_ACC)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = '';
      this.form.get(FccGlobalConstant.FT_BENE_ACC)[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED]= false;
      this.form.get(FccGlobalConstant.FT_BENE_CUR_CODE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED]= false;
      this.form.get(FccGlobalConstant.FT_BENE_ACC)[FccGlobalConstant.PARAMS].readonly = false;
      this.form.get(FccGlobalConstant.FT_BENE_CUR_CODE)[FccGlobalConstant.PARAMS].readonly = false;
      this.form.get(FccGlobalConstant.FT_BENE_ACC).setValue(null);
      this.form.get(FccGlobalConstant.FT_BENE_CUR_CODE).setValue(null);
      this.form.get(FccGlobalConstant.FT_BENE_ACT_ID).setValue(null);
      this.form.get('applicantActPAB').setValue(null);
      this.form.get('ftBeneActPab').setValue(null);
      this.form.get(FccGlobalConstant.FT_BENE_NAME)['params']['shortDescription'] = "";
      this.commonService.beneDefaultEmailId.next(null);
      this.form.get('ftEmailAddressText').reset();
    }
    this.form.get('ftBankBranchCodeLookUpIcon')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
    this.form.get('ftBankBranchCode')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
    this.form.get('ftBankBranchCode')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = '';
    this.form.get('ftBankBranchCode').setValue(null);
    this.form.get('ftbankName').setValue(null);
    this.form.get('ftbranchName').setValue(null);
    this.form.get('ftBankCode').setValue(null);
    this.form.get('ftBranchCode').setValue(null);
    this.form.get('ftBeneActId').setValue(null);
    this.form.get('ftBeneActPab').setValue(null);
    this.form.get('ftbankName')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    this.form.get('ftbranchName')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    this.form.get(FccGlobalConstant.FT_BENE_NAME)['params']['shortDescription'] = '';
    this.setMarkAsTouched(this.form,[FccGlobalConstant.FT_BENE_ACC,
      FccGlobalConstant.FT_BENE_CUR_CODE,FccGlobalConstant.FT_BANK_BRANCH_CODE]);
    this.form.updateValueAndValidity();
  }

  onBlurFtEmailAddressText(_event: any) {
    if (this.commonService.isnonEMptyString(this.form.get('ftEmailAddressText').value) &&
    this.form.get('ftNotifyBeneficiaryEmailOptions').value === 'default_email') {
      this.form.get('ftEmailAddressTextDummy').setValue(this.form.get('ftEmailAddressText').value);
    } else if (this.commonService.isnonEMptyString(this.form.get('ftEmailAddressText').value) &&
    this.form.get('ftNotifyBeneficiaryEmailOptions').value !== 'default_email') {
    const regex = new RegExp(FccGlobalConstant.EMAIL_VALIDATION);
    const isValid = regex.test(_event.target.value);
    if (!isValid) {
      this.form.get('ftEmailAddressAddButton')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = 'iconStyleFtAddEmailDisable';
      this.form.get('ftEmailAddressText').markAsDirty();
      this.form.get('ftEmailAddressText').markAsTouched();
      this.form.get('ftEmailAddressText').setErrors({ validEmail: true });
    } else {
      this.form.get('ftEmailAddressAddButton')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = 'iconStyleFtAddEmail';
      this.form.get('ftEmailAddressText').clearValidators();
    }

    this.form.updateValueAndValidity();
    }
  }

  onKeyupFtEmailAddressAddButton(event: any) {
    if (event.keyCode === FccGlobalConstant.LENGTH_13){
      this.onClickFtEmailAddressAddButton(event);
    }
  }

  setEmailAddresses(values: string[]): void {
    const opts = values.map((val) => ({
        label: val,
        value: val,
        disabled: false,
        icon: undefined,
    }));
    this.patchFieldParameters(this.form.get('ftEmailAddressChips'), { options: opts });
    this.setEmailAddress(opts);
  }

  onClickFtEmailAddressAddButton(_event: any) {
    if (this.commonService.isnonEMptyString(this.form.get('ftEmailAddressText').value)) {
      const opts = this.form.get('ftEmailAddressChips')[FccGlobalConstant.PARAMS]['options'];
      this.form.get('ftEmailAddressAddButton')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = 'iconStyleFtAddEmailDisable';
      if (opts?.length) {
        opts.push({
          label: this.form.get('ftEmailAddressText').value,
          value: this.form.get('ftEmailAddressText').value,
          disabled: false,
          icon: undefined
        });
        this.patchFieldParameters(this.form.get('ftEmailAddressChips'), { options: opts });
        this.setEmailAddress(opts);
        if (opts?.length === this.notifyBeneMaxEmailCount) {
          this.form.get('maxEmailMsg')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= true;
          this.form.get('ftEmailAddressText')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
          this.form.get('ftEmailAddressAddButton')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
        }
        this.form.get('ftEmailAddressText').reset();
        this.form.updateValueAndValidity();
      } else {
        this.patchFieldParameters(this.form.get('ftEmailAddressChips'), { options: [] });
        opts.push({
          label: this.form.get('ftEmailAddressText').value,
          value: this.form.get('ftEmailAddressText').value,
          disabled: false,
          icon: undefined
        });
        this.patchFieldParameters(this.form.get('ftEmailAddressChips'), { options: opts });
        this.setEmailAddress(opts);
        this.form.get('ftEmailAddressText').reset();
        this.form.updateValueAndValidity();
      }
    }
  }

  setEmailAddress(opts: any[]) {
    let emailAddress = '';
    opts.forEach((opt, i) => {
      if (i === 0) {
        emailAddress = emailAddress.concat(opt.label);
      } else {
        emailAddress = emailAddress.concat(';').concat(opt.label);
      }
    });
    this.form.get('ftEmailAddressTextDummy').setValue(emailAddress);
  }

  onKeypressCancelIcon(event: any, value: any) {
    if (event.keyCode === FccGlobalConstant.LENGTH_13){
      this.onClickCancelIcon(event, value);
    }
  }

  onClickCancelIcon(_event: any, value: any) {
    const target = _event.target || _event.srcElement || _event.currentTarget;
    const opts = this.form.get('ftEmailAddressChips')[FccGlobalConstant.PARAMS]['options'];
    opts.splice(target.attributes.id.value, 1);
    this.setEmailAddress(opts);
    this.patchFieldParameters(this.form.get('ftEmailAddressChips'), { options: [...opts] });
    if (opts?.length < this.notifyBeneMaxEmailCount) {
      this.form.get('ftEmailAddressText')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= true;
      this.form.get('ftEmailAddressAddButton')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= true;
      this.form.get('maxEmailMsg')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
          
    }
    this.form.get('ftEmailAddressText').reset();
    this.form.updateValueAndValidity();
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

    checkFTAmt(){
      const amountVal = this.form?.get(FccGlobalConstant.FT_AMOUNT_FIELD).value;
      if(!this.commonService.isnonEMptyString(amountVal)){
        this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).setErrors({ required: true });
        this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).updateValueAndValidity();
      }
      this.form.updateValueAndValidity();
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

    onBlurFtBeneficiaryAccount() {
      const transferFromAcc = this.form.get(FccGlobalConstant.FT_TRANSFER_FROM_ACT_NUMBER)?.value;
      const beneAcc = this.form.get(FccGlobalConstant.FT_BENE_ACC)?.value;
      if (this.commonService.isnonEMptyString(transferFromAcc) && this.commonService.isnonEMptyString(beneAcc)) {
        if (transferFromAcc === beneAcc) {
          this.form.get(FccGlobalConstant.FT_BENE_ACC).setErrors({ beneAccDuplicate : true });
          this.form.get(FccGlobalConstant.FT_BENE_ACC).markAsTouched();
          this.form.get(FccGlobalConstant.FT_BENE_ACC).markAsDirty();
        } else {
          this.form.get(FccGlobalConstant.FT_BENE_ACC).updateValueAndValidity();
        }
      }
    }

  onClickFtAmt() {
    this.OnClickAmountFieldHandler(FccGlobalConstant.FT_AMOUNT_FIELD);
  }

  onFocusFtAmt() {
    this.OnClickAmountFieldHandler(FccGlobalConstant.FT_AMOUNT_FIELD);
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
    if(this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD)?.value)){
      amount = this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).value;
      amount = this.commonService.removeAmountFormatting(amount);
    }
    if(this.nonNumericCurrencyValidator) {
      if (localStorage.getItem(FccGlobalConstant.LANGUAGE) !== FccGlobalConstant.LANGUAGE_FR) {
        if(!this.commonService.isValidAmountValue(this.form, FccGlobalConstant.FT_AMOUNT_FIELD, 
          this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).value, currCode, this.currencyDecimalplacesZero, 
          this.currencyDecimalplacesThree)){
          return;
        }
      }
      this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).setValidators([Validators.pattern(this.commonService.getRegexBasedOnlanguage())]);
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
    if (this.commonService.isBeneficiaryAccountPAB(this.form)) {
      this.checkAmountValidation(this.form.get('ftCurCode').value.currencyCode, this.form.get('ftBeneActId').value);
    }
    this.OnClickAmountFieldHandler(FccGlobalConstant.FT_AMOUNT_FIELD);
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
    this.form.get(FccGlobalConstant.FT_BENE_NAME).setValue(null);
    this.form.get(FccGlobalConstant.FT_BENE_NAME)['params']['shortDescription'] = "";
    this.form.get(FccGlobalConstant.FT_BENE_ACC).setValue(null);
    this.form.get(FccGlobalConstant.FT_BENE_CUR_CODE).setValue(null);
    this.form.get(FccGlobalConstant.FT_BENE_NAME)[FccGlobalConstant.PARAMS].readonly = false;
    this.form.get(FccGlobalConstant.FT_BENE_ACC)[FccGlobalConstant.PARAMS].readonly = false;
    this.form.get(FccGlobalConstant.FT_BENE_CUR_CODE)[FccGlobalConstant.PARAMS].readonly = false;
    this.form.get(FccGlobalConstant.FT_BENE_ACC)[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = false;
    this.form.get(FccGlobalConstant.FT_BENE_CUR_CODE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = false;
    this.form.get(FccGlobalConstant.FT_BENE_ACC)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = '';
    this.form.get('ftbankName')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    this.form.get('ftbankName').setValue(null);
    this.form.get('ftbranchName')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    this.form.get('ftbranchName').setValue(null);
    this.form.get('ftBankBranchCodeLookUpIcon')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
    this.form.get('ftBankBranchCode')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
    this.form.get('ftBankBranchCode')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = '';
    this.form.get('ftBankBranchCode').setValue(null);
    this.form.get(FccGlobalConstant.FT_BENE_NOTIFY_TOGGLE).setValue('N');
    this.form.get(FccGlobalConstant.FT_BENE_NOTIFY_EMAIL_OPTION)[this.params]['rendered'] = false;
    this.form.get(FccGlobalConstant.FT_BENE_EMAIL_TEXT)[this.params]['rendered'] = false;
    this.form.get(FccGlobalConstant.FT_BENE_EMAIL_ADDRESS_ADD_BUTTON)[this.params]['rendered'] = false;
    this.form.get(FccGlobalConstant.FT_BENE_EMAIL_ADDRESS_TEXT_VIEW)[this.params]['rendered'] = false;
    this.form.get(FccGlobalConstant.FT_BENE_EMAIL)[this.params]['rendered'] = false;
    this.patchFieldParameters(this.form.get('ftEmailAddressChips'), { options: [] });
    this.beneDefaultEmailId = null;
    this.form.get(FccGlobalConstant.BENE_EMAIL_1)?.setValue('');
    this.form.get(FccGlobalConstant.BENE_EMAIL_2)?.setValue('');

  }


  ngOnDestroy(): void {
    let amount = null;
    if(this.commonService.isnonEMptyString(this.form?.get(FccGlobalConstant.FT_AMOUNT_FIELD)?.value)){
      amount = this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).value;
      amount = this.commonService.removeAmountFormatting(amount);
    }
    if(this.nonNumericCurrencyValidator &&
      this.commonService.isNonEmptyValue(this.form?.get(FccGlobalConstant.FT_AMOUNT_FIELD)?.value)){
      if (localStorage.getItem(FccGlobalConstant.LANGUAGE) !== FccGlobalConstant.LANGUAGE_FR) {
        this.form?.get(FccGlobalConstant.FT_AMOUNT_FIELD)?.setValidators(
          [Validators.pattern(this.commonService.getRegexBasedOnlanguage())]);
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
    }
    this.recurringService.ValidateNoOfTransactions(this.form);
    this.stateService.setStateSection(FccConstants.FT_DOM_GENERAL_DETAILS, this.form);
    if (this.childProductMode) {
      this.commonService.announceMission(this.form?.valid ? FccGlobalConstant.no : FccGlobalConstant.CONFIRMATION_YES);
    }
    this.recurringService.isRecurrValueLoaded = false;
    if(this.notifySubscription){
      this.notifySubscription.unsubscribe();
    }
    this.resetPhraseSubscription?.unsubscribe();
    this.commonService.setBulkChildProduct(undefined);
    if(this.form && this.form.get(FccGlobalConstant.FT_BENE_NAME) && this.form.get(FccGlobalConstant.FT_BENE_NAME).value){
      this.form.get('ftBeneWarning').reset();
      this.form.get('ftBeneWarning')[FccGlobalConstant.PARAMS]['message'] = '';
      this.form.get('ftBeneWarning')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    }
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
    if(this.commonService.isNonEmptyValue(this.form.get('ftNotifyBeneficiaryToggle').value)
      && this.form.get('ftNotifyBeneficiaryToggle').value === FccGlobalConstant.CODE_Y) {
        const event = {
          checked: true
        };
        this.beneDefaultEmailId = this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.BENE_EMAIL_1)?.value) ?
          this.form.get(FccGlobalConstant.BENE_EMAIL_1)?.value : this.form.get(FccGlobalConstant.BENE_EMAIL_2)?.value;
        this.onClickFtNotifyBeneficiaryToggle(event);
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
      sectionName: FccConstants.FT_DOM_GENERAL_DETAILS
    }; 
    if(data.value === 'ftCopyFrom') {
      params.value = data.value;
      params.title = FccGlobalConstant.EXISTING_FT_DOM_LIST;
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
    let obj = {};
    obj = this.ftCommonService.getLookupPayloadData(this.productCode, this.category, params);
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
    this.ftCommonService.resetFieldsForCopyFromTemplate(FccConstants.FT_DOM_GENERAL_DETAILS , this);
    this.form.get('attachmentDetailsButton')[this.params][FccGlobalConstant.RENDERED] = this.isAttachmentVisible;
    this.ftCommonService.checkNotifyBeneSection(this.form,this.notifyBeneMaxEmailCount);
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

      this.form = this.stateService.getSectionData(FccConstants.FT_DOM_GENERAL_DETAILS);
      this.form.get('createFromOptions')[this.params]['rendered'] = true;
      this.form.get('templateSelection')[this.params][FccGlobalConstant.RENDERED] = false;
      this.form.get('removeLabel')[this.params]['rendered'] = false;
      this.form.get('fetchedTemplate')[this.params][FccGlobalConstant.RENDERED] = false;
      this.form.get('removeLabelTemplate')[this.params][FccGlobalConstant.RENDERED] = false;
      this.form.get('fetchedTemplate').setValue('');
      this.form.get('customerReference').setValue('');
      this.form.get('createFromOptions').setValue('');
      this.form.get('attachmentDetailsButton')[this.params][FccGlobalConstant.RENDERED] = this.isAttachmentVisible;
      this.ftCommonService.checkNotifyBeneSection(this.form,this.notifyBeneMaxEmailCount);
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

  onClickFtBeneficiaryCurCode(){
    if (this.form.get(FccGlobalConstant.FT_BENE_CUR_CODE).value){
      this.form.get(FccGlobalConstant.FT_BENE_ACC)[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED]= false;
      this.form.get(FccGlobalConstant.FT_BENE_ACC)[FccGlobalConstant.PARAMS].readonly = false;
    }
  }

  onChangeFtBeneficiaryCurCode(){
    if (this.form.get(FccGlobalConstant.FT_BENE_CUR_CODE).value){
      this.form.get(FccGlobalConstant.FT_BENE_ACC)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] = '';
      this.form.get(FccGlobalConstant.FT_BENE_ACC)[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED]= false;
      this.form.get(FccGlobalConstant.FT_BENE_ACC)[FccGlobalConstant.PARAMS].readonly = false;
      this.form.get(FccGlobalConstant.FT_BENE_ACC).setValue(null);
    }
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
