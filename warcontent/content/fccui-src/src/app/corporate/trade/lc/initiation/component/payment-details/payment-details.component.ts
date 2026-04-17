import { TradeCommonService } from './../../../../common/service/trade-common.service';
import { CodeDataService } from './../../../../../../common/services/code-data.service';
import { FccTradeFieldConstants } from './../../../../common/fcc-trade-field-constants';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, DynamicDialogRef } from 'primeng';
import { PhrasesService } from '../../../../../../common/services/phrases.service';
import { FCCFormGroup } from '../../../../../../base/model/fcc-control.model';
import { FccGlobalConstant } from '../../../../../../common/core/fcc-global-constants';
import { ResolverService } from '../../../../../../common/services/resolver.service';
import { SearchLayoutService } from '../../../../../../common/services/search-layout.service';
import { AmendCommonService } from '../../../../../common/services/amend-common.service';
import { LeftSectionService } from '../../../../../common/services/leftSection.service';
import { ProductStateService } from '../../../common/services/product-state.service';
import { CustomCommasInCurrenciesPipe } from '../../pipes/custom-commas-in-currencies.pipe';
import { FilelistService } from '../../services/filelist.service';
import { FormControlService } from '../../services/form-control.service';
import { PrevNextService } from '../../services/prev-next.service';
import { UtilityService } from '../../services/utility.service';
import { CommonService } from './../../../../../../../app/common/services/common.service';
import { SessionValidateService } from './../../../../../../../app/common/services/session-validate-service';
import { FccBusinessConstantsService } from './../../../../../../common/core/fcc-business-constants.service';
import { EventEmitterService } from './../../../../../../common/services/event-emitter-service';
import { FormModelService } from './../../../../../../common/services/form-model.service';
import { LcTemplateService } from './../../../../../../common/services/lc-template.service';
import { LcConstant } from './../../../common/model/constant';
import { ImportLetterOfCreditResponse } from './../../model/importLetterOfCreditResponse';
import { LcReturnService } from './../../services/lc-return.service';
import { LcProductComponent } from './../lc-product/lc-product.component';
import { CurrencyConverterPipe } from '../../pipes/currency-converter.pipe';
import { LcProductService } from '../../../services/lc-product.service';
import { HOST_COMPONENT } from './../../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { MultiBankService } from '../../../../../../common/services/multi-bank.service';
import { StructuredAddressService } from './../../../../../common/services/structured-address.service';
import { CountryList } from './../../../../../../common/model/countryList';
import { FccConstants } from '../../../../../../common/core/fcc-constants';
@Component({
  selector: 'fcc-trade-payment-details',
  templateUrl: './payment-details.component.html',
  styleUrls: ['./payment-details.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: PaymentDetailsComponent }]
})
export class PaymentDetailsComponent extends LcProductComponent implements OnInit, OnDestroy {
  form: FCCFormGroup;
  module = `${this.translateService.instant('paymentDetailsModule')}`;
  paymentDetailsModule;
  formSubmitted = false;
  list: any;
  swiftXChar: string;
  subheader = '';
  contextPath: any;
  paymentDetailsNameRegex;
  paymentDetailsAddressRegex;
  paymentDetailsNameLength;
  mode: any;
  transmissionmode : any;
  bankList: any;
  creditAvailableWith = 'paymentDetailscreditAvailWith';
  creditAvailBy = 'paymentDetailscreditAvailBy';
  paymentDraftAt = 'paymentDetailspaymentDraftAt';
  draweeDetails = 'paymentDetailsdrawDetails';
  progressivebar: number;
  draweeList = [];
  bankName: any;
  renderedFields: any[];
  nonRenderedFields: any[];
  blankFields: any[];
  unCheckedFields: any[];
  advBnk = this.translateService.instant('advisingBank');
  isueBnk = this.translateService.instant('issuingBank');
  anyBnk = this.translateService.instant('anyBank');
  othBnk = this.translateService.instant('otherBank');
  adviceThrough = this.translateService.instant('adviceThrough');

  pdBankName: any = 'paymentDetailsBankName';
  pdApplicantFirstAddress: any = FccTradeFieldConstants.PAYMENT_BANK_FIRST_ADDR;
  pdApplicantSecondAddress: any = 'paymentDetailsBankSecondAddress';
  pdApplicantThirdAddress: any = 'paymentDetailsBankThirdAddress';
  pdApplicantFourthAddress: any = 'paymentDetailsBankFourthAddress';
  inputTextAreaMixPayment: any = 'inputTextAreaMixPayment';
  draftTermFreeFormatText: any = 'draftTermFreeFormatText';
  confirm = true;
  prev = 'prev';
  next = 'next';
  selectList: any;
  lcConstant = new LcConstant();
  params = this.lcConstant.params;
  checkIcons = this.lcConstant.tickIcon;
  icon: any = 'icon';
  layoutFixClass: any = 'p-col-6 p-md-6 p-lg-6 p-sm-12';
  FA_FA_CHECK_CIRCLE = 'fa fa-check-circle fa-2x';
  inputDraweeDetail: any;
  mandatoryFields: any[];
  payment = this.translateService.instant('payment');
  acceptance = this.translateService.instant('acceptance');
  negotiation = this.translateService.instant('negotiation');
  defPayment = this.translateService.instant('deferredPayment');
  mixPayment = this.translateService.instant('mixedPayment');
  advisingBankKeyed: any;
  advisingBankSwiftKeyed: any;
  adviseThroughBankKeyed: any;
  adviseThroughBankSwiftKeyed: any;
  inputDays = [];
  inputDraweeDetails: any;
  rendered = this.lcConstant.rendered;
  tnxTypeCode: any;
  warning = 'warning';
  advisingBankEntered: any;
  paymentAmendwarningmessage = 'paymentAmendwarningmessage';
  lcResponseForm = new ImportLetterOfCreditResponse();
  isMasterRequired: any;
  masterInputTextAreaMixPayment: any;
  option;
  operation: any;
  modeValue: any;
  requestType: any;
  paymentDetailsBankAddrFields = [FccTradeFieldConstants.PAYMENT_BANK_FIRST_ADDR ,
    FccTradeFieldConstants.PAYMENT_BANK_SECOND_ADDR , FccTradeFieldConstants.PAYMENT_BANK_THIRD_ADDR];
  isPreview: boolean;
  codeID: any;
  productCode: any;
  subProductCode: any;
  eventDataArray: any;
  draweeDataArray = [];
  optionList = [];
  bnkName: string;
  bankValue: string;
  nameOrAbbvName: any;
  enquiryRegex;
  advisingBankResponse: any;
  previewScreen: boolean;
  enteredCharCount = 'enteredCharCount';
  country = [];
  countryList: CountryList;
  PAYMENT_DETAILS_BANK_COUNTRY = 'paymentDetailsBankcountry';
  maxlength = 'maxlength';
  draweeDetailOptionPresent: any;
  paramFieldMaxAllowedChars;
  paramFieldMaxRowCount = 0;
  paramFieldMaxColumnCount = 0;
  paramDataList: any[] = [];
  paymentDraftsAtFreeText: boolean;

  constructor(protected commonService: CommonService, protected sessionValidation: SessionValidateService,
              protected translateService: TranslateService, protected router: Router, protected leftSectionService: LeftSectionService,
              protected lcReturnService: LcReturnService, protected stateService: ProductStateService,
              protected utilityService: UtilityService, protected prevNextService: PrevNextService,
              protected phrasesService: PhrasesService, protected multiBankService: MultiBankService,
              protected lcTemplateService: LcTemplateService, protected searchLayoutService: SearchLayoutService,
              protected formModelService: FormModelService, protected formControlService: FormControlService,
              protected emitterService: EventEmitterService, protected amendCommonService: AmendCommonService,
              protected confirmationService: ConfirmationService, protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe,
              protected resolverService: ResolverService, protected fileList: FilelistService, protected dialogRef: DynamicDialogRef,
              protected currencyConverterPipe: CurrencyConverterPipe, protected lcProductService: LcProductService,
              protected codeDataService: CodeDataService, protected tradeCommonService: TradeCommonService,
              protected structuredAddressService: StructuredAddressService) {
    super(emitterService, stateService, commonService, translateService, confirmationService, customCommasInCurrenciesPipe,
          searchLayoutService, utilityService, resolverService, fileList, dialogRef, currencyConverterPipe, lcProductService);
  }

  ngOnInit() {
    super.ngOnInit();
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.nameOrAbbvName = response.TradeIssuingBankNameOrAbbvName;
        this.structuredAddressService.enableStructuredAddress = response.enableStructuredAddress;
        this.paymentDraftsAtFreeText = response.paymentDraftsAtFreeText;
      }
    });
    this.PRODUCT_CODE = this.commonService.getQueryParametersFromKey (FccGlobalConstant.PRODUCT);
    this.tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
    this.mode = this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('transmissionMode').value;
    this.option = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION);
    this.operation = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPERATION);
    this.modeValue = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    this.isPreview = this.modeValue === FccGlobalConstant.INITIATE || this.modeValue === FccGlobalConstant.DRAFT_OPTION ||
    this.modeValue === FccGlobalConstant.EXISTING;
    this.requestType = this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get(FccGlobalConstant.REQUEST_OPTION_LC).value;
    window.scroll(0, 0);
    this.initializeVariables();
    this.initializeFormGroup();
    // Retain this before onClickInputDraweeDetail call
    const draweeDetailBankName = this.form.get(FccTradeFieldConstants.DRAWEE_BANK_NAME).value;
    this.configureRegExForPaymentDetails();
    this.getAdvisingBnkDetails();
    this.getPaymentContextReadonly();
    this.patchLayoutForReadOnlyMode();
    this.onClickCreditAvailableOptions();
    this.onClickInputSelect();
    this.inputValNumberValidator();
    this.onClickInputDraweeDetail();
    //Perform this check after onClickInputDraweeDetail call
    const draweeDetailOptions = ['paymentDetailsBankEntity_Issuing Bank', 'paymentDetailsBankEntity_Advising Bank',
    'paymentDetailsBankEntity_Any Bank', 'paymentDetailsBankEntity_Confirming Bank', 'paymentDetailsBankEntity_Negotiating Bank',
    'paymentDetailsBankEntity_Reimbursing Bank', 'paymentDetailsBankEntity_Applicant',
     'paymentDetailsBankEntity_Advise Thru Bank', 'paymentDetailsBankEntity_Other'];
    for(const i of draweeDetailOptions) {
      if(this.translateService.instant(i) === draweeDetailBankName) {
        this.draweeDetailOptionPresent = true;
      }
    }
    if((this.tnxTypeCode === FccGlobalConstant.N002_AMEND && (draweeDetailBankName !== '' &&
    draweeDetailBankName !== null) && !this.draweeDetailOptionPresent)) {
      this.form.get(FccTradeFieldConstants.DRAWEE_BANK_NAME).setValue(draweeDetailBankName);
    }    
    this.getPaymentDraftWidgetData();
    if(this.operation !== FccGlobalConstant.LIST_INQUIRY) {
      this.stateService.getValue(FccGlobalConstant.PAYMENT_DETAILS, 'paymentDetailsBankEntity', false);
    }
    if (this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS) &&
      this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('requestOptionsLC') &&
      this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('requestOptionsLC').value === '04') {
      this.setValueToNull(['creditAvailableOptions', 'paymentDraftOptions']);
      this.clearRequiredFlag();
    }
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.nameOrAbbvName = response.TradeIssuingBankNameOrAbbvName;
        this.swiftXChar = response.swiftXCharacterSet;
        this.form.get('paymentDetailsBankName').clearValidators();
        this.form.get('paymentDetailsBankFirstAddress').clearValidators();
        this.form.get('paymentDetailsBankSecondAddress').clearValidators();
        this.form.get('paymentDetailsBankThirdAddress').clearValidators();
        if (this.mode === FccBusinessConstantsService.SWIFT ||
          (this.mode[0] && this.mode[0].value === FccBusinessConstantsService.SWIFT)) {
          this.form.addFCCValidators('paymentDetailsBankName', Validators.pattern(this.swiftXChar), 0);
          this.form.get('paymentDetailsBankName').updateValueAndValidity();
          if(!this.structuredAddressService.enableStructuredAddress) {
            this.form.addFCCValidators('paymentDetailsBankFirstAddress', Validators.pattern(this.swiftXChar), 0);
            this.form.addFCCValidators('paymentDetailsBankSecondAddress', Validators.pattern(this.swiftXChar), 0);
            this.form.addFCCValidators('paymentDetailsBankThirdAddress', Validators.pattern(this.swiftXChar), 0);
            this.form.get('paymentDetailsBankFirstAddress').updateValueAndValidity();
            this.form.get('paymentDetailsBankSecondAddress').updateValueAndValidity();
            this.form.get('paymentDetailsBankThirdAddress').updateValueAndValidity();
          }
        }
        }
    });
    if (this.form.get('paymentDetailsBankEntity').value === '99' ||
      this.form.get('paymentDetailsBankEntity').value === 'Other') {
      this.form.addFCCValidators('paymentDetailsBankFirstAddress', Validators.required, 0);
      this.form.get('paymentDetailsBankFirstAddress').updateValueAndValidity();
    }
    this.form.get('inputTextAreaMixPayment').clearValidators();
    this.form.get('inputTextAreaMixPayment').updateValueAndValidity();

    if (this.modeValue === FccGlobalConstant.DRAFT_OPTION) {
      this.form.markAllAsTouched();
      this.form.updateValueAndValidity();
    }

    this.updateNarrativeCount();
    this.setPaymentDetailsEntValue();
    if (this.modeValue === FccGlobalConstant.DRAFT_OPTION) {
      this.commonService.validateTextAreaCount(this.form,'inputTextAreaMixPayment');
      if(this.paymentDraftsAtFreeText && this.form.get('paymentDraftOptions').value === '99'){
        this.commonService.validateTextAreaCount(this.form,'draftTermFreeFormatText');
      }
    }
    if(this.form.get('paymentDetailsBankEntity').value === '99' || this.form.get('paymentDetailsBankEntity').value === 'Other'){
      if (this.structuredAddressService.enableStructuredAddress) {
         this.structuredAddressService.togglePreviewScreen(this.form, FccGlobalConstant.PAYMENT_DETAILS_BANK_PREFIX, true);
      }
      else
      {
        this.patchFieldParameters(this.form.get('paymentDetailsBankFirstAddress'), { previewScreen: true });
        this.patchFieldParameters(this.form.get('paymentDetailsBankSecondAddress'), { previewScreen: true });
        this.patchFieldParameters(this.form.get('paymentDetailsBankThirdAddress'), { previewScreen: true });
        this.patchFieldParameters(this.form.get('paymentDetailsBankFourthAddress'), { previewScreen: true });
      }
    }

  }
  ngAfterViewInit() {
    if(this.modeValue!== undefined && this.modeValue === FccGlobalConstant.INITIATE){
      setTimeout(() => {
        this.setBankNameCursorPointer();
        }, FccGlobalConstant.LENGTH_200);
    }else{
      this.setBankNameCursorPointer();
    }
  }

  clearRequiredFlag() {
    if (this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY)) {
      this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
      this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY).clearValidators();
      this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY).markAsTouched();
      this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY).updateValueAndValidity();
    }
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

  getCountryDetail() {
    this.commonService.getCountries().subscribe(data => {
     this.updateCountries(data);
     this.updateCountry();
    });
  }

  updateCountry() {
    if (this.form.get(this.PAYMENT_DETAILS_BANK_COUNTRY) && this.form.get(this.PAYMENT_DETAILS_BANK_COUNTRY).value) {
      const applicantcountry = this.productStateService.getTabValue(this.form.get(this.PAYMENT_DETAILS_BANK_COUNTRY));
      const applicantcountryLabel = this.country.filter( task => task.value.label === applicantcountry);
      const applicantcountryName = this.country.filter( task => task.value.name === applicantcountry);
      if (applicantcountryLabel !== undefined && applicantcountryLabel !== null && applicantcountryLabel.length > 0) {
        this.form.get(this.PAYMENT_DETAILS_BANK_COUNTRY).setValue(applicantcountryLabel[0].value);
      } else if (applicantcountryName !== undefined && applicantcountryName !== null && applicantcountryName.length > 0) {
        this.form.get(this.PAYMENT_DETAILS_BANK_COUNTRY).setValue(applicantcountryName[0].value);
      }
  }
}

  updateNarrativeCount() {
    if (this.form.get('inputTextAreaMixPayment').value) {
      const count = this.commonService.counterOfPopulatedData(this.form.get('inputTextAreaMixPayment').value);
      this.form.get('inputTextAreaMixPayment')[this.params][this.enteredCharCount] = count;
    }
  }
  initializeVariables() {
    this.inputDays = [
        { value: { label:  'Days', shortName : this.translateService.instant('days') },
        label: this.translateService.instant('days') , code : 'D' },
        { value: { label:  'Weeks', shortName : this.translateService.instant('weeks') } ,
        label: this.translateService.instant('weeks'), code : 'W' },
        { value: { label:  'Months', shortName : this.translateService.instant('months') },
        label: this.translateService.instant('months'), code : 'M' },
        { value: 'Years', label: this.translateService.instant('years'), code : 'Y' },
      ];
    this.optionList = [];
  }
  getPaymentDraftWidgetData() {
    if (this.form.get('paymentDraftOptions').value === '01') {
      this.renderedFields = ['inputValNum', 'inputDays', 'inputFrom', 'inputSelect', 'fixedMaturityPaymentDate'];
      this.toggleControls(this.form, this.renderedFields, false);
     } else if (this.form.get('paymentDraftOptions').value === '02') {
      this.toggleControl(this.form, 'fixedMaturityPaymentDate', true);
      this.renderedFields = ['draweeDetails', 'inputDraweeDetail'];
      this.toggleControls(this.form, this.renderedFields, true);
      this.nonRenderedFields = ['inputValNum', 'inputDays', 'inputFrom', 'inputSelect', 'inputSelectOther'];
      if(this.paymentDraftsAtFreeText){
        this.nonRenderedFields.concat(['draftTermFreeFormatText']);
      }
      this.toggleControls(this.form, this.nonRenderedFields, false);
      this.setMandatoryField(this.form, 'fixedMaturityPaymentDate', true);
      // this.form.get('inputDraweeDetail').setValue(this.form.get('paymentDetailsBankEntity').value);
    } else if (this.form.get('paymentDraftOptions').value === '03') {
      this.renderedFields = ['inputValNum', 'inputDays', 'inputFrom', 'inputSelect', 'draweeDetails', 'inputDraweeDetail'];
      this.toggleControls(this.form, this.renderedFields, true);
      this.toggleControl(this.form, 'fixedMaturityPaymentDate', false);
      if(this.paymentDraftsAtFreeText){
        this.toggleControl(this.form, 'draftTermFreeFormatText', false);
      }
      this.form.addFCCValidators('inputValNum', Validators.compose([Validators.maxLength(FccGlobalConstant.LENGTH_3),
         Validators.pattern('^[0-9]+$')]), 0);
      this.mandatoryFields = ['inputValNum', 'inputDays', 'inputFrom', 'inputSelect'];
      this.setMandatoryFields(this.form, this.mandatoryFields, true);
      this.form.get('inputValNum').updateValueAndValidity();
      // this.form.get('inputDraweeDetail').setValue(this.form.get('paymentDetailsBankEntity').value);
      } else if (this.form.get('creditAvailableOptions').value === FccBusinessConstantsService.CREDIT_AVL_MIXED) {
        this.renderedFields = ['inputTextAreaMixPayment'];
        this.toggleControls(this.form, this.renderedFields, true);
        this.nonRenderedFields = ['paymentDraftOptions', 'paymentDraftAt'];
        this.toggleControls(this.form, this.nonRenderedFields, false);
        this.setMandatoryField(this.form, 'inputTextAreaMixPayment', true);
      }else if(this.paymentDraftsAtFreeText && (this.form.get('paymentDraftOptions').value === '99' ||
      this.commonService.isEmptyValue(this.form.get('paymentDraftOptions').value))) {
        this.renderedFields = ['draweeDetails', 'inputDraweeDetail','draftTermFreeFormatText'];
        this.toggleControls(this.form, this.renderedFields, true);
        this.toggleControl(this.form, 'fixedMaturityPaymentDate', false);
        this.nonRenderedFields = ['inputValNum', 'inputDays', 'inputFrom', 'inputSelect'];
        this.toggleControls(this.form, this.nonRenderedFields, false);
        this.setMandatoryField(this.form, 'draftTermFreeFormatText', true);
      }
    this.removeMandatory(['fixedMaturityPaymentDate', 'inputValNum', 'inputDays', 'inputFrom', 'inputSelect', 'inputTextAreaMixPayment']);
    if(this.paymentDraftsAtFreeText){
      this.removeMandatory([ 'draftTermFreeFormatText']);
    }
  }

  patchLayoutForReadOnlyMode() {
    if (this.form !== undefined && this.form.getFormMode() === 'view') {

      const controls = Object.keys(this.form.controls);
      let index: any;
      for (index = 0; index < controls.length; index++) {
        this.viewModeChange(this.form, controls[index]);
      }
    }
  }

  updateAmendValues() {
    let paymentDetailsBankEntity = this.stateService
    .getValue(FccGlobalConstant.PAYMENT_DETAILS, 'paymentDetailsBankEntity', this.isMasterRequired);
    const fixedMaturityPaymentDate = this.stateService.getValue(FccGlobalConstant.PAYMENT_DETAILS, 'fixedMaturityPaymentDate', false);
    const inputValNum = this.stateService.getValue(FccGlobalConstant.PAYMENT_DETAILS, 'inputValNum', false);
    const inputDays = this.stateService.getValue(FccGlobalConstant.PAYMENT_DETAILS, 'inputDays', false);
    const inputFrom = this.stateService.getValue(FccGlobalConstant.PAYMENT_DETAILS, 'inputFrom', false);
    const inputSelect = this.stateService.getValue(FccGlobalConstant.PAYMENT_DETAILS, 'inputSelect', false);
    const inputTextAreaMixPayment = this.stateService.getValue(FccGlobalConstant.PAYMENT_DETAILS, 'inputTextAreaMixPayment', false);
    const draftTermFreeFormatText = this.stateService.getValue(FccGlobalConstant.PAYMENT_DETAILS, 'draftTermFreeFormatText', false);
    const creditAvailableWith = this.form.get('creditAvailableOptions').value;
    let paymentDraftWidget;
    let paymentDraftWidgetData;
    if (inputValNum !== '' || inputDays !== '' || inputFrom !== '' || inputSelect !== '') {
      paymentDraftWidget = this.translateService.instant('paymentDraftOptions_03');
      // paymentDraftWidgetData = '3';
    } else if (fixedMaturityPaymentDate !== '') {
      paymentDraftWidget = this.translateService.instant('paymentDraftOptions_02');
      // paymentDraftWidgetData = '2';
    } else if (inputTextAreaMixPayment !== '' &&
      this.translateService.instant(inputTextAreaMixPayment.toUpperCase()) !== this.translateService.instant('paymentDraftOptions_01')
    && creditAvailableWith === '05') {
      paymentDraftWidget = '';
      // paymentDraftWidgetData = '';
      this.form.get('paymentDraftOptions').setValue('');
      this.form.get('creditAvailableOptions').setValue(FccBusinessConstantsService.CREDIT_AVL_MIXED);
    } else if(this.paymentDraftsAtFreeText && ((creditAvailableWith === '02' || creditAvailableWith === '03'
      || creditAvailableWith === '04') && draftTermFreeFormatText !== '')){
      paymentDraftWidget = this.translateService.instant('paymentDraftOptions_99');
      paymentDraftWidgetData = '99';
    }else {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      paymentDraftWidget = this.translateService.instant('paymentDraftOptions_01');
      // paymentDraftWidgetData = '1';
    }
    if (paymentDraftWidgetData === '1') {
      this.patchFieldValueAndParameters(this.form.get('paymentDraftOptions'), FccBusinessConstantsService.PYMT_DRAFT_SIGHT,
      { options: this.getPaymentDraftArray(1) });
    } else if (paymentDraftWidgetData === '2') {
      this.patchFieldValueAndParameters(this.form.get('paymentDraftOptions'), FccBusinessConstantsService.PYMT_DRAFT_MATURITYDATE,
      { options: this.getPaymentDraftArray(FccGlobalConstant.LENGTH_2) });
    } else if (paymentDraftWidgetData === '3') {
      this.patchFieldValueAndParameters(this.form.get('paymentDraftOptions'), FccBusinessConstantsService.PYMT_DRAFT_CALC_MATURITY_DATE,
      { options: this.getPaymentDraftArray(FccGlobalConstant.LENGTH_3) });
    }else if (paymentDraftWidgetData === '99') {
      const crVal = creditAvailableWith.replace(/^0+/, '');
      this.patchFieldValueAndParameters(this.form.get('paymentDraftOptions'), FccBusinessConstantsService.PYMT_DRAFT_FREE_FORMAT_TEXT,
      { options: this.getPaymentDraftArray(Number.isFinite(Number(crVal))? Number(crVal) : FccGlobalConstant.LENGTH_2) });
    }
    this.getPaymentDraftWidgetData();
    if(!this.commonService.isnonEMptyString(paymentDetailsBankEntity)){
      paymentDetailsBankEntity = this.setPaymentDetailsEntityForAmend(paymentDetailsBankEntity);
    }
    const exist = this.optionList.filter(
      (task) => {
        if(task.value === paymentDetailsBankEntity){
          return task;
        }else if(task?.label === paymentDetailsBankEntity){
          return task;
        }
      });
    if (exist.length > 0) {
      this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY).setValue(paymentDetailsBankEntity);
      this.stateService.setValue(FccGlobalConstant.PAYMENT_DETAILS, FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY,
        this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY).value, true);
        // this.onClickPaymentDetailsBankEntity();
        this.stateService.setValue(FccGlobalConstant.PAYMENT_DETAILS, FccGlobalConstant.PAYMENT_DETAILS_BANK_NAME,
          this.form.get(FccGlobalConstant.PAYMENT_DETAILS_BANK_NAME).value, true);
    }
    this.setPaymentDetailsEntValue();
    const exists = this.inputDays.filter(
      task => task.code === inputDays);
    if (exists.length > 0) {
      this.form.get('inputDays').setValue(this.inputDays.filter(
        task => task.code === inputDays)[0].value);
    }
    if (this.operation !== FccGlobalConstant.PREVIEW) {
      const draweeDetails = this.stateService.getValue(FccGlobalConstant.PAYMENT_DETAILS,
        FccGlobalConstant.INPUT_DRAWEE_DETAIL, true);
      if (this.commonService.isNonEmptyValue(this.form.get(FccGlobalConstant.INPUT_DRAWEE_DETAIL).value) &&
      this.form.get(FccGlobalConstant.INPUT_DRAWEE_DETAIL).value !== FccGlobalConstant.EMPTY_STRING &&
      (draweeDetails === null || draweeDetails === undefined || draweeDetails === FccGlobalConstant.EMPTY_STRING)) {
        // this.stateService.setValue(FccGlobalConstant.PAYMENT_DETAILS, FccGlobalConstant.INPUT_DRAWEE_DETAIL,
        //   this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY).value, true);
      }
    }
  }

  setPaymentDetailsEntityForAmend(paymentDetailsBankEntity){
    const issueBankTypeValue = this.commonService?.currentStateTnxResponse?.credit_available_with_bank.type;
    if(this.commonService.isNonEmptyValue(issueBankTypeValue)){
         return issueBankTypeValue;
    }
    return paymentDetailsBankEntity;
  }

  setPaymentDetailsEntValue() {
    //This method is to set paymentDetailsBankEntity codes as value when txn is created from BO
    if (this.form.get('paymentDetailsBankEntity') && this.form.get('paymentDetailsBankEntity').value
      && this.form.get('paymentDetailsBankEntity').value === this.translateService.instant(this.anyBnk)) {
        this.form.get('paymentDetailsBankEntity').setValue(FccGlobalConstant.ANY_BANK_CODE);
    }
    else if (this.form.get('paymentDetailsBankEntity') && this.form.get('paymentDetailsBankEntity').value
      && this.form.get('paymentDetailsBankEntity').value === this.translateService.instant(this.advBnk)) {
        this.form.get('paymentDetailsBankEntity').setValue(FccGlobalConstant.ADVISING_BANK_CODE);
    }
    else if (this.form.get('paymentDetailsBankEntity') && this.form.get('paymentDetailsBankEntity').value
      && this.form.get('paymentDetailsBankEntity').value === this.translateService.instant(this.isueBnk)) {
        this.form.get('paymentDetailsBankEntity').setValue(FccGlobalConstant.ISSUING_BANK_CODE);
    }
    else if (this.form.get('paymentDetailsBankEntity') && this.form.get('paymentDetailsBankEntity').value
      && this.form.get('paymentDetailsBankEntity').value === this.translateService.instant(this.adviceThrough)) {
        this.form.get('paymentDetailsBankEntity').setValue(FccGlobalConstant.ADV_THRU_BANK_CODE);
    }
    else if (this.form.get('paymentDetailsBankEntity') && this.form.get('paymentDetailsBankEntity').value
      && this.form.get('paymentDetailsBankEntity').value === this.translateService.instant(this.othBnk)) {
        this.form.get('paymentDetailsBankEntity').setValue(FccGlobalConstant.OTHER_BANK_CODE);
    }
  }


  readOnlyMode() {
    this.lcReturnService.allLcRecords.subscribe(data => {
      this.lcResponseForm = data;

      // Credit Available With

      const exist = this.optionList.filter(
        task => task.value.label === this.lcResponseForm.paymentDetails.creditAvailableWith);
      if (exist.length > 0) {
        this.form.get('paymentDetailsBankEntity').setValue(this.optionList.filter(
          task => task.value.label === this.lcResponseForm.paymentDetails.creditAvailableWith)[0].value);
      }
      this.patchFieldParameters(this.form.get('paymentDetailsBankEntity'), { readonly: true });


      this.form.get('paymentDetailsBankName').patchValue(this.lcResponseForm.paymentDetails.bankName);
      this.patchFieldParameters(this.form.get('paymentDetailsBankName'), { readonly: true });
      this.form.get(FccTradeFieldConstants.PAYMENT_BANK_FIRST_ADDR).patchValue(this.lcResponseForm.paymentDetails.address.line1);
      this.patchFieldParameters(this.form.get(FccTradeFieldConstants.PAYMENT_BANK_FIRST_ADDR), { readonly: true });
      this.form.get('paymentDetailsBankSecondAddress').patchValue(this.lcResponseForm.paymentDetails.address.line2);
      this.patchFieldParameters(this.form.get('paymentDetailsBankSecondAddress'), { readonly: true });
      this.form.get('paymentDetailsBankThirdAddress').patchValue(this.lcResponseForm.paymentDetails.address.line3);
      this.patchFieldParameters(this.form.get('paymentDetailsBankThirdAddress'), { readonly: true });
      this.patchFieldParameters(this.form.get('paymentDetailsBankFourthAddress'), { rendered: false });
      if ((this.mode && this.mode[0] && 
        this.mode[0].value !== null && this.mode[0].value !== undefined) && this.mode[0].value !== FccBusinessConstantsService.SWIFT) {
        this.form.get('paymentDetailsBankFourthAddress').patchValue(this.lcResponseForm.paymentDetails.address.line4);
        this.patchFieldParameters(this.form.get('paymentDetailsBankFourthAddress'), { rendered: true, readonly: true });
      }

      // Credit Available By

      this.form.get('creditAvailableOptions').patchValue(this.lcResponseForm.paymentDetails.creditAvailableBy);
      this.patchFieldParameters(this.form.get('creditAvailableOptions'), { readonly: true });
      // Payment/Draft At
      this.form.get('paymentDraftOptions').patchValue(this.lcResponseForm.paymentDetails.creditAvailableBy);
      this.patchFieldParameters(this.form.get('paymentDraftOptions'), { readonly : true });
      // Fixed maturity Date
      this.form
        .get("fixedMaturityPaymentDate")
        .setValue(
          this.utilityService.transformStringtoDate(
            this.lcResponseForm.paymentDetails.tenor.maturityDate
          )
        );

      this.patchFieldParameters(this.form.get('fixedMaturityPaymentDate'), { readonly : true });

      if (this.lcResponseForm.paymentDetails.draftsDrawnOn !== undefined) {
        if (this.lcResponseForm.paymentDetails.draftsDrawnOn === 'ISSUING-BANK') {
          this.inputDraweeDetails = this.translateService.instant('issuingBank');
        } else if (this.lcResponseForm.paymentDetails.draftsDrawnOn === 'OTHER') {
          this.inputDraweeDetails = this.translateService.instant('otherBank');
        } else if (this.lcResponseForm.paymentDetails.draftsDrawnOn === 'APPLICANT') {
          this.inputDraweeDetails = this.translateService.instant('applicant');
        } else if (this.lcResponseForm.paymentDetails.draftsDrawnOn === FccGlobalConstant.ADVISINGBANK ) {
          this.inputDraweeDetails = this.translateService.instant('advisingBank');
        } else if (this.lcResponseForm.paymentDetails.draftsDrawnOn === 'NEGOTIATING-BANK' ) {
          this.inputDraweeDetails = this.translateService.instant('negotiatingBank');
        } else if (this.lcResponseForm.paymentDetails.draftsDrawnOn === 'CONFIRMING-BANK' ) {
          this.inputDraweeDetails = this.translateService.instant('confirmingBank');
        } else if (this.lcResponseForm.paymentDetails.draftsDrawnOn === 'REIMBURSING-BANK' ) {
          this.inputDraweeDetails = this.translateService.instant('reimbursingBank');
        }
      }
      this.form.get('inputDraweeDetail').patchValue(this.inputDraweeDetails);
      this.patchFieldParameters(this.form.get('inputDraweeDetail'), { readonly: true });

      // Calculated Maturity Date
      this.form.get('inputValNum').patchValue(this.lcResponseForm.paymentDetails.tenor.period);
      this.patchFieldParameters(this.form.get('inputValNum'), { readonly: true });

      const exists = this.inputDays.filter(
        task => task.code === this.lcResponseForm.paymentDetails.tenor.frequency);
      if (exists.length > 0) {
        this.form.get('inputDays').setValue(this.inputDays.filter(
          task => task.code === this.lcResponseForm.paymentDetails.tenor.frequency)[0].value);
      }

      if (this.lcResponseForm.paymentDetails.tenor.fromAfter === 'FROM') {
        this.form.get('inputFrom').setValue({ label : 'FROM', shortName : this.translateService.instant('from') });
      } else {
        this.form.get('inputFrom').setValue({ label : 'AFTER', shortName : this.translateService.instant('after') });
      }

      this.form.get('inputTextAreaMixPayment').patchValue(this.lcResponseForm.paymentDetails.mixedPayDetail);
      this.patchFieldParameters(this.form.get('inputTextAreaMixPayment'), { readonly: true });
    });
    this.form.setFormMode('view');
  }

  ngOnDestroy() {
    this.updateBankName();
    this.draftUpdateName();
    if (this.form.get(FccGlobalConstant.INPUT_DRAWEE_DETAIL) &&
    this.commonService.isNonEmptyValue(this.form.get(FccGlobalConstant.INPUT_DRAWEE_DETAIL).value) &&
    this.form.get(FccGlobalConstant.INPUT_DRAWEE_DETAIL).value !== '' &&
    this.form.get(FccGlobalConstant.CREDIT_AVAILABLE_OPTIONS) &&
    this.form.get(FccGlobalConstant.CREDIT_AVAILABLE_OPTIONS).value !== FccBusinessConstantsService.CREDIT_AVL_ACCEPTANCE &&
    this.form.get(FccGlobalConstant.CREDIT_AVAILABLE_OPTIONS).value !== FccBusinessConstantsService.CREDIT_AVL_NEGOTIATION) {
      this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.INPUT_DRAWEE_DETAIL), '', '');
      this.form.updateValueAndValidity();
    }
    this.stateService.setStateSection(FccGlobalConstant.PAYMENT_DETAILS, this.form, this.isMasterRequired);
    this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] = [];
    this.optionList = [];
    
    const paymentBankDetailsClubbedAddress = this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_CLUBBED_ADDRESS);
    const paymentBankDetailsEntity = this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY)?.value;
    if (paymentBankDetailsClubbedAddress) {
      const isOtherBank = paymentBankDetailsEntity === '99' || paymentBankDetailsEntity === 'Other';
      paymentBankDetailsClubbedAddress[this.params][FccGlobalConstant.PREVIEW_SCREEN] = isOtherBank;
    }
  }

  amendFormFields() {
  this.patchFieldParameters(this.form.get('paymentDetailsBankcountry'), { rendered: false });
  this.updateAmendValues();
  const sectionName = 'paymentDetails';
   if ((this.modeValue !== FccGlobalConstant.VIEW_MODE && this.operation !== FccGlobalConstant.PREVIEW) ||
   (this.modeValue === FccGlobalConstant.VIEW_MODE && this.operation === FccGlobalConstant.LIST_INQUIRY)) {
  this.amendCommonService.setValueFromMasterToPrevious(sectionName);
   }
   this.draftUpdateName();
  }

  initializeFormGroup() {
    const pdApplicantName: any = 'paymentDetailsBankName';
    const sectionName = 'paymentDetails';
    this.form = this.stateService.getSectionData(sectionName, undefined, this.isMasterRequired);
    this.patchFieldParameters(this.form.get('paymentDetailsBankEntity'), { options: this.getList() });
    this.toggleControls(this.form, this.paymentDetailsBankAddrFields, false);

    this.mode = this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('transmissionMode').value;
    this.patchFieldParameters(this.form.get('paymentDetailsBankFullAddress'), { rendered: false });
    if ( (this.mode !== null && this.mode !== undefined) && this.mode === FccBusinessConstantsService.SWIFT) {
      this.patchFieldParameters(this.form.get('paymentDetailsBankFourthAddress'), { rendered: false });
    }
    // this.patchFieldParameters(this.form.get('paymentDraftOptions'), { options: this.getPaymentDraftArray(1) });
    if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      this.amendFormFields();
    }
    if (!this.form.get(this.pdBankName)[this.params][this.rendered]) {
      this.resettingValidators(this.pdBankName);
    }
    if (!this.form.get(this.pdApplicantFirstAddress)[this.params][this.rendered]) {
      this.resettingValidators(this.pdApplicantFirstAddress);
    }
    if (!this.form.get(this.pdApplicantSecondAddress)[this.params][this.rendered]) {
      this.resettingValidators(this.pdApplicantSecondAddress);
    }
    if (!this.form.get(this.pdApplicantThirdAddress)[this.params][this.rendered]) {
      this.resettingValidators(this.pdApplicantThirdAddress);
    }
    if (!this.form.get(this.inputTextAreaMixPayment)[this.params][this.rendered]) {
      this.resettingValidators(this.inputTextAreaMixPayment);
    }
    if (!this.form.get(this.draftTermFreeFormatText)[this.params][this.rendered]) {
      this.resettingValidators(this.draftTermFreeFormatText);
    }
    // this.disableAddress();
    if (this.form.get('paymentDetailsBankEntity').value !== '99' && this.form.get('paymentDetailsBankEntity').value !== 'Other') {
      this.form.controls[pdApplicantName].disable();
    }
    if (this.form.get('paymentDetailsBankEntity') && this.form.get('paymentDetailsBankEntity').value === '99' ||
        this.form.get('paymentDetailsBankEntity').value === 'Other') {
      if(this.structuredAddressService.enableStructuredAddress) {
        this.structuredAddressService
        .handleMTMXAddressfields(this.form, FccGlobalConstant.PAYMENT_DETAILS_BANK_PREFIX, this.PRODUCT_CODE, this.mode);
      } else {

        this.toggleControls(this.form, this.paymentDetailsBankAddrFields, true);
        if (this.option !== FccGlobalConstant.TEMPLATE) {
          this.setMandatoryField(this.form, FccTradeFieldConstants.PAYMENT_BANK_FIRST_ADDR, true);
        }
        this.form.controls[pdApplicantName].enable();
        if(this.option === FccGlobalConstant.TEMPLATE){
          this.form.controls[pdApplicantName][FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
          this.form.controls[pdApplicantName].updateValueAndValidity();
        }
        if ((this.mode && this.mode[0] && 
          this.commonService.isNonEmptyValue(this.mode[0].value)) && this.mode[0].value !== FccBusinessConstantsService.SWIFT) {
          this.toggleControls(this.form, ['paymentDetailsBankFourthAddress'], true);
        }
      }
      this.getCountryDetail();
      this.patchFieldParameters(this.form.get(this.PAYMENT_DETAILS_BANK_COUNTRY), { options: this.country });
      this.form.updateValueAndValidity();
      } else {
        this.structuredAddressService.hideAndClearAllSNAFields(this.form, FccGlobalConstant.PAYMENT_DETAILS_BANK_PREFIX);
        this.toggleControls(this.form, this.paymentDetailsBankAddrFields, false);
        // if ((this.commonService.isNonEmptyValue(this.mode[0].value)) && this.mode[0].value !== FccBusinessConstantsService.SWIFT) {
        this.toggleControls(this.form, ['paymentDetailsBankFourthAddress'], false);
        // }
      }
    if (this.option !== FccGlobalConstant.TEMPLATE) {
    if (this.commonService.isnonEMptyString(this.requestType)) {
        if (this.tnxTypeCode === FccGlobalConstant.N002_NEW && this.requestType === '02') {
          this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
          this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY).clearValidators();
          this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY).updateValueAndValidity();
        } else {
          this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
          this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY).updateValueAndValidity();
        }
    }
    } else {
      this.removeMandatory([FccTradeFieldConstants.PAYMENT_DETAILS_BANK_ENTITY]);
      this.form.get(FccTradeFieldConstants.PAYMENT_DETAILS_BANK_ENTITY).clearValidators();
      this.form.get(FccTradeFieldConstants.PAYMENT_DETAILS_BANK_ENTITY).updateValueAndValidity();
    }
    /**
     * Populate the Drawee Bank drop down
     */
    this.patchFieldParameters(this.form.get(FccTradeFieldConstants.DRAWEE_BANK_TYPE), { options: this.getDraweeList() });
    /**
     * Set to Issuing bank by default if value is not already selected.
     */
    this.mode = this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('transmissionMode').value;
    if (this.form.get(FccGlobalConstant.CREDIT_AVAILABLE_OPTIONS) &&
      (this.form.get(FccGlobalConstant.CREDIT_AVAILABLE_OPTIONS).value === FccBusinessConstantsService.CREDIT_AVL_ACCEPTANCE ||
      this.form.get(FccGlobalConstant.CREDIT_AVAILABLE_OPTIONS).value === FccBusinessConstantsService.CREDIT_AVL_NEGOTIATION) &&
      this.form.get(FccTradeFieldConstants.DRAWEE_BANK_TYPE) &&
      this.commonService.isnonEMptyString(this.form.get(FccTradeFieldConstants.DRAWEE_BANK_TYPE).value)
      ) {
        // this.form.get(FccTradeFieldConstants.DRAWEE_BANK_TYPE).setValue(FccGlobalConstant.ISSUING_BANK_CODE);
      }

      if (this.form.get('paymentDetailsBankName').value === '03') {
        this.form.get('paymentDetailsBankEntity').setValue('03');
        this.form.get('paymentDetailsBankName').setValue(this.anyBnk);
      }else if (this.form.get('paymentDetailsBankName').value === '02') {
        this.form.get('paymentDetailsBankEntity').setValue('02');
        this.form.get('paymentDetailsBankName').setValue(this.advBnk);
      }else if (this.form.get('paymentDetailsBankName').value === '01') {
        this.form.get('paymentDetailsBankEntity').setValue('01');
        this.form.get('paymentDetailsBankName').setValue(this.isueBnk);
      }else if (this.form.get('paymentDetailsBankName').value === '08') {
        this.form.get('paymentDetailsBankEntity').setValue('08');
        this.form.get('paymentDetailsBankName').setValue(this.adviceThrough);
      }
      if (this.tnxTypeCode === FccGlobalConstant.N002_NEW || this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
        this.updateMixedPaymentField(this.lcConstant.mixedPayment);
        if(this.paymentDraftsAtFreeText){
          this.updateMixedPaymentField(this.lcConstant.draftTermNarrativeText);
        }
      }
    }

updateMixedPaymentField(field)
  {
    this.transmissionmode = this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('transmissionMode').value;
    const defaultParamFieldName = field;
    const defaultParamModeOfTransmission = (this.transmissionmode === FccBusinessConstantsService.SWIFT ||
      this.transmissionmode[0] && this.transmissionmode[0].value === FccBusinessConstantsService.SWIFT)
      ? FccBusinessConstantsService.SWIFT : FccConstants.DEFAULT_CRITERIA;
    this.paramFieldMaxRowCount = (this.lcConstant.mixedPayment === field) ? 4 : 3;
    this.paramFieldMaxColumnCount = 35;
    this.paramFieldMaxAllowedChars = (this.lcConstant.mixedPayment === field) ? 140 : 105;

    const productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
    if(productCode && (productCode === FccGlobalConstant.PRODUCT_LC) && this.transmissionmode) {

      this.commonService.getParameterConfiguredValues(FccGlobalConstant.PRODUCT_LC,
        FccGlobalConstant.PARAMETER_P940, defaultParamFieldName, defaultParamModeOfTransmission).subscribe(responseData => {
          if (responseData) {
            this.paramDataList = responseData.paramDataList;
            if (this.paramDataList !== null && this.paramDataList.length > 0) {
              this.paramDataList.forEach(element => {
                if (element.data_2 === defaultParamFieldName && element.key_3 === defaultParamModeOfTransmission) {

                        if(element.data_3 && FccConstants.DEFAULT_CRITERIA !== element.data_3){
                          this.paramFieldMaxRowCount = element.data_3;
                        }
                        if(element.data_1 && FccConstants.DEFAULT_CRITERIA !== element.data_1){
                          this.paramFieldMaxColumnCount = element.data_1;
                        }
                        if((element.data_3 && FccConstants.DEFAULT_CRITERIA !== element.data_3) &&
                           (element.data_1 && FccConstants.DEFAULT_CRITERIA !== element.data_1)) {
                            this.paramFieldMaxAllowedChars = Number(this.paramFieldMaxRowCount * this.paramFieldMaxColumnCount);
                           }
                         else {
                          if(element.data_4 && FccConstants.DEFAULT_CRITERIA !== element.data_4){
                            this.paramFieldMaxAllowedChars = element.data_4;
                          }
                        }
                     }
              });
            }
          }
          if(this.lcConstant.mixedPayment === field){
            this.setParameterData('inputTextAreaMixPayment');
          }
          if(this.paymentDraftsAtFreeText && this.lcConstant.draftTermNarrativeText === field){
            this.setParameterData('draftTermFreeFormatText');
          }
        });
    }
  }

  setParameterData(field) {
    //this.patchFieldParameters(this.form.get('inputTextAreaMixPayment'), { maxlength: this.paramFieldMaxAllowedChars });
    this.patchFieldParameters(this.form.get(field), { fieldSize: this.paramFieldMaxColumnCount });
    this.patchFieldParameters(this.form.get(field), { allowedCharCount: this.paramFieldMaxAllowedChars });
    this.patchFieldParameters(this.form.get(field), { rows: this.paramFieldMaxRowCount });
    this.patchFieldParameters(this.form.get(field), { cols: this.paramFieldMaxColumnCount });
    this.patchFieldParameters(this.form.get(field), { maxRowCount: this.paramFieldMaxRowCount });
    this.form.get(field).updateValueAndValidity();
  }


  onClickCreditAvailableOptions() {
    const creditAvailBy = this.form.get('creditAvailableOptions');
    const paymentDraftAt = this.form.get('paymentDraftOptions');
    const transamissionMode = this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('transmissionMode').value;
    if (creditAvailBy && (creditAvailBy.value === FccBusinessConstantsService.CREDIT_AVL_PAYMENT)) {
      const displayFields = ['paymentDraftOptions', 'paymentDraftAt'];
      const hideFields = ['draweeDetails', 'inputDraweeDetail', 'inputTextAreaMixPayment', 'fixedMaturityPaymentDate',
      'inputValNum', 'inputDays', 'inputFrom', 'inputSelect', 'inputSelectOther', FccTradeFieldConstants.DRAWEE_BANK_NAME];
      if(this.paymentDraftsAtFreeText){
        hideFields.push('draftTermFreeFormatText');
      }
      this.resettingValidators('draftTermFreeFormatText');
      this.renderCreditAvailableDependentFields(paymentDraftAt, FccBusinessConstantsService.PYMT_DRAFT_SIGHT,
                                                displayFields, hideFields, FccGlobalConstant.LENGTH_1);
      this.form.get(FccGlobalConstant.INPUT_DRAWEE_DETAIL).setValue('');
      this.removeMandatory([FccGlobalConstant.INPUT_DRAWEE_DETAIL]);
      this.form.get(FccTradeFieldConstants.DRAWEE_BANK_NAME).setValue('');
      this.addAmendLabelIcon(this.form.get('paymentDraftOptions'), this.form.controls);
      this.removeAmendIcon(this.form.get(FccGlobalConstant.INPUT_DRAWEE_DETAIL), this.form.controls);
    } else if (creditAvailBy && (creditAvailBy.value === FccBusinessConstantsService.CREDIT_AVL_ACCEPTANCE)) {
      this.renderCreditAvlAcceptanceFields(paymentDraftAt,transamissionMode);
      this.addAmendLabelIcon(this.form.get('paymentDraftOptions'), this.form.controls);
    } else if (creditAvailBy && (creditAvailBy.value === FccBusinessConstantsService.CREDIT_AVL_NEGOTIATION)) {
      const fixedMaturityFields = ['fixedMaturityPaymentDate'];
      const calculatedMatFields = [ 'inputValNum', 'inputDays', 'inputFrom', 'inputSelect'];
      let freeFormatFields=[];
      if(this.paymentDraftsAtFreeText){
        freeFormatFields = ['draftTermFreeFormatText'];
        this.togglePreviewScreen(this.form,calculatedMatFields,true);
      }
      this.resettingValidators('draftTermFreeFormatText');
      const paymentDraftValue = (paymentDraftAt.value === FccGlobalConstant.EMPTY_STRING) ?
                                ((this.paymentDraftsAtFreeText && (this.tnxTypeCode !== '01' || this.modeValue === 'view'))
                                 ? FccBusinessConstantsService.PYMT_DRAFT_FREE_FORMAT_TEXT
                                : FccBusinessConstantsService.PYMT_DRAFT_SIGHT) : paymentDraftAt.value;
      const commonFields = ['draweeDetails', 'inputDraweeDetail'];
      this.toggleControls(this.form, commonFields, true);
      this.resettingValidators(FccGlobalConstant.INPUT_DRAWEE_DETAIL);
      if (this.option !== FccGlobalConstant.TEMPLATE)
        {
      this.setMandatoryField(this.form, FccGlobalConstant.INPUT_DRAWEE_DETAIL, true);
        }
      paymentDraftAt[this.params][this.rendered] = true;
      this.form.get('inputTextAreaMixPayment')[this.params][this.rendered] = false;
      if (paymentDraftValue === FccBusinessConstantsService.PYMT_DRAFT_MATURITYDATE) {
        this.renderCreditAvailableDependentFields(paymentDraftAt, paymentDraftValue,
          fixedMaturityFields.concat(['paymentDraftAt']), calculatedMatFields.concat(freeFormatFields), FccGlobalConstant.LENGTH_3);
          this.fieldValidations(this.form,fixedMaturityFields);
      } else if (paymentDraftValue === FccBusinessConstantsService.PYMT_DRAFT_CALC_MATURITY_DATE) {
        this.renderCreditAvailableDependentFields(paymentDraftAt, paymentDraftValue,
          calculatedMatFields.concat(['paymentDraftAt']), fixedMaturityFields.concat(freeFormatFields), FccGlobalConstant.LENGTH_3);
          this.fieldValidations(this.form,calculatedMatFields);
      } else if (paymentDraftValue === FccBusinessConstantsService.PYMT_DRAFT_SIGHT) {
        this.renderCreditAvailableDependentFields(paymentDraftAt, paymentDraftValue,
          ['paymentDraftAt'], fixedMaturityFields.concat(calculatedMatFields).concat(freeFormatFields), FccGlobalConstant.LENGTH_3);
      } else if (this.paymentDraftsAtFreeText && paymentDraftValue === FccBusinessConstantsService.PYMT_DRAFT_FREE_FORMAT_TEXT) {
        this.renderCreditAvailableDependentFields(paymentDraftAt, paymentDraftValue,
          freeFormatFields.concat(['paymentDraftAt']), calculatedMatFields.concat(fixedMaturityFields), FccGlobalConstant.LENGTH_3);
          this.fieldValidations(this.form,freeFormatFields);
          this.addSwiftValidation('draftTermFreeFormatText',transamissionMode);
          this.togglePreviewScreen(this.form,calculatedMatFields,false);
      }
      this.inputValNumberValidator();
      this.setDefaulValueDraweeDetails();
      this.setValueToNull(['inputTextAreaMixPayment']);
      // this.resettingValidators('inputTextAreaMixPayment');
      this.setMandatoryField(this.form, 'fixedMaturityPaymentDate', true);
      this.addAmendLabelIcon(this.form.get('paymentDraftOptions'), this.form.controls);
    } else if (creditAvailBy && (creditAvailBy.value === FccBusinessConstantsService.CREDIT_AVL_DEFERRED)) {
      const fixedMaturityFields = ['fixedMaturityPaymentDate'];
      const calculatedMatFields = [ 'inputValNum', 'inputDays', 'inputFrom', 'inputSelect'];
      let freeFormatFields=[];
      if(this.paymentDraftsAtFreeText){
        freeFormatFields = ['draftTermFreeFormatText'];
        this.togglePreviewScreen(this.form,calculatedMatFields,true);
      }
      this.resettingValidators('draftTermFreeFormatText');
      const paymentDraftValue = (paymentDraftAt.value === FccBusinessConstantsService.PYMT_DRAFT_SIGHT ||
                                  paymentDraftAt.value === FccGlobalConstant.EMPTY_STRING) ?
                                  ((this.paymentDraftsAtFreeText && (this.tnxTypeCode !== '01' || this.modeValue === 'view'))
                                   ? FccBusinessConstantsService.PYMT_DRAFT_FREE_FORMAT_TEXT
                                    : FccBusinessConstantsService.PYMT_DRAFT_MATURITYDATE) : paymentDraftAt.value;
      const commonFields = ['draweeDetails', 'inputDraweeDetail'];
      this.resettingValidators(FccGlobalConstant.INPUT_DRAWEE_DETAIL);
      this.toggleControls(this.form, commonFields, false);
      paymentDraftAt[this.params][this.rendered] = true;
      this.form.get('inputTextAreaMixPayment')[this.params][this.rendered] = false;
      if (paymentDraftValue === FccBusinessConstantsService.PYMT_DRAFT_MATURITYDATE) {
        this.renderCreditAvailableDependentFields(paymentDraftAt, paymentDraftValue,
          fixedMaturityFields.concat(['paymentDraftAt']), calculatedMatFields.concat(freeFormatFields), FccGlobalConstant.LENGTH_2);
          this.fieldValidations(this.form,fixedMaturityFields);
      } else if (paymentDraftValue === FccBusinessConstantsService.PYMT_DRAFT_CALC_MATURITY_DATE) {
        this.renderCreditAvailableDependentFields(paymentDraftAt, paymentDraftValue,
          calculatedMatFields.concat(['paymentDraftAt']), fixedMaturityFields.concat(freeFormatFields), FccGlobalConstant.LENGTH_2);
          this.fieldValidations(this.form,calculatedMatFields);
      } else if (paymentDraftValue === FccBusinessConstantsService.PYMT_DRAFT_SIGHT) {
        this.renderCreditAvailableDependentFields(paymentDraftAt, paymentDraftValue,
          ['paymentDraftAt'], fixedMaturityFields.concat(calculatedMatFields).concat(freeFormatFields), FccGlobalConstant.LENGTH_2);
      }else if (this.paymentDraftsAtFreeText && paymentDraftValue === FccBusinessConstantsService.PYMT_DRAFT_FREE_FORMAT_TEXT) {
        this.renderCreditAvailableDependentFields(paymentDraftAt, paymentDraftValue,
          freeFormatFields.concat(['paymentDraftAt']), calculatedMatFields.concat(fixedMaturityFields), FccGlobalConstant.LENGTH_2);
          this.fieldValidations(this.form,freeFormatFields);
          this.addSwiftValidation('draftTermFreeFormatText',transamissionMode);
          this.togglePreviewScreen(this.form,calculatedMatFields,false);
      }
      this.setValueToNull(['inputTextAreaMixPayment', FccTradeFieldConstants.DRAWEE_BANK_TYPE, FccTradeFieldConstants.DRAWEE_BANK_NAME]);
      this.resettingValidators('inputTextAreaMixPayment');
      this.setMandatoryField(this.form, 'fixedMaturityPaymentDate', true);
      this.addAmendLabelIcon(this.form.get('paymentDraftOptions'), this.form.controls);
      this.form.get(FccGlobalConstant.INPUT_DRAWEE_DETAIL).setValue('');
      this.inputValNumberValidator();
      this.removeAmendIcon(this.form.get(FccGlobalConstant.INPUT_DRAWEE_DETAIL), this.form.controls);
    } else if (creditAvailBy && (creditAvailBy.value === FccBusinessConstantsService.CREDIT_AVL_MIXED)) {
      const displayFields = ['inputTextAreaMixPayment'];
      const hideFields = ['draweeDetails', 'inputDraweeDetail', 'paymentDraftOptions', 'paymentDraftAt', 'fixedMaturityPaymentDate',
      'inputValNum', 'inputDays', 'inputFrom', 'inputSelect', 'inputSelectOther', FccTradeFieldConstants.DRAWEE_BANK_NAME];
      if(this.paymentDraftsAtFreeText){
        hideFields.push('draftTermFreeFormatText');
      }
      this.renderCreditAvailableDependentFields(paymentDraftAt, FccGlobalConstant.EMPTY_STRING,
                                                displayFields, hideFields, FccGlobalConstant.LENGTH_0);
      if (this.option !== FccGlobalConstant.TEMPLATE){                                         
      this.form.addFCCValidators('inputTextAreaMixPayment', Validators.compose([Validators.required]), 1);
      }
      if (transamissionMode === FccBusinessConstantsService.SWIFT ||
         (transamissionMode[0] && transamissionMode[0].value === FccBusinessConstantsService.SWIFT)) {
        this.form.addFCCValidators('inputTextAreaMixPayment', Validators.pattern(this.swiftXChar), 0);
        this.form.get('inputTextAreaMixPayment').updateValueAndValidity();
        }
      this.setMandatoryFields(this.form, displayFields, true);
      this.setValueToNull(['inputDraweeDetail', 'draweeBankName']);
      this.resettingValidators('inputDraweeDetail');
      this.resettingValidators('draftTermFreeFormatText');
      this.renderSpaceForDraftOption(this.form.get('paymentDraftOptions'));
      this.form.get(FccGlobalConstant.INPUT_DRAWEE_DETAIL).setValue('');
      this.removeAmendIcon(this.form.get(FccGlobalConstant.INPUT_DRAWEE_DETAIL), this.form.controls);
    }
    this.removeMandatory(['fixedMaturityPaymentDate', 'inputTextAreaMixPayment']);
    this.warningMessageDisplay(this.form.get('creditAvailableOptions'));
    this.checkAmendForSelections(['fixedMaturityPaymentDate']);
    this.getPaymentDraftWidgetData();
  }

  protected addSwiftValidation(field,transamissionMode){
    if (transamissionMode === FccBusinessConstantsService.SWIFT ||
      (transamissionMode[0] && transamissionMode[0].value === FccBusinessConstantsService.SWIFT)) {
     this.form.addFCCValidators(field, Validators.pattern(this.swiftXChar), 0);
     this.form.get(field).updateValueAndValidity();
     }
  }

  protected renderCreditAvlAcceptanceFields(paymentDraftAt,transamissionMode) {
    const fixedMaturityFields = ['fixedMaturityPaymentDate'];
    const calculatedMatFields = ['inputValNum', 'inputDays', 'inputFrom', 'inputSelect'];
    let freeFormatFields=[];
    if(this.paymentDraftsAtFreeText){
      freeFormatFields = ['draftTermFreeFormatText'];
      this.togglePreviewScreen(this.form,calculatedMatFields,true);
    }
    this.resettingValidators('draftTermFreeFormatText');
    const paymentDraftValue = (paymentDraftAt.value === FccBusinessConstantsService.PYMT_DRAFT_SIGHT ||
                               paymentDraftAt.value === FccGlobalConstant.EMPTY_STRING) ?
                               ((this.paymentDraftsAtFreeText && (this.tnxTypeCode !== '01' || this.modeValue === 'view'))
                                ? FccBusinessConstantsService.PYMT_DRAFT_FREE_FORMAT_TEXT
                                : FccBusinessConstantsService.PYMT_DRAFT_MATURITYDATE) : paymentDraftAt.value;
    const commonFields = ['draweeDetails', 'inputDraweeDetail'];
    this.toggleControls(this.form, commonFields, true);
    paymentDraftAt[this.params][this.rendered] = true;
    this.form.get('inputTextAreaMixPayment')[this.params][this.rendered] = false;
    if (paymentDraftValue === FccBusinessConstantsService.PYMT_DRAFT_MATURITYDATE) {
      this.renderCreditAvailableDependentFields(paymentDraftAt, paymentDraftValue,
        fixedMaturityFields.concat(['paymentDraftAt']), calculatedMatFields.concat(freeFormatFields), FccGlobalConstant.LENGTH_2);
        this.fieldValidations(this.form, fixedMaturityFields);
    } else if (paymentDraftValue === FccBusinessConstantsService.PYMT_DRAFT_CALC_MATURITY_DATE) {
      this.renderCreditAvailableDependentFields(paymentDraftAt, paymentDraftValue,
        calculatedMatFields.concat(['paymentDraftAt']), fixedMaturityFields.concat(freeFormatFields), FccGlobalConstant.LENGTH_2);
        this.fieldValidations(this.form,calculatedMatFields);
    } else if (paymentDraftValue === FccBusinessConstantsService.PYMT_DRAFT_SIGHT) {
      this.renderCreditAvailableDependentFields(paymentDraftAt, paymentDraftValue,
        ['paymentDraftAt'], fixedMaturityFields.concat(calculatedMatFields).concat(freeFormatFields), FccGlobalConstant.LENGTH_2);
    } else if (this.paymentDraftsAtFreeText && paymentDraftValue === FccBusinessConstantsService.PYMT_DRAFT_FREE_FORMAT_TEXT) {
      this.renderCreditAvailableDependentFields(paymentDraftAt, paymentDraftValue,
        freeFormatFields.concat(['paymentDraftAt']), fixedMaturityFields.concat(calculatedMatFields), FccGlobalConstant.LENGTH_2);
        this.fieldValidations(this.form,freeFormatFields);
        this.addSwiftValidation('draftTermFreeFormatText',transamissionMode);
        this.togglePreviewScreen(this.form,calculatedMatFields,false);
    }
    this.setValueToNull(['inputTextAreaMixPayment']);
    this.resettingValidators('inputTextAreaMixPayment');
    this.resettingValidators('inputDraweeDetail');
    if (this.option !== FccGlobalConstant.TEMPLATE)
      {
    this.setMandatoryField(this.form, 'inputDraweeDetail', true);
      }
    this.resettingValidators('inputTextAreaMixPayment');
    this.setMandatoryField(this.form, 'fixedMaturityPaymentDate', true);
    this.removeMandatory(['fixedMaturityPaymentDate']);
    this.inputValNumberValidator();
    this.setDefaulValueDraweeDetails();
  }

  setDefaulValueDraweeDetails() {
    if (this.form.get(FccTradeFieldConstants.DRAWEE_BANK_TYPE) && this.mode !== 'view' &&
    this.tnxTypeCode !== FccGlobalConstant.N002_AMEND &&
    !(this.commonService.isnonEMptyString(this.form.get(FccTradeFieldConstants.DRAWEE_BANK_TYPE).value))) {
      this.form.get(FccTradeFieldConstants.DRAWEE_BANK_TYPE).setValue(FccGlobalConstant.ISSUING_BANK_CODE);
      this.onClickInputDraweeDetail();
    }
    // this.addAmendLabelIcon(this.form.get(FccTradeFieldConstants.DRAWEE_BANK_TYPE), this.form.controls);
  }

  onClickPaymentDraftOptions() {
    const creditAvailBy = this.form.get('creditAvailableOptions');
    const paymentDraftAt = this.form.get('paymentDraftOptions');
    this.resettingValidators('draftTermFreeFormatText');
    if (paymentDraftAt.value === FccBusinessConstantsService.PYMT_DRAFT_SIGHT) {
      if (creditAvailBy.value === FccBusinessConstantsService.CREDIT_AVL_PAYMENT) {
        const displayFields = ['paymentDraftOptions', 'paymentDraftAt'];
        const hideFields = ['draweeDetails', 'inputDraweeDetail', 'inputTextAreaMixPayment', 'fixedMaturityPaymentDate',
        'inputValNum', 'inputDays', 'inputFrom', 'inputSelect', 'inputSelectOther'];
        if(this.paymentDraftsAtFreeText){
          hideFields.push('draftTermFreeFormatText');
        }
        this.renderCreditAvailableDependentFields(paymentDraftAt, paymentDraftAt.value,
          displayFields, hideFields, FccGlobalConstant.LENGTH_1);
      } else if (creditAvailBy.value === FccBusinessConstantsService.CREDIT_AVL_NEGOTIATION) {
        const displayFields = ['paymentDraftOptions', 'paymentDraftAt', 'draweeDetails', 'inputDraweeDetail'];
        const hideFields = ['inputTextAreaMixPayment', 'fixedMaturityPaymentDate',
        'inputValNum', 'inputDays', 'inputFrom', 'inputSelect', 'inputSelectOther'];
        if(this.paymentDraftsAtFreeText){
          hideFields.push('draftTermFreeFormatText');
        }
        paymentDraftAt[this.params][this.rendered] = true;
        this.form.get('inputTextAreaMixPayment')[this.params][this.rendered] = false;
        this.renderCreditAvailableDependentFields(paymentDraftAt, paymentDraftAt.value,
          displayFields, hideFields, FccGlobalConstant.LENGTH_3);
        this.setMandatoryField(this.form, 'fixedMaturityPaymentDate', true);
        this.removeMandatory(['fixedMaturityPaymentDate']);
      }
    } else if (paymentDraftAt.value === FccBusinessConstantsService.PYMT_DRAFT_MATURITYDATE) {
      let freeFormatFields=[];
      if(this.paymentDraftsAtFreeText){
        freeFormatFields = ['draftTermFreeFormatText'];
      }
      if (creditAvailBy.value === FccBusinessConstantsService.CREDIT_AVL_ACCEPTANCE) {
        const fixedMaturityFields = ['fixedMaturityPaymentDate'];
        const calculatedMatFields = [ 'inputValNum', 'inputDays', 'inputFrom', 'inputSelect', 'inputSelectOther'];
        const commonFields = ['draweeDetails', 'inputDraweeDetail'];
        this.setValueToNull(['fixedMaturityPaymentDate']);
        this.toggleControls(this.form, commonFields, true);
        paymentDraftAt[this.params][this.rendered] = true;
        this.form.get('inputTextAreaMixPayment')[this.params][this.rendered] = false;
        this.renderCreditAvailableDependentFields(paymentDraftAt, paymentDraftAt.value,
          fixedMaturityFields, calculatedMatFields.concat(freeFormatFields), FccGlobalConstant.LENGTH_2);
        this.setMandatoryField(this.form, 'fixedMaturityPaymentDate', true);
      } else if (creditAvailBy.value === FccBusinessConstantsService.CREDIT_AVL_NEGOTIATION) {
        const fixedMaturityFields = ['fixedMaturityPaymentDate'];
        const calculatedMatFields = [ 'inputValNum', 'inputDays', 'inputFrom', 'inputSelect', 'inputSelectOther'];
        const commonFields = ['draweeDetails', 'inputDraweeDetail'];
        this.setValueToNull(['fixedMaturityPaymentDate']);
        this.toggleControls(this.form, commonFields, true);
        paymentDraftAt[this.params][this.rendered] = true;
        this.form.get('inputTextAreaMixPayment')[this.params][this.rendered] = false;
        this.renderCreditAvailableDependentFields(paymentDraftAt, paymentDraftAt.value,
              fixedMaturityFields, calculatedMatFields.concat(freeFormatFields), FccGlobalConstant.LENGTH_3);
        this.setMandatoryField(this.form, 'fixedMaturityPaymentDate', true);
      } else if (creditAvailBy.value === FccBusinessConstantsService.CREDIT_AVL_DEFERRED) {
        const fixedMaturityFields = ['fixedMaturityPaymentDate'];
        const calculatedMatFields = [ 'inputValNum', 'inputDays', 'inputFrom', 'inputSelect', 'inputSelectOther'];
        const commonFields = ['draweeDetails', 'inputDraweeDetail'];
        this.setValueToNull(['fixedMaturityPaymentDate', 'inputDraweeDetail', 'draweeBankName']);
        this.toggleControls(this.form, commonFields, false);
        paymentDraftAt[this.params][this.rendered] = true;
        this.form.get('inputTextAreaMixPayment')[this.params][this.rendered] = false;
        this.renderCreditAvailableDependentFields(paymentDraftAt, paymentDraftAt.value,
              fixedMaturityFields, calculatedMatFields.concat(freeFormatFields), FccGlobalConstant.LENGTH_2);
        this.setMandatoryField(this.form, 'fixedMaturityPaymentDate', true);
        this.resettingValidators('inputDraweeDetail');
      }
    } else if (paymentDraftAt.value === FccBusinessConstantsService.PYMT_DRAFT_CALC_MATURITY_DATE) {
      let freeFormatFields=[];
      if(this.paymentDraftsAtFreeText){
        freeFormatFields = ['draftTermFreeFormatText'];
      }
      this.resettingValidators('draftTermFreeFormatText');
      if (creditAvailBy.value === FccBusinessConstantsService.CREDIT_AVL_ACCEPTANCE) {
        const fixedMaturityFields = ['fixedMaturityPaymentDate'];
        const calculatedMatFields = [ 'inputValNum', 'inputDays', 'inputFrom', 'inputSelect'];
        const commonFields = ['draweeDetails', 'inputDraweeDetail'];
        this.setValueToNull(calculatedMatFields);
        this.toggleControls(this.form, commonFields, true);
        paymentDraftAt[this.params][this.rendered] = true;
        this.form.get('inputTextAreaMixPayment')[this.params][this.rendered] = false;
        this.renderCreditAvailableDependentFields(paymentDraftAt, paymentDraftAt.value,
          calculatedMatFields, fixedMaturityFields.concat(freeFormatFields), FccGlobalConstant.LENGTH_2);
        this.setMandatoryField(this.form, 'fixedMaturityPaymentDate', true);
        this.resettingValidators('inputDraweeDetail');
        if(this.paymentDraftsAtFreeText){
          this.togglePreviewScreen(this.form,calculatedMatFields,true);
        }
      } else if (creditAvailBy.value === FccBusinessConstantsService.CREDIT_AVL_NEGOTIATION) {
        const fixedMaturityFields = ['fixedMaturityPaymentDate'];
        const calculatedMatFields = [ 'inputValNum', 'inputDays', 'inputFrom', 'inputSelect'];
        const commonFields = ['draweeDetails', 'inputDraweeDetail'];
        this.setValueToNull(['fixedMaturityPaymentDate']);
        this.toggleControls(this.form, commonFields, true);
        paymentDraftAt[this.params][this.rendered] = true;
        this.form.get('inputTextAreaMixPayment')[this.params][this.rendered] = false;
        this.renderCreditAvailableDependentFields(paymentDraftAt, paymentDraftAt.value,
          calculatedMatFields, fixedMaturityFields.concat(freeFormatFields), FccGlobalConstant.LENGTH_3);
          this.setMandatoryField(this.form, 'fixedMaturityPaymentDate', true);
          this.resettingValidators('inputDraweeDetail');
          if(this.paymentDraftsAtFreeText){
            this.togglePreviewScreen(this.form,calculatedMatFields,true);
          }
      } else if (creditAvailBy.value === FccBusinessConstantsService.CREDIT_AVL_DEFERRED) {
        const fixedMaturityFields = ['fixedMaturityPaymentDate'];
        const calculatedMatFields = [ 'inputValNum', 'inputDays', 'inputFrom', 'inputSelect'];
        const commonFields = ['draweeDetails', 'inputDraweeDetail'];
        this.setValueToNull(['fixedMaturityPaymentDate', 'inputDraweeDetail', 'draweeBankName']);
        this.toggleControls(this.form, commonFields, false);
        paymentDraftAt[this.params][this.rendered] = true;
        this.form.get('inputTextAreaMixPayment')[this.params][this.rendered] = false;
        this.renderCreditAvailableDependentFields(paymentDraftAt, paymentDraftAt.value,
          calculatedMatFields, fixedMaturityFields.concat(freeFormatFields), FccGlobalConstant.LENGTH_2);
        this.setMandatoryField(this.form, 'fixedMaturityPaymentDate', true);
        this.resettingValidators('inputDraweeDetail');
        if(this.paymentDraftsAtFreeText){
          this.togglePreviewScreen(this.form,calculatedMatFields,true);
        }
      }
      this.form.addFCCValidators('inputValNum', Validators.compose([Validators.maxLength(FccGlobalConstant.LENGTH_3),
        Validators.pattern('^[0-9]+$')]), 0);
      this.form.get('inputValNum').updateValueAndValidity();
    }else if(this.paymentDraftsAtFreeText && paymentDraftAt.value === FccBusinessConstantsService.PYMT_DRAFT_FREE_FORMAT_TEXT){
      const transmissionMode = this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('transmissionMode').value;
      const fixedMaturityFields = ['fixedMaturityPaymentDate'];
      const calculatedMatFields = [ 'inputValNum', 'inputDays', 'inputFrom', 'inputSelect', 'inputSelectOther'];
      const freeFormatFields = ['draftTermFreeFormatText'];
      const commonFields = ['draweeDetails', 'inputDraweeDetail'];
      this.togglePreviewScreen(this.form,calculatedMatFields,false);
      if (creditAvailBy.value === FccBusinessConstantsService.CREDIT_AVL_ACCEPTANCE) {
        this.setValueToNull(['draftTermFreeFormatText']);
        this.toggleControls(this.form, commonFields, true);
        paymentDraftAt[this.params][this.rendered] = true;
        this.form.get('inputTextAreaMixPayment')[this.params][this.rendered] = false;
        this.renderCreditAvailableDependentFields(paymentDraftAt, paymentDraftAt.value,
          freeFormatFields, fixedMaturityFields.concat(calculatedMatFields), FccGlobalConstant.LENGTH_2);
      } else if (creditAvailBy.value === FccBusinessConstantsService.CREDIT_AVL_NEGOTIATION) {
        this.setValueToNull(['draftTermFreeFormatText']);
        this.toggleControls(this.form, commonFields, true);
        paymentDraftAt[this.params][this.rendered] = true;
        this.form.get('inputTextAreaMixPayment')[this.params][this.rendered] = false;
        this.renderCreditAvailableDependentFields(paymentDraftAt, paymentDraftAt.value,
          freeFormatFields, fixedMaturityFields.concat(calculatedMatFields), FccGlobalConstant.LENGTH_3);
      } else if (creditAvailBy.value === FccBusinessConstantsService.CREDIT_AVL_DEFERRED) {
        this.setValueToNull(['fixedMaturityPaymentDate', 'inputDraweeDetail', 'draweeBankName']);
        this.toggleControls(this.form, commonFields, false);
        paymentDraftAt[this.params][this.rendered] = true;
        this.form.get('inputTextAreaMixPayment')[this.params][this.rendered] = false;
        this.renderCreditAvailableDependentFields(paymentDraftAt, paymentDraftAt.value,
          freeFormatFields, fixedMaturityFields.concat(calculatedMatFields), FccGlobalConstant.LENGTH_2);
        this.resettingValidators('inputDraweeDetail');
      }
      this.setMandatoryField(this.form, 'draftTermFreeFormatText', true);
      this.addSwiftValidation('draftTermFreeFormatText',transmissionMode);
    }
    this.removeMandatory(['fixedMaturityPaymentDate']);
  }
  protected renderCreditAvailableDependentFields(field: any, paymentDraftValue: string, displayFields: any,
                                                 hideFields: any, paymentDraftOptions: number) {
    this.toggleControls(this.form, displayFields, true);
    this.toggleControls(this.form, hideFields, false);
    this.setValueToNull(hideFields);
    hideFields.forEach(element => {
      this.resettingValidators(element);
    });
    this.setMandatoryFields(this.form, displayFields, true);
    this.patchFieldValueAndParameters(field, paymentDraftValue,
      { options: this.getPaymentDraftArray(paymentDraftOptions) });
    this.removeMandatory(displayFields);
  }

  // onFocusCreditAvailableOptions(event) {
  //   this.eventOnRadioButton();
  // }

  // eventOnRadioButton() {
  //   if (this.form.get('creditAvailableOptions').value === FccBusinessConstantsService.CREDIT_AVL_PAYMENT) {
  //     this.renderedFields = ['paymentDraftAt', 'paymentDraftOptions'];
  //     this.nonRenderedFields = ['draweeDetails', 'inputDraweeDetail', 'inputTextAreaMixPayment', 'fixedMaturityPaymentDate',
  //       'inputValNum', 'inputDays', 'inputFrom', 'inputSelect', 'inputSelectOther'];
  //     this.toggleControls(this.form, this.renderedFields, true);
  //     this.toggleControls(this.form, this.nonRenderedFields, false);
  //     this.form.get('inputDraweeDetail').setValue(this.form.get('paymentDetailsBankEntity').value.shortName);
  //     this.patchFieldValueAndParameters(this.form.get('paymentDraftOptions'), '01',
  //     { options: this.getPaymentDraftArray(1) });
  //     this.resettingValidators('inputTextAreaMixPayment');
  //     this.resettingValidators('inputValNum');
  //     this.resettingValidators('inputDays');
  //     this.resettingValidators('inputFrom');
  //     this.resettingValidators('inputSelect');
  //     this.resettingValidators('inputSelectOther');
  //     this.resettingValidators('inputDraweeDetail');
  //     this.resettingValidators('fixedMaturityPaymentDate');
  //   }
  //   if (this.form.get('creditAvailableOptions').value === FccBusinessConstantsService.CREDIT_AVL_ACCEPTANCE) {
  //     this.nonRenderedFields = ['inputTextAreaMixPayment', 'inputValNum', 'inputDays', 'inputFrom', 'inputSelect',
  //       'inputSelectOther'];
  //     this.renderedFields = ['draweeDetails', 'inputDraweeDetail', 'paymentDraftAt', 'fixedMaturityPaymentDate', 'paymentDraftOptions'];
  //     this.blankFields = ['fixedMaturityPaymentDate', 'inputValNum', 'inputDays', 'inputFrom', 'inputSelect', 'inputSelectOther'];
  //     this.toggleControls(this.form, this.renderedFields, true);
  //     this.toggleControls(this.form, this.nonRenderedFields, false);
  //     this.setValueToNull(this.blankFields);
  //     this.patchFieldValueAndParameters(this.form.get('paymentDraftOptions'), '02',
  //     { options: this.getPaymentDraftArray(FccGlobalConstant.LENGTH_2) });
  //     this.setMandatoryField(this.form, 'fixedMaturityPaymentDate', true);
  //     this.resettingValidators('inputTextAreaMixPayment');
  //     this.resettingValidators('inputValNum');
  //     this.resettingValidators('inputDays');
  //     this.resettingValidators('inputFrom');
  //     this.resettingValidators('inputSelect');
  //     this.resettingValidators('inputSelectOther');
  //     this.form.get('inputDraweeDetail').setValue(this.form.get('paymentDetailsBankEntity').value.shortName);
  //     this.renderSpaceForDraftOption(this.form.get('paymentDraftOptions'));
  //   }
  //   if (this.form.get('creditAvailableOptions').value === FccBusinessConstantsService.CREDIT_AVL_NEGOTIATION) {
  //     this.nonRenderedFields = ['inputTextAreaMixPayment', 'inputValNum', 'inputDays',
  //     'inputFrom', 'inputSelect', 'fixedMaturityPaymentDate',
  //       'inputSelectOther', 'draweeDetails', 'inputDraweeDetail'];
  //     this.renderedFields = ['paymentDraftAt', 'paymentDraftOptions'];
  //     this.blankFields = ['fixedMaturityPaymentDate', 'inputValNum', 'inputDays', 'inputFrom', 'inputSelect', 'inputSelectOther'];
  //     this.toggleControls(this.form, this.renderedFields, true);
  //     this.toggleControls(this.form, this.nonRenderedFields, false);
  //     this.setValueToNull(this.blankFields);
  //     this.patchFieldValueAndParameters(this.form.get('paymentDraftOptions'), '01',
  //    { options: this.getPaymentDraftArray(FccGlobalConstant.LENGTH_3) });
  //     this.form.get('inputDraweeDetail').setValue(this.form.get('paymentDetailsBankEntity').value.shortName);
  //     this.resettingValidators('inputTextAreaMixPayment');
  //     this.resettingValidators('inputValNum');
  //     this.resettingValidators('inputDays');
  //     this.resettingValidators('inputFrom');
  //     this.resettingValidators('inputSelect');
  //     this.resettingValidators('fixedMaturityPaymentDate');
  //     this.resettingValidators('inputSelectOther');
  //     }
  //   if (this.form.get('creditAvailableOptions').value === FccBusinessConstantsService.CREDIT_AVL_DEFERRED) {
  //     this.nonRenderedFields = ['inputTextAreaMixPayment',
  //       'inputValNum', 'inputDays', 'inputFrom', 'inputSelect', 'inputSelectOther', 'draweeDetails', 'inputDraweeDetail'];
  //     this.renderedFields = ['paymentDraftAt', 'fixedMaturityPaymentDate', 'paymentDraftOptions'];
  //     this.blankFields = ['fixedMaturityPaymentDate', 'inputValNum', 'inputDays', 'inputFrom', 'inputSelect', 'inputSelectOther'];
  //     this.toggleControls(this.form, this.renderedFields, true);
  //     this.toggleControls(this.form, this.nonRenderedFields, false);
  //     this.setValueToNull(this.blankFields);
  //     this.patchFieldValueAndParameters(this.form.get('paymentDraftOptions'), '02',
  //     { options: this.getPaymentDraftArray(FccGlobalConstant.LENGTH_2) });
  //     this.setMandatoryField(this.form, 'fixedMaturityPaymentDate', true);
  //     this.resettingValidators('inputTextAreaMixPayment');
  //     this.resettingValidators('inputValNum');
  //     this.resettingValidators('inputDays');
  //     this.resettingValidators('inputFrom');
  //     this.resettingValidators('inputSelect');
  //     this.resettingValidators('inputSelectOther');
  //     this.resettingValidators('inputDraweeDetail');
  //     this.form.get('inputDraweeDetail').setValue(this.form.get('paymentDetailsBankEntity').value.shortName);
  //     this.renderSpaceForDraftOption(this.form.get('paymentDraftOptions'));
  //   }
  //   if (this.form.get('creditAvailableOptions').value === FccBusinessConstantsService.CREDIT_AVL_MIXED) {
  //     this.renderedFields = ['inputTextAreaMixPayment'];
  //     this.nonRenderedFields = ['paymentDraftOptions', 'draweeDetails', 'inputDraweeDetail',
  //       'paymentDraftAt', 'fixedMaturityPaymentDate', 'inputValNum', 'inputDays', 'inputFrom', 'inputSelect',
  //       'inputSelectOther'];
  //     this.toggleControls(this.form, this.renderedFields, true);
  //     this.toggleControls(this.form, this.nonRenderedFields, false);
  //     this.blankFields = ['inputTextAreaMixPayment'];
  //     this.setValueToNull(this.blankFields);
  //     this.form.addFCCValidators('inputTextAreaMixPayment', Validators.compose([Validators.required]), 1);
  //     this.setMandatoryField(this.form, 'inputTextAreaMixPayment', true);
  //     this.resettingValidators('inputValNum');
  //     this.resettingValidators('inputDays');
  //     this.resettingValidators('inputFrom');
  //     this.resettingValidators('inputSelect');
  //     this.resettingValidators('inputSelectOther');
  //     this.resettingValidators('inputDraweeDetail');
  //     this.resettingValidators('fixedMaturityPaymentDate');
  //     this.renderSpaceForDraftOption(this.form.get('paymentDraftOptions'));
  //   }
  //   this.removeMandatory(['fixedMaturityPaymentDate', 'inputTextAreaMixPayment']);
  //   this.warningMessageDisplay(this.form.get('creditAvailableOptions'));
  //   this.checkAmendForSelections(['fixedMaturityPaymentDate']);
  //   }
  fieldValidations(sectionForm, fieldNames: string[]) {
    this.addRequiredValidator(sectionForm,fieldNames);
    if(this.option === FccGlobalConstant.TEMPLATE){
      this.removeValidators(sectionForm,fieldNames);
    }

  }
 setCalulatedMaturityDetails() {
    this.nonRenderedFields = ['inputValNum', 'inputDays', 'inputFrom', 'inputSelect', 'inputSelectOther'];
    if(this.paymentDraftsAtFreeText){
      this.nonRenderedFields.concat(['draftTermFreeFormatText']);
    }
    this.toggleControls(this.form, this.nonRenderedFields, false);
  }
  setValueToNull(fieldName: any[]) {
    let index: any;
    for (index = 0; index < fieldName.length; index++) {
      if (this.form.controls[fieldName[index]]) {
        this.form.controls[fieldName[index]].setValue('');
      }
    }
  }
  getList() {
    const elementId = FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY;
    this.productCode = FccGlobalConstant.PRODUCT_DEFAULT;
    this.subProductCode = FccGlobalConstant.SUBPRODUCT_DEFAULT;
    const elementValue = this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS];
    this.mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);

    if (this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY)[FccGlobalConstant.PARAMS][FccGlobalConstant.CODE_ID] !== null &&
        this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY)[FccGlobalConstant.PARAMS][FccGlobalConstant.CODE_ID] !== '' &&
        this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY)[FccGlobalConstant.PARAMS][FccGlobalConstant.CODE_ID] !== undefined) {
      this.codeID = this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY)[FccGlobalConstant.PARAMS][FccGlobalConstant.CODE_ID];
    }
    if (elementValue !== undefined && elementValue.length === 0) {
      this.eventDataArray = this.codeDataService.getCodeData(this.codeID, this.productCode, this.subProductCode, this.form, elementId);
      this.eventDataArray.forEach((value) => {
      if (value.value === FccGlobalConstant.ISSUING_BANK_CODE || value.value === FccGlobalConstant.ANY_BANK_CODE
        || value.value === FccGlobalConstant.OTHER_BANK_CODE) {
        this.optionList.push(value);
      }
     });
    }
    return this.optionList;
  }

  resettingValidators(fieldvalue) {
    this.setMandatoryField(this.form, fieldvalue, false);
    this.form.get(fieldvalue).clearValidators();
    this.form.get(fieldvalue).updateValueAndValidity();
  }

  onClickPaymentDetailsBankEntity() {
    this.updateBankName(); 
    const bankDetails = this.stateService.getSectionData(FccGlobalConstant.BANK_DETAILS,undefined,this.isMasterRequired);
    this.mode = this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('transmissionMode').value;
    const advisingBank = 'advisingBank';
    const adviseThrough = 'adviceThrough';
    const transamissionMode = this.mode;
    const pdApplicantName: any = 'paymentDetailsBankName';
    const bnkVal = this.stateService.getSectionData(FccGlobalConstant.BANK_DETAILS,undefined,this.isMasterRequired);
    if (this.form.get('paymentDetailsBankEntity').value === '02') {
      this.form.get('paymentDetailsBankName').setValue(this.advisingBankKeyed);
      this.form
  .get(FccTradeFieldConstants.PAYMENT_BANK_FIRST_ADDR)
  .setValue(
    bankDetails.controls[advisingBank].get("advisingBankFirstAddress").value
  );

                   this.form
                   .get("paymentDetailsBankSecondAddress")
                   .setValue(
                     bankDetails.controls[advisingBank].get("advisingBankSecondAddress").value
                   );

                   this.form
                   .get("paymentDetailsBankThirdAddress")
                   .setValue(
                     bankDetails.controls[advisingBank].get("advisingBankThirdAddress").value
                   );

                      this.form
                      .get("paymentDetailsBankFourthAddress")
                      .setValue(
                        bankDetails.controls[advisingBank].get("advisingBankFourthAddress").value
                      );

      this.bankName = this.form.get('paymentDetailsBankName').value;
      this.toggleControls(this.form, this.paymentDetailsBankAddrFields, false);
      if ( (this.mode && this.mode[0] && 
        this.mode[0].value !== null && this.mode[0].value !== undefined) && this.mode[0].value !== FccBusinessConstantsService.SWIFT) {
        this.toggleControls(this.form, ['paymentDetailsBankFourthAddress'], false);
      }
      this.form.controls[pdApplicantName].disable();
    }
    if (this.form.get('paymentDetailsBankEntity').value === '08') {
      this.form.get('paymentDetailsBankName').setValue(this.adviseThroughBankKeyed);
      this.form
      .get(FccTradeFieldConstants.PAYMENT_BANK_FIRST_ADDR)
      .setValue(
        bankDetails.controls[adviseThrough].get("adviceThroughFirstAddress").value
      );

                   this.form
                   .get("paymentDetailsBankSecondAddress")
                   .setValue(
                     bankDetails.controls[adviseThrough].get("adviceThroughSecondAddress").value
                   );

                   this.form
                   .get("paymentDetailsBankThirdAddress")
                   .setValue(
                     bankDetails.controls[adviseThrough].get("adviceThroughThirdAddress").value
                   );

                      this.form
                      .get("paymentDetailsBankFourthAddress")
                      .setValue(
                        bankDetails.controls[adviseThrough].get("adviceThroughFourthAddress").value
                      );


      this.bankName = this.form.get('paymentDetailsBankName').value;
      this.toggleControls(this.form, this.paymentDetailsBankAddrFields, false);
      if ( (this.mode && this.mode[0] && 
         this.mode[0].value !== null && this.mode[0].value !== undefined) && this.mode[0].value !== FccBusinessConstantsService.SWIFT) {
        this.toggleControls(this.form, ['paymentDetailsBankFourthAddress'], false);
      }
      this.form.controls[pdApplicantName].disable();
    }
    if (this.form.get('paymentDetailsBankEntity').value === '01') {
    const options = 'options';
    const bankDetail = bnkVal.get('issuingBank').get('bankNameList').value;
    const bnklist = bnkVal.get('issuingBank').get('bankNameList')[options];
    if (bnkVal !== undefined) {
        let bankNameVal = bnkVal.get('issuingBank').get('bankNameList').value;
        if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
          for(const i of this.multiBankService.getBankList()){
            if(i.value == bankDetail){
              bankNameVal= i.label;
            }
          }
        }
         else {
          if (bankDetail !== null) {
            if (this.nameOrAbbvName === 'abbv_name') {
              const exist = bnklist.filter(
                task => task.value === bankDetail);
              if (exist && exist !== undefined && exist.length > 0)
             { bankNameVal = exist[0].value; }
            } else{
              const exist = bnklist.filter(
                task => task.value === bankDetail);
              if (exist && exist !== undefined && exist.length > 0)
              {bankNameVal = exist[0].label; }
            }
          } else {
            bankNameVal = this.isueBnk;
          }
        }
        this.form.get('paymentDetailsBankName').setValue(bankNameVal);
        } else {
        this.form.get('paymentDetailsBankName').setValue('');
      }
    this.bankName = this.form.get('paymentDetailsBankName').value;
    this.nonRenderedFields = [FccTradeFieldConstants.PAYMENT_BANK_FIRST_ADDR , 'paymentDetailsBankSecondAddress' ,
    'paymentDetailsBankThirdAddress', 'paymentDetailsBankFourthAddress'];
    this.toggleControls(this.form, this.nonRenderedFields, false);
    this.resettingValidators(FccTradeFieldConstants.PAYMENT_BANK_FIRST_ADDR);
    this.resettingValidators('paymentDetailsBankSecondAddress');
    this.resettingValidators('paymentDetailsBankThirdAddress');
    this.resettingValidators('paymentDetailsBankFourthAddress');
    this.form.get('paymentDetailsBankFirstAddress').setValue('');
    this.form.get('paymentDetailsBankSecondAddress').setValue('');
    this.form.get('paymentDetailsBankThirdAddress').setValue('');
    this.form.get('paymentDetailsBankFourthAddress').setValue('');
    this.form.controls[pdApplicantName].disable();
    }
    if (this.form.get('paymentDetailsBankEntity').value === '03') {
      this.form.get('paymentDetailsBankName').setValue(this.anyBnk);
      this.bankName = this.form.get('paymentDetailsBankName').value;
      this.nonRenderedFields = [FccTradeFieldConstants.PAYMENT_BANK_FIRST_ADDR , 'paymentDetailsBankSecondAddress' ,
       'paymentDetailsBankThirdAddress', 'paymentDetailsBankFourthAddress'];
      this.toggleControls(this.form, this.nonRenderedFields, false);
      this.resettingValidators(FccTradeFieldConstants.PAYMENT_BANK_FIRST_ADDR);
      this.resettingValidators('paymentDetailsBankSecondAddress');
      this.resettingValidators('paymentDetailsBankThirdAddress');
      this.resettingValidators('paymentDetailsBankFourthAddress');
      this.form.controls[pdApplicantName].disable();
    }
    if (this.form.get('paymentDetailsBankEntity').value === '99' ||
        this.form.get('paymentDetailsBankEntity').value === 'Other') {
      this.bankName = this.form.get('paymentDetailsBankName').value;
      this.blankFields = [FccTradeFieldConstants.PAYMENT_BANK_FIRST_ADDR, 'paymentDetailsBankSecondAddress',
      'paymentDetailsBankThirdAddress', 'paymentDetailsBankFourthAddress'];
      this.toggleControls(this.form, this.paymentDetailsBankAddrFields, true);
      if ( (this.mode && this.mode[0] && 
        this.mode[0].value !== null && this.mode[0].value !== undefined) && this.mode[0].value !== FccBusinessConstantsService.SWIFT) {
        this.toggleControls(this.form, ['paymentDetailsBankFourthAddress'], true);
      }
      this.form.controls[pdApplicantName].enable();
      if(this.option === FccGlobalConstant.TEMPLATE){
        this.form.controls[pdApplicantName][FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
        this.form.controls[pdApplicantName].updateValueAndValidity();
      }
      this.form.controls[this.pdApplicantFirstAddress].enable();
      this.form.controls[this.pdApplicantSecondAddress].enable();
      this.form.controls[this.pdApplicantThirdAddress].enable();
      if ( (this.mode && this.mode[0] && 
        this.mode[0].value !== null && this.mode[0].value !== undefined) && this.mode[0].value !== FccBusinessConstantsService.SWIFT) {
        this.form.controls[this.pdApplicantFourthAddress].enable();
      }
      this.setMandatoryField(this.form, this.pdApplicantFirstAddress, true);
      if(this.option !== FccGlobalConstant.TEMPLATE){
        this.setMandatoryField(this.form, this.pdBankName, true);
        this.form.addFCCValidators(this.pdBankName, Validators.compose([Validators.required]), 1);
      }
      this.form.get(this.pdBankName).clearValidators();
      this.form.get(this.pdApplicantFirstAddress).clearValidators();
      this.form.get(this.pdApplicantSecondAddress).clearValidators();
      this.form.get(this.pdApplicantThirdAddress).clearValidators();
      this.form.get(this.inputTextAreaMixPayment).clearValidators();
      this.form.get(this.draftTermFreeFormatText).clearValidators();
      this.form.addFCCValidators(this.pdApplicantFirstAddress, Validators.compose([Validators.required]), 1);
      if (transamissionMode === FccBusinessConstantsService.SWIFT ||
        (transamissionMode[0] && transamissionMode[0].value === FccBusinessConstantsService.SWIFT)) {
        this.form.addFCCValidators(this.pdBankName, Validators.pattern(this.swiftXChar), 0);
        this.form.addFCCValidators(this.pdApplicantFirstAddress, Validators.pattern(this.swiftXChar), 0);
        this.form.addFCCValidators(this.pdApplicantSecondAddress, Validators.pattern(this.swiftXChar), 0);
        this.form.addFCCValidators(this.pdApplicantThirdAddress, Validators.pattern(this.swiftXChar), 0);
        this.form.addFCCValidators(this.inputTextAreaMixPayment, Validators.pattern(this.swiftXChar), 0);
        this.form.get('paymentDetailsBankName').updateValueAndValidity();
        this.form.get('paymentDetailsBankFirstAddress').updateValueAndValidity();
        this.form.get('paymentDetailsBankSecondAddress').updateValueAndValidity();
        this.form.get('paymentDetailsBankThirdAddress').updateValueAndValidity();
        this.form.get('inputTextAreaMixPayment').updateValueAndValidity();
        if(this.paymentDraftsAtFreeText){
          this.form.addFCCValidators(this.draftTermFreeFormatText, Validators.pattern(this.swiftXChar), 0);
          this.form.get('draftTermFreeFormatText').updateValueAndValidity();
        }
      }
      this.form.addFCCValidators(this.pdApplicantFirstAddress,
        Validators.compose([Validators.maxLength(FccGlobalConstant.LENGTH_35)]), 0);
      this.form.addFCCValidators(this.pdApplicantThirdAddress, Validators.compose([Validators.maxLength(FccGlobalConstant.LENGTH_35)]), 0);
      this.removeMandatory([this.pdApplicantFirstAddress]);
      this.structuredAddressService
      .handleMTMXAddressfields(this.form, FccGlobalConstant.PAYMENT_DETAILS_BANK_PREFIX, this.PRODUCT_CODE, this.mode);
      if(this.structuredAddressService.enableStructuredAddress === true) {
        this.form.get('paymentDetailsBankName')[this.params][this.maxlength] = FccGlobalConstant.LENGTH_140;
      }
      this.getCountryDetail();
      this.patchFieldParameters(this.form.get(this.PAYMENT_DETAILS_BANK_COUNTRY), { options: this.country });
      this.structuredAddressService.togglePreviewScreen(this.form, FccGlobalConstant.PAYMENT_DETAILS_BANK_PREFIX, true);
      this.form.updateValueAndValidity();
     } else {
      this.structuredAddressService.hideAndClearAllSNAFields(this.form, FccGlobalConstant.PAYMENT_DETAILS_BANK_PREFIX);
     }
    if (this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY).value !== FccGlobalConstant.OTHER_BANK_CODE &&
        this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY).value !== 'Other') {
      this.form.controls[pdApplicantName].disable();
     }
     this.draftUpdateName();
     this.setBankNameCursorPointer();
     this.form.updateValueAndValidity();
  }

  setBankNameCursorPointer(){
    if(this.form.get('paymentDetailsBankEntity') && this.form.get('paymentDetailsBankEntity').value!==null &&
    (this.form.get('paymentDetailsBankEntity').value==="01"
    || this.form.get('paymentDetailsBankEntity').value==="02" || this.form.get('paymentDetailsBankEntity').value==="03"
    || this.form.get('paymentDetailsBankEntity').value==="08") && document.getElementById("advisingBankIcons")){
      document.getElementById("advisingBankIcons").style.cursor = "default";
    }else if(this.form.get('paymentDetailsBankEntity') && this.form.get('paymentDetailsBankEntity').value!==null &&
    (this.form.get('paymentDetailsBankEntity').value==="99"
    || this.form.get('paymentDetailsBankEntity').value==="Other") && document.getElementById("advisingBankIcons")){
      document.getElementById("advisingBankIcons").style.cursor = "pointer";
    }
  }
  disableAddress() {
    this.form.controls[this.pdApplicantFirstAddress].disable();
    this.form.controls[this.pdApplicantSecondAddress].disable();
    this.form.controls[this.pdApplicantThirdAddress].disable();
    if (this.form.controls[this.pdApplicantFourthAddress]
      && (this.mode && this.mode[0] && 
        this.mode[0].value !== null && this.mode[0].value !== undefined) && this.mode[0].value !== FccBusinessConstantsService.SWIFT ) {
      this.form.controls[this.pdApplicantFourthAddress].disable();
      this.resettingValidators(this.pdApplicantFourthAddress);
    }
    this.resettingValidators(this.pdApplicantFirstAddress);
    this.resettingValidators(this.pdApplicantSecondAddress);
    this.resettingValidators(this.pdApplicantThirdAddress);
  }

  updateBankName(){
    if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND ||
       (this.tnxTypeCode === FccGlobalConstant.N002_AMEND && this.modeValue === FccGlobalConstant.DRAFT_OPTION)){
    if (this.form.get('paymentDetailsBankEntity').value === FccGlobalConstant.ISSUING_BANK_CODE) {
      if(this.form.get('paymentDetailsBankEntity')[this.params].previousCompareValue === FccGlobalConstant.ISSUING_BANK){
      // eslint-disable-next-line max-len
      this.form.get('paymentDetailsBankEntity')[this.params][FccGlobalConstant.PREVIOUSCOMPAREVALUE] = FccGlobalConstant.ISSUING_BANK_CODE;
    }
  }
    if (this.form.get('paymentDetailsBankEntity').value === FccGlobalConstant.ADVISING_BANK_CODE) {
      if(this.form.get('paymentDetailsBankEntity')[this.params].previousCompareValue === FccGlobalConstant.ADVISING_BANK){
        // eslint-disable-next-line max-len
        this.form.get('paymentDetailsBankEntity')[this.params][FccGlobalConstant.PREVIOUSCOMPAREVALUE] = FccGlobalConstant.ADVISING_BANK_CODE;
    }
  }
    if (this.form.get('paymentDetailsBankEntity').value === FccGlobalConstant.ANY_BANK_CODE) {
      if(this.form.get('paymentDetailsBankEntity')[this.params].previousCompareValue === FccGlobalConstant.ANYBANK){
        this.form.get('paymentDetailsBankEntity')[this.params][FccGlobalConstant.PREVIOUSCOMPAREVALUE] = FccGlobalConstant.ANY_BANK_CODE;
    }
  }
    if (this.form.get('paymentDetailsBankEntity').value === FccGlobalConstant. ADV_THRU_BANK_CODE) {
      if(this.form.get('paymentDetailsBankEntity')[this.params].previousCompareValue === FccGlobalConstant.ADVISING_THROUGH){
        // eslint-disable-next-line max-len
        this.form.get('paymentDetailsBankEntity')[this.params][FccGlobalConstant.PREVIOUSCOMPAREVALUE] = FccGlobalConstant. ADV_THRU_BANK_CODE;
  }
    if (this.form.get('paymentDetailsBankEntity').value === FccGlobalConstant.OTHER_BANK_CODE) {
      if(this.form.get('paymentDetailsBankEntity')[this.params].previousCompareValue === FccGlobalConstant.OTHER_BANK){
        // eslint-disable-next-line max-len
        this.form.get('paymentDetailsBankEntity')[this.params][FccGlobalConstant.PREVIOUSCOMPAREVALUE] = FccGlobalConstant.OTHER_BANK_CODE;
    }
  }
  }
  }
}

draftUpdateName() {
  if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND && this.modeValue === 'DRAFT') {
    // this.form.get('paymentDetailsBankHeader')[this.params].groupHeaderForLabel ='paymentDetailsBankHeader';
    if (this.form.get('paymentDetailsBankEntity').value === FccGlobalConstant.ISSUING_BANK_CODE ||
     this.form.get('paymentDetailsBankEntity').value === FccGlobalConstant.ADVISING_BANK_CODE
     || this.form.get('paymentDetailsBankEntity').value === FccGlobalConstant.ANY_BANK_CODE|| 
     this.form.get('paymentDetailsBankEntity').value === FccGlobalConstant. ADV_THRU_BANK_CODE) {
    if (this.form.get('paymentDetailsBankEntity')[this.params] &&
      this.form.get('paymentDetailsBankEntity')[this.params]['previousValue'] &&
      this.form.get('paymentDetailsBankEntity')['value']) {
      if (this.form.get('paymentDetailsBankEntity')['value'] ===
        this.form.get('paymentDetailsBankEntity')[this.params]['previousCompareValue']) {
        this.patchFieldParameters(this.form.get('paymentDetailsBankEntity'), { infoIcon: false, isAmendedLabel: false, 
          infolabel: '' });
      }
    }
    if (this.form.get('paymentDetailsBankName')[this.params] && this.form.get('paymentDetailsBankName')[this.params]['previousValue'] &&
    this.form.get('paymentDetailsBankName')['value']) {
      if (this.form.get('paymentDetailsBankName').value === 
      this.form.get('paymentDetailsBankName')[this.params]['previousCompareValue']) {
        this.patchFieldParameters(this.form.get('paymentDetailsBankName'), { infoIcon: false, isAmendedLabel: false, 
          infolabel: '' });
      }
      else {
        this.patchFieldParameters(this.form.get('paymentDetailsBankName'), { infoIcon: true, isAmendedLabel: true, 
          infolabel: 'AMENDED' });
      }
    if (!this.form.get('paymentDetailsBankName')[this.params]['isAmendedLabel'] &&
      !this.form.get('paymentDetailsBankEntity')[this.params]['isAmendedLabel']) {
        this.patchFieldParameters(this.form.get('paymentDetailsBankHeader'), { infoIcon: false, isAmendedLabel: false,
          infolabel: '' });
    }
    }
    }
  else if (this.form.get('paymentDetailsBankEntity').value === FccGlobalConstant.OTHER_BANK_CODE)
  {
    const bankfirstadd = this.form.get('paymentDetailsBankFirstAddress');
    const bankfirstaddrValue = bankfirstadd.value ?? bankfirstadd.setValue('');
    const banksecondadd = this.form.get('paymentDetailsBankSecondAddress');
    const banksecondaddrValue = banksecondadd.value ?? banksecondadd.setValue('');
    const bankthirdadd = this.form.get('paymentDetailsBankThirdAddress');
    const bankthirdaddrValue = bankthirdadd.value ?? bankthirdadd.setValue('');
    if (this.form.get('paymentDetailsBankEntity')[this.params]
     && this.form.get('paymentDetailsBankEntity')[this.params]['previousValue'] &&
      this.form.get('paymentDetailsBankEntity')['value']) {
      if (this.form.get('paymentDetailsBankEntity')['value'] ===
        this.form.get('paymentDetailsBankEntity')[this.params]['previousCompareValue']) {
        this.patchFieldParameters(this.form.get('paymentDetailsBankEntity'), { infoIcon: false, isAmendedLabel: false, 
          infolabel: '' });
      }
    if (this.form.get('paymentDetailsBankName')[this.params] && this.form.get('paymentDetailsBankName')[this.params]['previousValue'] &&
      this.form.get('paymentDetailsBankName')['value']) {
      if (this.form.get('paymentDetailsBankName').value ===
        this.form.get('paymentDetailsBankName')[this.params]['previousCompareValue']) {
        this.patchFieldParameters(this.form.get('paymentDetailsBankName'), { infoIcon: false, isAmendedLabel: false, 
           infolabel: '' });
     }
     else{
         this.patchFieldParameters(this.form.get('paymentDetailsBankName'), { infoIcon: false, isAmendedLabel: false,
          infolabel: '' });
      }
    }
      if (bankfirstaddrValue === bankfirstadd[`params`].previousCompareValue &&
        banksecondaddrValue === banksecondadd[`params`].previousCompareValue &&
        bankthirdaddrValue === bankthirdadd[`params`].previousCompareValue ) {
        this.patchFieldParameters(bankfirstadd, { infoIcon: false, isAmendedLabel: false, infolabel: '' });
        this.patchFieldParameters(banksecondadd, { infoIcon: false, isAmendedLabel: false, infolabel: '' });
        this.patchFieldParameters(bankthirdadd, { infoIcon: false, isAmendedLabel: false, infolabel: '' });
      }
      }
      if (!this.form.get('paymentDetailsBankName')[this.params]['isAmendedLabel'] &&
        !this.form.get('paymentDetailsBankEntity')[this.params]['isAmendedLabel'] &&
        !this.form.get('paymentDetailsBankFirstAddress')[this.params]['isAmendedLabel'] &&
        !this.form.get('paymentDetailsBankSecondAddress')[this.params]['isAmendedLabel'] &&
        !this.form.get('paymentDetailsBankThirdAddress')[this.params]['isAmendedLabel']) {
        this.patchFieldParameters(this.form.get('paymentDetailsBankHeader'), { infoIcon: false, isAmendedLabel: false,
          infolabel: '' });
      }
      else {
        this.patchFieldParameters(this.form.get('paymentDetailsBankHeader'), { infoIcon: true, isAmendedLabel: true,
          infolabel: 'AMENDED' });
      }
  }
  }
  }

  getDraweeList() {
    const elementId = FccTradeFieldConstants.DRAWEE_BANK_TYPE;
    this.productCode = FccGlobalConstant.PRODUCT_DEFAULT;
    this.subProductCode = FccGlobalConstant.SUBPRODUCT_DEFAULT;
    const draweeOptions = this.form.get(FccTradeFieldConstants.DRAWEE_BANK_TYPE)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS];
    this.mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    if (this.form.get(FccTradeFieldConstants.DRAWEE_BANK_TYPE)[FccGlobalConstant.PARAMS][FccGlobalConstant.CODE_ID] !== null &&
        this.form.get(FccTradeFieldConstants.DRAWEE_BANK_TYPE)[FccGlobalConstant.PARAMS][FccGlobalConstant.CODE_ID] !== '' &&
        this.form.get(FccTradeFieldConstants.DRAWEE_BANK_TYPE)[FccGlobalConstant.PARAMS][FccGlobalConstant.CODE_ID] !== undefined) {
      this.codeID = this.form.get(FccTradeFieldConstants.DRAWEE_BANK_TYPE)[FccGlobalConstant.PARAMS][FccGlobalConstant.CODE_ID];
    }
    if (draweeOptions !== undefined && draweeOptions.length === 0) {
      this.draweeDataArray = this.codeDataService.getCodeData(this.codeID, this.productCode, this.subProductCode, this.form, elementId);
      this.draweeDataArray.forEach((value) => {
        if (value.value !== FccGlobalConstant.ADV_THRU_BANK_CODE && value.value !== FccGlobalConstant.ANY_BANK_CODE) {
            this.draweeList.push(value);
        }
     });
    } else if (draweeOptions !== undefined && draweeOptions.length !== 0) {
      this.draweeList = draweeOptions;
    }
    return this.draweeList;
  }

  onClickInputDraweeDetail() {
      const bankName = this.draweeList.filter(bankId =>
        bankId.value === this.form.get(FccGlobalConstant.INPUT_DRAWEE_DETAIL).value);
      if (bankName.length !== 0) {
        this.form.get(FccTradeFieldConstants.DRAWEE_BANK_NAME).setValue(bankName[0].label);
      }
      this.form.updateValueAndValidity();
  }
  getInputSelectList() {
    this.selectList = [
      { value: { label : 'AIR-WAYBILL' , shortName : this.translateService.instant('airwaybill') } ,
      label: this.translateService.instant('airwaybill') },
      { value: { label : 'ARRIVAL-OF-GOODS' , shortName : this.translateService.instant('arrivalOfgoods') } ,
      label: this.translateService.instant('arrivalOfgoods') },
      { value: { label : 'BILL-OF-EXCHANGE' , shortName : this.translateService.instant('billOfexchange') } ,
      label: this.translateService.instant('billOfexchange') },
      { value: { label : 'BILL-OF-LADING' , shortName : this.translateService.instant('billOflading') } ,
      label: this.translateService.instant('billOflading') },
      { value: { label : 'INVOICE' , shortName : this.translateService.instant('invoice') } ,
      label: this.translateService.instant('invoice') },
      { value: { label : 'SHIPMENT-DATE' , shortName : this.translateService.instant('shipmentdate') } ,
      label: this.translateService.instant('shipmentdate') },
      { value:  { label : 'SIGHT' , shortName : this.translateService.instant('paymentDraftOptions_01') } ,
       label: this.translateService.instant('paymentDraftOptions_01') },
      { value: { label : 'ARRIVAL-AND-INSPECTION-OF-GOODS' , shortName : this.translateService.instant('arrivalandinspectionofgoods') } ,
       label: this.translateService.instant('arrivalandinspectionofgoods') },
      { value:  { label : 'OTHER ' , shortName : this.translateService.instant('otherBank') } ,
      label: this.translateService.instant('otherBank') },
    ];
    return this.selectList;
  }
  getInputDays() {
    return this.inputDays;
  }
  getInputFrom() {
    return [
      { value: { label : 'FROM' , shortName : this.translateService.instant('from') }, label: this.translateService.instant('from') },
      { value: { label : 'AFTER' , shortName : this.translateService.instant('after') }, label: this.translateService.instant('after') },
    ];
  }
  onClickInputSelect() {
    const previewScreenToggleControls = [FccTradeFieldConstants.PAYMENT_INPUT_SELECT];
    if (this.form.get(FccTradeFieldConstants.PAYMENT_INPUT_SELECT).value === '99') {
      this.toggleControl(this.form, FccTradeFieldConstants.PAYMENT_INPUT_SELECT_OTHER, true);
      this.setMandatoryField(this.form, FccTradeFieldConstants.PAYMENT_INPUT_SELECT_OTHER, true);
      if (this.isPreview) {
        this.togglePreviewScreen(this.form, previewScreenToggleControls, false);
      }
    } else {
      this.toggleControl(this.form, FccTradeFieldConstants.PAYMENT_INPUT_SELECT_OTHER, false);
      this.resettingValidators(FccTradeFieldConstants.PAYMENT_INPUT_SELECT_OTHER);
      this.togglePreviewScreen(this.form, previewScreenToggleControls, true);
    }
    this.tenorOther();
    this.form.updateValueAndValidity();
    this.removeMandatory([FccTradeFieldConstants.PAYMENT_INPUT_SELECT_OTHER]);
    this.checkAmendForSelections([FccTradeFieldConstants.PAYMENT_INPUT_SELECT_OTHER]);
  }
  setFieldUnchecked(fieldName: any[]) {
    let index: number;
    for (index = 0; index < fieldName.length; index++) {
      this.form.get(fieldName[index])[this.params][this.icon] = '';
    }
  }
  saveFormObject() {
    this.stateService.setStateSection(FccGlobalConstant.PAYMENT_DETAILS, this.form);
  }
  getPaymentDraftArray(data): any {
    const layoutClass: any = 'layoutClass';
    const styleClass: any = 'styleClass';
    const paymentDraftFreeFormat = {
      label: `${this.translateService.instant('paymentDraftOptions_99')}`,
      value: FccBusinessConstantsService.PYMT_DRAFT_FREE_FORMAT_TEXT,
      icon : 'fa fa-check-circle fa-2x'
    };
    if (data === FccGlobalConstant.LENGTH_3) {
      const paymentArr = [
        { label: `${this.translateService.instant('paymentDraftOptions_01')}`, value: FccBusinessConstantsService.PYMT_DRAFT_SIGHT,
          icon: this.FA_FA_CHECK_CIRCLE },
        { label: `${this.translateService.instant('paymentDraftOptions_02')}`,
          value: FccBusinessConstantsService.PYMT_DRAFT_MATURITYDATE,
          icon : this.FA_FA_CHECK_CIRCLE },
        {
          label: `${this.translateService.instant('paymentDraftOptions_03')}`,
          value: FccBusinessConstantsService.PYMT_DRAFT_CALC_MATURITY_DATE,
          icon : 'fa fa-check-circle fa-2x'
        },
      ];
      if(this.paymentDraftsAtFreeText){
        paymentArr.push(paymentDraftFreeFormat);
      }
      this.form.get('paymentDraftOptions')[this.params][layoutClass] = 'p-grid p-col-11';
      this.form.get('paymentDraftOptions')[this.params][styleClass] = 'transmission';
      this.checkPreviousValuAmend(this.form.get('paymentDraftOptions') , paymentArr);
      return paymentArr;
    }
    if (data === FccGlobalConstant.LENGTH_2) {
      const paymentArr = [
        { label: `${this.translateService.instant('paymentDraftOptions_02')}`,
          value: FccBusinessConstantsService.PYMT_DRAFT_MATURITYDATE,
          icon: this.FA_FA_CHECK_CIRCLE },
        {
          label: `${this.translateService.instant('paymentDraftOptions_03')}`,
          value: FccBusinessConstantsService.PYMT_DRAFT_CALC_MATURITY_DATE,
          icon: 'fa fa-check-circle fa-2x'
        },
      ];
      if(this.paymentDraftsAtFreeText){
        paymentArr.push(paymentDraftFreeFormat);
      }
      this.form.get('paymentDraftOptions')[this.params][layoutClass] = 'p-grid p-col-7';
      this.form.get('paymentDraftOptions')[this.params][styleClass] = 'transmission-2';
      this.checkPreviousValuAmend(this.form.get('paymentDraftOptions') , paymentArr);
      return paymentArr;
    }
    if (data === 1) {
      const paymentArr = [
        { label: `${this.translateService.instant('paymentDraftOptions_01')}`, value: FccBusinessConstantsService.PYMT_DRAFT_SIGHT,
        icon: this.FA_FA_CHECK_CIRCLE }
      ];
      if (this.form !== undefined) {
        this.form.get('paymentDraftOptions')[this.params][layoutClass] = 'p-grid p-col-3';
        this.form.get('paymentDraftOptions')[this.params][styleClass] = 'transmission';
      }
      this.checkPreviousValuAmend(this.form.get('paymentDraftOptions') , paymentArr);
      return paymentArr;
    }
  }
  // onClickPaymentDraftOptions() {
  //    if (this.form.get('paymentDraftOptions').value === FccBusinessConstantsService.PYMT_DRAFT_SIGHT) {
  //     this.renderedFields = ['inputValNum', 'inputDays', 'inputFrom', 'inputSelect', 'fixedMaturityPaymentDate',
  //   'draweeDetails', 'inputDraweeDetail'];
  //     this.toggleControls(this.form, this.renderedFields, false);
  //     this.resettingValidators('inputValNum');
  //     this.resettingValidators('inputDays');
  //     this.resettingValidators('inputFrom');
  //     this.resettingValidators('inputSelect');
  //     this.resettingValidators('inputSelectOther');
  //     this.resettingValidators('inputDraweeDetail');
  //    } else if (this.form.get('paymentDraftOptions').value === FccBusinessConstantsService.PYMT_DRAFT_MATURITYDATE) {
  //     this.renderedFields = ['fixedMaturityPaymentDate'];
  //     this.toggleControl(this.form, this.renderedFields, true);
  //     this.setCalulatedMaturityDetails();
  //     this.blankFields = ['fixedMaturityPaymentDate'];
  //     this.setValueToNull(this.blankFields);
  //     this.setMandatoryField(this.form, 'fixedMaturityPaymentDate', true);
  //     this.resettingValidators('inputValNum');
  //     this.resettingValidators('inputDays');
  //     this.resettingValidators('inputFrom');
  //     this.resettingValidators('inputSelect');
  //     this.resettingValidators('inputSelectOther');
  //     if (this.form.get('creditAvailableOptions').value === FccBusinessConstantsService.CREDIT_AVL_NEGOTIATION ||
  //     this.form.get('creditAvailableOptions').value === FccBusinessConstantsService.CREDIT_AVL_ACCEPTANCE) {
  //       this.toggleControl(this.form, 'draweeDetails', true);
  //       this.toggleControl(this.form, 'inputDraweeDetail', true);
  //     } else {
  //       this.toggleControl(this.form, 'draweeDetails', false);
  //       this.toggleControl(this.form, 'inputDraweeDetail', false);
  //     }
  //     this.form.get('inputDraweeDetail').setValue(this.form.get('paymentDetailsBankEntity').value.shortName);
  //     this.checkAmendForSelections(this.renderedFields);
  //     this.renderSpaceForDraftOption(this.form.get('paymentDraftOptions'));
  //   } else if (this.form.get('paymentDraftOptions').value === FccBusinessConstantsService.PYMT_DRAFT_CALC_MATURITY_DATE) {
  //     this.renderedFields = ['inputValNum', 'inputDays', 'inputFrom', 'inputSelect'];
  //     this.toggleControls(this.form, this.renderedFields, true);
  //     this.toggleControl(this.form, 'fixedMaturityPaymentDate', false);
  //     this.blankFields = ['inputValNum', 'inputDays', 'inputFrom', 'inputSelect', 'inputSelectOther'];
  //     this.setValueToNull(this.blankFields);
  //     this.form.addFCCValidators('inputValNum', Validators.compose([Validators.maxLength(FccGlobalConstant.LENGTH_3),
  //        Validators.pattern('^[0-9]+$')]), 0);
  //     this.mandatoryFields = ['inputValNum', 'inputDays', 'inputFrom', 'inputSelect'];
  //     this.setMandatoryFields(this.form, this.mandatoryFields, true);
  //     this.resettingValidators('fixedMaturityPaymentDate');
  //     if (this.form.get('creditAvailableOptions').value === FccBusinessConstantsService.CREDIT_AVL_NEGOTIATION ||
  //       this.form.get('creditAvailableOptions').value === FccBusinessConstantsService.CREDIT_AVL_ACCEPTANCE) {
  //       this.toggleControl(this.form, 'draweeDetails', true);
  //       this.toggleControl(this.form, 'inputDraweeDetail', true);
  //     } else {
  //       this.toggleControl(this.form, 'draweeDetails', false);
  //       this.toggleControl(this.form, 'inputDraweeDetail', false);
  //     }
  //     this.form.get('inputDraweeDetail').setValue(this.form.get('paymentDetailsBankEntity').value.shortName);
  //     this.checkAmendForSelections(this.renderedFields);
  //     this.renderSpaceForDraftOption(this.form.get('paymentDraftOptions'));
  //     }
  //    this.removeMandatory(['fixedMaturityPaymentDate', 'inputValNum', 'inputDays', 'inputFrom', 'inputSelect']);
  // }
  onFocusPdApplicantSecondAddress() {
    const checkFirstLength = this.form.get(FccTradeFieldConstants.PAYMENT_BANK_FIRST_ADDR).value
      .length;
    if (checkFirstLength === 0) {
      this.form.get(FccTradeFieldConstants.PAYMENT_BANK_FIRST_ADDR).setValue('');
      this.form.controls.pdApplicantFirstAddress.markAsDirty();
    }
  }

  onFocusPdApplicantThirdAddress() {
    this.setMandatoryField(this.form, 'paymentDetailsBankSecondAddress', true);
    const checkFirstLength = this.form.get(FccTradeFieldConstants.PAYMENT_BANK_FIRST_ADDR).value
      .length;
    const checkSecondLength = this.form.get('paymentDetailsBankSecondAddress').value
      .length;
    if (checkFirstLength === 0) {
      this.form.get(FccTradeFieldConstants.PAYMENT_BANK_FIRST_ADDR).setValue('');
      this.form.controls.pdApplicantFirstAddress.markAsDirty();
    }
    if (checkSecondLength === 0) {
      this.form.get('paymentDetailsBankSecondAddress').setValue('');
      this.form.controls.pdApplicantSecondAddress.markAsDirty();
      this.form.get(this.pdApplicantSecondAddress).clearValidators();
      if (this.mode === FccBusinessConstantsService.SWIFT){
        this.form.addFCCValidators(this.pdApplicantSecondAddress, Validators.pattern(this.paymentDetailsAddressRegex), 0);
      }
      this.form.addFCCValidators(this.pdApplicantSecondAddress, Validators.compose([Validators.maxLength(FccGlobalConstant.LENGTH_35)]), 0);
    }
    if (checkFirstLength === 0 && checkSecondLength === 0) {
      this.form.get(FccTradeFieldConstants.PAYMENT_BANK_FIRST_ADDR).setValue('');
      this.form.controls.pdApplicantFirstAddress.markAsDirty();
      this.form.get('paymentDetailsBankSecondAddress').setValue('');
      this.form.controls.pdApplicantSecondAddress.markAsDirty();
    }
    this.removeMandatory(['paymentDetailsBankSecondAddress']);
  }

  onBlurPdApplicantThirdAddress() {
    const checkThirdLength = this.form.get('paymentDetailsBankThirdAddress').value
    .length;
    if (checkThirdLength === 0) {
      this.setMandatoryField(this.form, 'paymentDetailsBankSecondAddress', false);
    }
  }
  configureRegExForPaymentDetails() {
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.paymentDetailsNameRegex = response.PaymentDetailsNameRegex;
        this.paymentDetailsAddressRegex = response.BeneficiaryAddressRegex;
        this.paymentDetailsNameLength = response.PaymentDetailsNameLength;
        this.enquiryRegex = response.swiftXCharacterSet;
      }
    });
  }
  getAdvisingBnkDetails() {
      // Advising bank details change
      const bankDetails = this.stateService.getSectionData(FccGlobalConstant.BANK_DETAILS,undefined,this.isMasterRequired);
      const advisingBank = 'advisingBank';
      const adviseThrough = 'adviceThrough';
      this.advisingBankKeyed = bankDetails.controls[advisingBank]?.get('advisingBankName')?.value;
      this.advisingBankSwiftKeyed = bankDetails.controls[advisingBank]?.get('advisingswiftCode')?.value;
      this.adviseThroughBankKeyed = bankDetails.controls[adviseThrough]?.get('adviceThroughName')?.value;
      this.adviseThroughBankSwiftKeyed = bankDetails.controls[adviseThrough]?.get('advThroughswiftCode')?.value;
      this.advisingBankEntered = this.form.get(FccGlobalConstant.PAYMENT_DETAILS_BANK_NAME)?.value;
      let indexPositon = 1;
      if ((this.advisingBankSwiftKeyed !== '' && this.advisingBankSwiftKeyed !== null && this.advisingBankSwiftKeyed !== ' ') ||
               (this.advisingBankKeyed !== '' && this.advisingBankKeyed !== null && this.advisingBankKeyed !== ' ') ||
               (this.advisingBankEntered !== null && this.advisingBankEntered !== '' && this.advisingBankEntered !== ' ') &&
               this.advisingBankEntered === FccGlobalConstant.ADVISING_BANK) {
      this.optionList.splice(indexPositon, FccGlobalConstant.LENGTH_0,
        { label: this.advBnk , value: '02', id: 'paymentDeatilsBankEntity_02' });
      indexPositon++;
      // this.list = [
      //       { value: {label: this.isueBnk , shortName: this.isueBnk} , label: this.isueBnk},
      //       { value: {label: this.advBnk, shortName: this.advBnk }, label: this.advBnk },
      //       { value: {label: this.anyBnk , shortName: this.anyBnk }, label: this.anyBnk}
      //   ];
    }
      if ((this.adviseThroughBankSwiftKeyed !== '' && this.adviseThroughBankSwiftKeyed !== null
      && this.adviseThroughBankSwiftKeyed !== ' ') ||
      (this.adviseThroughBankKeyed !== '' && this.adviseThroughBankKeyed !== null && this.adviseThroughBankKeyed !== ' ')) {
    // this.list = [
    //       { value: {label: this.isueBnk , shortName: this.isueBnk} , label: this.isueBnk},
    //       { value: {label: this.advBnk, shortName: this.advBnk }, label: this.advBnk },
    //       { value: {label: this.adviceThrough , shortName: this.adviceThrough }, label: FccGlobalConstant.ADVISETHRU},
    //       { value: {label: this.anyBnk , shortName: this.anyBnk }, label: this.anyBnk}
    //   ];
      this.optionList.splice(indexPositon, FccGlobalConstant.LENGTH_0,
        { label: this.adviceThrough , value: '08' , id: 'paymentDeatilsBankEntity_08' });
  }
      if (this.advisingBankSwiftKeyed === null || this.advisingBankKeyed === null || this.advisingBankKeyed === ' '
          || this.advisingBankSwiftKeyed === '' || this.advisingBankSwiftKeyed === ' ' || this.advisingBankKeyed === '') {
          const index = this.optionList.findIndex(x => x.value.label === FccGlobalConstant.ADVISINGBANK);
          if (index > -1) {
              this.optionList.splice(index, 1);
          }
  }
      if (this.adviseThroughBankSwiftKeyed === null || this.adviseThroughBankKeyed === null ||
          this.adviseThroughBankSwiftKeyed === '' || this.adviseThroughBankKeyed === '' ||
          this.adviseThroughBankSwiftKeyed === ' ' || this.adviseThroughBankKeyed === ' ') {
    const index = this.optionList.findIndex(x => x.value.label === FccGlobalConstant.ADVISETHRU);
    if (index > -1) {
        this.optionList.splice(index, 1);
    }
}
      // this.list.sort((a, b) => a.value.label < b.value.label ? -1 : a.value > b.value ? 1 : 0);
      this.patchFieldParameters(this.form.get('paymentDetailsBankEntity'), { options: this.optionList });
  }
  getPaymentContextReadonly() {
    if (this.context === 'readonly') {
      this.readOnlyMode();
    } else {
        const bankValue = this.form.get('paymentDetailsBankEntity').value;
        const bankNameValue = this.setBankName(bankValue);
        if (bankNameValue !== undefined && bankNameValue !== null) {
          const exist = this.optionList.filter(task => task.label === bankNameValue);
          if (exist.length > 0) {
           if ((task => task.label === bankNameValue)){ // eslint-disable-line no-constant-condition
            this.form.get('paymentDetailsBankEntity').setValue(this.form.get('paymentDetailsBankEntity').value);
            if(bankValue === '02'){
            this.form.get('paymentDetailsBankName').setValue(this.advisingBankKeyed);
            }else if(bankValue === '08'){
              this.form.get('paymentDetailsBankName').setValue(this.adviseThroughBankKeyed);
            }
          }
          }
        }
    }
  }

  setBankName(value: string): string {
    switch (value) {
      case '01':
        return this.bnkName = this.isueBnk;
      case '02':
        return this.bnkName = this.advBnk;
      case '03':
        return this.bnkName = this.anyBnk;
      case '08':
        return this.bnkName = this.adviceThrough;
      case '99':
        return this.bnkName = this.othBnk;
    }
  }

  removeMandatory(fields: any) {
    if (this.option === FccGlobalConstant.TEMPLATE) {
      this.setMandatoryFields(this.form, fields, false);
    }
  }

  warningMessageDisplay(control) {
    if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND && (control.value !== control.params.previousValue)) {
      this.form.get('creditAvailableOptions')[this.params][this.warning] =
      `${this.translateService.instant(this.paymentAmendwarningmessage)}`;
    } else {
      this.form.get('creditAvailableOptions')[this.params][this.warning] = '';
    }
  }
  checkPreviousValuAmend(control, data) {
    if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      data.forEach(element => {
        if ((element.value === control.params.previousValue) || (element.value === control.params.previousCompareValue)) {
          this.patchFieldParameters(control, { infoIcon: false });
        }
      });
    }
  }
  checkAmendForSelections(selectedArr) {
    if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      selectedArr.forEach(element => {
        const control = this.form.get(element);
        if ((control.value !== undefined && control.value !== '') &&
        this.form.get(element)[FccGlobalConstant.PARAMS][FccGlobalConstant.PREVIOUSVALUE] &&
          control.value !== this.form.get(element)[FccGlobalConstant.PARAMS][FccGlobalConstant.PREVIOUSVALUE]) {
            if (Object.prototype.toString.call(control.value) === FccGlobalConstant.OBJECT_DATE) {
              this.checkForDateField(control, element);
            } else {
              this.patchFieldParameters(control, { infoIcon: true });
            }
        } else {
          this.patchFieldParameters(control, { infoIcon: false });
        }
      });
    }
  }

  checkForDateField(control, element) {
    if (this.amendCommonService.convertToDateString(control.value) !==
      this.form.get(element)[FccGlobalConstant.PARAMS][FccGlobalConstant.PREVIOUSVALUE]) {
      this.patchFieldParameters(control, { infoIcon: true });
    }
    else {
      this.patchFieldParameters(control, { infoIcon: false });
    }
  }

  renderSpaceForDraftOption(draftOption) {
    if ((draftOption.value === FccBusinessConstantsService.PYMT_DRAFT_MATURITYDATE ||
      draftOption.value === FccBusinessConstantsService.PYMT_DRAFT_FREE_FORMAT_TEXT) &&
      (this.form.get('creditAvailableOptions').value === 'negotiation' ||
      this.form.get('creditAvailableOptions').value === 'acceptance')) {
      this.toggleControl(this.form, 'fourSpace01', false);
      this.toggleControl(this.form, 'sixSpace01', false);
    } else {
      this.toggleControl(this.form, 'fourSpace01', true);
      this.toggleControl(this.form, 'sixSpace01', true);
    }
  }

  onKeyupInputTextAreaMixPayment(event: any) {
    const params = 'params';
    const maxRowCount = 'maxRowCount';
    const fieldSize = 'fieldSize';
    const control = this.form.get('inputTextAreaMixPayment');
    const maxrows = control[params][maxRowCount];
    const numberofcharRow = control[params][fieldSize];
    if (event.key === 'Enter' && (control.hasError('rowCountMoreThanAllowed') || (control.hasError('rowCountExceeded')))) {
       control.setErrors({ rowCountMoreThanAllowed: { maxRows: maxrows, charPerRow: numberofcharRow } });
    }
  }

  onKeyupDraftTermFreeFormatText(event: any) {
    const params = 'params';
    const maxRowCount = 'maxRowCount';
    const fieldSize = 'fieldSize';
    const control = this.form.get('draftTermFreeFormatText');
    const maxrows = control[params][maxRowCount];
    const numberofcharRow = control[params][fieldSize];
    if (event.key === 'Enter' && (control.hasError('rowCountMoreThanAllowed') || (control.hasError('rowCountExceeded')))) {
       control.setErrors({ rowCountMoreThanAllowed: { maxRows: maxrows, charPerRow: numberofcharRow } });
    }
  }

  onClickPhraseIcon(event: any, key: any) {
    this.phrasesService.getPhrasesDetails(this.form, FccGlobalConstant.PRODUCT_LC, key);
  }

  onClickInputValNum()
  {
	const inpValNum = this.stateService.getValue(FccGlobalConstant.PAYMENT_DETAILS, 'inputValNum', false);
    if (this.form.get(FccTradeFieldConstants.PAYMENT_INPUT_SELECT).value == '99' && inpValNum != null && inpValNum != ''){
      this.tenorOther();
    }
  }

  onClickInputDays()
  {
	const inpDays = this.stateService.getValue(FccGlobalConstant.PAYMENT_DETAILS, 'inputDays', false);
    if (this.form.get(FccTradeFieldConstants.PAYMENT_INPUT_SELECT).value == '99' && inpDays != null && inpDays != ''){
      this.tenorOther();
    }
  }

  onClickInputFrom()
  {
	const inpFrom = this.stateService.getValue(FccGlobalConstant.PAYMENT_DETAILS, 'inputFrom', false);
    if (this.form.get(FccTradeFieldConstants.PAYMENT_INPUT_SELECT).value == '99' && inpFrom != null && inpFrom != '' ){
      this.tenorOther();
    }
  }

  tenorOther()
  {
    this.transmissionmode = this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('transmissionMode').value;
    if (this.form.get(FccTradeFieldConstants.PAYMENT_INPUT_SELECT).value == '99'
        && this.transmissionmode === FccBusinessConstantsService.SWIFT
        || (this.tnxTypeCode === FccGlobalConstant.N002_AMEND
        && this.transmissionmode && this.transmissionmode[0] && this.transmissionmode[0].value === FccBusinessConstantsService.SWIFT)) {
    const str1 = this.stateService.getValue(FccGlobalConstant.PAYMENT_DETAILS, 'inputValNum', false).length;
    const str2 = this.stateService.getValue(FccGlobalConstant.PAYMENT_DETAILS, 'inputDays', false).length;
    const str3 = this.stateService.getValue(FccGlobalConstant.PAYMENT_DETAILS, 'inputFrom', false).length;
    const str = str1 + str2 + str3 + 3;
    const maxLengthOther = FccGlobalConstant.SWIFT_CHAR_LENGTH - str;
    this.form.get('inputSelectOther').clearValidators();
    this.form.addFCCValidators('inputSelectOther', Validators.compose([Validators.maxLength(maxLengthOther)]), 0);
    this.patchFieldParameters(this.form.get('inputSelectOther'), { maxlength:maxLengthOther });
    this.form.addFCCValidators('inputSelectOther', Validators.pattern(this.swiftXChar), 0);
    this.form.updateValueAndValidity();
    }
 
  }
// [Accessibility]: When the user select the entity using keyboard
 onKeyupAdvisingBankIcons(event, key) {
   const keycodeIs = event.which || event.keyCode;
   if (keycodeIs === this.lcConstant.thirteen) {
     this.onClickAdvisingBankIcons(event, key);
   }
 }
 // eslint-disable-next-line @typescript-eslint/no-unused-vars
 onClickAdvisingBankIcons(event, key) {
   const header = `${this.translateService.instant('listOfBanks')}`;
   const productCode = 'productCode';
   const subProductCode = 'subProductCode';
   const headerDisplay = 'headerDisplay';
   const buttons = 'buttons';
   const savedList = 'savedList';
   const option = 'option';
   const downloadIconEnabled = 'downloadIconEnabled';
   const obj = {};
   obj[productCode] = '';
   obj[option] = 'staticBank';
   obj[subProductCode] = '';
   obj[buttons] = false;
   obj[savedList] = false;
   obj[headerDisplay] = false;
   obj[downloadIconEnabled] = false;
   const urlOption = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION);
   const tnxType = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
   if (urlOption === FccGlobalConstant.TEMPLATE) {
     const templateCreation = 'templateCreation';
     obj[templateCreation] = true;
   }
   if (this.form.get('paymentDetailsBankEntity') &&
   this.form.get('paymentDetailsBankEntity').value === FccGlobalConstant.OTHER_BANK_CODE ||
   this.form.get('paymentDetailsBankEntity').value === 'Other') {
     this.resolverService.getSearchData(header, obj);
     this.advisingBankResponse = this.searchLayoutService.searchLayoutDataSubject.subscribe((advResponse) => {
       if (advResponse && advResponse !== null && advResponse.responseData && advResponse.responseData !== null) {
         advResponse.responseData.NAME ? this.form.get('paymentDetailsBankName').patchValue(advResponse.responseData.NAME) :
         this.form.get('paymentDetailsBankName').patchValue(advResponse.responseData[0]);
         if (this.structuredAddressService.enableStructuredAddress) {
          const addressTypeCode = this.structuredAddressService.getAddressTypeCodeByConfig(this.commonService.addressType, false);
          this.structuredAddressService.
          updateStructureFieldAddress(FccGlobalConstant.PAYMENT_DETAILS_BANK_PREFIX, this.form, advResponse.responseData,
            addressTypeCode, true);
         } else {
          advResponse.responseData.ADDRESS_LINE_1 ? this.form.get('paymentDetailsBankFirstAddress')
          .patchValue(advResponse.responseData.ADDRESS_LINE_1) :
          this.form.get('paymentDetailsBankFirstAddress').patchValue(advResponse.responseData[1]);
          advResponse.responseData.ADDRESS_LINE_2 ? this.form.get('paymentDetailsBankSecondAddress')
          .patchValue(advResponse.responseData.ADDRESS_LINE_2) :
          this.form.get('paymentDetailsBankSecondAddress').patchValue(advResponse.responseData[2]);
          advResponse.responseData.DOM ? this.form.get('paymentDetailsBankThirdAddress').patchValue(advResponse.responseData.DOM) :
          this.form.get('paymentDetailsBankThirdAddress').patchValue(advResponse.responseData[3]);
          if (this.mode !== FccBusinessConstantsService.SWIFT && advResponse.responseData.ADDRESS_LINE_4 != null) {
            this.form.get('paymentDetailsBankFourthAddress').patchValue(advResponse.responseData.ADDRESS_LINE_4);
          }
         }
         if (this.form.get(this.PAYMENT_DETAILS_BANK_COUNTRY)) {
          if (advResponse.responseData.COUNTRY) {
            this.form.get(this.PAYMENT_DETAILS_BANK_COUNTRY ).setValue(advResponse.responseData.COUNTRY);
            } else if (advResponse.responseData[8]) {
             this.form.get(this.PAYMENT_DETAILS_BANK_COUNTRY).setValue(advResponse.responseData[8]);
           }
           this.updateCountry();
         }
         this.form.updateValueAndValidity();
         if (FccGlobalConstant.N002_AMEND === tnxType) {
          if(this.form.get('advisingswiftCode')) {
           if ( this.form.get('advisingBankName').value == null || this.form.get('advisingBankName').value === '') {
             this.addAmendLabelIcon(this.form.get('advisingswiftCode'), this.form.controls);
           } else {
             this.addAmendLabelIcon(this.form.get('advisingswiftCode'), this.form.controls);
             this.addAmendLabelIconDataFromPopup(this.form.get('advisingswiftCode'), this.form.controls);
            }
           }
           if(this.form.get('paymentDetailsBankName')) {
            if ( this.form.get('paymentDetailsBankName').value == null || this.form.get('paymentDetailsBankName').value === '') {
              this.addAmendLabelIcon(this.form.get('paymentDetailsBankName'), this.form.controls);
            } else {
              this.addAmendLabelIcon(this.form.get('paymentDetailsBankName'), this.form.controls);
              this.addAmendLabelIconDataFromPopup(this.form.get('paymentDetailsBankName'), this.form.controls);
             }
             this.addAmendLabelIcon(this.form.get('paymentDetailsBankName'), this.form.controls);
             this.addAmendLabelIcon(this.form.get(this.PAYMENT_DETAILS_BANK_COUNTRY), this.form.controls);
            }
         }
       }
     });
   }
 }
 inputValNumberValidator() {
  if(this.commonService.isnonEMptyString(this.form.get('inputValNum')?.value)) {
    this.form.addFCCValidators('inputValNum', Validators.compose([Validators.maxLength(FccGlobalConstant.LENGTH_3),
      Validators.pattern('^[0-9]+$')]), 0);
    this.form.get('inputValNum').updateValueAndValidity();
  }
}
}

