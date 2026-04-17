import { CodeDataService } from './../../../../../../common/services/code-data.service';
import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, DynamicDialogRef } from 'primeng';
import { FccBusinessConstantsService } from '../../../../../../common/core/fcc-business-constants.service';
import { FccGlobalConstant } from '../../../../../../common/core/fcc-global-constants';
import { CommonService } from '../../../../../../common/services/common.service';
import { EventEmitterService } from '../../../../../../common/services/event-emitter-service';
import { FormModelService } from '../../../../../../common/services/form-model.service';
import { LcTemplateService } from '../../../../../../common/services/lc-template.service';
import { ResolverService } from '../../../../../../common/services/resolver.service';
import { PhrasesService } from '../../../../../../common/services/phrases.service';
import { SearchLayoutService } from '../../../../../../common/services/search-layout.service';
import { SessionValidateService } from '../../../../../../common/services/session-validate-service';
import { CustomCommasInCurrenciesPipe } from '../../../../lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { FilelistService } from '../../../../lc/initiation/services/filelist.service';
import { SiProductComponent } from '../si-product/si-product.component';
import { FCCFormGroup } from './../../../../../../base/model/fcc-control.model';
import { AmendCommonService } from './../../../../../../corporate/common/services/amend-common.service';
import { LeftSectionService } from './../../../../../../corporate/common/services/leftSection.service';
import { LcConstant } from './../../../../../../corporate/trade/lc/common/model/constant';
import { ProductStateService } from './../../../../../../corporate/trade/lc/common/services/product-state.service';
import { ImportLetterOfCreditResponse } from './../../../../../../corporate/trade/lc/initiation/model/models';
import { FormControlService } from './../../../../../../corporate/trade/lc/initiation/services/form-control.service';
import { LcReturnService } from './../../../../../../corporate/trade/lc/initiation/services/lc-return.service';
import { PrevNextService } from './../../../../../../corporate/trade/lc/initiation/services/prev-next.service';
import { UtilityService } from './../../../../../../corporate/trade/lc/initiation/services/utility.service';
import { CurrencyConverterPipe } from './../../../../lc/initiation/pipes/currency-converter.pipe';
import { SiProductService } from '../../../services/si-product.service';
import { HOST_COMPONENT } from './../../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { FccTradeFieldConstants } from './../../../../common/fcc-trade-field-constants';
import { MultiBankService } from '../../../../../../common/services/multi-bank.service';
import { StructuredAddressService } from './../../../../../common/services/structured-address.service';
import { CountryList } from './../../../../../../common/model/countryList';
import { FccConstants } from '../../../../../../common/core/fcc-constants';

@Component({
  selector: 'app-si-payment-details',
  templateUrl: './si-payment-details.component.html',
  styleUrls: ['./si-payment-details.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: SiPaymentDetailsComponent }]
})
export class SiPaymentDetailsComponent extends SiProductComponent implements OnInit, OnDestroy {
  @Output() messageToEmit = new EventEmitter<string>();
  form: FCCFormGroup;
  module = `${this.translateService.instant('paymentDetailsModule')}`;
  paymentDetailsModule;
  formSubmitted = false;
  list: any;
  subheader = '';
  contextPath: any;
  paymentDetailsNameRegex;
  paymentDetailsAddressRegex;
  paymentDetailsNameLength;
  mode: any;
  bankList: any;
  creditAvailableWith = 'paymentDetailscreditAvailWith';
  creditAvailBy = 'paymentDetailscreditAvailBy';
  paymentDraftAt = 'paymentDetailspaymentDraftAt';
  draweeDetails = 'paymentDetailsdrawDetails';
  progressivebar: number;
  draweeList: any;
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
  pdApplicantFirstAddress: any = 'paymentDetailsBankFirstAddress';
  pdApplicantSecondAddress: any = 'paymentDetailsBankSecondAddress';
  pdApplicantThirdAddress: any = 'paymentDetailsBankThirdAddress';
  pdApplicantFourthAddress: any = 'paymentDetailsBankFourthAddress';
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
  draweeDetailsOptions = [];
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
  paymentEntity;
  codeID: any;
  productCode: any;
  subProductCode: any;
  eventDataArray: any;
  optionSIList = [];
  bnkName: string;
  bankValue: string;
  nameOrAbbvName: any;
  enteredCharCount = 'enteredCharCount';

  fieldNames = [];
  regexType: string;
  enquiryRegex;
  swiftZchar;
  transmissionMode: any;
  advisingBankResponse: any;
  swiftXChar: any;
  modeValue;
  country = [];
  countryList: CountryList;
  PAYMENT_DETAILS_BANK_COUNTRY = 'paymentDetailsBankcountry';
  maxlength = 'maxlength';
  masterPaymentBankDetailsEntity;
  isPaymentBankDetailsEntityChanged: boolean;
  transmissionmode : any;
  paramFieldMaxAllowedChars;
  paramFieldMaxRowCount = 0;
  paramFieldMaxColumnCount = 0;
  paramDataList: any[] = [];
  paymentDraftsAtFreeText: boolean;

  constructor(protected commonService: CommonService, protected sessionValidation: SessionValidateService,
              protected translateService: TranslateService, protected router: Router, protected leftSectionService: LeftSectionService,
              protected lcReturnService: LcReturnService, protected stateService: ProductStateService,
              protected prevNextService: PrevNextService, protected lcTemplateService: LcTemplateService,
              protected formModelService: FormModelService, protected formControlService: FormControlService,
              protected emitterService: EventEmitterService, protected amendCommonService: AmendCommonService,
              protected confirmationService: ConfirmationService, protected phrasesService: PhrasesService,
              protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe, protected searchLayoutService: SearchLayoutService,
              protected utilityService: UtilityService, protected resolverService: ResolverService,
              protected fileArray: FilelistService, protected dialogRef: DynamicDialogRef,
              protected currencyConverterPipe: CurrencyConverterPipe, protected siProductService: SiProductService,
              protected codeDataService: CodeDataService, protected multiBankService: MultiBankService,
              protected structuredAddressService: StructuredAddressService) {
    super(emitterService, stateService, commonService, translateService, confirmationService,
      customCommasInCurrenciesPipe, searchLayoutService, utilityService, resolverService, fileArray,
      dialogRef, currencyConverterPipe, siProductService);
  }

  ngOnInit() {
    super.ngOnInit();
    this.transmissionMode = this.stateService.getSectionData(FccGlobalConstant.SI_GENERAL_DETAILS).get('transmissionMode').value;
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.nameOrAbbvName = response.TradeIssuingBankNameOrAbbvName;
        this.enquiryRegex = response.swiftZChar;
        this.swiftXChar = response.swiftXCharacterSet;
	this.paymentDraftsAtFreeText = response.paymentDraftsAtFreeText;
      }
    });
    this.tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
    this.operation = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPERATION);
    this.mode = this.stateService.getSectionData(FccGlobalConstant.SI_GENERAL_DETAILS).get('transmissionMode').value;
    this.productCode = this.commonService.getQueryParametersFromKey (FccGlobalConstant.PRODUCT);
    this.modeValue = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    if (this.mode !== null && this.mode !== undefined && this.mode !== '' && (typeof this.mode === 'object')) {
      this.mode = this.stateService.getSectionData(FccGlobalConstant.SI_GENERAL_DETAILS).get('transmissionMode').value[0].value;
    }
    this.option = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION);
    window.scroll(0, 0);
    this.initializeVariables();
    this.initializeFormGroup();

    this.configureRegExForPaymentDetails();
    this.getAdvisingBnkDetails();
    this.getPaymentContextReadonly();
    this.patchLayoutForReadOnlyMode();
    this.onClickCreditAvailableOptions();
    this.onClickInputSelect();
    this.updateNarrativeCount();
    this.inputValNumberValidator();

    this.form.get(FccGlobalConstant.PAYMENT_DETAILS_BANK_NAME).clearValidators();
    this.fieldNames = [FccGlobalConstant.PAYMENT_DETAILS_BANK_NAME];

    this.form.get('inputTextAreaMixPayment').clearValidators();
    this.form.get('inputTextAreaMixPayment').updateValueAndValidity();
    if (this.modeValue === FccGlobalConstant.DRAFT_OPTION ) {
      this.form.markAllAsTouched();
      this.form.updateValueAndValidity();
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
    this.optionSIList = [];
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
    const paymentDetailsBankEntity = this.stateService.getValue(FccGlobalConstant.SI_PAYMENT_DETAILS, 'paymentDetailsBankEntity', false);
    const fixedMaturityPaymentDate = this.stateService.getValue(FccGlobalConstant.SI_PAYMENT_DETAILS, 'fixedMaturityPaymentDate', false);
    const inputValNum = this.stateService.getValue(FccGlobalConstant.SI_PAYMENT_DETAILS, 'inputValNum', false);
    const inputDays = this.stateService.getValue(FccGlobalConstant.SI_PAYMENT_DETAILS, 'inputDays', false);
    const inputFrom = this.stateService.getValue(FccGlobalConstant.SI_PAYMENT_DETAILS, 'inputFrom', false);
    const inputSelect = this.stateService.getValue(FccGlobalConstant.SI_PAYMENT_DETAILS, 'inputSelect', false);
    const inputTextAreaMixPayment = this.stateService.getValue(FccGlobalConstant.SI_PAYMENT_DETAILS, 'inputTextAreaMixPayment', false);
    const draftTermFreeFormatText = this.stateService.getValue(FccGlobalConstant.PAYMENT_DETAILS, 'draftTermFreeFormatText', false);
    const creditAvailableWith = this.form.get('creditAvailableOptions').value;
    let paymentDraftWidgetData;
    if (inputValNum !== '' || inputDays !== '' || inputFrom !== '' || inputSelect !== '') {
      paymentDraftWidgetData = '3';
    } else if (fixedMaturityPaymentDate !== '') {
      paymentDraftWidgetData = '2';
    } else if (inputTextAreaMixPayment !== '' && inputTextAreaMixPayment !== this.translateService.instant('paymentDraftOptions_01')
    && creditAvailableWith === '05'){
      paymentDraftWidgetData = '';
      this.form.get('paymentDraftOptions').setValue('');
      this.form.get('creditAvailableOptions').setValue(FccBusinessConstantsService.CREDIT_AVL_MIXED);
    } else if(this.paymentDraftsAtFreeText && ((creditAvailableWith === '02' || creditAvailableWith === '03'
      || creditAvailableWith === '04') && draftTermFreeFormatText !== '')){
      paymentDraftWidgetData = '99';
    } else {
      paymentDraftWidgetData = '1';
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
    } else if (paymentDraftWidgetData === '99') {
      const crVal = creditAvailableWith.replace(/^0+/, '');
      this.patchFieldValueAndParameters(this.form.get('paymentDraftOptions'), FccBusinessConstantsService.PYMT_DRAFT_FREE_FORMAT_TEXT,
      { options: this.getPaymentDraftArray(Number.isFinite(Number(crVal))? Number(crVal) : FccGlobalConstant.LENGTH_2) });
    }
    this.getPaymentDraftWidgetData();
    const exist = this.optionSIList.filter(
      task => task.value === paymentDetailsBankEntity);
    if (exist.length > 0) {
      this.form.get('paymentDetailsBankEntity').setValue(paymentDetailsBankEntity);
    }
    this.setPaymentDetailsEntValue();
    const exists = this.inputDays.filter(
      task => task.code === inputDays);
    if (exists.length > 0) {
      this.form.get('inputDays').setValue(this.inputDays.filter(
        task => task.code === inputDays)[0].value);
    }
    if (this.operation !== FccGlobalConstant.PREVIEW) {
      const paymentDetailsEntityName = this.stateService.getValue(FccGlobalConstant.SI_PAYMENT_DETAILS,
        FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY, true);
      if (this.commonService.isNonEmptyValue(this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY).value) &&
      this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY).value !== FccGlobalConstant.EMPTY_STRING &&
      (paymentDetailsEntityName === null || paymentDetailsEntityName === undefined ||
        paymentDetailsEntityName === FccGlobalConstant.EMPTY_STRING)) {
        this.stateService.setValue(FccGlobalConstant.SI_PAYMENT_DETAILS, FccGlobalConstant.INPUT_DRAWEE_DETAIL,
          this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY).value, true);
      }
    }
    this.form.updateValueAndValidity();
  }

  readOnlyMode() {
    this.lcReturnService.allLcRecords.subscribe(data => {
      this.lcResponseForm = data;

      // Credit Available With

      const exist = this.optionSIList.filter(
        task => task.value.label === this.lcResponseForm.paymentDetails.creditAvailableWith);
      if (exist.length > 0) {
        this.form.get('paymentDetailsBankEntity').setValue(this.optionSIList.filter(
          task => task.value.label === this.lcResponseForm.paymentDetails.creditAvailableWith)[0].value);
      }
      this.patchFieldParameters(this.form.get('paymentDetailsBankEntity'), { readonly: true });


      this.form.get('paymentDetailsBankName').patchValue(this.lcResponseForm.paymentDetails.bankName);
      this.patchFieldParameters(this.form.get('paymentDetailsBankName'), { readonly: true });
      this.form.get('paymentDetailsBankFirstAddress').patchValue(this.lcResponseForm.paymentDetails.address.line1);
      this.patchFieldParameters(this.form.get('paymentDetailsBankFirstAddress'), { readonly: true });
      this.form.get('paymentDetailsBankSecondAddress').patchValue(this.lcResponseForm.paymentDetails.address.line2);
      this.patchFieldParameters(this.form.get('paymentDetailsBankSecondAddress'), { readonly: true });
      this.form.get('paymentDetailsBankThirdAddress').patchValue(this.lcResponseForm.paymentDetails.address.line3);
      this.patchFieldParameters(this.form.get('paymentDetailsBankThirdAddress'), { readonly: true });
      this.patchFieldParameters(this.form.get('paymentDetailsBankFourthAddress'), { rendered: false });
      if (this.commonService.isNonEmptyValue(this.mode) && this.mode !== FccBusinessConstantsService.SWIFT) {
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

      this.form.get('inputDraweeDetail').patchValue(this.inputDraweeDetails);
      this.patchFieldParameters(this.form.get('inputDraweeDetail'), { readonly: false });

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
    this.stateService.setStateSection(FccGlobalConstant.SI_PAYMENT_DETAILS, this.form, this.isMasterRequired);
    this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] = [];
    this.optionSIList = [];
    this.draweeDetailsOptions = [];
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

  amendFormFields() {
  this.patchFieldParameters(this.form.get('paymentDetailsBankcountry'), { rendered: false });
  this.updateAmendValues();
  const sectionName = FccGlobalConstant.SI_PAYMENT_DETAILS;
  this.amendCommonService.setValueFromMasterToPrevious(sectionName);
  }

  setPaymentDetailsEntValue(){
    //This method is to set paymentDetailsBankEntity codes as value when txn is created from BO
  if (this.form.get('paymentDetailsBankEntity') && this.form.get('paymentDetailsBankEntity').value
    && this.form.get('paymentDetailsBankEntity').value === this.translateService.instant(this.anyBnk)) {
      this.form.get('paymentDetailsBankEntity').setValue('03');
    }else if (this.form.get('paymentDetailsBankEntity') && this.form.get('paymentDetailsBankEntity').value
    && this.form.get('paymentDetailsBankEntity').value === this.translateService.instant(this.advBnk)) {
      this.form.get('paymentDetailsBankEntity').setValue('02');
    }else if (this.form.get('paymentDetailsBankEntity') && this.form.get('paymentDetailsBankEntity').value
    && this.form.get('paymentDetailsBankEntity').value === this.translateService.instant(this.isueBnk)) {
      this.form.get('paymentDetailsBankEntity').setValue('01');
    }else if (this.form.get('paymentDetailsBankEntity') && this.form.get('paymentDetailsBankEntity').value
    && this.form.get('paymentDetailsBankEntity').value === this.translateService.instant(this.adviceThrough)) {
      this.form.get('paymentDetailsBankEntity').setValue('08');
    }else if (this.form.get('paymentDetailsBankEntity') && this.form.get('paymentDetailsBankEntity').value
    && this.form.get('paymentDetailsBankEntity').value === this.translateService.instant(this.othBnk)) {
      this.form.get('paymentDetailsBankEntity').setValue('99');
    }
    }

  initializeFormGroup() {
    const pdApplicantName: any = 'paymentDetailsBankName';
    // this.formModelService.getFormModel('LC').subscribe(formModelJson => {
    const sectionName = FccGlobalConstant.SI_PAYMENT_DETAILS;
    this.form = this.stateService.getSectionData(sectionName, undefined, this.isMasterRequired);
    this.patchFieldParameters(this.form.get('paymentDetailsBankEntity'), { options: this.getList() });
    this.patchFieldParameters(this.form.get('paymentDetailsBankFullAddress'), { rendered: false });
    const paymentDetailsEntity = this.form.get('paymentDetailsBankEntity');
    if (paymentDetailsEntity && paymentDetailsEntity.value === this.adviceThrough) {
      paymentDetailsEntity.setValue('08');
    }else if (paymentDetailsEntity && paymentDetailsEntity.value === this.anyBnk) {
      paymentDetailsEntity.setValue('03');
    }else if (paymentDetailsEntity && paymentDetailsEntity.value === this.advBnk) {
      paymentDetailsEntity.setValue('02');
    }else if (paymentDetailsEntity && paymentDetailsEntity.value === this.isueBnk) {
      paymentDetailsEntity.setValue('01');
    }
    if (this.form.get('paymentDetailsBankEntity') && this.form.get('paymentDetailsBankEntity').value === '99' ||
    this.form.get('paymentDetailsBankEntity').value === 'Other') {
      if(this.structuredAddressService.enableStructuredAddress) {
        this.structuredAddressService
        .handleMTMXAddressfields(this.form, FccGlobalConstant.PAYMENT_DETAILS_BANK_PREFIX, this.productCode, this.mode);
      } else {
        if ( (this.mode !== null && this.mode !== undefined) && this.mode !== FccBusinessConstantsService.SWIFT) {
        this.patchFieldParameters(this.form.get('paymentDetailsBankFourthAddress'), { rendered: true });
      }

      }

    } else {
      this.toggleControls(this.form, ['paymentDetailsBankFourthAddress'], false);
        this.structuredAddressService.hideAndClearAllSNAFields(this.form, FccGlobalConstant.PAYMENT_DETAILS_BANK_PREFIX);
    }
    this.patchFieldParameters(this.form.get('inputDraweeDetail'), { options: this.getDraweeList() });
    this.disableAddress();
    this.paymentEntity = this.stateService.getValue(FccGlobalConstant.SI_PAYMENT_DETAILS,
                        FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY, false);
    if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      this.amendFormFields();
    }
    this.onClickPaymentDetailsBankEntity();
    this.onClickInputDraweeDetail();
    if (this.form.get('paymentDetailsBankEntity') &&
    this.form.get('paymentDetailsBankEntity').value === FccGlobalConstant.OTHER_BANK_CODE
    || this.form.get('paymentDetailsBankEntity').value === 'Other') {
      this.form.controls[pdApplicantName].enable();
    } else {
      this.form.controls[pdApplicantName].disable();
    }
    if (this.option === FccGlobalConstant.TEMPLATE) {
      this.removeMandatory([FccTradeFieldConstants.PAYMENT_DETAILS_BANK_ENTITY]);
      this.form.get(FccTradeFieldConstants.PAYMENT_DETAILS_BANK_ENTITY).clearValidators();
      this.form.get(FccTradeFieldConstants.PAYMENT_DETAILS_BANK_ENTITY).updateValueAndValidity();
    }

    // Initialize direct if Amend or Draft Scenario
    this.masterPaymentBankDetailsEntity = this.form.get('paymentDetailsBankEntity').value;

    if(this.tnxTypeCode === FccGlobalConstant.N002_NEW
        && this.modeValue === FccGlobalConstant.INITIATE) {
          this.masterPaymentBankDetailsEntity = this.productStateService.getTabValue(this.form.get('paymentDetailsBankEntity'));
    }
  // });
  if (this.tnxTypeCode === FccGlobalConstant.N002_NEW || this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
    if(this.paymentDraftsAtFreeText){
      this.updateNarrativeFieldWithConfig(this.lcConstant.draftTermNarrativeText);
    }
  }
  }

  updateNarrativeFieldWithConfig(field)
  {
    this.transmissionmode = this.stateService.getSectionData(FccGlobalConstant.SI_GENERAL_DETAILS).get('transmissionMode').value;
    const defaultParamFieldName = field;
    const defaultParamModeOfTransmission = (this.transmissionmode === FccBusinessConstantsService.SWIFT ||
      this.transmissionmode[0] && this.transmissionmode[0].value === FccBusinessConstantsService.SWIFT)
      ? FccBusinessConstantsService.SWIFT : FccConstants.DEFAULT_CRITERIA;
    this.paramFieldMaxRowCount = 3;
    this.paramFieldMaxColumnCount = 35;
    this.paramFieldMaxAllowedChars = 105;

    const productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
    if(productCode && (productCode === FccGlobalConstant.PRODUCT_SI) && this.transmissionmode) {

      this.commonService.getParameterConfiguredValues(FccGlobalConstant.PRODUCT_SI,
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
          if(this.paymentDraftsAtFreeText && this.lcConstant.draftTermNarrativeText === field){
            this.setParameterData('draftTermFreeFormatText');
          }
        });
    }
  }

  setParameterData(field) {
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
    const transmissionMode = this.stateService.getSectionData(FccGlobalConstant.SI_GENERAL_DETAILS).get('transmissionMode').value;
    if (creditAvailBy && (creditAvailBy.value === FccBusinessConstantsService.CREDIT_AVL_PAYMENT)) {
      const displayFields = ['paymentDraftOptions', 'paymentDraftAt'];
      const hideFields = ['draweeDetails', 'inputDraweeDetail', 'inputTextAreaMixPayment', 'fixedMaturityPaymentDate',
      'inputValNum', 'inputDays', 'inputFrom', 'inputSelect', 'inputSelectOther'];
      if(this.paymentDraftsAtFreeText){
        hideFields.push('draftTermFreeFormatText');
      }
      this.resettingValidators('draftTermFreeFormatText');
      this.renderCreditAvailableDependentFields(paymentDraftAt, FccBusinessConstantsService.PYMT_DRAFT_SIGHT,
                                                displayFields, hideFields, FccGlobalConstant.LENGTH_1);
      this.setValueToNull(['inputDraweeDetail', 'inputDraweeDetailName']);
      this.removeMandatory(['inputDraweeDetail']);
      this.addAmendLabelIcon(this.form.get('paymentDraftOptions'), this.form.controls);
    } else if (creditAvailBy && (creditAvailBy.value === FccBusinessConstantsService.CREDIT_AVL_ACCEPTANCE)) {
      this.renderCreditAvlAcceptanceFields(paymentDraftAt,transmissionMode);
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
      this.resettingValidators('inputDraweeDetail');
      if(this.option === FccGlobalConstant.TEMPLATE){
        this.setMandatoryField(this.form, 'inputDraweeDetail', false);
      } else{
        this.setMandatoryField(this.form, 'inputDraweeDetail', true);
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
          this.addSwiftValidation('draftTermFreeFormatText',transmissionMode);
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
      let freeFormatFields;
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
      this.resettingValidators('inputDraweeDetail');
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
          this.addSwiftValidation('draftTermFreeFormatText',transmissionMode);
          this.togglePreviewScreen(this.form,calculatedMatFields,false);
      }
      this.setValueToNull(['inputTextAreaMixPayment', 'inputDraweeDetail', 'inputDraweeDetailName']);
      this.resettingValidators('inputTextAreaMixPayment');
      this.setMandatoryField(this.form, 'fixedMaturityPaymentDate', true);
      this.inputValNumberValidator();
      this.addAmendLabelIcon(this.form.get('paymentDraftOptions'), this.form.controls);
    } else if (creditAvailBy && (creditAvailBy.value === FccBusinessConstantsService.CREDIT_AVL_MIXED)) {
      const displayFields = ['inputTextAreaMixPayment'];
      const hideFields = ['draweeDetails', 'inputDraweeDetail', 'paymentDraftOptions', 'paymentDraftAt', 'fixedMaturityPaymentDate',
      'inputValNum', 'inputDays', 'inputFrom', 'inputSelect', 'inputSelectOther'];
      if(this.paymentDraftsAtFreeText){
        hideFields.push('draftTermFreeFormatText');
      }
      this.renderCreditAvailableDependentFields(paymentDraftAt, FccGlobalConstant.EMPTY_STRING,
                                                displayFields, hideFields, FccGlobalConstant.LENGTH_0);
      this.form.addFCCValidators('inputTextAreaMixPayment', Validators.compose([Validators.required]), 1);
      if (transmissionMode === FccBusinessConstantsService.SWIFT ||
        (transmissionMode[0] && transmissionMode[0].value === FccBusinessConstantsService.SWIFT)) {
        this.form.addFCCValidators('inputTextAreaMixPayment', Validators.pattern(this.swiftXChar), 0);
        this.form.get('inputTextAreaMixPayment').updateValueAndValidity();
      }
      this.setValueToNull(['inputDraweeDetail', 'inputDraweeDetailName']);
      this.resettingValidators('inputDraweeDetail');
      this.setMandatoryFields(this.form, displayFields, true);
      this.renderSpaceForDraftOption(this.form.get('paymentDraftOptions'));
    } else if (creditAvailBy && (creditAvailBy.value === FccBusinessConstantsService.CREDIT_AVL_DEMAND)) {
      const displayFields = [ ];
      const hideFields = ['draweeDetails', 'inputDraweeDetail', 'paymentDraftOptions', 'paymentDraftAt', 'fixedMaturityPaymentDate',
      'inputValNum', 'inputDays', 'inputFrom', 'inputSelect', 'inputSelectOther', 'inputTextAreaMixPayment'];
      this.renderCreditAvailableDependentFields(FccGlobalConstant.EMPTY_STRING, FccGlobalConstant.EMPTY_STRING,
                                                displayFields, hideFields, FccGlobalConstant.LENGTH_0);
      this.setValueToNull(['inputDraweeDetail', 'inputDraweeDetailName']);
      this.resettingValidators('inputDraweeDetail');
      this.renderSpaceForDraftOption(this.form.get('paymentDraftOptions'));
    }
    this.removeMandatory(['fixedMaturityPaymentDate', 'inputTextAreaMixPayment']);
    this.warningMessageDisplay(this.form.get('creditAvailableOptions'));
    this.checkAmendForSelections(['fixedMaturityPaymentDate']);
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
        this.fieldValidations(this.form,fixedMaturityFields);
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
    this.resettingValidators('inputDraweeDetail');
    this.setMandatoryField(this.form, 'inputDraweeDetail', true);
    this.resettingValidators('inputTextAreaMixPayment');
    this.setMandatoryField(this.form, 'fixedMaturityPaymentDate', true);
    this.removeMandatory(['fixedMaturityPaymentDate']);
    this.inputValNumberValidator();
    this.setDefaulValueDraweeDetails();
  }

  setDefaulValueDraweeDetails() {
    if (this.form.get(FccGlobalConstant.INPUT_DRAWEE_DETAIL) &&
    !(this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.INPUT_DRAWEE_DETAIL).value))) {
      this.form.get(FccGlobalConstant.INPUT_DRAWEE_DETAIL).setValue(FccGlobalConstant.ISSUING_BANK_CODE);
      this.onClickInputDraweeDetail();
    }
    this.addAmendLabelIcon(this.form.get(FccGlobalConstant.INPUT_DRAWEE_DETAIL), this.form.controls);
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
        this.resettingValidators('inputDraweeDetail');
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
        this.resettingValidators('inputDraweeDetail');
        this.setMandatoryField(this.form, 'inputDraweeDetail', true);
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
        this.resettingValidators('inputDraweeDetail');
        this.setMandatoryField(this.form, 'inputDraweeDetail', true);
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
        this.resettingValidators('inputDraweeDetail');
        this.setMandatoryField(this.form, 'inputDraweeDetail', true);
      } else if (creditAvailBy.value === FccBusinessConstantsService.CREDIT_AVL_DEFERRED) {
        const fixedMaturityFields = ['fixedMaturityPaymentDate'];
        const calculatedMatFields = [ 'inputValNum', 'inputDays', 'inputFrom', 'inputSelect', 'inputSelectOther'];
        const commonFields = ['draweeDetails', 'inputDraweeDetail'];
        this.setValueToNull(['fixedMaturityPaymentDate', 'inputDraweeDetail', 'inputDraweeDetailName']);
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
        this.setValueToNull(['inputDraweeDetail', 'inputDraweeDetailName']);
        this.toggleControls(this.form, commonFields, true);
        paymentDraftAt[this.params][this.rendered] = true;
        this.form.get('inputTextAreaMixPayment')[this.params][this.rendered] = false;
        this.renderCreditAvailableDependentFields(paymentDraftAt, paymentDraftAt.value,
          calculatedMatFields, fixedMaturityFields.concat(freeFormatFields), FccGlobalConstant.LENGTH_2);
        this.setMandatoryField(this.form, 'fixedMaturityPaymentDate', true);
        this.resettingValidators('inputDraweeDetail');
        this.setMandatoryField(this.form, 'inputDraweeDetail', true);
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
        this.setMandatoryField(this.form, 'inputDraweeDetail', true);
        if(this.paymentDraftsAtFreeText){
          this.togglePreviewScreen(this.form,calculatedMatFields,true);
        }
      } else if (creditAvailBy.value === FccBusinessConstantsService.CREDIT_AVL_DEFERRED) {
        const fixedMaturityFields = ['fixedMaturityPaymentDate'];
        const calculatedMatFields = [ 'inputValNum', 'inputDays', 'inputFrom', 'inputSelect'];
        const commonFields = ['draweeDetails', 'inputDraweeDetail'];
        this.setValueToNull(['fixedMaturityPaymentDate', 'inputDraweeDetail', 'inputDraweeDetailName']);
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
      const transmissionMode = this.stateService.getSectionData(FccGlobalConstant.SI_GENERAL_DETAILS).get('transmissionMode').value;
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
        this.setValueToNull(['fixedMaturityPaymentDate', 'inputDraweeDetail']);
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
    if (displayFields.length > FccGlobalConstant.LENGTH_0) {
      this.toggleControls(this.form, displayFields, true);
      this.setMandatoryFields(this.form, displayFields, true);
      this.removeMandatory(displayFields);
    }
    this.toggleControls(this.form, hideFields, false);
    this.setValueToNull(hideFields);
    hideFields.forEach(element => {
      this.resettingValidators(element);
    });
    if (paymentDraftOptions > FccGlobalConstant.LENGTH_0) {
    this.patchFieldValueAndParameters(field, paymentDraftValue,
      { options: this.getPaymentDraftArray(paymentDraftOptions) });
    }
    this.setDefaulValueDraweeDetails();
  }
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
      this.form.controls[fieldName[index]]?.setValue('');
    }
  }
  getList() {
    const elementId = FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY;
    const productCode = FccGlobalConstant.PRODUCT_DEFAULT;
    this.subProductCode = FccGlobalConstant.SUBPRODUCT_DEFAULT;
    const elementValue = this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS];
    this.modeValue = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);

    if (this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY)[FccGlobalConstant.PARAMS][FccGlobalConstant.CODE_ID] !== null &&
        this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY)[FccGlobalConstant.PARAMS][FccGlobalConstant.CODE_ID] !== '' &&
        this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY)[FccGlobalConstant.PARAMS][FccGlobalConstant.CODE_ID] !== undefined) {
      this.codeID = this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY)[FccGlobalConstant.PARAMS][FccGlobalConstant.CODE_ID];
    }
    if ((elementValue !== undefined && elementValue.length === 0) ||
          (this.optionSIList != null && this.optionSIList.length === 0)) {
      this.eventDataArray = this.codeDataService.getCodeData(this.codeID, productCode, this.subProductCode, this.form, elementId);
      this.eventDataArray.forEach((value) => {
          if ((value.value === FccGlobalConstant.ISSUING_BANK_CODE || value.value === FccGlobalConstant.ANY_BANK_CODE
          || value.value === FccGlobalConstant.OTHER_BANK_CODE)) {
            this.optionSIList.push(value);
        }
     });
    }
    return this.optionSIList;
  }

  getDraweeList() {
    const elementId = FccGlobalConstant.INPUT_DRAWEE_DETAIL;
    let codeIdDataArray: any;
    const productCode = FccGlobalConstant.PRODUCT_DEFAULT;
    this.subProductCode = FccGlobalConstant.SUBPRODUCT_DEFAULT;
    const elementValue = this.form.get(FccGlobalConstant.INPUT_DRAWEE_DETAIL)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS];
    this.modeValue = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);

    if (this.form.get(FccGlobalConstant.INPUT_DRAWEE_DETAIL)[FccGlobalConstant.PARAMS][FccGlobalConstant.CODE_ID] !== null &&
        this.form.get(FccGlobalConstant.INPUT_DRAWEE_DETAIL)[FccGlobalConstant.PARAMS][FccGlobalConstant.CODE_ID] !== '' &&
        this.form.get(FccGlobalConstant.INPUT_DRAWEE_DETAIL)[FccGlobalConstant.PARAMS][FccGlobalConstant.CODE_ID] !== undefined) {
      this.codeID = this.form.get(FccGlobalConstant.INPUT_DRAWEE_DETAIL)[FccGlobalConstant.PARAMS][FccGlobalConstant.CODE_ID];
    }
    if ((elementValue != null && elementValue.length === 0) ||
        (this.draweeDetailsOptions != null && this.draweeDetailsOptions.length === 0)) {
      codeIdDataArray = this.codeDataService.getCodeData(this.codeID, productCode, this.subProductCode, this.form, elementId);
      codeIdDataArray.forEach((value) => {
        if ((value.value !== FccGlobalConstant.ADV_THRU_BANK_CODE && value.value !== FccGlobalConstant.ANY_BANK_CODE)) {
          this.draweeDetailsOptions.push(value);
        }
     });
    }
    return this.draweeDetailsOptions;
  }

  resettingValidators(fieldvalue) {
    if(this.commonService.isNonEmptyField(fieldvalue, this.form)) {
      this.setMandatoryField(this.form, fieldvalue, false);
      this.form.get(fieldvalue).clearValidators();
      this.form.get(fieldvalue).updateValueAndValidity();
    }
  }


  onClickPaymentDetailsBankEntity(event?) {
    const bankDetails = this.stateService.getSectionData(FccGlobalConstant.SI_BANK_DETAILS);
    const advisingBank = 'siAdvisingBank';
    const adviseThrough = 'siAdviseThroughBank';
    const pdApplicantName: any = 'paymentDetailsBankName';
    const bnkVal = this.stateService.getSectionData(FccGlobalConstant.SI_BANK_DETAILS);

    let modeOfTransmission = this.mode;
    if(modeOfTransmission && typeof(modeOfTransmission) === FccGlobalConstant.OBJECT) {
      modeOfTransmission = modeOfTransmission[0]?.value;
    }

    if(this.commonService.isnonEMptyString(this.masterPaymentBankDetailsEntity)
          && this.masterPaymentBankDetailsEntity !== this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY).value) {
        // Identification flag, at least one time bank has changed
        this.isPaymentBankDetailsEntityChanged = true;
    }

    if (this.form.get('paymentDetailsBankEntity').value === '02') {
      this.form.get('paymentDetailsBankName').setValue(bankDetails.controls[advisingBank].get('advisingBankName').value);
      this.form.get('paymentDetailsBankFirstAddress').setValue(bankDetails.controls[advisingBank].get('advisingBankFirstAddress').value);
      this.form.get('paymentDetailsBankSecondAddress').setValue(bankDetails.controls[advisingBank].get('advisingBankSecondAddress').value);
      this.form.get('paymentDetailsBankThirdAddress').setValue(bankDetails.controls[advisingBank].get('advisingBankThirdAddress').value);
      this.form.get('paymentDetailsBankFourthAddress').setValue(bankDetails.controls[advisingBank].get('advisingBankFourthAddress').value);
      this.bankName = this.form.get('paymentDetailsBankName').value;
      this.renderedFields = ['paymentDetailsBankFirstAddress' , 'paymentDetailsBankSecondAddress' ,
      'paymentDetailsBankThirdAddress', 'paymentDetailsBankFourthAddress'];
      this.toggleControls(this.form, this.renderedFields, false);

      // TODO: Delete below code once validated, For ADD1, ADD2, ADD3 AND ADD4 only display for Other Bank
      // if (this.commonService.isNonEmptyValue(modeOfTransmission) && modeOfTransmission !== FccBusinessConstantsService.SWIFT) {
      //   this.toggleControls(this.form, ['paymentDetailsBankFourthAddress'], false);
      // }
      this.disableAddress();
      this.form.controls[pdApplicantName].disable();
      this.addressFieldsRender(false);
    }
    if (this.form.get('paymentDetailsBankEntity').value === '08') {
      this.form.get('paymentDetailsBankName').setValue(bankDetails.controls[adviseThrough].get('adviceThroughName').value);
      this.form.get('paymentDetailsBankFirstAddress').setValue(bankDetails.controls[adviseThrough].get(
        'adviceThroughFirstAddress').value);
      this.form.get('paymentDetailsBankSecondAddress').setValue(bankDetails.controls[adviseThrough].get(
        'adviceThroughSecondAddress').value);
      this.form.get('paymentDetailsBankThirdAddress').setValue(bankDetails.controls[adviseThrough].get(
        'adviceThroughThirdAddress').value);
      this.form.get('paymentDetailsBankFourthAddress').setValue(bankDetails.controls[adviseThrough].get(
        'adviceThroughFourthAddress').value);
      this.bankName = this.form.get('paymentDetailsBankName').value;
      this.renderedFields = ['paymentDetailsBankFirstAddress' , 'paymentDetailsBankSecondAddress' ,
      'paymentDetailsBankThirdAddress', 'paymentDetailsBankFourthAddress'];
      this.toggleControls(this.form, this.renderedFields, false);

       // TODO: Delete below code once validated, For ADD1, ADD2, ADD3 AND ADD4 only display for Other Bank
      // if (this.commonService.isNonEmptyValue(modeOfTransmission) && modeOfTransmission !== FccBusinessConstantsService.SWIFT) {
      //   this.toggleControls(this.form, ['paymentDetailsBankFourthAddress'], false);
      // }
      this.disableAddress();
      this.form.controls[pdApplicantName].disable();
      this.addressFieldsRender(false);
    }
    if (this.form.get('paymentDetailsBankEntity').value === FccGlobalConstant.OTHER_BANK_CODE
    || this.form.get('paymentDetailsBankEntity').value === 'Other') {
      this.form.controls[pdApplicantName].enable();
    } else {
      this.structuredAddressService.hideAndClearAllSNAFields(this.form, FccGlobalConstant.PAYMENT_DETAILS_BANK_PREFIX);
    }

    this.handleIssuingBankDetails(bnkVal, pdApplicantName);
    this.handleAnyBankDetails(pdApplicantName);
    if(typeof event != 'undefined'){
      this.handleOtherBankDetails(pdApplicantName,event);
    }else{
      this.handleOtherBankDetails(pdApplicantName);
    }
    if (this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY).value !== FccGlobalConstant.OTHER_BANK_CODE &&
    this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY).value !== 'Other') {
      this.form.controls[pdApplicantName].disable();
    }

    this.masterPaymentBankDetailsEntity = this.form.get('paymentDetailsBankEntity').value;
    this.setBankNameCursorPointer();
  }
  setBankNameCursorPointer(){
    if(this.form.get('paymentDetailsBankEntity') && this.form.get('paymentDetailsBankEntity').value!==null &&
    (this.form.get('paymentDetailsBankEntity').value==="01"
    || this.form.get('paymentDetailsBankEntity').value==="02" || this.form.get('paymentDetailsBankEntity').value==="03"
    || this.form.get('paymentDetailsBankEntity').value==="08") && document.getElementById("advisingBankIcons")){
      document.getElementById("advisingBankIcons").style.cursor = "default";
    }else if(this.form.get('paymentDetailsBankEntity') && this.form.get('paymentDetailsBankEntity').value!==null &&
    (this.form.get('paymentDetailsBankEntity').value==="99" || this.form.get('paymentDetailsBankEntity').value==="Other")
    && document.getElementById("advisingBankIcons")){
      document.getElementById("advisingBankIcons").style.cursor = "pointer";
    }
  }
  onClickInputDraweeDetail() {
    const bankName = this.draweeDetailsOptions.filter(bankId =>
    bankId.value === this.form.get(FccGlobalConstant.INPUT_DRAWEE_DETAIL).value);
    if (bankName.length !== 0) {
      this.form.get(FccGlobalConstant.INPUT_DRAWEE_DETAIL_NAME).setValue(bankName[0].label);
    }
    this.form.updateValueAndValidity();
  }

  protected handleIssuingBankDetails(bnkVal: FCCFormGroup, pdApplicantName: any) {
    if (this.form.get('paymentDetailsBankEntity').value === FccGlobalConstant.ISSUING_BANK_CODE) {
      const options = 'options' ;
      const bankDetail = bnkVal.get('siIssuingBank').get('bankNameList').value;
      const bnklist = bnkVal.get('siIssuingBank').get('bankNameList')[options];
      if (bnkVal !== undefined) {
        let bankNameVal;
        if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {

          for(const i of this.multiBankService.getBankList()){
            if(i.value == bankDetail){
              bankNameVal= i.label;
            }
          }
        } else {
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
        if (bankNameVal && bankNameVal !== null) {
          this.form.get('paymentDetailsBankName').setValue(bankNameVal);
        }
      } else {
        this.form.get('paymentDetailsBankName').setValue('');
      }
      this.bankName = this.form.get('paymentDetailsBankName').value;
      this.nonRenderedFields = ['paymentDetailsBankFirstAddress', 'paymentDetailsBankSecondAddress', 'paymentDetailsBankThirdAddress',
        'paymentDetailsBankFourthAddress'];
      this.toggleControls(this.form, this.nonRenderedFields, false);
      this.resettingValidators('paymentDetailsBankFirstAddress');
      this.resettingValidators('paymentDetailsBankSecondAddress');
      this.resettingValidators('paymentDetailsBankThirdAddress');
      this.resettingValidators('paymentDetailsBankFourthAddress');
      this.form.get('paymentDetailsBankFirstAddress').setValue('');
      this.form.get('paymentDetailsBankSecondAddress').setValue('');
      this.form.get('paymentDetailsBankThirdAddress').setValue('');
      this.form.get('paymentDetailsBankFourthAddress').setValue('');
      this.form.controls[pdApplicantName].disable();
    }
  }

  protected handleOtherBankDetails(pdApplicantName: any,event?) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const transmissionMode = this.stateService.getSectionData(FccGlobalConstant.SI_GENERAL_DETAILS).get('transmissionMode').value;
    if (this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY).value === FccGlobalConstant.OTHER_BANK_CODE ||
    this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY).value === 'Other') {

      // TOOD: DELETE BELOW code once validated : code shoul dnot be display in bank name
      // if (this.commonService.isNonEmptyField(FccGlobalConstant.PAYMENT_DETAILS_BANK_NAME, this.form) &&
      //  !this.form.get(FccGlobalConstant.PAYMENT_DETAILS_BANK_NAME).value) {
      //   // this.form.get(FccGlobalConstant.PAYMENT_DETAILS_BANK_NAME).setValue(this.form.get(
      //   //   FccGlobalConstant.PAYMENT_BANK_DETAILS_ENTITY).value);
      // }
      this.renderedFields = ['paymentDetailsBankFirstAddress', 'paymentDetailsBankSecondAddress', 'paymentDetailsBankThirdAddress'];
      this.toggleControls(this.form, this.renderedFields, true);
      this.bankName = this.form.get('paymentDetailsBankName').value;
      if ((this.form.get('paymentDetailsBankEntity').value === FccGlobalConstant.OTHER_BANK_CODE ||
      this.form.get('paymentDetailsBankEntity').value === 'Other') &&
      !this.commonService.isNonEmptyValue(this.form.get('paymentDetailsBankFirstAddress').value)) {
        this.form.controls[pdApplicantName].enable();
      }

      this.blankFields = ['paymentDetailsBankFirstAddress', 'paymentDetailsBankSecondAddress', 'paymentDetailsBankThirdAddress',
        'paymentDetailsBankFourthAddress'];
      if (this.tnxTypeCode !== FccGlobalConstant.N002_AMEND && this.bankName !== this.paymentEntity &&
        !this.form.get(FccGlobalConstant.PAYMENT_BANK_DETAILS_FIRST_ADDRESS).value) {
      this.setValueToNull(this.blankFields);
      }

      // If Any changes happens always clear bank name
      if(this.isPaymentBankDetailsEntityChanged) {
        this.setValueToNull([FccGlobalConstant.PAYMENT_DETAILS_BANK_NAME]);
      }

      if (this.form.get('paymentDetailsBankEntity')?.value === FccGlobalConstant.OTHER_BANK_CODE &&
       typeof event != 'undefined' && event?.value === FccGlobalConstant.ACTION_REQUIRED_99
       && this.form.get('paymentDetailsBankName')?.value != this.othBnk) {
        this.form.get('paymentDetailsBankName').setValue('');
        this.setValueToNull(this.blankFields);
      }
      this.form.controls[pdApplicantName].enable();
      this.form.controls[this.pdApplicantFirstAddress].enable();
      this.form.controls[this.pdApplicantSecondAddress].enable();
      this.form.controls[this.pdApplicantThirdAddress].enable();
      this.mode = this.stateService.getSectionData(FccGlobalConstant.SI_GENERAL_DETAILS).get('transmissionMode').value;
      if ((this.mode !== null && this.mode !== undefined) && this.mode !== FccBusinessConstantsService.SWIFT) {
        this.patchFieldParameters(this.form.get(this.pdApplicantFourthAddress), { rendered: true });
        this.form.controls[this.pdApplicantFourthAddress].enable();
      }
      this.setMandatoryField(this.form, this.pdApplicantFirstAddress, false);
      this.form.get(this.pdApplicantFirstAddress).clearValidators();
      this.form.get(this.pdApplicantThirdAddress).clearValidators();
      this.form.get(this.draftTermFreeFormatText).clearValidators();
      const transmissionMode = this.stateService.getSectionData(FccGlobalConstant.SI_GENERAL_DETAILS).get('transmissionMode').value;
      if (transmissionMode === FccBusinessConstantsService.SWIFT) {
        this.form.addFCCValidators(this.pdApplicantFirstAddress, Validators.pattern(this.paymentDetailsAddressRegex), 0);
        this.form.addFCCValidators(this.pdApplicantSecondAddress, Validators.pattern(this.paymentDetailsAddressRegex), 0);
        this.form.addFCCValidators(this.pdApplicantThirdAddress, Validators.pattern(this.paymentDetailsAddressRegex), 0);
        this.fieldNames.forEach(ele => {
          this.form.get(ele).clearValidators();
           this.regexType = this.form.get(ele)[FccGlobalConstant.PARAMS]['applicableValidation'][0]['characterValidation'];
          if (this.regexType === FccGlobalConstant.SWIFT_X) {
            this.regexType = this.swiftXChar;
          } else if (this.regexType === FccGlobalConstant.SWIFT_Z) {
            this.regexType = this.enquiryRegex;
          }
          if (this.commonService.validateProduct(this.form, ele, this.productCode)) {
            this.form.addFCCValidators(ele, Validators.pattern(this.regexType), 0);
            }
        });
        if(this.paymentDraftsAtFreeText){
          this.form.addFCCValidators(this.draftTermFreeFormatText, Validators.pattern(this.swiftXChar), 0);
          this.form.get('draftTermFreeFormatText').updateValueAndValidity();
        }
      }
      this.form.addFCCValidators(this.pdApplicantFirstAddress,
        Validators.compose([Validators.maxLength(FccGlobalConstant.LENGTH_35)]), 0);
      this.form.addFCCValidators(this.pdApplicantThirdAddress, Validators.compose([Validators.maxLength(FccGlobalConstant.LENGTH_35)]), 0);
      this.removeMandatory([this.pdApplicantFirstAddress]);

      this.structuredAddressService.handleMTMXAddressfields(this.form,
        FccGlobalConstant.PAYMENT_DETAILS_BANK_PREFIX, this.productCode, this.mode);
      this.structuredAddressService.togglePreviewScreen(this.form, FccGlobalConstant.PAYMENT_DETAILS_BANK_PREFIX, true);
      if(this.structuredAddressService.enableStructuredAddress === true) {
        this.form.get('paymentDetailsBankName')[this.params][this.maxlength] = FccGlobalConstant.LENGTH_140;
      }
      this.getCountryDetail();
      this.patchFieldParameters(this.form.get(this.PAYMENT_DETAILS_BANK_COUNTRY), { options: this.country });

    }

    this.form.updateValueAndValidity();
  }

  protected handleAnyBankDetails(pdApplicantName: any) {
    if (this.form.get('paymentDetailsBankEntity').value === FccGlobalConstant.ANY_BANK_CODE) {
      this.form.controls[pdApplicantName].disable();
      this.form.get('paymentDetailsBankName').setValue(this.anyBnk);
      this.bankName = this.form.get('paymentDetailsBankName').value;
      this.nonRenderedFields = ['paymentDetailsBankFirstAddress', 'paymentDetailsBankSecondAddress', 'paymentDetailsBankThirdAddress',
        'paymentDetailsBankFourthAddress'];
      this.toggleControls(this.form, this.nonRenderedFields, false);
      this.resettingValidators('paymentDetailsBankFirstAddress');
      this.resettingValidators('paymentDetailsBankSecondAddress');
      this.resettingValidators('paytDetailsBankThirdAddress');
      this.resettingValidators('paymentDetailsBankFourthAddress');
    }
  }

  disableAddress() {
    this.form.controls[this.pdApplicantFirstAddress].disable();
    this.form.controls[this.pdApplicantSecondAddress].disable();
    this.form.controls[this.pdApplicantThirdAddress].disable();
    if (this.form.controls[this.pdApplicantFourthAddress]
      && (this.commonService.isNonEmptyValue(this.mode) && this.mode !== FccBusinessConstantsService.SWIFT )) {
      this.form.controls[this.pdApplicantFourthAddress].disable();
      this.resettingValidators(this.pdApplicantFourthAddress);
    }
    this.resettingValidators(this.pdApplicantFirstAddress);
    this.resettingValidators(this.pdApplicantSecondAddress);
    this.resettingValidators(this.pdApplicantThirdAddress);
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
    if (this.form.get('inputSelect').value === '99') {
      this.toggleControl(this.form, 'inputSelectOther', true);
      this.setMandatoryField(this.form, 'inputSelectOther', false);
    } else {
      this.toggleControl(this.form, 'inputSelectOther', false);
      this.resettingValidators('inputSelectOther');
    }
    this.form.updateValueAndValidity();
    this.removeMandatory(['inputSelectOther']);
    this.checkAmendForSelections(['inputSelectOther']);
  }

  setFieldUnchecked(fieldName: any[]) {
    let index: number;
    for (index = 0; index < fieldName.length; index++) {
      this.form.get(fieldName[index])[this.params][this.icon] = '';
    }
  }

  saveFormObject() {
    this.stateService.setStateSection(FccGlobalConstant.SI_PAYMENT_DETAILS, this.form);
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

  onFocusPdApplicantSecondAddress() {
    const checkFirstLength = this.form.get('paymentDetailsBankFirstAddress').value
      .length;
    if (checkFirstLength === 0) {
      this.form.get('paymentDetailsBankFirstAddress').setValue('');
      this.form.controls.pdApplicantFirstAddress.markAsDirty();
    }
  }

  onFocusPdApplicantThirdAddress() {
    this.setMandatoryField(this.form, 'paymentDetailsBankSecondAddress', true);
    const checkFirstLength = this.form.get('paymentDetailsBankFirstAddress').value
      .length;
    const checkSecondLength = this.form.get('paymentDetailsBankSecondAddress').value
      .length;
    if (checkFirstLength === 0) {
      this.form.get('paymentDetailsBankFirstAddress').setValue('');
      this.form.controls.pdApplicantFirstAddress.markAsDirty();
    }
    if (checkSecondLength === 0) {
      this.form.get('paymentDetailsBankSecondAddress').setValue('');
      this.form.controls.pdApplicantSecondAddress.markAsDirty();
      this.form.get(this.pdApplicantSecondAddress).clearValidators();
      if (this.mode === FccBusinessConstantsService.SWIFT) {
        this.form.addFCCValidators(this.pdApplicantSecondAddress, Validators.pattern(this.paymentDetailsAddressRegex), 0);
      }
      this.form.addFCCValidators(this.pdApplicantSecondAddress, Validators.compose([Validators.maxLength(FccGlobalConstant.LENGTH_35)]), 0);
    }
    if (checkFirstLength === 0 && checkSecondLength === 0) {
      this.form.get('paymentDetailsBankFirstAddress').setValue('');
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
      }
    });
  }

  getAdvisingBnkDetails() {

      // Advising bank details change
      const bankDetails = this.stateService.getSectionData(FccGlobalConstant.SI_BANK_DETAILS);
      const advisingBank = 'siAdvisingBank';
      const adviseThrough = 'siAdviseThroughBank';
      this.advisingBankKeyed = bankDetails.controls[advisingBank].get('advisingBankName').value;
      this.advisingBankSwiftKeyed = bankDetails.controls[advisingBank].get('advisingswiftCode').value;
      this.adviseThroughBankKeyed = bankDetails.controls[adviseThrough].get('adviceThroughName').value;
      this.adviseThroughBankSwiftKeyed = bankDetails.controls[adviseThrough].get('advThroughswiftCode').value;
      this.advisingBankEntered = this.form.get(FccGlobalConstant.PAYMENT_DETAILS_BANK_NAME).value;
      let indexPositon = 1;
      if ((this.advisingBankSwiftKeyed != null && this.advisingBankSwiftKeyed !== '') ||
               (this.advisingBankKeyed != null && this.advisingBankKeyed !== '') ||
               (this.advisingBankEntered != null && this.advisingBankEntered !== '' &&
               this.advisingBankEntered === FccGlobalConstant.ADVISING_BANK)) {
        this.optionSIList.splice(indexPositon, FccGlobalConstant.LENGTH_0,
          { label: this.advBnk , value: '02', id: 'paymentDeatilsBankEntity_02' });
        indexPositon++;
      }
      if ((this.adviseThroughBankSwiftKeyed !== null && this.adviseThroughBankSwiftKeyed !== '') ||
          (this.adviseThroughBankKeyed !== null && this.adviseThroughBankKeyed !== '')) {
        this.optionSIList.splice(indexPositon, FccGlobalConstant.LENGTH_0,
        { label: this.adviceThrough , value: '08' , id: 'paymentDeatilsBankEntity_08' });
      }
      if (this.advisingBankSwiftKeyed === null || this.advisingBankKeyed === null ||
        this.advisingBankSwiftKeyed === '' || this.advisingBankKeyed === '') {
        const index = this.optionSIList.findIndex(x => x.value.label === FccGlobalConstant.ADVISINGBANK);
        if (index > -1) {
            this.optionSIList.splice(index, 1);
        }
      }
      if (this.adviseThroughBankSwiftKeyed === null || this.adviseThroughBankKeyed === null ||
        this.adviseThroughBankSwiftKeyed === '' || this.adviseThroughBankKeyed === '') {
        const index = this.optionSIList.findIndex(x => x.value.label === FccGlobalConstant.ADVISETHRU);
        if (index > -1) {
        this.optionSIList.splice(index, 1);
        }
      }
      this.patchFieldParameters(this.form.get('paymentDetailsBankEntity'), { options: this.optionSIList });
  }

  getPaymentContextReadonly() {
    if (this.context === 'readonly') {
      this.readOnlyMode();
    } else {
      const bankValue = this.form.get('paymentDetailsBankEntity').value;
      const bankNameValue = this.setBankName(bankValue);
      if (bankNameValue !== undefined && bankNameValue !== null) {
        const exist = this.optionSIList.filter(task => task.label === bankNameValue);
        if (exist.length > 0) {
         if ((task => task.label === bankNameValue)){ // eslint-disable-line no-constant-condition
          this.form.get('paymentDetailsBankEntity').setValue(this.form.get('paymentDetailsBankEntity').value);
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
        if (element.value === control.params.previousValue) {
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
    this.phrasesService.getPhrasesDetails(this.form, FccGlobalConstant.PRODUCT_SI, key);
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
             if (this.mode !== FccBusinessConstantsService.SWIFT &&
               this.commonService.isNonEmptyValue(advResponse.responseData.ADDRESS_LINE_4)) {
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

  addressFieldsRender(isrender){
    this.form.get('paymentDetailsBankFirstAddress')[this.params][this.rendered] = isrender;
    this.form.get('paymentDetailsBankSecondAddress')[this.params][this.rendered] = isrender;
    this.form.get('paymentDetailsBankThirdAddress')[this.params][this.rendered] = isrender;
    this.form.get('paymentDetailsBankFourthAddress')[this.params][this.rendered] = isrender;
    this.form.updateValueAndValidity();
  }

  inputValNumberValidator() {
    if(this.commonService.isnonEMptyString(this.form.get('inputValNum')?.value)) {
      this.form.addFCCValidators('inputValNum', Validators.compose([Validators.maxLength(FccGlobalConstant.LENGTH_3),
        Validators.pattern('^[0-9]+$')]), 0);
      this.form.get('inputValNum').updateValueAndValidity();
    }
  }
}
