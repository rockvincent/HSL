/* eslint-disable @typescript-eslint/no-unused-vars */

import { Component, EventEmitter, OnInit, Output, Input, Renderer2, AfterViewChecked, AfterViewInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import moment from 'moment';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, SelectItem } from 'primeng';
import { Subscription } from 'rxjs';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { Mt103ProductComponent } from '../mt103-product/mt103-product.component';
import { CommonService } from '../../../../../../common/services/common.service';
import { SearchLayoutService } from '../../../../../../common/services/search-layout.service';
import { LeftSectionService } from '../../../../../common/services/leftSection.service';
import { ProductStateService } from '../../../../../trade/lc/common/services/product-state.service';

import { UtilityService } from '../../../../../trade/lc/initiation/services/utility.service';
import { HOST_COMPONENT } from '../../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { EventEmitterService } from '../../../../../../common/services/event-emitter-service';
import { FccGlobalConstantService } from '../../../../../../common/core/fcc-global-constant.service';
import { FilelistService } from '../../../../../trade/lc/initiation/services/filelist.service';
import { ResolverService } from '../../../../../../common/services/resolver.service';
import { CurrencyConverterPipe } from '../../../../../trade/lc/initiation/pipes/currency-converter.pipe';

import { CustomCommasInCurrenciesPipe } from '../../../../../trade/lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { MultiBankService } from '../../../../../../common/services/multi-bank.service';
import { FccTaskService } from '../../../../../../common/services/fcc-task.service';
import { FtTptProductService } from '../../services/ft-tpt-product.service';
import { CashCommonDataService } from './../../../../services/cash-common-data.service';
import { HolidayCalendarService } from '../../../../../../common/services/holiday-calendar.service';
import { RecurringTransferService } from '../../services/recurring-transfer.service';
import { FtCashProductService } from '../../../../../cash/ft/cash-fund-transfer/services/ft-cash-product.service';
import { PhrasesService } from './../../../../../../common/services/phrases.service';
import { AttachmentDetailsService } from '../../../../../cash/common/attachment-details.service';
import { FCCFormGroup } from '../../../../../../base/model/fcc-control.model';
import { FccGlobalConstant } from '../../../../../../common/core/fcc-global-constants';
import { FccConstants } from '../../../../../../common/core/fcc-constants';
import { EnumMapping } from './../../../../../../base/model/enum-mapping';
import { Validators } from '@angular/forms';
import { StructuredAddressService } from '../../../../../common/services/structured-address.service';
import { ConfirmationDialogComponent } from '../../../../../../corporate/trade/lc/initiation/component/confirmation-dialog/confirmation-dialog.component';
import { ExchangeRateRequest } from '../../../../../../common/model/xch-rate-request';
import { CurrencyRequest } from '../../../../../../common/model/currency-request';
import { UserData } from '../../../../../../common/model/user-data';
import { CountryList } from '../../../../../../common/model/countryList';
import { SessionValidateService } from '../../../../../../common/services/session-validate-service';
import { DropDownAPIService } from '../../../../../../common/services/dropdownAPI.service';
import { FtMT103ProductService } from '../../services/ft-mt103-product.service';
import { CodeDataService } from '../../../../../../common/services/code-data.service';
import { CorporateCommonService } from '../../../../../../corporate/common/services/common.service';
import { MatIconModule } from '@angular/material/icon';
import { AccountLookupService } from './../../../../../../common/services/accounts-lookup.service';


const ftBeneficiary = 'ftBeneficiary';
const ftBeneficiaryBank = 'ftBeneficiaryBank';
const ftIntermediaryBankToggle = 'ftIntermediaryBankToggle';
const ftIntermediaryBank = 'ftIntermediaryBank';
const ftBeneficiaryFirstAddress = 'ftBeneficiaryFirstAddress';


@Component({
  selector: 'app-mt103-general-details',
  templateUrl: './mt103-general-details.component.html',
  styleUrls: ['./mt103-general-details.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: Mt103GeneralDetailsComponent }]
})
export class Mt103GeneralDetailsComponent extends Mt103ProductComponent implements OnInit, AfterViewInit, AfterViewChecked, OnDestroy {
  @Output() messageToEmit = new EventEmitter<string>();
  form: FCCFormGroup;
  module = `${this.translateService.instant(FccConstants.FT_MT103_GENERAL_DETAILS)}`;
  xchRequest: ExchangeRateRequest = new ExchangeRateRequest();
  curRequest: CurrencyRequest = new CurrencyRequest();
  country = [];
  countryList: CountryList;
  contextPath: any;
  progressivebar: number;
  barLength: any;
  mode: any;
  tnxTypeCode: any;
  option: any;
  updatedEmail: boolean;
  productCode: any;
  subProductCode: any;
  bankDetails: any;
  amountValidationConfig : any;
  iso: any;
  beneIdValidationRegex: any;
  beneregex: any;
  refId: string;
  @Input()
  childComponentParams: any;
  childProductMode: boolean = false;
  templteId: any;
  debitAccFlag: boolean = true;
  isDebitFieldDirty: boolean = false;
  public templateNotMandatoryFieldMap = new Map([
    ['recurringftFrequency', false],
    ['recurringftStartDate', false],
    ['recurringftEndDate', false],
    ['ftTransferDate', false],
    ['recurringftNoOfTransactions', false]
  ]);
  public recurringFieldsMap = new Map([
    ['recurringftFrequency', true],
    ['recurringftStartDate', true],
    ['ftTransferDate', true],
    ['recurringftNoOfTransactions', true]
  ]);
  public templateRenderFieldMap = new Map([
    ['templateName', true],
    ['templateDescription', true],
    ['createFrom', false],
    ['createFromOptions', false]
  ]);

  sectionName = FccConstants.FT_MT103_GENERAL_DETAILS;
  beneDefaultEmailId: any;
  notifyBeneMaxEmailCount: any;
  notifyAfterValuesFetched : Subscription;
  isAttachmentVisible = false;
  attachmentFields = ['attachmentDetailsLabel','attachmentDetails','fileMaxLimits','fileExtnText','fileUploadDragDrop','browseButton'];
  beneficiaryAddrFields = ['ftBeneficiaryFirstAddress','ftBeneficiarySecondAddress','ftBeneficiaryThirdAddress'];
  interBankAddrFields = ['ftIntermediaryBankFirstAddress','ftIntermediaryBankSecondAddress','ftIntermediaryBankThirdAddress',
    'ftIntermediaryBankcountry'];
  isLEIEnabled: boolean;
  LEIValidationRegex: any;
  isInterBankVisible = false;
  isChargeAccVisible = false;
  currency: SelectItem[] = [];
  codeIDChargeOptions: any;
  chargeOptionsValues: any;
  isCashSNAEnabled: boolean;
  swifCodeRegex: any;
  dateError: any;
  beneAct: any;


  constructor(protected commonService: CommonService, protected leftSectionService: LeftSectionService,
    protected holidayCalendarService: HolidayCalendarService, protected router: Router, protected translateService: TranslateService,
    protected utilityService: UtilityService, protected searchLayoutService: SearchLayoutService,
    protected stateService: ProductStateService, protected route: ActivatedRoute, protected eventEmitterService: EventEmitterService,
    protected dialogService: DialogService, protected translate: TranslateService,
    public fccGlobalConstantService: FccGlobalConstantService, protected fileList: FilelistService, protected dialogRef: DynamicDialogRef,
    protected confirmationService: ConfirmationService, protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe,
    protected resolverService: ResolverService, protected currencyConverterPipe: CurrencyConverterPipe,
    protected ftTptProductService: FtTptProductService, protected multiBankService: MultiBankService,
    protected attachmentDetailsService : AttachmentDetailsService, protected taskService: FccTaskService,
    protected cashCommonDataService: CashCommonDataService, protected recurringService: RecurringTransferService,
    public datepipe: DatePipe, protected cashFtService: FtCashProductService,
    protected renderer: Renderer2, protected structuredAddressService: StructuredAddressService,
    protected phrasesService: PhrasesService, protected sessionValidation: SessionValidateService,
    protected dropdownAPIService: DropDownAPIService, protected ftMT103ProductService: FtMT103ProductService,
    protected codeDataService: CodeDataService, protected corporateCommonService: CorporateCommonService,
    protected accountsLookupService: AccountLookupService) {
    super(eventEmitterService, stateService, commonService, translateService, confirmationService, customCommasInCurrenciesPipe,
    searchLayoutService, utilityService, resolverService, fileList, dialogRef, currencyConverterPipe, ftTptProductService);
  }

  ngOnInit() {
    super.ngOnInit();
    this.mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.beneregex = response.beneValidationAccNoRegex;
        this.beneIdValidationRegex = response.beneNameValidationRegex;
        this.nonNumericCurrencyValidator = response.nonNumericCurrencyValidator;
        this.currencyDecimalplacesThree = response.currencyDecimalplacesThree;
        this.currencyDecimalplacesZero = response.currencyDecimalplacesZero;
        this.structuredAddressService.enableStructuredAddress = response.enableStructuredAddressCash;
        this.ftMT103ProductService.isCashSNAEnabled = response.enableStructuredAddressCash;
        this.isCashSNAEnabled = response.enableStructuredAddressCash;
        this.isLEIEnabled = response.enableLei;
        this.LEIValidationRegex = response.LEIValidationRegex;
        this.ftMT103ProductService.LEIValidationRegex = response.LEIValidationRegex;
        this.notifyBeneMaxEmailCount = response.notifyBeneMaxEmailCount;
        this.isAttachmentVisible = response.isCashAttachmentVisible;
        this.isInterBankVisible = response.mt103InterBankDisplay;
        this.ftMT103ProductService.isInterBankEnabled = response.mt103InterBankDisplay;
        this.isChargeAccVisible = response.mt103ChargeAccShow;
        this.ftMT103ProductService.swifCodeRegex = response.bigSwiftCode;
        this.swifCodeRegex = response.bigSwiftCode;
      }
    });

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

    const bulkrefId = 'bulkRefId';
    if(this.childComponentParams && this.childComponentParams[bulkrefId]){
      this.childProductMode = true;
      this.handlePaymentInBulkMode();
    }else {
      this.handlePaymentInSingleMode();
    }
    this.isDebitFieldDirty = this.form.get(FccGlobalConstant.FT_DEBIT_ACC_NO)?.value ? true : false;
      this.commonService.resetCurrency.subscribe(data => {
        if (data && data.reset) {
          if (this.currency && this.currency.length < 180 &&
            (this.form.get(FccGlobalConstant.FT_CURRCODE)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS]?.length === 0 ||
            data.requestType === FccGlobalConstant.FT_TRANSFER_FROM)) {
            this.patchFieldParameters(this.form.get(FccGlobalConstant.FT_CURRCODE), { options: this.currency });
          } else {
            this.getCurrencyDetail();
          }
          this.commonService.resetCurrency.next({ reset: false, requestType: '' });
        }
      });

      this.commonService.getUserPermission(FccGlobalConstant.FT_REGULAR_BENEFICIARY_ACCESS).subscribe(permission => {
        if (permission) {
          this.ftMT103ProductService.ftRegularBeneficiaryAccess = true;
        }
      });

      this.commonService.beneDefaultEmailId.subscribe((value) => {
        this.beneDefaultEmailId = value;
        this.form.get('maxEmailMsg')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
        if (this.form.get(FccGlobalConstant.FT_BENE_NOTIFY_TOGGLE).value === FccGlobalConstant.CODE_Y) {
          this.onClickFtNotifyBeneficiaryToggle(null, true);
        }
      });

      if(this.commonService.isnonEMptyString(this.form.get('ftBeneWarning').value)){
        this.form.get('ftBeneWarning')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
        this.form.get('ftBeneWarning')[FccGlobalConstant.PARAMS]['message'] =
        this.translateService.instant(FccGlobalConstant.BENE_WARNING);
        if(this.mode === 'INITIATE' || this.mode === 'DRAFT'){
          this.form.get(FccGlobalConstant.FT_BENE_NAME).setValue(null);
          this.form.get(FccGlobalConstant.FT_BENE_NAME)['params']['shortDescription']
            = FccGlobalConstant.EMPTY_STRING;
          this.form.get('ftBeneficiaryAccount').setValue(null);
          this.ftMT103ProductService.clearMT103Fields(this.form);
        }
      }

      if(this.mode === FccGlobalConstant.DRAFT_OPTION){
        const beneficiaryPABStatus = this.form.get('ftBeneActPab').value;
        const applicantActPAB = this.form.get('applicantActPAB').value;
        this.ftMT103ProductService.handlePABStatus(this.form, applicantActPAB, beneficiaryPABStatus);
        this.toggleBranchAndInterBankControlsIfValueExists();

        this.fetchBankHolidays();
        if (!(this.form.get(FccGlobalConstant.FT_TRANSFER_DATE).status === FccConstants.STATUS_INVALID)) {
          this.holidayCalendarService.validateDate(this.form,FccGlobalConstant.FT_TRANSFER_DATE);
        }
        if(this.form.get(FccGlobalConstant.FT_RECURRING_TRANSFER_TOGGLE).value === 'Y'){
        this.form.get(FccGlobalConstant.FT_TRANSFER_DATE)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
        this.resolverService.setRenderFormElement(this.form, this.recurringFieldsMap);
        this.recurringService.showEndDate(this.form);
        this.recurringService.ValidateNoOfTransactions(this.form);
        this.form.get('sevenSpace01')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
        this.form.updateValueAndValidity();
      }
        this.holidayCalendarService.validateDate(this.form,FccGlobalConstant.FT_START_DATE);
      }
      else{
        const isDebitAcc = this.form.get(FccGlobalConstant.FT_CHARGE_OPTION)?.value == FccGlobalConstant.CHARGE_BEN ? false : true;
        this.form.get(FccGlobalConstant.FT_DEBIT_ACC)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = isDebitAcc;
      }
      if(this.form.get(FccGlobalConstant.FT_CURRCODE)?.value && this.commonService.isAmtInvalid){
        const currCode = this.form.get(FccGlobalConstant.FT_CURRCODE).value.label;
        this.checkAmountValidation(currCode, this.form.get('ftBeneActId').value);
      }
      if(this.mode === FccGlobalConstant.DRAFT_OPTION &&
        this.form.get(FccGlobalConstant.FT_CURRCODE)?.value && this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD)?.value &&
        this.form.get('ftBeneActId')?.value){
        const currCode = this.form.get(FccGlobalConstant.FT_CURRCODE).value.label;
        this.checkAmountValidation(currCode, this.form.get('ftBeneActId').value);
      }
        const key = this.commonService.amountFieldKey;
        if(key != undefined && this.form.get(key)?.value){
        this.form.addFCCValidators(key, Validators.compose([() => this.commonService.formattedExchangeAmount]), 0);
          this.form.get(key).markAsDirty();
          this.form.get(key).markAsTouched();
          this.form.get(key).updateValueAndValidity();
        }
        if(this.commonService.isAmtFieldEmpty){
          this.form.get(FccGlobalConstant.FX_AMOUNT_TO_UTILISE_FIELD).clearValidators();
          this.form.get(FccGlobalConstant.FX_AMOUNT_TO_UTILISE_FIELD).setErrors({ required: true });
          this.form.get(FccGlobalConstant.FX_AMOUNT_TO_UTILISE_FIELD).markAsDirty();
          this.form.get(FccGlobalConstant.FX_AMOUNT_TO_UTILISE_FIELD).markAsTouched();
        }
        this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT)[this.params][this.label] =
          `${this.translate.instant(FccConstants.FT_EMAIL_ADDRESS_TEXT,
            { maxEmailCount: this.notifyBeneMaxEmailCount })}`;
        const opts = this.form.get(FccConstants.FT_EMAIL_ADDRESS_CHIPS)[FccGlobalConstant.PARAMS][this.options];
        if (opts?.length === this.notifyBeneMaxEmailCount) {
          this.form.get(FccConstants.MAX_EMAIL_MSG)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
          this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
          this.form.get(FccConstants.FT_EMAIL_ADDR_ADD_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
        }
        
  }

  toggleBranchAndInterBankControlsIfValueExists() {
    if(this.commonService.isnonEMptyString(this.form.get('ftIntermediaryBankswiftCode')?.value)) {
        this.form.get('ftIntermediaryBankToggle')?.setValue('Y');
        this.ftMT103ProductService.toggleInterBankFields(this.form, 'FT', null, true);
        if (this.form.get('ftBeneActPab').value === FccGlobalConstant.CODE_Y) {
          const readOnly = true;
          this.ftMT103ProductService.markInterBankFieldsReadOnly(this.form, readOnly, FccGlobalConstant.READONLY_INPUT_CLASS);
          this.form.get('ftIntermediaryBanklookUpIcon')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
        }
    } else {
      this.ftMT103ProductService.hideInterBank(this.form);
      this.structuredAddressService.clearFieldValue('ftIntermediaryBankswiftCode', this.form);
      this.structuredAddressService.clearFieldValue('ftIntermediaryBankName', this.form);
      if(this.isCashSNAEnabled) {
        this.ftMT103ProductService.clearMXFields(this.form, 'ftIntermediaryBank');
        this.structuredAddressService.hideOptionalCheckbox(this.form, 'ftIntermediaryBank');
      } else {
        this.ftMT103ProductService.clearMTFields(this.form, 'ftIntermediaryBank');
      }
      this.structuredAddressService.clearFieldValue('ftIntermediaryBankcountry', this.form);

      const readOnly = false;
      this.ftMT103ProductService.markInterBankFieldsReadOnly(this.form, readOnly, FccGlobalConstant.EMPTY_STRING);
    }

    if(this.commonService.isnonEMptyString(this.form.get('ftBeneficiaryBankBranchFirstAddress')?.value)) {
      this.form.get('ftBeneficiaryBankBranchAddress_flag')?.setValue('Y');
      this.ftMT103ProductService.toggleBankBranchFields(this.form, null, true);
    }
  }

  onBlurAmountToUtilise1(){
    if(!this.form.get(FccGlobalConstant.FX_AMOUNT_TO_UTILISE_FIELD).value){
    this.onKeyupAmountToUtilise1();
    }
    else{
    this.commonService.amountValidation(this.form, this.form.get(FccGlobalConstant.AMOUNT_TO_UTILISE_CURRENCY+1)?.value);
    this.commonService.onChangeAmountToUtilise.next(FccGlobalConstant.FX_AMOUNT_TO_UTILISE_FIELD);
    this.commonService.isAmtFieldEmpty = false;
    }
  }

  onKeyupAmountToUtilise1(){
    if(!this.form.get(FccGlobalConstant.FX_AMOUNT_TO_UTILISE_FIELD).value){
      this.form.get(FccGlobalConstant.FX_AMOUNT_TO_UTILISE_FIELD).clearValidators();
      this.form.get(FccGlobalConstant.FX_AMOUNT_TO_UTILISE_FIELD).setErrors({ required: true });
      this.form.get(FccGlobalConstant.FX_AMOUNT_TO_UTILISE_FIELD).markAsDirty();
      this.form.get(FccGlobalConstant.FX_AMOUNT_TO_UTILISE_FIELD).markAsTouched();
      this.commonService.isAmtFieldEmpty = true;
    }
    else{
      this.commonService.isAmtFieldEmpty = false;
    }
  }
  handlePaymentInBulkMode(): void {
    this.productCode = this.childComponentParams[FccGlobalConstant.BULK_CHILD_PRODUCT_CODE];
    this.subProductCode = this.childComponentParams[FccGlobalConstant.BULK_CHILD_SUBPRODUCT_CODE];
    this.mode = this.childComponentParams[FccGlobalConstant.MODE];
    this.commonService.setBulkChildProduct(this.productCode);
    const sectionName = FccConstants.FT_MT103_GENERAL_DETAILS;
    this.form = this.stateService.getSectionData(sectionName, undefined, false,
                EnumMapping.stateTypeEnum.CHILDPRODUCTSTATE, true);


    this.initializeFormGroup();
    if(this.mode === FccGlobalConstant.INITIATE || this.mode === FccGlobalConstant.DRAFT_OPTION){
      this.updateBulkFieldsForPayment(this.childComponentParams);
      this.form.get('ftRecurringTransferToggle').setValue('N');
    }
    this.form.updateValueAndValidity();
    if(this.commonService.isNonEmptyValue(this.form.get(FccConstants.FT_NOTIFY_BENE_TOGGLE).value)
      && this.form.get(FccConstants.FT_NOTIFY_BENE_TOGGLE).value === 'Y') {
        const event = {
          checked: true
        };
        this.onClickFtNotifyBeneficiaryToggle(event);
    }
    this.barLength = this.leftSectionService.progressBarPerIncrease(FccConstants.FT_MT103_GENERAL_DETAILS);
    this.recurringService.getstartDateForRecurring(this.form,this.productCode,this.subProductCode);
    if(this.mode === FccGlobalConstant.DRAFT_OPTION){
      this.toggleBranchAndInterBankControlsIfValueExists();
      if (this.commonService.isNonEmptyValue(this.form.get('ftBeneActPab')?.value) &&
      this.form.get('ftBeneActPab')?.value === FccGlobalConstant.CODE_Y) {
        this.ftMT103ProductService.markBeneBankFieldsReadOnly(this.form, true, FccGlobalConstant.READONLY_INPUT_CLASS);
      }
      this.commonService.valueChangeHandler(this.form);
    }
    this.cashCommonDataService.setReadOnlyBasedOnPAB(this.form);

  }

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
    const sectionName = FccConstants.FT_MT103_GENERAL_DETAILS;
    this.form = this.stateService.getSectionData(sectionName);
    this.initializeFormGroup();
    if(this.form.status === FccGlobalConstant.FORM_INVALID 
      && this.mode === FccGlobalConstant.DRAFT_OPTION
    ) {
      this.form.markAllAsTouched();
    }
    if (this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION) !== FccGlobalConstant.TEMPLATE) {
      this.recurringService.initialize(this.form,this.productCode,this.subProductCode,
        FccGlobalConstant.FT_RECURRING_TRANSFER_TOGGLE);
      this.form = this.recurringService.recurringftFrequency(this.form);
    }
    this.form.updateValueAndValidity();
    this.barLength = this.leftSectionService.progressBarPerIncrease(FccConstants.FT_MT103_GENERAL_DETAILS);
    this.recurringService.ValidateNoOfTransactions(this.form);
    this.recurringService.getstartDateForRecurring(this.form,this.productCode,this.subProductCode);
    this.leftSectionService.progressBarData.subscribe(
      data => {
        this.progressivebar = data;
      }
    );

    if(this.mode !== FccGlobalConstant.DRAFT_OPTION) {
      this.onClickFtRecurringTransferToggle('');
    }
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
      FccConstants.FT_BENE_NAME,
      Validators.pattern(this.beneIdValidationRegex),
      0
    );

    const mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    if (mode === FccGlobalConstant.DRAFT_OPTION) {
      this.dateError = this.form.get(FccGlobalConstant.FT_TRANSFER_DATE).errors;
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

  initializeFormGroup() {
    const mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    if (mode == FccGlobalConstant.DRAFT_OPTION || (this.commonService.isNonEmptyValue(this.childComponentParams) &&
      this.childComponentParams[FccGlobalConstant.MODE]) == FccGlobalConstant.DRAFT_OPTION) {
      this.setBeneNotifyEmailOption();
    }
    if (mode == FccGlobalConstant.VIEW && this.form.get([FccGlobalConstant.FT_BENE_NOTIFY_EMAIL_OPTION]).value == 'default_email' &&
      this.commonService.isNonEmptyValue(this.form.get([FccGlobalConstant.FT_BENE_EMAIL_ADDRESS_TEXT_VIEW]).value)) {
      this.beneDefaultEmailId = this.form.get([FccGlobalConstant.FT_BENE_EMAIL_ADDRESS_TEXT_VIEW]).value;
      this.commonService.beneDefaultEmailId.next(this.beneDefaultEmailId);
    }
    this.xchRequest.userData = new UserData();
    this.xchRequest.userData.userSelectedLanguage = FccGlobalConstant.LANGUAGE_EN;
    this.curRequest.userData = this.xchRequest.userData;
    this.getCurrencyDetail();
    this.getCountryDetail();
    this.codeIDChargeOptions = this.form.get('ftChargeOption')[FccGlobalConstant.PARAMS][FccGlobalConstant.CODE_ID];
    this.chargeOptionsValues = this.codeDataService.getCodeData(this.codeIDChargeOptions, FccGlobalConstant.PRODUCT_DEFAULT,
      FccGlobalConstant.SUBPRODUCT_DEFAULT, this.form, 'ftChargeOption');
    this.patchFieldParameters(this.form.get('ftChargeOption'), { options: this.chargeOptionsValues });
    if(this.commonService.isnonEMptyString(this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).value) ||
    this.form.get(FccConstants.FT_EMAIL_ADDRESS_CHIPS)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS].length > 0) {
      this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= true;
    }
    this.corporateCommonService.getValues(this.fccGlobalConstantService.corporateDetails).subscribe(response => {
      if (response.status === 200) {
        this.cashCommonDataService.corporateDetails = response.body;
      }
    });
    if(this.mode !== FccGlobalConstant.VIEW){
      this.form = this.cashCommonDataService.loadEntity(this.form, FccGlobalConstant.FT_ENTITY, FccGlobalConstant.FT_BANK);
      if(!this.childProductMode) {
        this.form = this.cashCommonDataService.loadBankList(this.form, FccGlobalConstant.FT_BANK, FccGlobalConstant.FT_ENTITY);
      }
    }
    if(this.structuredAddressService.enableStructuredAddress) {
      this.structuredAddressService.handleSNANameFieldLength(this.form, 'ftBeneficiaryName');
      this.structuredAddressService
      .handleMTMXAddressfields(this.form, ftBeneficiary, this.productCode);
      this.structuredAddressService
      .handleMTMXAddressfields(this.form, ftBeneficiaryBank, this.productCode);
    } else {
      this.structuredAddressService.hideAndClearAllSNAFields(this.form, ftBeneficiary);
      this.structuredAddressService.hideAndClearAllSNAFields(this.form, ftBeneficiaryBank);
      this.structuredAddressService.hideClubbedAddress(this.form, ftBeneficiary);
      this.structuredAddressService.hideClubbedAddress(this.form, ftBeneficiaryBank);
      this.toggleControls(this.form, this.beneficiaryAddrFields, true);
      if (this.option !== FccGlobalConstant.TEMPLATE) {
        this.setMandatoryField(this.form, ftBeneficiaryFirstAddress, true);
      }
    }
    this.structuredAddressService.handleLEIField(this.form,
      ftBeneficiary, this.isLEIEnabled, this.LEIValidationRegex);


    if(this.mode !== FccGlobalConstant.DRAFT_OPTION) {
      const ftIntermediaryBankswiftCode = this.form.get('ftIntermediaryBankswiftCode').value;
      if (this.form.get(ftIntermediaryBankToggle) && this.form.get(ftIntermediaryBankToggle).value === 'Y' ||
      ftIntermediaryBankswiftCode != null) {
        this.form.get('ftIntermediaryBankswiftCode')[this.params]['rendered'] = true;
        this.form.get('ftIntermediaryBankName')[this.params]['rendered'] = true;
        if(this.structuredAddressService.enableStructuredAddress) {
          this.structuredAddressService
          .handleMTMXAddressfields(this.form, ftIntermediaryBank, this.productCode);
        } else {
          this.structuredAddressService.hideAndClearAllSNAFields(this.form, ftIntermediaryBank);
          this.structuredAddressService.hideClubbedAddress(this.form, ftIntermediaryBank);
          this.toggleControls(this.form, this.interBankAddrFields, true);
        }
      } else {
        this.structuredAddressService.hideAndClearAllSNAFields(this.form, ftIntermediaryBank);
      }
    }
    this.isDebitFieldDirty = this.form.get(FccGlobalConstant.FT_DEBIT_ACC_NO)?.value ? true : false;

    this.form.get(FccConstants.FT_TRANSFER_DATE)[this.params][FccGlobalConstant.LABEL]
        = this.translateService.instant('processingDate');
    if (this.form.get('ftBeneficiaryBankswiftCode').value !== null && this.form.get('ftBeneficiaryBankswiftCode').value !== undefined ) {
      this.ftMT103ProductService.validateSwiftCode(this.form, 'ftBeneficiaryBank');
      this.validateSwiftBicFromBackend(this.form, 'ftBeneficiaryBank');
      this.form.updateValueAndValidity();
    }
    if (this.form.get('ftIntermediaryBankswiftCode').value !== null && this.form.get('ftIntermediaryBankswiftCode').value !== undefined ) {
      this.ftMT103ProductService.validateSwiftCode(this.form, 'ftIntermediaryBank');
      this.validateSwiftBicFromBackend(this.form, 'ftIntermediaryBank');
      this.form.updateValueAndValidity();
    }

    this.form.updateValueAndValidity();
    window.scroll(0,0);
  }

  getCountryDetail() {
    this.commonService.getCountries().subscribe(data => {
      this.updateCountries(data);
      this.patchFieldParameters(this.form.get('ftBeneficiaryBankcountry'), { options: this.country });
      this.patchFieldParameters(this.form.get('ftBeneficiarycountry'), { options: this.country });
      this.patchFieldParameters(this.form.get('ftIntermediaryBankcountry'), { options: this.country });
      if(this.mode === FccGlobalConstant.DRAFT_OPTION){
        this.ftMT103ProductService.patchDropdownValue('ftIntermediaryBankcountry', this.form);
        this.ftMT103ProductService.patchDropdownValue('ftBeneficiaryBankcountry', this.form);
        this.ftMT103ProductService.patchDropdownValue('ftBeneficiarycountry', this.form);
      }
      this.form.updateValueAndValidity();
    });
  }

  updateCountries(body: any) {
    this.countryList = body;
    this.countryList.countries.forEach(value => {
      const country: { label: string; value: any } = {
        label: value.alpha2code + '-' + value.name,
        value: {
          label: value.alpha2code,
          shortName: value.alpha2code,
          name: value.name
        }
      };
      this.country.push(country);
    });
  }



  onClickFtTransferFromIcons(_event: any) {
    this.cashCommonDataService.getTransferFromLookup(this.form, this.childProductMode, FccGlobalConstant.FT_TRANSFER_FROM);
  }

  onKeyupFtTransferFromIcons(event: any) {
    const keycodeIs = event.which || event.keyCode;
    if (keycodeIs === FccGlobalConstant.LENGTH_13) {
     this.onClickFtTransferFromIcons(event);
    }
  }

  onClickFtEntity(event: any) {
    if (event?.value) {
      this.resetFields();
      this.form.get(FccGlobalConstant.FT_BANK).setValue(null);
      this.form.get(FccGlobalConstant.FT_ENTITY).setValue(event.value);
      this.form.get(FccGlobalConstant.FT_ENTITY_NAME).setValue(event?.value?.name);
      this.form.get(FccGlobalConstant.FT_BANK)[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = false;
      this.form = this.cashCommonDataService.loadBankList(this.form, FccGlobalConstant.FT_BANK, FccGlobalConstant.FT_ENTITY, false);
      this.cashCommonDataService.setApplicantAddressWithEntity(event,this.form);
      this.form.updateValueAndValidity();
      this.taskService.setTaskEntity(event.value);
      this.fetchBankHolidays();
    }
  }

  resetFields() {
    this.form.get(FccGlobalConstant.FT_TRANSFER_FROM).setValue(null);
    this.form.get(FccGlobalConstant.FT_BENE_NAME)?.setValue(null);
    this.form.get('ftBeneficiaryAccount')?.setValue(null);
    this.ftMT103ProductService.clearMT103Fields(this.form);
    this.form.get(FccGlobalConstant.FT_BENE_NAME)['params']['shortDescription'] = FccGlobalConstant.EMPTY_STRING;
    this.form.get(FccGlobalConstant.FT_BENE_NOTIFY_TOGGLE).setValue('N');
    this.form.get(FccGlobalConstant.FT_BENE_NOTIFY_EMAIL_OPTION)[this.params]['rendered'] = false;
    this.form.get(FccGlobalConstant.FT_BENE_EMAIL_TEXT)[this.params]['rendered'] = false;
    this.form.get(FccGlobalConstant.FT_BENE_EMAIL_ADDRESS_ADD_BUTTON)[this.params]['rendered'] = false;
    this.form.get(FccGlobalConstant.FT_BENE_EMAIL_ADDRESS_TEXT_VIEW)[this.params]['rendered'] = false;
    this.form.get(FccGlobalConstant.FT_BENE_EMAIL)[this.params]['rendered'] = false;
    this.patchFieldParameters(this.form.get('ftEmailAddressChips'), { options: [] });
    this.beneDefaultEmailId = null;
    this.form.get('bene_email_1')?.setValue('');
    this.form.get('bene_email_2')?.setValue('');
    this.form.get(FccConstants.MAX_EMAIL_MSG)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
  }

  onClickBank(event: any) {
    if (event?.value) {
      this.form.get(FccGlobalConstant.FT_BANK).setValue(event.value);
    }
    this.form.get(FccGlobalConstant.FT_BANK).updateValueAndValidity();
    this.recurringService.initialize(this.form,this.productCode,this.subProductCode,FccConstants.FT_RECURRING_TRANSFER_TOGGLE);
    this.fetchBankHolidays();
  }

  onClickFtBeneficiaryLookUpIcon(_event: any) {
    if (this.commonService.isEmptyValue(this.form.get(FccGlobalConstant.FT_TRANSFER_FROM).value)) {
      this.form.get(FccGlobalConstant.FT_BENE_NAME).clearValidators();
      this.form.get(FccGlobalConstant.FT_BENE_NAME).setErrors({ invalidBeneNameField: true });
      this.form.get(FccGlobalConstant.FT_BENE_NAME).markAsDirty();
      this.form.get(FccGlobalConstant.FT_BENE_NAME).markAsTouched();
    } else {
      if (this.currency && this.currency.length === 0) {
        this.currency = this.commonService.getCurrencyDetails();
      }
      this.patchFieldParameters(this.form.get(FccGlobalConstant.FT_CURRCODE), { options: this.currency });
      this.form.get(FccGlobalConstant.FT_CURRCODE).updateValueAndValidity();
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

  onKeyupFtBeneficiaryLookUpIcon(event: any) {
    const keycodeIs = event.which || event.keyCode;
    if (keycodeIs === FccGlobalConstant.LENGTH_13) {
     this.onClickFtBeneficiaryLookUpIcon(event);
    }
  }

  onKeyupFtBeneficiaryName(form){
    form = this.form;
    if (this.form.get(FccGlobalConstant.FT_BENE_ACC).value || this.form.get(FccGlobalConstant.FT_BENE_NAME).value){
      const interBankAddrFields = ['ftIntermediaryBankFirstAddress','ftIntermediaryBankSecondAddress','ftIntermediaryBankThirdAddress',
        'ftIntermediaryBankcountry'];
      this.ftMT103ProductService.clearMTFields(this.form, FccGlobalConstant.FT_BENEFICIARY);
      this.ftMT103ProductService.clearMXFields(this.form, FccGlobalConstant.FT_BENEFICIARY);
      this.ftMT103ProductService.clearBranchAddressFields(this.form, FccGlobalConstant.BENEFICIARY_BANK_BRANCH);
      this.ftMT103ProductService.clearInterBankMTFields(this.form, FccGlobalConstant.FT_INTERMEDIARY_BANK);
      this.structuredAddressService.hideAndClearAllSNAFields(this.form, FccGlobalConstant.FT_INTERMEDIARY_BANK);
      this.structuredAddressService.hideClubbedAddress(this.form, FccGlobalConstant.FT_INTERMEDIARY_BANK);
      this.structuredAddressService.clearFieldValue(FccGlobalConstant.FT_INTERMEDIARY_BANK_NAME, this.form);
      this.commonService.toggleControls(this.form, interBankAddrFields, true);
      this.structuredAddressService.clearFieldValue(FccGlobalConstant.FT_INTERMEDIARY_BANK_COUNTRY, this.form);
      this.ftMT103ProductService.hideInterBank(this.form);
      this.structuredAddressService.clearFieldValue(FccGlobalConstant.FT_INTERMEDIARY_BANK_BIC, this.form);
      this.form.get(FccGlobalConstant.FT_INTERMEDIARY_BANK_TOGGLE)?.setValue('Y');
      this.ftMT103ProductService.toggleInterBankFields(this.form, 'FT', null, true);
      this.structuredAddressService.clearFieldValue(FccGlobalConstant.FT_BENE_BANK_BIC, form);
      this.structuredAddressService.clearFieldValue(FccGlobalConstant.FT_BENE_BANK_NAME, form);
      this.structuredAddressService.clearFieldValue(FccGlobalConstant.FT_BENE_BANK_COUNTRY, form);
      this.structuredAddressService.clearFieldValue(FccGlobalConstant.FT_BENE_BANK_COUNTRY, form);
      this.structuredAddressService.clearFieldValue(FccGlobalConstant.FT_BENE_LEI, form);
      this.ftMT103ProductService.clearMT103Fields(form);
      this.form.get(FccGlobalConstant.FT_BENE_ACT_ID).setValue(null);
      this.form.get('ftBeneActPab').setValue(null);
      this.form.get(FccGlobalConstant.FT_BENE_NAME)['params']['shortDescription'] = FccGlobalConstant.EMPTY_STRING;
      this.structuredAddressService.clearFieldValue(FccGlobalConstant.FT_BENE_ACC, form);
      this.form.get(FccGlobalConstant.FT_INTERMEDIARY_BANK_TOGGLE)[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED]= false;
      this.commonService.beneDefaultEmailId.next(null);
    }
  }

  onBlurFtBeneficiaryLEI() {
    this.structuredAddressService.transformLEICode(this.form, ftBeneficiary);
    this.structuredAddressService.setValidationsOnLEI(this.form, ftBeneficiary, this.LEIValidationRegex);
  }

  onClickFtBeneficiaryBanklookUpIcon() {
    this.cashCommonDataService.swiftBanksLookup(this.form, 'ftBeneficiaryBank');
  }

  onClickFtIntermediaryBanklookUpIcon() {
    this.cashCommonDataService.swiftBanksLookup(this.form, 'ftIntermediaryBank');
  }

  onClickFtIntermediaryBankToggle(event?, checked?) {
    this.ftMT103ProductService.toggleInterBankFields(this.form, this.productCode, event, checked);
  }

  onBlurFtBeneficiaryBankswiftCode() {
    this.ftMT103ProductService.validateSwiftCode(this.form, 'ftBeneficiaryBank');
    this.validateSwiftBicFromBackend(this.form, 'ftBeneficiaryBank');
    this.cashCommonDataService.handleSwiftBicCodeField(this.form, 'ftBeneficiaryBank');
  }

  onBlurFtBeneficiaryName(){
    const readOnly = false;
    this.ftMT103ProductService.markBeneFieldsReadOnly(this.form, readOnly, FccGlobalConstant.EMPTY_STRING);
    this.ftMT103ProductService.markBeneBankFieldsReadOnly(this.form, readOnly, FccGlobalConstant.EMPTY_STRING);
    this.ftMT103ProductService.markBranchAddressFieldsReadOnly(this.form, readOnly, FccGlobalConstant.EMPTY_STRING);
    this.setReadOnlyFields(this.form,[FccGlobalConstant.FT_BENE_NAME, FccGlobalConstant.FT_BENE_ACC],false);
    this.setReadonlyClass(this.form,[FccGlobalConstant.FT_BENE_NAME, FccGlobalConstant.FT_BENE_ACC],FccGlobalConstant.EMPTY_STRING);
  }

  onBlurFtIntermediaryBankswiftCode() {
    this.ftMT103ProductService.validateSwiftCode(this.form, 'ftIntermediaryBank');
    this.validateSwiftBicFromBackend(this.form, 'ftIntermediaryBank');
    if(!this.ftMT103ProductService.isInvalid){
    this.cashCommonDataService.handleSwiftBicCodeField(this.form, 'ftIntermediaryBank');
    }
  }

  onClickFtBeneficiaryBankBranchAddress_flag(event, checked) {
    this.ftMT103ProductService.toggleBankBranchFields(this.form, event, checked);
  }

  onClickFtCurCode(event){
    this.fetchBankHolidays();
    this.onClickCurrency(event);
    this.holidayCalendarService.validateDate(this.form,FccGlobalConstant.FT_TRANSFER_DATE);
    this.holidayCalendarService.validateDate(this.form,FccGlobalConstant.FT_START_DATE);
    this.recurringService.validateStartDate(this.form ,FccGlobalConstant.FT_START_DATE);
    this.cashCommonDataService.resetAmount(this.form, FccGlobalConstant.FT_CURRCODE, FccGlobalConstant.FT_AMOUNT_FIELD);
  }

  onClickFtChargeOption(event: any) {
    if (event?.value) {
      this.form.get(FccGlobalConstant.FT_CHARGE_OPTION).setValue(event.value);
      this.controlDebitAcc(this.debitAccFlag);
      this.form.updateValueAndValidity();
    }
  }

  controlDebitAcc(isDebitAccVisible){
    let initialIsDebitAccVisible = isDebitAccVisible;
    initialIsDebitAccVisible = this.form.get(FccGlobalConstant.FT_CHARGE_OPTION).value == FccGlobalConstant.CHARGE_BEN ? false : true;
    this.form.get(FccGlobalConstant.FT_DEBIT_ACC)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = initialIsDebitAccVisible;
    this.form.get(FccGlobalConstant.FT_DEBIT_AC_iCONS)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = initialIsDebitAccVisible;
    this.form.get(FccGlobalConstant.FT_DEBIT_AC_UNDO_iCONS)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= initialIsDebitAccVisible;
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
    if(this.form.get(FccGlobalConstant.FT_CURRCODE)?.value){
      const currCode = this.form.get(FccGlobalConstant.FT_CURRCODE).value.label;
      const ftBeneAct = this.form.get('ftBeneActId').value;
      this.checkAmountValidation(currCode, ftBeneAct);
      if(this.childProductMode) {
        this.form.get('recurringftEndDate')?.setErrors(null);
        this.form.get('recurringftFrequency')?.setErrors(null);
        this.form.get('recurringftNoOfTransactions')?.setErrors(null);
        this.form.updateValueAndValidity();
      }
    }
  }

  onFocusFtAmt() {
    this.OnClickAmountFieldHandler(FccGlobalConstant.FT_AMOUNT_FIELD);
    if(this.form.get(FccGlobalConstant.FT_CURRCODE)?.value){
      const currCode = this.form.get(FccGlobalConstant.FT_CURRCODE).value.label;
      const ftBeneAct = this.form.get('ftBeneActId').value;
      this.checkAmountValidation(currCode, ftBeneAct);
    }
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
      this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).setValidators([Validators.pattern(this.commonService.getRegexBasedOnlanguage())]);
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
    const ftBeneAct = this.form.get('ftBeneActId').value;
      this.checkAmountValidation(currCode, ftBeneAct);
  }

   onChangeAmountToUtilise(event){
    this.commonService.amountValidation(this.form, this.form.get(FccGlobalConstant.AMOUNT_TO_UTILISE_CURRENCY+1)?.value);
    this.commonService.onChangeAmountToUtilise.next(event.target.id);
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
      this.commonService.isAmtInvalid = true;
    }
    else{
      this.commonService.isAmtInvalid = false;
    }
  }

  onClickFtDebitAccIcons(_event: any) {
    this.cashCommonDataService.getTransferFromLookup(this.form, this.childProductMode, FccGlobalConstant.FT_DEBIT_ACC);
    this.isDebitFieldDirty = this.form.get(FccGlobalConstant.FT_DEBIT_ACC_NO)?.value ? true : false;
    this.commonService.changeIconColor(this.isDebitFieldDirty);
  }

  onKeyupFtDebitAccIcons(event: any) {
    const keycodeIs = event.which || event.keyCode;
    if (keycodeIs === FccGlobalConstant.LENGTH_13) {
     this.onClickFtDebitAccIcons(event);
    }
  }

  onClickFtDebitAccUndoIcons() {
    this.undoDebitAc();
    this.commonService.changeIconColor(this.isDebitFieldDirty);
  }

  undoDebitAc(){
    if(this.form.get(FccGlobalConstant.FT_DEBIT_ACC)?.value){
      this.form.get(FccGlobalConstant.FT_DEBIT_ACC).setValue(null);
      this.form.markAsUntouched();
    }
      this.isDebitFieldDirty = false;
  }

  onKeyupFtDebitAccUndoIcons(event: any) {
    const keycodeIs = event.which || event.keyCode;
    if (keycodeIs === FccGlobalConstant.LENGTH_13) {
     this.onClickFtDebitAccUndoIcons();
    }
  }

  setBeneNotifyEmailOption(){
    if (this.form.get([FccGlobalConstant.FT_BENE_NOTIFY_EMAIL_OPTION]).value == FccGlobalConstant.DEFAULT_EMAIL &&
      this.commonService.isNonEmptyValue(this.form.get([FccGlobalConstant.FT_BENE_EMAIL_ADDRESS_TEXT_VIEW]).value)) {
      this.beneDefaultEmailId = this.form.get([FccGlobalConstant.FT_BENE_EMAIL_ADDRESS_TEXT_VIEW]).value;
      this.commonService.beneDefaultEmailId.next(this.beneDefaultEmailId);
    } else if (this.form.get([FccGlobalConstant.FT_BENE_NOTIFY_EMAIL_OPTION]).value == FccGlobalConstant.EMAIL_ALTERNATIVE) {
      this.commonService.beneDefaultEmailId.next(null);
    }
    this.getBeneNotifyEmailOptions();
  }

  getBeneNotifyEmailOptions() {
    const opts = [];
    if (this.form.get(FccGlobalConstant.FT_BENE_NOTIFY_EMAIL_OPTION).value == FccGlobalConstant.EMAIL_ALTERNATIVE &&
      this.commonService.isnonEMptyString(this.form.get(FccConstants.FT_EMAIL_ADDRESS_CHIPS).value) &&
      this.form.get(FccConstants.FT_EMAIL_ADDRESS_CHIPS)[FccGlobalConstant.OPTIONS].length == 0) {
      this.form.get(FccConstants.FT_EMAIL_ADDRESS_CHIPS).value.split(';').forEach((ele, i) => {
        opts.push({
          label: ele,
          value: ele,
          disabled: false,
          icon: undefined
        });
      });
      this.patchFieldParameters(this.form.get(FccConstants.FT_EMAIL_ADDRESS_CHIPS), { options: opts });
      this.beneDefaultEmailId = this.commonService.isnonEMptyString(this.form.get('bene_email_1').value) ?
      this.form.get('bene_email_1').value : this.form.get('bene_email_2').value;
      this.form.get(FccConstants.FT_EMAIL_ADDR_TEXT_VIEW).setValue(this.beneDefaultEmailId);
      this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).setValue(null);
    }
  }

  getBeneDefaultEmailId() {
    if (this.form.get([FccGlobalConstant.FT_BENE_NOTIFY_EMAIL_OPTION]).value == 'default_email' &&
      this.commonService.isNonEmptyValue(this.form.get([FccGlobalConstant.FT_BENE_EMAIL_ADDRESS_TEXT_VIEW]).value)) {
      this.beneDefaultEmailId = this.form.get([FccGlobalConstant.FT_BENE_EMAIL_ADDRESS_TEXT_VIEW]).value;
      this.form.get(FccConstants.MAX_EMAIL_MSG)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).setValue(null);
      if (this.form.get(FccConstants.FT_NOTIFY_BENE_TOGGLE).value === 'Y') {
        this.onClickFtNotifyBeneficiaryToggle(null, true);
      }
    }
  }

  onClickFtNotifyBeneficiaryToggle(event?: any, checked?: any) {
    const opts = this.form.get(FccConstants.FT_EMAIL_ADDRESS_CHIPS)[FccGlobalConstant.PARAMS][this.options];
    if (this.commonService.isEmptyValue(this.form.get(FccConstants.FT_NOTIFY_BENE_EMAIL_OPTIONS).value)) {
      this.form.get(FccConstants.FT_NOTIFY_BENE_EMAIL_OPTIONS).setValue('default_email');
      this.form.get(FccConstants.FT_NOTIFY_BENE_EMAIL_OPTIONS)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= true;
      this.form.updateValueAndValidity();
    }

    if (opts?.length === this.notifyBeneMaxEmailCount) {
      this.form.get(FccConstants.MAX_EMAIL_MSG)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= true;
      this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
      this.form.get(FccConstants.FT_EMAIL_ADDR_ADD_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
    }

    if (event?.checked === false && (!this.commonService.isEmptyValue(this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).value) ||
     opts?.length > 0) && this.form.get(FccConstants.FT_NOTIFY_BENE_EMAIL_OPTIONS).value === FccGlobalConstant.EMAIL_ALTERNATIVE) {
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
        this.commonService.isEmptyValue(this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).value) && opts?.length === 0) {
          this.form.get(FccConstants.FT_EMAIL_ADDR_TEXT_VIEW).setValue(this.beneDefaultEmailId);
          this.form.get(FccConstants.FT_NOTIFY_BENE_EMAIL_OPTIONS).setValue('default_email');
        } else {
          this.form.get(FccConstants.FT_NOTIFY_BENE_EMAIL_OPTIONS).setValue(FccGlobalConstant.EMAIL_ALTERNATIVE);
        }

        if(this.commonService.isEmptyValue(this.beneDefaultEmailId)) {
          this.form.get(FccConstants.FT_NOTIFY_BENE_EMAIL_OPTIONS)[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = true;
        } else {
          this.form.get(FccConstants.FT_NOTIFY_BENE_EMAIL_OPTIONS)[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
        }

        if (this.form.get(FccConstants.FT_NOTIFY_BENE_EMAIL_OPTIONS).value === 'default_email') {
          this.form.get(FccConstants.FT_EMAIL_ADDR_TEXT_VIEW)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= true;
          this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
          this.form.get(FccConstants.FT_NOTIFY_BENE_EMAIL_OPTIONS)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= true;
          this.form.get(FccConstants.FT_EMAIL_ADDR_ADD_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
          this.form.get(FccConstants.FT_EMAIL_ADDRESS_CHIPS)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
          this.form.get(FccConstants.FT_EMAIL_ADDR_TEXT_DUMMY).setValue(this.beneDefaultEmailId);
          this.patchFieldParameters(this.form.get(FccConstants.FT_EMAIL_ADDRESS_CHIPS), { options: [] });
        }
        else {
          this.form.get(FccConstants.FT_EMAIL_ADDR_TEXT_VIEW)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
          children.forEach((key) => {
            if(this.form.get(key)) {
              this.form.get(key)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= true;
              this.form.get(key).updateValueAndValidity();
            }
          });
        }
      } else {
        this.form.get(FccConstants.FT_EMAIL_ADDR_TEXT_VIEW)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
        children.forEach((key) => {
          if(this.form.get(key)) {
            this.form.get(key)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
            this.form.get(key).updateValueAndValidity();
          }
        });
      }
    }
    this.form.updateValueAndValidity();
  }

  onClickFtNotifyBeneficiaryEmailOptions(event?: any,ftToggle?: any){
    const keys = ['ftEmailAddressAddButton', 'ftEmailAddressChips'];
    const opts = this.form.get(FccConstants.FT_EMAIL_ADDRESS_CHIPS)[FccGlobalConstant.PARAMS][this.options];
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
        this.form.get(FccConstants.FT_NOTIFY_BENE_EMAIL_OPTIONS).setValue(FccGlobalConstant.EMAIL_ALTERNATIVE);
        this.form.updateValueAndValidity();
      });

    } else if (opts?.length > 0 || (this.form.get(FccConstants.FT_NOTIFY_BENE_EMAIL_OPTIONS).value ==='default_email' &&
      this.commonService.isnonEMptyString(this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).value)) || ftToggle) {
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
          this.form.get(FccConstants.FT_NOTIFY_BENE_EMAIL_OPTIONS).setValue(FccGlobalConstant.EMAIL_ALTERNATIVE);
          if (ftToggle) {
            this.form.get(FccConstants.FT_NOTIFY_BENE_TOGGLE).setValue('Y');
          }
        }
      });

      dialogRef.onClose.subscribe((result: any) => {
        if (result.toLowerCase() !== 'yes') {
          this.form.get(FccConstants.FT_NOTIFY_BENE_EMAIL_OPTIONS).setValue(FccGlobalConstant.EMAIL_ALTERNATIVE);
          if(ftToggle) {
            this.form.get(FccConstants.FT_NOTIFY_BENE_TOGGLE).setValue('Y');
          }
        } else {
          confirmResult = true;
          this.form.get(FccConstants.MAX_EMAIL_MSG)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
          this.patchFieldParameters(this.form.get(FccConstants.FT_EMAIL_ADDRESS_CHIPS), { options: [] });
          this.form.get(FccConstants.FT_EMAIL_ADDRESS_CHIPS).setValue(null);
          this.form.get(FccConstants.FT_EMAIL_ADDR_ADD_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] =
          'iconStyleFtAddEmailDisable';
          this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).reset();
          if(!ftToggle) {
            this.onClickFtNotifyBeneficiaryEmailOptions();
          } else {
            this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).setValue(null);
            const children = ['ftNotifyBeneficiaryEmailOptions', 'ftEmailAddressText',
              'ftEmailAddressAddButton', 'ftEmailAddressChips'];
            children.forEach((key) => {
              if(this.form.get(key)) {
                this.form.get(key)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
                this.form.get(key).updateValueAndValidity();
              }
            });
          }
        }
      });
    } else if (this.form.get(FccConstants.FT_NOTIFY_BENE_EMAIL_OPTIONS).value === 'default_email') {
        keys.forEach((key) => {
          this.form.get(key)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
          if (key === keys[1]) {
            this.patchFieldParameters(this.form.get(key), { options: [] });
          }
          this.form.get(key).updateValueAndValidity();
        });
        if(this.commonService.isnonEMptyString(this.beneDefaultEmailId)){
          this.form.get(FccConstants.FT_EMAIL_ADDR_TEXT_VIEW).setValue(this.beneDefaultEmailId);
          this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
          this.form.get(FccConstants.FT_EMAIL_ADDR_TEXT_VIEW)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= true;
        }
        this.form.get(FccConstants.FT_EMAIL_ADDR_TEXT_DUMMY).setValue(this.beneDefaultEmailId);
        this.form.get(FccConstants.FT_EMAIL_ADDR_TEXT_VIEW)[FccGlobalConstant.PARAMS][FccGlobalConstant.PREVIEW_SCREEN] = true;
    } else {
        this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= true;
        this.form.get(FccConstants.FT_EMAIL_ADDR_TEXT_VIEW)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
        keys.forEach((key) => {
          this.form.get(key)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= true;
          this.form.get(key).updateValueAndValidity();
        });
        if(this.commonService.isnonEMptyString(this.beneDefaultEmailId)){
          this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).setValue(null);
        }
        this.form.get(FccConstants.FT_EMAIL_ADDR_TEXT_VIEW)[FccGlobalConstant.PARAMS][FccGlobalConstant.PREVIEW_SCREEN] = false;
        this.form.get(FccConstants.FT_EMAIL_ADDR_TEXT_DUMMY).setValue(this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).value);
      }

    this.form.updateValueAndValidity();
  }

  onBlurFtEmailAddressText(_event: any) {
    if (this.commonService.isnonEMptyString(this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).value) &&
      this.form.get(FccConstants.FT_NOTIFY_BENE_EMAIL_OPTIONS).value === 'default_email') {
      this.form.get(FccConstants.FT_EMAIL_ADDR_TEXT_DUMMY).setValue(this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).value);
    } else if (this.commonService.isnonEMptyString(this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).value) &&
      this.form.get(FccConstants.FT_NOTIFY_BENE_EMAIL_OPTIONS).value !== 'default_email') {
      const regex = new RegExp(FccGlobalConstant.EMAIL_VALIDATION);
      const isValid = regex.test(_event.target.value);
      if (!isValid) {
        this.form.get(FccConstants.FT_EMAIL_ADDR_ADD_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] =
        'iconStyleFtAddEmailDisable';
        this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).markAsDirty();
        this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).markAsTouched();
        this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).setErrors({ validEmail: true });
      } else {
        this.form.get(FccConstants.FT_EMAIL_ADDR_ADD_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] =
        'iconStyleFtAddEmail';
        this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).clearValidators();
      }
    this.form.updateValueAndValidity();
    }
  }

  onKeyupFtEmailAddressText(_event: any) {
    if (this.commonService.isnonEMptyString(this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).value) &&
    this.form.get(FccConstants.FT_NOTIFY_BENE_EMAIL_OPTIONS).value === 'default_email') {
      this.form.get(FccConstants.FT_EMAIL_ADDR_TEXT_DUMMY).setValue(this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).value);
    } else if (this.commonService.isnonEMptyString(this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).value) &&
      this.form.get(FccConstants.FT_NOTIFY_BENE_EMAIL_OPTIONS).value !== 'default_email') {
      const regex = new RegExp(FccGlobalConstant.EMAIL_VALIDATION);
      const isValid = regex.test(_event.target.value);
      if (!isValid) {
        if(this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).valid) {
          this.form.get(FccConstants.FT_EMAIL_ADDR_ADD_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] =
          'iconStyleFtAddEmailDisable';
          this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).markAsDirty();
          this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).markAsTouched();
          this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).setErrors({ validEmail: true });
        }
      } else {
        this.form.get(FccConstants.FT_EMAIL_ADDR_ADD_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] =
        'iconStyleFtAddEmail';
        this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).clearValidators();
      }

      this.form.updateValueAndValidity();
    }
  }

  onKeyupFtEmailAddressAddButton(event: any) {
    if (event.keyCode === FccGlobalConstant.LENGTH_13){
      this.onClickFtEmailAddressAddButton(event);
    }
  }

  onClickFtEmailAddressAddButton(_event: any) {
    if (this.commonService.isnonEMptyString(this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).value)) {
      const opts = this.form.get(FccConstants.FT_EMAIL_ADDRESS_CHIPS)[FccGlobalConstant.PARAMS][this.options];
      this.form.get(FccConstants.FT_EMAIL_ADDR_ADD_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] =
      'iconStyleFtAddEmailDisable';
      if (opts?.length) {
        opts.push({
          label: this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).value,
          value: this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).value,
          disabled: false,
          icon: undefined
        });
        this.patchFieldParameters(this.form.get(FccConstants.FT_EMAIL_ADDRESS_CHIPS), { options: opts });
        this.setEmailAddress(opts);
        if (opts?.length === this.notifyBeneMaxEmailCount) {
          this.form.get(FccConstants.MAX_EMAIL_MSG)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= true;
          this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
          this.form.get(FccConstants.FT_EMAIL_ADDR_ADD_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;
        }
        this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).reset();
        this.form.updateValueAndValidity();
      } else {
        this.patchFieldParameters(this.form.get(FccConstants.FT_EMAIL_ADDRESS_CHIPS), { options: [] });
        opts.push({
          label: this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).value,
          value: this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).value,
          disabled: false,
          icon: undefined
        });
        this.patchFieldParameters(this.form.get(FccConstants.FT_EMAIL_ADDRESS_CHIPS), { options: opts });
        this.setEmailAddress(opts);
        this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).reset();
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
    this.form.get(FccConstants.FT_EMAIL_ADDR_TEXT_DUMMY).setValue(emailAddress);
  }

  onKeypressCancelIcon(event: any, value: any) {
    if (event.keyCode === FccGlobalConstant.LENGTH_13){
      this.onClickCancelIcon(event, value);
    }
  }

  onClickCancelIcon(_event: any, value: any) {
    const target = _event.target || _event.srcElement || _event.currentTarget;
    const opts = this.form.get(FccConstants.FT_EMAIL_ADDRESS_CHIPS)[FccGlobalConstant.PARAMS][this.options];
    opts.splice(target.attributes.id.value, 1);
    this.setEmailAddress(opts);
    this.patchFieldParameters(this.form.get(FccConstants.FT_EMAIL_ADDRESS_CHIPS), { options: [...opts] });
    if (opts?.length < this.notifyBeneMaxEmailCount) {
      this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= true;
      this.form.get(FccConstants.FT_EMAIL_ADDR_ADD_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= true;
      this.form.get(FccConstants.MAX_EMAIL_MSG)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]= false;

    }
    this.form.get(FccConstants.FT_EMAIL_ADDRESS_TEXT).reset();
    this.form.updateValueAndValidity();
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
  }
  }

  onClickRecurringftFrequency(event: any){
    this.recurringService.onclickfrequencyDropdown(event,this.form);
    this.recurringService.ValidateNoOfTransactions(this.form);
    this.recurringService.cleardFieldValueOnstartdateChange(this.form);
    this.recurringService.recurringFreqModeVal = this.form.get(FccConstants.RECURRING_FT_FREQUENCY)?.value?.value;
    this.recurringService.enableDisableRecurrFields(this.form);
  }

  onClickRecurringftStartDate(){
    this.recurringService.isRecurrValueLoaded = true;
    this.recurringService.validateStartDate(this.form,FccGlobalConstant.FT_START_DATE);
    this.form.get(FccGlobalConstant.FT_TRANSFER_DATE).setValue(
      this.form.get(FccGlobalConstant.FT_START_DATE).value);
    this.form.get(FccGlobalConstant.FT_TRANSFER_DATE).updateValueAndValidity();
    this.recurringService.cleardFieldValueOnstartdateChange(this.form);
    this.recurringService.recurringInitialStartDate = this.form.get(FccConstants.RECURRING_FT_START_DATE).value;
    this.form.get(FccConstants.RECURRING_FT_END_DATE)[FccGlobalConstant.PARAMS]['minDate'] =
    this.form.get(FccConstants.RECURRING_FT_START_DATE).value;
    this.recurringService.enableDisableRecurrFields(this.form);
  }

  onFocusRecurringftNoOfTransactions(){
    const count = this.recurringService.checkStartDateNfrequency(this.form);
    if(count > 0){
      this.form.get(FccConstants.RECURRING_NO_OF_TRANSACTIONS).setValue(null);
      this.form.get(FccConstants.RECURRING_NO_OF_TRANSACTIONS)[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = true;
      return;
    } else {
      this.form.get(FccConstants.RECURRING_NO_OF_TRANSACTIONS)[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
    }
  }

  onBlurRecurringftNoOfTransactions(){
    this.recurringService.ValidateNoOfTransactions(this.form);
    const endDate = this.recurringService.calculateRecurringEndDate(
      this.form.get(FccConstants.RECURRING_FT_START_DATE).value, this.form.get(FccConstants.RECURRING_FT_FREQUENCY).value.value,
    this.form.get(FccConstants.RECURRING_NO_OF_TRANSACTIONS).value,
    this.form.get(FccConstants.RECURRING_RECURON_OPTIONS).value);
    this.form.get(FccConstants.RECURRING_FT_END_DATE).setValue(endDate);
    this.recurringService.validateRecurrEndDate(this.form, this.form.get('recurringftStartDate').value, 
    this.form.get('recurringftEndDate').value, 'recurringftEndDate'); 
  }

  onClickRecurringftNoOfTransactions(){
    this.recurringService.ValidateNoOfTransactions(this.form);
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

  onClickRecurringrecuronOptions(){
    const date = new Date(this.form.get(FccConstants.RECURRING_FT_START_DATE).value);
    const exactDate = date.getDate();
    this.recurringService.openConfirmationPopup(this.form, exactDate);
    const endDate = this.recurringService.calculateRecurringEndDate(
      this.form.get(FccConstants.RECURRING_FT_START_DATE).value, this.form.get(FccConstants.RECURRING_FT_FREQUENCY).value.value,
    this.form.get(FccConstants.RECURRING_NO_OF_TRANSACTIONS).value,
    this.form.get(FccConstants.RECURRING_RECURON_OPTIONS).value);
    this.form.get(FccConstants.RECURRING_FT_END_DATE).setValue(endDate);
  }
  onClickRecurringftEndDate(){
    const count = this.recurringService.checkStartDateNfrequency(this.form);
    this.recurringService.recurrEndDateSelectedVal = this.form.get(FccConstants.RECURRING_FT_END_DATE).value;
    if(count > 0){
      this.form.get(FccConstants.RECURRING_FT_END_DATE).setValue(null);
      return;
    }
    this.recurringService.validateStartDate(this.form,FccConstants.RECURRING_FT_END_DATE);
    this.onBlurRecurringftEndDate();

  }
  onBlurRecurringftEndDate() {
    const recurrOnOptValue = this.form.get(FccConstants.RECURRING_RECURON_OPTIONS).value;
    this.recurringService.validateRecurrEndDate(this.form, this.form.get(FccConstants.RECURRING_FT_START_DATE).value,
    this.form.get(FccConstants.RECURRING_FT_END_DATE).value, FccConstants.RECURRING_FT_END_DATE);
    const noOfTransactions =
    this.recurringService.calculateRecurringNoOfTransfers(this.form.get(FccConstants.RECURRING_FT_START_DATE).value,
    this.form.get(FccConstants.RECURRING_FT_END_DATE).value,
        this.form.get(FccConstants.RECURRING_FT_FREQUENCY).value.value, recurrOnOptValue === '01');
    this.form.get(FccConstants.RECURRING_NO_OF_TRANSACTIONS).setValue(noOfTransactions);
      this.onBlurRecurringftNoOfTransactions();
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
          this.form.get(FccConstants.ATTACHMENT_DETAILS_BUTTON)[this.params][FccGlobalConstant.RENDERED] = false;
          this.form.get(FccConstants.ATTACHMENT_DETAILS_BUTTON).setErrors(null);
          this.form.updateValueAndValidity();
        }
      });
      this.commonService.errorResponse$.subscribe(response => {
        if(response && !this.childProductMode){
          this.form.get(FccConstants.ATTACHMENT_DETAILS_BUTTON).markAsTouched();
          this.form.get(FccConstants.ATTACHMENT_DETAILS_BUTTON).setErrors({ GenericSaveError : true });
          this.form.updateValueAndValidity();
        }
      });
    }
    this.form.get(FccConstants.ATTACHMENT_DETAILS_BUTTON)[FccGlobalConstant.PARAMS]['clicked'] = true;
  }

  showAttachmentFields(showAttachmentSection){
    this.form.get(FccConstants.ATTACHMENT_DETAILS_BUTTON)[this.params][FccGlobalConstant.RENDERED] = false;
    this.form.get(FccConstants.ATTACHMENT_DETAILS_BUTTON).setErrors(null);
    this.attachmentFields.forEach(ele => {
      this.form.get(ele)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = showAttachmentSection;
    });
    this.form.updateValueAndValidity();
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

  onBlurFtBeneficiaryAccount() {
    this.form.addFCCValidators(
      'ftBeneficiaryAccount',
      Validators.pattern(this.beneregex),
      0
    );
    this.ftMT103ProductService.validateBeneficiaryAccount(this.form);
  }

  onClickFtBeneficiaryName(){
    this.validateBeneficiaryNameField();
  }

  onChangeFtBeneficiaryName(){
    this.validateBeneficiaryNameField();
  }

  validateBeneficiaryNameField(){
    if (this.commonService.isEmptyValue(this.form.get(FccGlobalConstant.FT_TRANSFER_FROM).value)) {
      this.form.get(FccGlobalConstant.FT_BENE_NAME).clearValidators();
      this.form.get(FccGlobalConstant.FT_BENE_NAME).setErrors({ invalidBeneNameField: true });
      this.form.get(FccGlobalConstant.FT_BENE_NAME).markAsDirty();
      this.form.get(FccGlobalConstant.FT_BENE_NAME).markAsTouched();
    } else {
      this.form.get(FccGlobalConstant.FT_BENE_NAME).setErrors(null);
      this.form.get(FccGlobalConstant.FT_BENE_NAME).updateValueAndValidity();
    }
  }

  ngAfterViewInit(): void {
    if(this.isAttachmentVisible && (this.mode === 'INITIATE' || this.mode === 'DRAFT') &&
      this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION) != FccGlobalConstant.TEMPLATE &&
      !this.form.get(FccConstants.ATTACHMENT_DETAILS_BUTTON)[FccGlobalConstant.PARAMS]['clicked']) {
      this.form.get(FccConstants.ATTACHMENT_DETAILS_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] =
      this.isAttachmentVisible;
    }

    if(this.isAttachmentVisible && this.childProductMode && this.commonService.isnonEMptyString(this.childComponentParams.childrefId)
      && this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION) != FccGlobalConstant.TEMPLATE){
      this.onClickAttachmentDetailsButton();
      this.form.get(FccConstants.ATTACHMENT_DETAILS_BUTTON)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    }

    if(this.isInterBankVisible) {
      this.form.get(ftIntermediaryBankToggle)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = this.isInterBankVisible;
    }

    if(this.isChargeAccVisible) {
      this.form.get(FccGlobalConstant.FT_DEBIT_ACC)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = this.isChargeAccVisible;
      this.form.get(FccGlobalConstant.FT_DEBIT_ACC)[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = true;
      this.form.get(FccGlobalConstant.FT_DEBIT_AC_iCONS)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = this.isChargeAccVisible;
      this.form.get(FccGlobalConstant.FT_DEBIT_AC_UNDO_iCONS)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] =
      this.isChargeAccVisible;
    }

    if (this.form && !this.commonService.isEmptyValue(this.dateError)) {
      this.form.get(FccGlobalConstant.FT_TRANSFER_DATE).setErrors(this.dateError);
      this.form.get(FccGlobalConstant.FT_TRANSFER_DATE).markAsTouched();
    }
    if(this.form && this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).errors !== null &&
      this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).errors.maxlength !== undefined) {
        this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).setErrors(null);
    }

    if(this.mode === FccGlobalConstant.DRAFT_OPTION){
      this.holidayCalendarService.validateDate(this.form,FccGlobalConstant.FT_TRANSFER_DATE);
      this.holidayCalendarService.validateDate(this.form,FccGlobalConstant.FT_START_DATE);
    }

    this.controlDebitAcc(this.debitAccFlag);
    this.commonService.changeIconColor(this.isDebitFieldDirty);
    if(this.mode === FccGlobalConstant.DRAFT_OPTION &&
      this.form.get(FccGlobalConstant.FT_CURRCODE)?.value && this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD)?.value){
      const currCode = this.form.get(FccGlobalConstant.FT_CURRCODE).value.label;
      this.checkAmountValidation(currCode, this.beneAct);
    }
    if(this.mode == FccGlobalConstant.DRAFT_OPTION && this.form.get(FccGlobalConstant.FT_RECURRING_TRANSFER_TOGGLE).value === 'Y'){
    this.form.get(FccGlobalConstant.FT_TRANSFER_DATE)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    this.recurringService.ValidateNoOfTransactions(this.form);
    }
 }

  ngAfterViewChecked(): void {
    this.CheckBeneEmailOptions();
    if(this.ftMT103ProductService.isInvalid){
      this.form.get('ftIntermediaryBankswiftCode').setErrors({ sameAsBeneficiaryError: true });
      this.form.get('ftIntermediaryBankswiftCode').markAsDirty();
      this.form.get('ftIntermediaryBankswiftCode').markAsTouched();
    }
    if (this.form.get(FccGlobalConstant.BROWSE_BUTTON)[FccGlobalConstant.PARAMS]['btndisable'] == false) {
      const element = document.getElementById("browseButton");
      element?.classList?.remove("mat-stroked-button");
    } else {
      const element = document.getElementById("browseButton");
      element?.classList?.add("mat-stroked-button");
    }
  }

  CheckBeneEmailOptions(){
    const emailOptionsElementRef = document.getElementById('ftNotifyBeneficiaryEmailOptions_default_email');
    this.beneDefaultEmailId = this.commonService.isnonEMptyString(this.form.get('bene_email_1')?.value) ?
      this.form.get('bene_email_1')?.value : this.form.get('bene_email_2')?.value;

    if (this.commonService.isEmptyValue(this.beneDefaultEmailId) && this.commonService.isNonEmptyValue(emailOptionsElementRef)) {
      this.renderer.addClass(emailOptionsElementRef,'grey-input');
    } else if(this.commonService.isNonEmptyValue(emailOptionsElementRef)){
      this.renderer.removeClass(emailOptionsElementRef,'grey-input');
    }
  }

  onClickPhraseIcon(_event, key) {
    this.phrasesService.getPhrasesDetails(this.form, FccGlobalConstant.PRODUCT_FT, key, '', true);
  }

  ngOnDestroy() {
    this.structuredAddressService.enableStructuredAddress = null;
    if(this.nonNumericCurrencyValidator &&
      this.commonService.isnonEMptyString(this.form?.get(FccGlobalConstant.FT_AMOUNT_FIELD)?.value)){
      this.form?.get(FccGlobalConstant.FT_AMOUNT_FIELD)?.setValidators([Validators.pattern(this.commonService.getRegexBasedOnlanguage())]);
      this.iso = this.commonService.isNonEmptyValue(this.form.get(FccGlobalConstant.FT_CURRCODE).value) &&
      this.commonService.isNonEmptyValue(this.form.get(FccGlobalConstant.FT_CURRCODE).value.currencyCode) ?
      this.form.get(FccGlobalConstant.FT_CURRCODE).value.currencyCode : null;
      if(this.commonService.isAmtInvalid || this.commonService.isAmtFieldEmpty){
        return;
      }
      if(!this.commonService.isValidAmountValue(this.form, FccGlobalConstant.FT_AMOUNT_FIELD,
        this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).value, this.iso,
        this.currencyDecimalplacesZero,
        this.currencyDecimalplacesThree)){
        return;
      }
    }
    this.recurringService.ValidateNoOfTransactions(this.form);
    this.stateService.setStateSection(FccConstants.FT_TPT_GENERAL_DETAILS, this.form);
    if (this.childProductMode) {
      this.commonService.announceMission(this.form?.valid ? FccGlobalConstant.no : FccGlobalConstant.CONFIRMATION_YES);
    }
    this.recurringService.isRecurrValueLoaded = false;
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

            }
          }
        });
    }
  }

  toTitleCase(value) {
    return value.replace(
      /\w\S*/g,
      (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
    );
  }

  validateSwiftBicFromBackend(form, prefix){
    const bicCode = form.get(`${prefix}swiftCode`).value;
    if(this.commonService.isNonEmptyValue(bicCode)){
    this.cashCommonDataService.fetchBankDetailsByBicCode(bicCode)
    .subscribe(response => {
    if(!response?.body?.valid){
      form.get(`${prefix}swiftCode`).setErrors({ bicCodeNotFound: true });
      form.get(`${prefix}swiftCode`).markAsDirty();
      form.get(`${prefix}swiftCode`).markAsTouched();
    }
    });
    }
  }
}
