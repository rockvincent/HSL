import { AfterViewInit, Component, Input, OnDestroy, OnInit } from '@angular/core';
import { BillpProductComponent } from '../billp-product/billp-product.component';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, SelectItem } from 'primeng';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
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
import { SessionValidateService } from '../../../../../../common/services/session-validate-service';
import { DatePipe } from '@angular/common';
import { HolidayCalendarService } from '../../../../../../common/services/holiday-calendar.service';
import { CorporateCommonService } from '../../../../../../corporate/common/services/common.service';
import { RecurringTransferService } from '../../services/recurring-transfer.service';
import { FtCashProductService } from '../../../../../cash/ft/cash-fund-transfer/services/ft-cash-product.service';
import { FTCommonService } from '../../services/ft-common.service';
import { AttachmentDetailsService } from '../../../../common/attachment-details.service';
import { PhrasesService } from './../../../../../../common/services/phrases.service';
import { FccConstants } from './../../../../../../common/core/fcc-constants';
import { Validators } from '@angular/forms';
import moment from 'moment';


@Component({
  selector: 'app-billp-general-detail',
  templateUrl: './billp-general-detail.component.html',
  styleUrls: ['./billp-general-detail.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: BillPaymentGeneralDetailsComponent }]
})
export class BillPaymentGeneralDetailsComponent extends BillpProductComponent implements OnInit, OnDestroy, AfterViewInit {
  form: FCCFormGroup;
  module = `${this.translateService.instant('tptGeneralDetails')}`;
  contextPath: any;
  progressivebar: number;
  barLength: any;
  mode: any;
  tnxTypeCode: any;
  option: any;
  productCode: any;
  subProductCode: any;
  refId: string;
  category: any;
  templateResponse: any;
  backToBackResponse: any;
  fieldsArray = [];
  sectionsArray = [];
  currency: SelectItem[] = [];
  sectionName = 'billpGeneralDetails';
  provisionalLCToggleValue: string;
  templateIDSubProdCode: any;
  templateKey: string;
  selectedCurrency: string = '';
  amountValidationConfig : any;
  bankDetails: any;
  recurringFields = ['recurringftFrequency','recurringftStartDate','recurringftEndDate','recurringftNoOfTransactions'];
  isAttachmentVisible = false;
  attachmentFields = ['attachmentDetailsLabel','attachmentDetails','fileMaxLimits','fileExtnText','fileUploadDragDrop','browseButton'];
  iso: any;

  constructor(protected commonService: CommonService, protected leftSectionService: LeftSectionService,
    protected holidayCalendarService: HolidayCalendarService, protected ftCommonService:FTCommonService,
    protected router: Router, protected translateService: TranslateService,
    protected prevNextService: PrevNextService,
    protected utilityService: UtilityService, protected saveDraftService: SaveDraftService,
    protected searchLayoutService: SearchLayoutService,
    protected formModelService: FormModelService, protected formControlService: FormControlService,
    protected stateService: ProductStateService, protected route: ActivatedRoute,
    protected eventEmitterService: EventEmitterService, protected transactionDetailService: TransactionDetailService,
    protected dialogService: DialogService,
    protected translate: TranslateService,
    public fccGlobalConstantService: FccGlobalConstantService, protected productMappingService: ProductMappingService,
    protected fileList: FilelistService, protected dialogRef: DynamicDialogRef,
    protected confirmationService: ConfirmationService, protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe,
    protected resolverService: ResolverService, protected fileListSvc: FilelistService,
    protected currencyConverterPipe: CurrencyConverterPipe,
    protected ftTptProductService: FtTptProductService,
    protected multiBankService: MultiBankService, protected phrasesService: PhrasesService,
    protected corporateCommonService: CorporateCommonService,
    protected dropdownAPIService: DropDownAPIService,
    protected taskService: FccTaskService, protected sessionValidation: SessionValidateService,
    protected dashboardService: DashboardService, protected cashCommonDataService: CashCommonDataService,
    protected recurringService: RecurringTransferService,
    public datepipe: DatePipe, protected cashFtService: FtCashProductService,
    protected attachmentDetailsService : AttachmentDetailsService) {
      super(eventEmitterService, stateService, commonService, translateService, confirmationService, customCommasInCurrenciesPipe,
      searchLayoutService, utilityService, resolverService, fileList, dialogRef, currencyConverterPipe, ftTptProductService);
    }

    ngOnInit(): void {
      super.ngOnInit();
      this.commonService.setExchangeRateConfiguration(undefined);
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
      this.commonService.loadDefaultConfiguration().subscribe(response => {
        if (response) {
          this.isAttachmentVisible = response.isCashAttachmentVisible;
        }
      });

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


      this.initializeFormGroup();   
      
      this.recurringService.initialize(this.form,this.productCode,this.subProductCode,
        FccGlobalConstant.FT_RECURRING_TRANSFER_TOGGLE);
      this.onClickFtRecurringTransferToggle('');
      this.form = this.recurringService.recurringftFrequency(this.form);
      this.recurringService.ValidateNoOfTransactions(this.form);
      this.recurringService.getstartDateForRecurring(this.form,this.productCode,this.subProductCode);

      if(this.mode === FccGlobalConstant.DRAFT_OPTION){
        this.form.get('attachmentDetailsButton')[this.params][FccGlobalConstant.RENDERED] = false;
        if(this.isAttachmentVisible){
          this.onClickAttachmentDetailsButton();
        }
      }
    }

    ngAfterViewInit(): void {
      if(this.isAttachmentVisible && 
        !this.form.get('attachmentDetailsButton')[FccGlobalConstant.PARAMS]['clicked']) {
      this.form.get('attachmentDetailsButton')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = this.isAttachmentVisible; 
    }
    if(this.form && this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).errors !== null &&
      this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).errors.maxlength !== undefined) {
        this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).setErrors(null);
    }
    if(this.commonService.isNonEmptyValue(this.form.get('ftAmt').value)) {
      this.onBlurFtAmt();
    }
    }

    initializeFormGroup() {
      const sectionName = FccConstants.FT_BILLP_GENERAL_DETAILS;
      this.productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
      this.subProductCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.SUB_PRODUCT_CODE);
      this.option = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION);
      this.form = this.stateService.getSectionData(sectionName);
      
      this.form = this.cashCommonDataService.loadEntity(this.form, FccGlobalConstant.FT_ENTITY, FccGlobalConstant.FT_BANK);
      this.form = this.cashCommonDataService.loadBankList(this.form, FccGlobalConstant.FT_BANK,
        FccGlobalConstant.FT_ENTITY, true, this.subProductCode);
      this.form.get('ftType').setValue(FccGlobalConstant.FT_TYPE_CODE);
      this.form.get('productType').setValue(this.subProductCode);
      const customerPayeeId = this.commonService.getOtherModelId() ? this.commonService.getOtherModelId() 
      : this.commonService.getQueryParametersFromKey('otherId');
      this.cashCommonDataService.getCustomerPayeeDetails(customerPayeeId).subscribe(response => {
        if(response) {
          this.form.get('payeeName').setValue(response.payee_name);
          this.form.get('customerPayeeCode').setValue(response.customer_payee_id);
          this.form.get('masterPayeeCode').setValue(response.master_payee_id);
          this.form.get('payeeCode').setValue(response.payee_code);
          this.form.get('payeeType').setValue(response.payee_type);
          this.form.get('payeeCategory').setValue(response.payee_category);
          this.form.updateValueAndValidity();
          this.cashCommonDataService.setBillPCurCode(response.cur_code);
          this.getCurrencyDetail();
        }
      });
      this.patchDropdownValues();
    
      this.form.updateValueAndValidity();
      window.scroll(0,0);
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

    onClickBank(event: any) {
      if (event?.value) {
        this.resetFields();
        this.form.get(FccGlobalConstant.FT_BANK).setValue(event.value);
      }
      this.form.get(FccGlobalConstant.FT_BANK).updateValueAndValidity();
      this.recurringService.initialize(this.form,this.productCode,this.subProductCode,"ftRecurringTransferToggle");
      this.fetchBankHolidays();
    }

    getCurrencyDetail() {
      if (this.form.get('ftCurCode')[FccGlobalConstant.OPTIONS] && this.form.get('ftCurCode')[FccGlobalConstant.OPTIONS].length === 0
          && this.currency?.length === 0) {
        this.commonService.userCurrencies('').subscribe(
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
                  this.selectedCurrency = this.cashCommonDataService.getBillPCurCode();
                  if(this.selectedCurrency) {
                    const currCode = this.currency.filter((item) => item.label == this.selectedCurrency);
                    if(currCode.length) {
                      this.form.get('ftCurCode').setValue(currCode[0].value);
                      this.form.get('ftCurCode')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = true;
                      this.form.get('ftCurCode')[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = true;
                    }
                  }
                }
            }
          });
      }
    }

    onClickFtAmt() {
      this.OnClickAmountFieldHandler(FccGlobalConstant.FT_AMOUNT_FIELD);
      const amountValue = this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).value;
      if(this.commonService.isnonEMptyString(amountValue)){
        this.form.get(FccGlobalConstant.FT_AMOUNT_FIELD).setValue(
        this.commonService.removeAmountFormatting(amountValue));
      }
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
      this.validateMaxAmount();
      this.fetchBankHolidays();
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

    getCutoffTime(currCode, amount, bankAbbvName) {
      this.cashCommonDataService.getHolidayCutoff(currCode,amount,this.productCode, this.subProductCode,bankAbbvName,
        this.bankDetails.timezone).subscribe((response)=>{
        let cutOffTime;
        if (response && response.time) {
          const timeZone = this.bankDetails.bankTimezone? this.bankDetails.bankTimezone : this.bankDetails.timezone;
          cutOffTime = response.time.split(':')
          .map((item) => item.length == 1 ? FccGlobalConstant.ZERO_STRING+item : item).join(':');
          this.form.get(FccGlobalConstant.FT_NOTE)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
          this.form.get(FccGlobalConstant.FT_NOTE).setValue(`${this.translateService.instant(FccGlobalConstant.FT_NOTE,
          { cutOffTime:`${moment().tz(timeZone).
            format(FccGlobalConstant.DATE_FORMAT_1.toUpperCase())} ${cutOffTime}
            ${ moment().tz(timeZone).format('z') }` })}`);
        }
        this.form.updateValueAndValidity();
      });
    }

    toTitleCase(value) {
      return value.replace(
        /\w\S*/g,
        (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
      );
    }

    onClickPhraseIcon(_event, key) {
      this.phrasesService.getPhrasesDetails(this.form, FccGlobalConstant.PRODUCT_FT, key, '', true);
    }

    onClickFtTransferFromIcons(_event: any) {
      this.cashCommonDataService.getTransferFromLookup(this.form, false);
    }

    onKeyupFtTransferFromIcons(event: any) {
      const keycodeIs = event.which || event.keyCode;
      if (keycodeIs === FccGlobalConstant.LENGTH_13) {
        this.cashCommonDataService.getTransferFromLookup(this.form);
      }
    }
    
    onClickFtTransferDate() {
      this.holidayCalendarService.validateDate(this.form,FccGlobalConstant.FT_TRANSFER_DATE);
    }

    onOpenFtTransferDate(){
      this.fetchBankHolidays();
      this.holidayCalendarService.validateDate(this.form,FccGlobalConstant.FT_TRANSFER_DATE);
    }

    onBlurFtTransferDate() {
      this.validateExpiryDate();
        }
  
    validateExpiryDate() {
      if (this.form.get(FccGlobalConstant.TRANSFER_DATE).value) {
        this.form.get(FccGlobalConstant.TRANSFER_DATE).updateValueAndValidity();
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

    fetchBankHolidays(){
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

    onOpenrecurringftStartDate(){
      this.fetchBankHolidays();
      this.form.get(FccGlobalConstant.FT_START_DATE).updateValueAndValidity();
      this.holidayCalendarService.validateDate(this.form,FccGlobalConstant.FT_START_DATE);
      this.recurringService.validateStartDate(this.form ,FccGlobalConstant.FT_START_DATE);
    }

    onClickRecurringftFrequency(event: any){
      this.recurringService.onclickfrequencyDropdown(event,this.form);
      this.recurringService.ValidateNoOfTransactions(this.form);
      this.recurringService.cleardFieldValueOnstartdateChange(this.form);
      this.recurringService.recurringFreqModeVal = this.form.get('recurringftFrequency')?.value?.value;
      this.recurringService.enableDisableRecurrFields(this.form);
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
      if(this.commonService.isnonEMptyString(this.commonService.referenceId)){
        this.showAttachmentFields(true);
      } else {
        this.commonService.triggerSaveData.next(true);
        this.commonService.savedResponse$.subscribe(response => {
          if(this.commonService.isnonEMptyString(response.body.ref_id)){
            this.showAttachmentFields(true);
            this.form.get('attachmentDetailsButton')[this.params][FccGlobalConstant.RENDERED] = false;
            this.form.get('attachmentDetailsButton').setErrors(null);
            this.form.updateValueAndValidity();
          }
        });
        this.commonService.errorResponse$.subscribe(response => {
          if(response){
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

    resetFields() {
      this.form.get(FccGlobalConstant.FT_TRANSFER_FROM).setValue(null);
    }

    ngOnDestroy(): void {
      this.recurringService.ValidateNoOfTransactions(this.form);
      this.recurringService.isRecurrValueLoaded = false;
      if(this.nonNumericCurrencyValidator &&
        this.commonService.isnonEMptyString(this.form?.get(FccGlobalConstant.FT_AMOUNT_FIELD)?.value)){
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
}
