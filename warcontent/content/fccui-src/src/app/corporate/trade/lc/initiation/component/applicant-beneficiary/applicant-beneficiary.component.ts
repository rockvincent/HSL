import { Component, OnDestroy, OnInit } from '@angular/core';
import { Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService } from 'primeng';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { BehaviorSubject, Subscription } from 'rxjs';
import { FccBusinessConstantsService } from '../../../../../../../app/common/core/fcc-business-constants.service';
import { FccGlobalConstantService } from '../../../../../../common/core/fcc-global-constant.service';
import { FccGlobalConstant } from '../../../../../../common/core/fcc-global-constants';
import { DropDownAPIService } from '../../../../../../common/services/dropdownAPI.service';
import { FccTaskService } from '../../../../../../common/services/fcc-task.service';
import { MultiBankService } from '../../../../../../common/services/multi-bank.service';
import { ResolverService } from '../../../../../../common/services/resolver.service';
import { SearchLayoutService } from '../../../../../../common/services/search-layout.service';
import { AmendCommonService } from '../../../../../common/services/amend-common.service';
import { LeftSectionService } from '../../../../../common/services/leftSection.service';
import { LcConstant } from '../../../common/model/constant';
import { ProductStateService } from '../../../common/services/product-state.service';
import { CurrencyConverterPipe } from '../../pipes/currency-converter.pipe';
import { CustomCommasInCurrenciesPipe } from '../../pipes/custom-commas-in-currencies.pipe';
import { FilelistService } from '../../services/filelist.service';
import { FormControlService } from '../../services/form-control.service';
import { PrevNextService } from '../../services/prev-next.service';
import { UtilityService } from '../../services/utility.service';
import { ConfirmationDialogComponent } from '../confirmation-dialog/confirmation-dialog.component';
import { SessionValidateService } from './../../../../../../../app/common/services/session-validate-service';
import { FCCFormControl, FCCFormGroup } from './../../../../../../base/model/fcc-control.model';
import { CorporateDetails } from './../../../../../../common/model/corporateDetails';
import { CounterpartyDetailsList } from './../../../../../../common/model/counterpartyDetailsList';
import { CountryList } from './../../../../../../common/model/countryList';
import { Entities } from './../../../../../../common/model/entities';
import { CommonService } from './../../../../../../common/services/common.service';
import { EventEmitterService } from './../../../../../../common/services/event-emitter-service';
import { FormModelService } from './../../../../../../common/services/form-model.service';
import { LcTemplateService } from './../../../../../../common/services/lc-template.service';
import { CorporateCommonService } from './../../../../../../corporate/common/services/common.service';
import { ImportLetterOfCreditResponse } from './../../model/importLetterOfCreditResponse';
import { LcReturnService } from './../../services/lc-return.service';
import { LcProductComponent } from './../lc-product/lc-product.component';
import { CounterpartyRequest } from '../../../../../../common/model/counterpartyRequest';
import { LcProductService } from '../../../services/lc-product.service';
import { HOST_COMPONENT } from './../../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { StructuredAddressService } from './../../../../../../corporate/common/services/structured-address.service';


@Component({
  selector: 'fcc-trade-applicant-beneficiary',
  templateUrl: './applicant-beneficiary.component.html',
  styleUrls: ['./applicant-beneficiary.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: ApplicantBeneficiaryComponent }]
})
export class ApplicantBeneficiaryComponent extends LcProductComponent implements OnInit, OnDestroy {
  marginallSide = 'margin-all-side';
  lcConstant = new LcConstant();
  form: FCCFormGroup;
  appBenNameRegex;
  beneAbbvNameRegex;
  swiftXChar;
  module = `${this.translateService.instant('applicantBeneficiaryDetails')}`;
  contextPath: any;
  appBenAddressRegex;
  appBenNameLength;
  appBenFullAddrLength: any;
  mode;
  params = this.lcConstant.params;
  maxlength = this.lcConstant.maximumlength;
  rendered = this.lcConstant.rendered;
  disableDropDown = false;
  length35 = FccGlobalConstant.LENGTH_35;
  entities = [];
  beneficiaries = [];
  updatedBeneficiaries = [];
  country = [];
  beneficiaryCountry = [];
  entity: Entities;
  countryList: CountryList;
  counterpartyDetailsList: CounterpartyDetailsList;
  corporateDetails: CorporateDetails;
  readonly = this.lcConstant.readonly;
  lcMode: string;
  autoDisplayFirst = this.lcConstant.autoDisplayFirst;
  lcResponseForm = new ImportLetterOfCreditResponse();
  responseStatusCode = 200;
  tnxTypeCode: any;
  option;
  applicantFullAddressValue: any;
  licenseData: any;
  sessionCols: any;
  licenseValue: any;
  private readonly VALUE = 'value';
  address = 'Address';
  addressLine1 = 'line1';
  addressLine2 = 'line2';
  addressLine3 = 'line3';
  addressLine4 = 'line4';
  address1TradeLength;
  address2TradeLength;
  domTradeLength;
  address4TradeLength;
  isMasterRequired: any;
  language = localStorage.getItem('language');
  beneLengthWithoutEntity = FccGlobalConstant.LENGTH_200;
  beneEditToggleVisible = false;
  syBeneAdd: any;
  benePreviousValue: any;
  operation;
  screenMode;
  abbvNameList = [];
  entityAddressType: any;
  entityNameList = [];
  saveTogglePreviousValue: any;
  beneAbbvPreviousValue: any;
  toggleSubscription: Subscription;
  productCode;
  fieldNames = [];
  regexType: string;
  swiftZchar;
  appNamelength;
  isStructuredAddressEnabled: boolean;
  countryLabel = 'country';
  applicantclubbedAddress = 'applicantclubbedAddress';
  isLEIEnabled;
  LEIValidationRegex;
  constructor(
    protected commonService: CommonService,
    protected translateService: TranslateService,
    protected router: Router,
    protected leftSectionService: LeftSectionService,
    protected lcReturnService: LcReturnService,
    protected utilityService: UtilityService,
    protected corporateCommonService: CorporateCommonService,
    protected sessionValidation: SessionValidateService,
    protected fccGlobalConstantService: FccGlobalConstantService,
    protected prevNextService: PrevNextService,
    protected lcTemplateService: LcTemplateService,
    protected formModelService: FormModelService,
    protected formControlService: FormControlService,
    protected stateService: ProductStateService,
    protected emitterService: EventEmitterService,
    protected multiBankService: MultiBankService,
    protected dropdownAPIService: DropDownAPIService,
    protected dialogService: DialogService,
    protected searchLayoutService: SearchLayoutService,
    protected amendCommonService: AmendCommonService,
    protected confirmationService: ConfirmationService,
    protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe,
    protected resolverService: ResolverService,
    protected fileList: FilelistService,
    protected dialogRef: DynamicDialogRef,
    protected taskService: FccTaskService,
    protected currencyConverterPipe: CurrencyConverterPipe,
    protected lcProductService: LcProductService,
    protected structuredAddressService: StructuredAddressService
  ) {
    super(emitterService, stateService, commonService, translateService, confirmationService, customCommasInCurrenciesPipe,
          searchLayoutService, utilityService, resolverService, fileList, dialogRef, currencyConverterPipe, lcProductService);
  }

  ngOnInit() {
    this.tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
    this.option = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION);
    this.operation = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPERATION);
    this.screenMode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    this.productCode = this.commonService.getQueryParametersFromKey (FccGlobalConstant.PRODUCT);
    window.scroll(0, 0);
    this.initializeFormGroup();
    this.beneficiaryLicense();
    // this.checkBeneSaveAllowed();
    this.lcMode = localStorage.getItem('lcmode');
    this.fieldNames = ['applicantName', 'applicantFirstAddress', 'applicantSecondAddress',
    'applicantThirdAddress', 'applicantFullAddress', 'altApplicantName', 'altApplicantFirstAddress', 'altApplicantSecondAddress',
    'altApplicantThirdAddress', 'altApplicantFullAddress', 'beneficiaryFirstAddress', 'beneficiarySecondAddress',
    'beneficiaryThirdAddress', 'beneficiaryFullAddress', 'beneAbbvName'];
    this.mode = this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('transmissionMode').value;
    if (this.mode !== null && this.mode !== undefined && this.mode !== '' && (typeof this.mode === 'object')) {
      this.mode = this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('transmissionMode').value[0].value;
    }
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.appBenNameRegex = response.BeneficiaryNameRegex;
        this.beneAbbvNameRegex = response.BeneficiaryAbbvNameRegex;
        this.appBenAddressRegex = response.BeneficiaryAddressRegex;
        this.swiftXChar = response.swiftXCharacterSet;
        this.swiftZchar = response.swiftZChar;
        this.appBenNameLength = response.nameTradeLength;
        this.appBenFullAddrLength = response.nonSwiftAddrLength;
        this.address1TradeLength = response.address1TradeLength;
        this.address2TradeLength = response.address2TradeLength;
        this.domTradeLength = response.domTradeLength;
        this.address4TradeLength = response.address4TradeLength;
        this.isStructuredAddressEnabled = response.enableStructuredAddress;
        this.isLEIEnabled = response.enableLei;
        this.LEIValidationRegex = response.LEIValidationRegex;
        this.clearingFormValidators(['applicantName', 'applicantFirstAddress', 'applicantSecondAddress',
      'applicantThirdAddress', 'applicantFullAddress', 'altApplicantName', 'altApplicantFirstAddress', 'altApplicantSecondAddress',
      'altApplicantThirdAddress', 'altApplicantFullAddress', 'beneficiaryFirstAddress', 'beneficiarySecondAddress',
      'beneficiaryThirdAddress', 'beneficiaryFullAddress']);
        if (this.mode === FccBusinessConstantsService.SWIFT) {
          this.fieldNames.forEach(ele => {
            this.form.get(ele)?.clearValidators();
            if(this.form.get(ele) && this.form.get(ele)[FccGlobalConstant.PARAMS]
            && this.form.get(ele)[FccGlobalConstant.PARAMS]['applicableValidation']
            && this.form.get(ele)[FccGlobalConstant.PARAMS]['applicableValidation'][0] &&
            this.form.get(ele)[FccGlobalConstant.PARAMS]['applicableValidation'][0]['characterValidation']) {
              this.regexType = this.form.get(ele)[FccGlobalConstant.PARAMS]['applicableValidation'][0]['characterValidation'];
            if (this.regexType === FccGlobalConstant.SWIFT_X) {
              this.regexType = this.swiftXChar;
            } else if (this.regexType === FccGlobalConstant.SWIFT_Z) {
              this.regexType = this.swiftZchar;
            }
            if (this.commonService.validateProduct(this.form, ele, this.productCode)) {
              this.form.addFCCValidators(ele, Validators.pattern(this.regexType), 0);
              }
            }
          });

          this.appBenFullAddrLength = FccGlobalConstant.LENGTH_140;
          this.address1TradeLength = FccGlobalConstant.LENGTH_35;
          this.address2TradeLength = FccGlobalConstant.LENGTH_35;
          this.domTradeLength = FccGlobalConstant.LENGTH_35;
          this.appNamelength = FccGlobalConstant.LENGTH_35;

          this.form.addFCCValidators('applicantName', Validators.pattern(this.appBenAddressRegex), 0 );
          this.form.addFCCValidators('applicantFirstAddress', Validators.pattern(this.swiftXChar), 0 );
          this.form.addFCCValidators( 'applicantSecondAddress', Validators.pattern(this.swiftXChar),
          0
          );
          this.form.addFCCValidators(
            'applicantThirdAddress',
            Validators.pattern(this.swiftXChar),
            0
          );
          this.form.addFCCValidators(
            'applicantFullAddress',
            Validators.pattern(this.appBenAddressRegex),
            0
          );
          this.form.addFCCValidators(
            'altApplicantName',
            Validators.pattern(this.swiftXChar),
            0
          );
          this.form.addFCCValidators(
            'altApplicantFirstAddress',
            Validators.pattern(this.swiftXChar),
            0
          );
          this.form.addFCCValidators(
            'altApplicantSecondAddress',
            Validators.pattern(this.swiftXChar),
            0
          );
          this.form.addFCCValidators(
            'altApplicantThirdAddress',
            Validators.pattern(this.swiftXChar),
            0
          );
          this.form.addFCCValidators(
            'altApplicantFullAddress',
            Validators.pattern(this.swiftXChar),
            0
          );
          this.form.addFCCValidators(
            'beneficiaryFirstAddress',
            Validators.pattern(this.swiftXChar),
            0
          );
          this.form.addFCCValidators(
            'beneficiarySecondAddress',
            Validators.pattern(this.swiftXChar),
            0
          );
          this.form.addFCCValidators(
            'beneficiaryThirdAddress',
            Validators.pattern(this.swiftXChar),
            0
          );
          this.form.addFCCValidators(
            'beneficiaryFullAddress',
            Validators.pattern(this.appBenAddressRegex),
            0
          );
          // this.form.markAllAsTouched();
          // this.form.updateValueAndValidity();
          this.form.updateValueAndValidity();
          this.form.get('beneficiaryFullAddress').updateValueAndValidity();
          this.form.get('beneficiaryThirdAddress').updateValueAndValidity();
          this.form.get('beneficiarySecondAddress').updateValueAndValidity();
          this.form.get('beneficiaryFirstAddress').updateValueAndValidity();
          this.form.get('applicantFullAddress').updateValueAndValidity();
          if(this.form.get('applicantSecondAddress')) {
          this.form.get('applicantSecondAddress').updateValueAndValidity();
          }
          this.form.get('applicantFirstAddress').updateValueAndValidity();
          this.form.get('applicantName').updateValueAndValidity();
          this.form.get('altApplicantName').updateValueAndValidity();
          this.form.get('altApplicantFirstAddress').updateValueAndValidity();
          this.form.get('altApplicantSecondAddress').updateValueAndValidity();
          this.form.get('altApplicantThirdAddress').updateValueAndValidity();
          this.form.get('altApplicantFullAddress').updateValueAndValidity();
          }

        if(this.isStructuredAddressEnabled) {
          this.structuredAddressService.handleNameFieldLength(this.form, FccGlobalConstant.APPLICANT_PREFIX, this.tnxTypeCode, this.mode);
          this.structuredAddressService.handleSNANameFieldLength(this.form, `${FccGlobalConstant.ALT_APPLICANT_PREFIX}Name`);
          this.structuredAddressService.handleSNANameFieldLength(this.form, FccGlobalConstant.BENEFICIARY_ENTITY);
        } else {
          this.form.get('applicantName')[this.params][this.maxlength] = this.multiBankService.getIsEntity()
        ? this.appNamelength : this.beneLengthWithoutEntity;
        }


        this.form.get('applicantFirstAddress')[this.params][this.maxlength] = this.address1TradeLength;
        if(this.form.get('applicantSecondAddress')) {
        this.form.get('applicantSecondAddress')[this.params][this.maxlength] = this.address2TradeLength;
        }
        if(this.form.get('applicantThirdAddress')) {
        this.form.get('applicantThirdAddress')[this.params][this.maxlength] = this.domTradeLength;
        }
        this.form.get('applicantFullAddress')[this.params][this.maxlength] = this.appBenFullAddrLength;
        this.form.addFCCValidators(
          'altApplicantName',
          Validators.maxLength(this.appBenNameLength),
          0
        );
        this.form.get('altApplicantFirstAddress')[this.params][this.maxlength] = this.address1TradeLength;
        this.form.get('altApplicantSecondAddress')[this.params][this.maxlength] = this.address2TradeLength;
        this.form.get('altApplicantThirdAddress')[this.params][this.maxlength] = this.domTradeLength;
        this.form.get('altApplicantFullAddress')[this.params][this.maxlength] = this.appBenFullAddrLength;
        this.form.get('beneficiaryFirstAddress')[this.params][this.maxlength] = this.address1TradeLength;
        this.form.get('beneficiarySecondAddress')[this.params][this.maxlength] = this.address2TradeLength;
        this.form.get('beneficiaryThirdAddress')[this.params][this.maxlength] = this.domTradeLength;
        this.form.addFCCValidators( 'beneficiaryFullAddress', Validators.maxLength(this.appBenFullAddrLength), 0 );
        // Fourth address is applicable only when mode is not SWIFT.
        if (this.mode !== FccBusinessConstantsService.SWIFT) {
          this.form.get('applicantFourthAddress')[this.params][this.maxlength] = this.address4TradeLength;
          this.form.get('beneficiaryFourthAddress')[this.params][this.maxlength] = this.address4TradeLength;
          this.form.get('applicantName')[this.params][this.maxlength] = this.appBenNameLength;
          this.form.addFCCValidators( 'applicantName', Validators.maxLength(this.appBenNameLength), 0 );
        }
      }
      this.beneficiaryInputValValidation();
      this.beneficiaryDropdownValValidation();
    });

    if (this.tnxTypeCode !== FccGlobalConstant.N002_AMEND) {
      if(!this.isStructuredAddressEnabled) {
      this.handleAddressFields();
      }
      this.onClickApplicantToggle();
    }

    if (this.context === 'readonly') {
      this.readOnlyMode();
    }
    if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      this.amendFormFields();
      this.commonService.formatForm(this.form);

    }
    this.patchLayoutForReadOnlyMode();
    if (this.commonService.getClearBackToBackLCfields() === 'yes') {
      const fields = ['applicantFirstAddress', 'applicantSecondAddress', 'applicantThirdAddress'];
      fields.forEach(ele => {
        this.form.get(ele).setValue('');
        this.form.get(ele).updateValueAndValidity();
      });
    }
    if (this.form.get(FccGlobalConstant.BENEFICIARY_ENTITY).value !== undefined &&
    this.form.get(FccGlobalConstant.BENEFICIARY_ENTITY).value !== FccGlobalConstant.EMPTY_STRING) {
      this.benePreviousValue = this.form.get(FccGlobalConstant.BENEFICIARY_ENTITY).value;
    }
    if (this.form.get(FccGlobalConstant.SAVE_BENEFICIARY) && this.form.get(FccGlobalConstant.SAVE_BENEFICIARY).value) {
      this.saveTogglePreviousValue = this.form.get(FccGlobalConstant.SAVE_BENEFICIARY).value;
    }
    if (this.form.get(FccGlobalConstant.BENE_ABBV_NAME) &&
    this.commonService.isNonEmptyValue(this.form.get(FccGlobalConstant.BENE_ABBV_NAME).value) &&
    this.form.get(FccGlobalConstant.BENE_ABBV_NAME).value !== FccGlobalConstant.EMPTY_STRING) {
     this.beneAbbvPreviousValue = this.form.get(FccGlobalConstant.BENE_ABBV_NAME).value;
    }
    if (this.screenMode === FccGlobalConstant.DRAFT_OPTION){
      this.form.markAllAsTouched();
      this.form.updateValueAndValidity();
    }
    if (this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS) &&
      this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('requestOptionsLC') &&
      this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('requestOptionsLC').value === '02') {
      this.form.get('applicantName')[this.params][this.rendered] = true;
    }
    this.structuredAddressService.handleMTMXAddressfields(this.form, FccGlobalConstant.APPLICANT_PREFIX, this.productCode, this.mode);
    this.structuredAddressService.handleMTMXAddressfields(this.form, FccGlobalConstant.BENEFICIARY_PREFIX, this.productCode, this.mode);
    this.structuredAddressService.handleLEIField(this.form,
        FccGlobalConstant.APPLICANT_PREFIX, this.isLEIEnabled, this.LEIValidationRegex);
    this.structuredAddressService.handleLEIField(this.form,
      FccGlobalConstant.BENEFICIARY_PREFIX, this.isLEIEnabled, this.LEIValidationRegex);
    if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      if(this.isStructuredAddressEnabled) {
        this.structuredAddressService.handleReadOnlyStructuredFields(this.form, FccGlobalConstant.APPLICANT_PREFIX);
      }
      this.structuredAddressService.hideLEIIfEmpty(this.form, FccGlobalConstant.APPLICANT_PREFIX);
      if(this.screenMode === FccGlobalConstant.DRAFT_OPTION || this.screenMode === FccGlobalConstant.EXISTING ||
        this.operation === FccGlobalConstant.LIST_INQUIRY) {
        this.form.get(this.applicantclubbedAddress)[this.params][this.rendered] = true;
      }
    }
  }

  clearingFormValidators(fields: any){
    for (let i = 0; i < fields.length; i++) {
      this.form.get(fields[i])?.clearValidators();
    }
  }

  beneficiaryLicense() {
    if ( this.stateService.getSectionData('licenseDetails').get('license')[FccGlobalConstant.PARAMS].data !== null &&
    this.stateService.getSectionData('licenseDetails').get('license')[FccGlobalConstant.PARAMS].data !== '' &&
    this.stateService.getSectionData('licenseDetails').get('license')[FccGlobalConstant.PARAMS].data !== undefined) {
    this.licenseData = this.stateService.getSectionData('licenseDetails').get('license')[FccGlobalConstant.PARAMS].data;
    }
    if ( this.stateService.getSectionData('licenseDetails').get('license')[FccGlobalConstant.PARAMS].sessionCols !== null &&
    this.stateService.getSectionData('licenseDetails').get('license')[FccGlobalConstant.PARAMS].sessionCols !== '' &&
    this.stateService.getSectionData('licenseDetails').get('license')[FccGlobalConstant.PARAMS].sessionCols !== undefined) {
    this.sessionCols = this.stateService.getSectionData('licenseDetails').get('license')[FccGlobalConstant.PARAMS].sessionCols;
    }
    if ( this.stateService.getSectionData('licenseDetails').get('linkedLicenses').value !== null &&
    this.stateService.getSectionData('licenseDetails').get('linkedLicenses').value !== '' &&
    this.stateService.getSectionData('licenseDetails').get('linkedLicenses').value !== undefined) {
    this.licenseValue = this.stateService.getSectionData('licenseDetails').get('linkedLicenses').value;
    }
    }


  readOnlyMode() {
    this.lcReturnService.allLcRecords.subscribe(data => {
      this.lcResponseForm = data;
      this.patchFieldValueAndParameters(this.form.get('applicantName'), this.lcResponseForm.applicant.entityName,
      { readonly: true });
      this.patchFieldValueAndParameters(this.form.get('applicantFirstAddress'), this.lcResponseForm.applicant.address.line1,
      { readonly: true });
      this.patchFieldValueAndParameters(this.form.get('applicantSecondAddress'), this.lcResponseForm.applicant.address.line2,
      { readonly: true });
      this.patchFieldValueAndParameters(this.form.get('applicantThirdAddress'), this.lcResponseForm.applicant.address.line3,
      { readonly: true });
      this.patchFieldValueAndParameters(this.form.get('applicantFullAddress'), this.lcResponseForm.applicant.address.line1,
      { readonly: true });
      // toggle button
      if ( this.lcResponseForm.alternateApplicant.name !== '') {
        this.form.get('applicantToggle').setValue(FccBusinessConstantsService.YES);
        this.onClickApplicantToggle();
      }
      // alternate application details
      this.patchFieldParameters(this.form.get('applicantToggle'), { readonly : true });
      this.patchFieldValueAndParameters(this.form.get('altApplName'), this.lcResponseForm.alternateApplicant.name,
      { readonly: true });
      this.patchFieldValueAndParameters(this.form.get('altApplFirstAddress'), this.lcResponseForm.alternateApplicant.line1,
      { readonly: true });
      this.patchFieldValueAndParameters(this.form.get('altApplSecondAddress'), this.lcResponseForm.alternateApplicant.line2,
      { readonly: true });
      this.patchFieldValueAndParameters(this.form.get('altApplThirdAddress'), this.lcResponseForm.alternateApplicant.line3,
      { readonly: true });
      this.patchFieldValueAndParameters(this.form.get('altApplFullAddress'), this.lcResponseForm.alternateApplicant.line1,
      { readonly: true });
      this.patchFieldValueAndParameters(this.form.get('beneficiaryFirstAddress'), this.lcResponseForm.beneficiary.address.line1,
      { readonly: true });
      this.patchFieldValueAndParameters(this.form.get('beneficiarySecondAddress'), this.lcResponseForm.beneficiary.address.line2,
      { readonly: true });
      this.patchFieldValueAndParameters(this.form.get('beneficiaryThirdAddress'), this.lcResponseForm.beneficiary.address.line3,
      { readonly: true });
      this.patchFieldValueAndParameters(this.form.get('beneficiaryFullAddress'), this.lcResponseForm.beneficiary.address.line1,
      { readonly: true });
      if (this.mode !== FccBusinessConstantsService.SWIFT) {
        this.patchFieldValueAndParameters(this.form.get('applicantFourthAddress'), this.lcResponseForm.applicant.address.line4,
        { readonly: true });
        this.patchFieldValueAndParameters(this.form.get('altApplFourthAddress'), this.lcResponseForm.alternateApplicant.line4,
      { readonly: true });
        this.patchFieldValueAndParameters(this.form.get('beneficiaryFourthAddress'), this.lcResponseForm.beneficiary.address.line4,
        { readonly: true });
      }
      this.UpdateEntityBeni();
      this.updateCountry();
    });
    this.form.get('applicantToggle')[this.params][this.rendered] = false;
    this.form.get('previous')[this.params][this.rendered] = false;
    this.form.get('next')[this.params][this.rendered] = false;
    this.form.setFormMode('view');
  }

  patchLayoutForReadOnlyMode() {
    if ( this.form.getFormMode() === 'view') {

      const controls = Object.keys(this.form.controls);
      let index: any;
      for (index = 0; index < controls.length; index++) {
        this.viewModeChange(this.form, controls[index]);
      }
    }
  }

  updateCountryValue() {
    if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND && this.country.length > 0) {
      let altApplicantcountry;
      if (this.commonService.checkPendingClientBankViewForAmendTnx()) {
        altApplicantcountry = this.stateService.getValueObject('applicantBeneficiaryDetails', 'altApplicantcountry', false);
      } else {
        altApplicantcountry = this.stateService.getValueObject('applicantBeneficiaryDetails', 'altApplicantcountry', this.isMasterRequired);
      }
      if (altApplicantcountry !== null && altApplicantcountry !== undefined) {
        const exists = this.country.filter(
          task => task.value.label === altApplicantcountry.value);
        if (exists.length > 0) {
        this.form.get('altApplicantcountry').setValue(this.country.filter(
            task => task.value.label === altApplicantcountry.value)[0].value);
        }
      }
      this.patchFieldParameters(this.form.get('altApplicantcountry'), { readonly: false });
    }
  }

  ngOnDestroy() {
    if (this.form.dirty && this.form.touched) {
      this.form.updateValueAndValidity();
    }
    if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND && this.screenMode === FccGlobalConstant.DRAFT_OPTION) {
      if (this.form.get('beneficiaryEntity')[this.params] && this.form.get('beneficiaryEntity')[this.params]['previousValue'] &&
        this.form.get('beneficiaryEntity')['value']) {
        if (this.form.get('beneficiaryEntity')['value']['name'] ===
          this.form.get('beneficiaryEntity')[this.params]['previousCompareValue']) {
          this.patchFieldParameters(this.form.get('beneficiaryEntity'), { infoIcon: false, groupLabel: true });
        }
      }
      if (this.form.get('beneficiarycountry')[this.params] && this.form.get('beneficiarycountry')[this.params]['previousValue'] &&
        this.form.get('beneficiarycountry')['value']) {
        if (this.form.get('beneficiarycountry')['value']['label'] ===
          this.form.get('beneficiarycountry')[this.params]['previousCompareValue']) {
          this.patchFieldParameters(this.form.get('beneficiarycountry'), { infoIcon: false, infolabel: '' });
        }
      }
    }
    this.stateService.setStateSection(FccGlobalConstant.APPLICANT_BENEFICIARY, this.form, this.isMasterRequired);
    if (this.form.get(FccGlobalConstant.SAVE_BENEFICIARY) !== null) {
      const togglevalue = this.form.get(FccGlobalConstant.SAVE_BENEFICIARY).value;
      if (togglevalue !== undefined && togglevalue === FccBusinessConstantsService.YES &&
        !this.form.get(FccGlobalConstant.BENE_ABBV_NAME).hasError('duplicateCounterpartyAbbvName')){
        if (!(this.tnxTypeCode === FccGlobalConstant.N002_AMEND) && this.screenMode === FccGlobalConstant.DRAFT_OPTION){
          this.commonService.saveBeneficiary(this.getCounterPartyObjectForAmend(this.form)).subscribe();
        }else{
        this.commonService.saveBeneficiary(this.getCounterPartyObject(this.form)).subscribe();
        }
      }

      this.corporateCommonService.getCounterparties(
        this.fccGlobalConstantService.getStaticDataLimit(), this.fccGlobalConstantService.counterparties)
      .subscribe(response => {
        if (response.status === this.responseStatusCode) {
          this.getBeneficiariesAsList(response.body);
        }
      });
     }


     if (this.form.get('beneficiaryEntity').value !== FccGlobalConstant.EMPTY_STRING) {
      const valObj = this.dropdownAPIService.getDropDownFilterValueObj(this.updatedBeneficiaries, 'beneficiaryEntity', this.form);
      if (valObj && valObj[`value`]) {
        this.form.get('beneficiaryId').setValue(valObj[`value`].id);
      } else {
        this.form.get('beneficiaryId').setValue("");
      }
    }
  }

  onClickApplicantToggle() {
    const togglevalue = this.form.get('applicantToggle').value;
    if(this.isStructuredAddressEnabled) {
      this.structuredAddressService.altApplicantToggle(this.form, FccGlobalConstant.ALT_APPLICANT_PREFIX,
        togglevalue, this.productCode, this.isLEIEnabled, this.LEIValidationRegex, this.mode);
    } else {
    const altApplFields = ['altApplicantName', 'altApplicantFirstAddress', 'altApplicantSecondAddress',
    'altApplicantThirdAddress', 'altApplicantcountry', 'altApplicantLEI'];
    const altApplFourthAddress = ['altApplicantFourthAddress'];
    this.form.get('altApplicantclubbedAddress')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    if (togglevalue === FccBusinessConstantsService.NO) {
      this.form.get('altApplicantHeader')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.form.get('altApplicantName')[this.params][this.rendered] = false;
      this.form.get('altApplicantFirstAddress')[this.params][this.rendered] = false;
      this.form.get('altApplicantSecondAddress')[this.params][this.rendered] = false;
      this.form.get('altApplicantThirdAddress')[this.params][this.rendered] = false;
      this.form.get('altApplicantFourthAddress')[this.params][this.rendered] = false;
      this.form.get('altApplicantcountry')[this.params][this.rendered] = false;
      this.form.get('altApplicantLEI')[this.params][this.rendered] = false;
      this.setMandatoryFields(this.form, altApplFields, false);
      this.setMandatoryFields(this.form, altApplFourthAddress, false);
      this.togglePreviewScreen(this.form, altApplFields, false);
      this.form.get('altApplicantName').clearValidators();
      this.form.get('altApplicantName').reset();
      this.form.get('altApplicantFirstAddress').clearValidators();
      this.form.get('altApplicantFirstAddress').reset();
      this.form.get('altApplicantSecondAddress').clearValidators();
      this.form.get('altApplicantSecondAddress').reset();
      this.form.get('altApplicantThirdAddress').clearValidators();
      this.form.get('altApplicantThirdAddress').reset();
      this.form.get('altApplicantcountry').clearValidators();
      this.form.get('altApplicantcountry').reset();
      this.form.get('altApplicantLEI').clearValidators();
      this.form.get('altApplicantLEI').reset();
      this.form.get('altApplicantFourthAddress').clearValidators();
      this.form.get('altApplicantFourthAddress').reset();
      this.form.get('altApplicantName').updateValueAndValidity();
      this.form.get('altApplicantFirstAddress').updateValueAndValidity();
      this.form.get('altApplicantSecondAddress').updateValueAndValidity();
      this.form.get('altApplicantThirdAddress').updateValueAndValidity();
      this.form.get('altApplicantcountry').updateValueAndValidity();
      this.form.get('altApplicantLEI').updateValueAndValidity();
      this.form.get('altApplicantFourthAddress').updateValueAndValidity();
      this.togglePreviewScreen(this.form, altApplFourthAddress, false);
      this.removeAmendIcon(this.form.get('altApplicantName'), this.form.controls);
    } else {
      this.form.get('altApplicantHeader')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
      this.form.get('altApplicantName')[this.params][this.rendered] = true;
      this.form.addFCCValidators('altApplicantName', Validators.compose([Validators.maxLength(this.appBenNameLength)]), 0);
      if (this.mode === FccBusinessConstantsService.SWIFT){
        this.form.addFCCValidators('altApplicantName', Validators.pattern(this.swiftXChar), 0);
        this.form.addFCCValidators('altApplicantFirstAddress', Validators.pattern(this.swiftXChar), 0);
        this.form.addFCCValidators('altApplicantSecondAddress', Validators.pattern(this.swiftXChar), 0);
        this.form.addFCCValidators('altApplicantThirdAddress', Validators.pattern(this.swiftXChar), 0);
        this.form.get('altApplicantName').updateValueAndValidity();
        this.form.get('altApplicantFirstAddress').updateValueAndValidity();
        this.form.get('altApplicantSecondAddress').updateValueAndValidity();
        this.form.get('altApplicantThirdAddress').updateValueAndValidity();
        this.form.get('altApplicantFourthAddress')[this.params][this.rendered] = false;
        this.form.get('altApplicantFourthAddress').clearValidators();
        this.form.get('altApplicantFourthAddress').updateValueAndValidity();
        this.togglePreviewScreen(this.form, altApplFourthAddress, false);
      }
      this.setMandatoryField(this.form, 'altApplicantName', true);
      this.form.get('altApplicantFirstAddress')[this.params][this.rendered] = true;
      this.form.get('altApplicantFirstAddress')[this.params][this.maxlength] = this.address1TradeLength;
      this.setMandatoryField(this.form, 'altApplicantFirstAddress', true);
      this.form.get('altApplicantSecondAddress')[this.params][this.rendered] = true;
      this.form.get('altApplicantSecondAddress')[this.params][this.maxlength] = this.address2TradeLength;
      this.form.get('altApplicantThirdAddress')[this.params][this.rendered] = true;
      this.form.get('altApplicantThirdAddress')[this.params][this.maxlength] = this.domTradeLength;
      if (this.mode !== FccBusinessConstantsService.SWIFT) {
        this.form.get('altApplicantFourthAddress')[this.params][this.rendered] = true;
        this.form.get('altApplicantFourthAddress')[this.params][this.maxlength] = this.address4TradeLength;
        this.form.addFCCValidators('', Validators.compose([Validators.pattern(this.appBenAddressRegex)]), 0);
        this.form.get('altApplicantFourthAddress').updateValueAndValidity();
        this.togglePreviewScreen(this.form, altApplFourthAddress, true);
      }
      this.form.get('altApplicantcountry')[this.params][this.rendered] = true;
      this.structuredAddressService.handleLEIField(this.form,
        FccGlobalConstant.ALT_APPLICANT_PREFIX, this.isLEIEnabled, this.LEIValidationRegex);
      this.togglePreviewScreen(this.form, altApplFields, true);
      this.setMandatoryField(this.form, 'altApplicantcountry', true);

    }
    this.removeMandatory(['altApplicantName', 'altApplicantFirstAddress', 'altApplicantcountry',
                              'altApplicantFullAddress', 'altApplicantcountry', 'altApplicantName']);
    }

  }

  onFocusApplicantSecondAddress() {
    const checknull = this.form.get('applicantFirstAddress').value;
    if (checknull === null || checknull === undefined || (checknull && checknull.length === 0 ) ) {
      this.form.get('applicantFirstAddress').setValue('');
      this.form.controls.applicantFirstAddress.markAsDirty();
    }
  }

  onBlurApplicantLEI() {
    this.structuredAddressService.transformLEICode(this.form, FccGlobalConstant.APPLICANT_PREFIX);
    this.structuredAddressService.setValidationsOnLEI(this.form, FccGlobalConstant.APPLICANT_PREFIX, this.LEIValidationRegex);
  }

  onBlurAltApplicantLEI() {
    this.structuredAddressService.transformLEICode(this.form, FccGlobalConstant.ALT_APPLICANT_PREFIX);
    this.structuredAddressService.setValidationsOnLEI(this.form, FccGlobalConstant.ALT_APPLICANT_PREFIX, this.LEIValidationRegex);
  }

  onBlurBeneficiaryLEI() {
    this.structuredAddressService.transformLEICode(this.form, FccGlobalConstant.BENEFICIARY_PREFIX);
    this.structuredAddressService.setValidationsOnLEI(this.form, FccGlobalConstant.BENEFICIARY_PREFIX, this.LEIValidationRegex);
  }

  onFocusAltApplicantSecondAddress() {
    const checknull = this.form.get('altApplicantFirstAddress').value;
    if (checknull === null || (checknull !== null && checknull.length === 0 )) {
      this.form.get('altApplicantFirstAddress').setValue('');
      this.form.controls.altApplicantFirstAddress.markAsDirty();
    }
  }

  onFocusBeneficiarySecondAddress() {
    const checknull = this.form.get('beneficiaryFirstAddress').value;
    if (checknull === null || (checknull !== null && checknull.length === 0 )) {
      this.form.get('beneficiaryFirstAddress').setValue('');
      this.form.controls.beneficiaryFirstAddress.markAsDirty();
    }
  }

  getUserEntities() {
    this.corporateCommonService.getValues(this.fccGlobalConstantService.corporateDetails).subscribe(response => {
      if (response.status === this.responseStatusCode) {
        this.corporateDetails = response.body;
      }
      // fetching corporate details before updating user entites;change done to set the LEI code
      this.updateUserEntities();
    });
    if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      this.handleBeneficiaryData();
    }
  }

  getBeneficiaries() {
    this.corporateCommonService.getCounterparties(
      this.fccGlobalConstantService.getStaticDataLimit(), this.fccGlobalConstantService.counterparties)
    .subscribe(response => {
      if (response.status === this.responseStatusCode) {
        this.getBeneficiariesAsList(response.body);
      }
      // this.getUserEntities();
      this.UpdateEntityBeni();
      if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
        this.handleBeneficiaryData();
    }
      this.updateBeneSaveToggleDisplay();
    });
  }

  getCountryDetail() {
    this.commonService.getCountries().subscribe(data => {
     this.updateCountries(data);
    });
  }

   onClickBeneficiaryEntity(event,benfiOption?) {
    if (event && event.value) {
      const party = this.counterpartyDetailsList.items.filter(party => party.name === event.value.name)[0];

      if(this.isStructuredAddressEnabled) {

        let addressJSON = undefined;
        const addressTypeCode = this.structuredAddressService.getAddressTypeCodeByConfig(this.commonService.addressType, false);

        if (addressTypeCode === FccGlobalConstant.POSTAL_ADDRESS_PA) {
          addressJSON = party[FccGlobalConstant.POSTAL_ADDRESS];
        } else if (addressTypeCode === FccGlobalConstant.SWIFT_ADDRESS_SA) {
          addressJSON = party[FccGlobalConstant.SWIFT_ADDRESS_LOWERCASE];
        }

        this.structuredAddressService.updateStructureFieldAddress(FccGlobalConstant.BENEFICIARY_PREFIX,
          this.form, addressJSON, addressTypeCode);

        } else {

        this.form
        .get('beneficiaryEntity')
        .setValue(event.value.name);
        this.form
          .get('beneficiaryFirstAddress')
          .setValue(event.value.swiftAddressLine1);
        this.form
          .get('beneficiarySecondAddress')
          .setValue(event.value.swiftAddressLine2);
        this.form
          .get('beneficiaryThirdAddress')
          .setValue(event.value.swiftAddressLine3);
        this.form
          .get('beneficiaryFourthAddress')
          .setValue(event.value.swiftAddressLine4);
          this.form.get('beneficiaryId').setValue(event.value.id);
      }

      if(event.value.leiCode) {
        this.form.get(FccGlobalConstant.BENEFICIARY_LEI)?.setValue(event.value.leiCode);
        this.structuredAddressService.setValidationsOnLEI(this.form, FccGlobalConstant.BENEFICIARY_PREFIX, this.LEIValidationRegex);
      }
      if (!event.value.country){
        this.form.get(FccGlobalConstant.BENEFICIARY_COUNTRY).setValue(null);
      } else {
        const exist = this.beneficiaryCountry.filter(task => task.value.shortName === event.value.country);
        if (exist !== null && exist.length > 0) {
          this.form.get(FccGlobalConstant.BENEFICIARY_COUNTRY).setValue(this.beneficiaryCountry.filter(
            task => task.value.shortName === event.value.country)[0].value);
        } else if (!this.form.get(FccGlobalConstant.BENEFICIARY_COUNTRY).value) {
          this.patchFieldValueAndParameters(
            this.form.get(FccGlobalConstant.BENEFICIARY_COUNTRY), { label: event.value.country, shortName: event.value.country }, {});
        }
      }
      this.handleLinkedLicense();
    }
    if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND && this.commonService.isEmptyValue(benfiOption)){
      this.addAmendLabel();
    }
    if (this.mode === FccBusinessConstantsService.SWIFT) {
      this.beneficiaryDropdownValValidation();
    }
  }
  beneficiaryDropdownValueValidation(){
    const beneEntity = this.form.get(FccGlobalConstant.BENEFICIARY_ENTITY)[FccGlobalConstant.VALUE];
    if (beneEntity === FccGlobalConstant.EMPTY_STRING || beneEntity === undefined || beneEntity === null){
      this.form.addFCCValidators(FccGlobalConstant.BENEFICIARY_ENTITY, Validators.compose([Validators.required]), 0);
      this.form.get(FccGlobalConstant.BENEFICIARY_ENTITY).updateValueAndValidity();
    }
  }
  beneficiaryDropdownValValidation(){
    let beneEntity;
    if (typeof(this.form.get('beneficiaryEntity').value) === 'object'){
       beneEntity = this.form.get('beneficiaryEntity')[FccGlobalConstant.VALUE][FccGlobalConstant.NAME];
    }
    else {
     beneEntity = this.form.get('beneficiaryEntity')[FccGlobalConstant.VALUE];
    }
    if (this.option !== FccGlobalConstant.TEMPLATE) {
      this.form.get('beneficiaryEntity').setErrors(null);
    }
    const beneNameReg = new RegExp(this.swiftXChar);
    if (this.option !== FccGlobalConstant.TEMPLATE)
    {
    if (this.mode === FccBusinessConstantsService.SWIFT)
    {
      if ((!beneNameReg.test(beneEntity)) && this.commonService.isnonEMptyString(beneEntity))
      {
        this.form.get('beneficiaryEntity')
        .setErrors({ pattern: { field: this.form.get('beneficiaryEntity')[this.params][FccGlobalConstant.LABEL] } });
      }
      if (beneEntity && beneEntity !== null && beneEntity !== ''
          && this.commonService.isnonEMptyString(this.form.get('beneficiaryEntity').value)
          && typeof(this.form.get('beneficiaryEntity').value) !== 'object'){
        this.form.addFCCValidators('beneficiaryEntity',
         Validators.compose([Validators.required , Validators.pattern(this.swiftXChar)]), 0);
      }
  }
   else if (this.mode !== FccBusinessConstantsService.SWIFT && this.option !== FccGlobalConstant.TEMPLATE)
   {
    this.form.addFCCValidators('beneficiaryEntity', Validators.compose([Validators.required]), 0);
  }
  }
  }



  beneficiaryInputValValidation() {
    let beneEntity;
    if (this.form.get('beneficiaryEntity') && this.form.get('beneficiaryEntity').value &&
      typeof(this.form.get('beneficiaryEntity').value) === 'object'){
      beneEntity = this.form.get('beneficiaryEntity')[FccGlobalConstant.VALUE][FccGlobalConstant.NAME];
    }
    else {
      beneEntity = this.form.get('beneficiaryEntity')[FccGlobalConstant.VALUE];
    }
    if (this.option !== FccGlobalConstant.TEMPLATE && this.commonService.isnonEMptyString(this.form.get('beneficiaryEntity').value)) {
      this.form.get('beneficiaryEntity').setErrors(null);
    }

    const beneNameReg = new RegExp(this.swiftXChar);
    if (this.option !== FccGlobalConstant.TEMPLATE) {
    if (this.mode === FccBusinessConstantsService.SWIFT)
    {
      if ((!beneNameReg.test(beneEntity)) && this.commonService.isnonEMptyString(beneEntity))
      {
        this.form.get('beneficiaryEntity')
        .setErrors({ pattern: { field: this.form.get('beneficiaryEntity')[this.params][FccGlobalConstant.LABEL] } });
      }
      if (beneEntity && beneEntity !== null && beneEntity !== ''
          && this.commonService.isnonEMptyString(this.form.get('beneficiaryEntity').value)
          && typeof (this.form.get('beneficiaryEntity').value) !== 'object') {
        this.form.addFCCValidators('beneficiaryEntity',
          Validators.compose([Validators.required, Validators.pattern(this.swiftXChar)]), 0);
        this.form.get('beneficiaryEntity').updateValueAndValidity();
        }


    }
  }
   // eslint-disable-next-line no-dupe-else-if
   else if (this.mode !== FccBusinessConstantsService.SWIFT && this.option !== FccGlobalConstant.TEMPLATE)
   {
    this.form.addFCCValidators('beneficiaryEntity', Validators.compose([Validators.required]), 0);
    this.form.get('beneficiaryEntity').updateValueAndValidity();
  }
  }


  addAmendLabel() {
    if(this.isStructuredAddressEnabled) {
      this.structuredAddressService.addAmendLabel(this.form, FccGlobalConstant.BENEFICIARY_PREFIX, FccGlobalConstant.BENEFICIARY_HEADER);
    } else {
      this.addAmendLabelOnBeneficiary(this.form.get(FccGlobalConstant.BENEFICIARY_ADDRESS_1));
      this.addAmendLabelOnBeneficiary(this.form.get(FccGlobalConstant.BENEFICIARY_ADDRESS_2));
      this.addAmendLabelOnBeneficiary(this.form.get(FccGlobalConstant.BENEFICIARY_ADDRESS_3));
      this.addAmendLabelOnBeneficiary(this.form.get(FccGlobalConstant.BENEFICIARY_ADDRESS_4));
      this.addAmendLabelOnBeneficiary(this.form.get(FccGlobalConstant.BENEFICIARY_COUNTRY));
    }
  }

  addAmendLabelOnBeneficiary(control: any) {
    const header = this.form.get(FccGlobalConstant.BENEFICIARY_HEADER);
    this.groupAmendLabel(control, control.value, this.form, header);
    if (this.commonService.isNonEmptyValue(control.params.previousCompareValue)
        && control.params.previousCompareValue === FccGlobalConstant.EMPTY_STRING &&
        control.value !== control.params.previousCompareValue)
     {
       this.patchFieldParameters(control, { infoIcon: true, groupLabel: true });
       this.patchFieldParameters(header, { infoIcon: true, infolabel: FccGlobalConstant.AMENDED });
     }
    else if (this.form.get('beneficiarycountry')[this.params] && this.form.get('beneficiarycountry')[this.params]['previousValue'] &&
     this.form.get('beneficiarycountry')['value']) {
     if (this.form.get('beneficiarycountry')['value']['label'] ===
       this.form.get('beneficiarycountry')[this.params]['previousCompareValue']) {
       this.patchFieldParameters(this.form.get('beneficiarycountry'), { infoIcon: false, infolabel: '' });
     }
   }
  }

  removeAmendLabel(control){
    this.patchFieldParameters(control, { infoIcon: false, isAmendedLabel: false, });
  }

   onKeyupBeneficiaryEntity(event) {
    const keycodeIs = event.which || event.keyCode;
    if (keycodeIs === this.lcConstant.thirtyEight || keycodeIs === this.lcConstant.forty) {
      this.onClickBeneficiaryEntityForAccessibility(this.form.get('beneficiaryEntity').value);
    }
  }

  onClickBeneficiaryEntityForAccessibility(value) {
    if (value) {
      this.form
        .get('beneficiaryFirstAddress')
        .setValue(value.swiftAddressLine1);
      this.form
        .get('beneficiarySecondAddress')
        .setValue(value.swiftAddressLine2);
      this.form
        .get('beneficiaryThirdAddress')
        .setValue(value.swiftAddressLine3);
      this.form
        .get('beneficiaryFourthAddress')
        .setValue(value.swiftAddressLine4);
      this.patchFieldValueAndParameters(
        this.form.get('beneficiarycountry'), { label: value.country, shortName: value.country }, {});
      this.handleLinkedLicense();
    }
     }

  onClickApplicantEntity() {
    const entity = this.form.get(FccGlobalConstant.APPLICANT_ENTITY).value;
    if(this.screenMode === FccGlobalConstant.INITIATE || this.screenMode === FccGlobalConstant.DRAFT_OPTION){
    this.stateService.getSectionData(FccGlobalConstant.BANK_DETAILS).controls['issuingBank'].get('issuerReferenceList').setValue('');
    }
    if (entity) {
      this.multiBankService.setCurrentEntity(entity.shortName);
      this.multiBankService.clearIssueRef();
      // sync with task entity TODO: revisit
      this.taskService.setTaskEntity(entity);
      this.patchFieldValueAndParameters(this.form.get('applicantName'), entity.name, {});
      this.form.get('applicantName').markAsTouched();
      this.entities.forEach(value => {
        if (entity.shortName === value.value.shortName) {
          const address = this.multiBankService.getAddress(value.value.shortName);
          if (this.isStructuredAddressEnabled) {
            this.structuredAddressService.updateStructureFieldAddress(FccGlobalConstant.APPLICANT_PREFIX,
              this.form, address[this.address],
              this.structuredAddressService.getAddressTypeCodeByConfig(address[FccGlobalConstant.ADDRESS_TYPE], true));
          } else {
            this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_1),
              address[this.address][this.addressLine1], {});
            this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_2),
              address[this.address][this.addressLine2], {});
            this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_3),
              address[this.address][this.addressLine3], {});
            if(this.mode !== FccBusinessConstantsService.SWIFT) {
            this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_4),
              address[this.address][this.addressLine4], {});
            }
            else {
              this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_4).setValue(null);
            }
          }
          if (this.commonService.isNonEmptyField(FccGlobalConstant.APPLICANT_LEI, this.form)){
            this.form.get(FccGlobalConstant.APPLICANT_LEI).setValue(this.corporateDetails?.leiCode);
            this.structuredAddressService.setValidationsOnLEI(this.form, FccGlobalConstant.APPLICANT_PREFIX, this.LEIValidationRegex);
          }
          if (this.form.get('applicantcountry') && this.form.get('applicantcountry')[this.params][this.rendered] === false) {
            this.form.get('applicantcountry').setValue(null);
          }
          else {
          if (this.commonService.isNonEmptyField('applicantcountry', this.form)){
            this.form.get('applicantcountry')?.setValue( this.country.filter(
              task => task.value.label === address[this.address][this.countryLabel])[0]?.value);
          }
        }
        }

      });
      this.setBeneficiaryNull();
      this.patchFieldParameters(this.form.get('beneficiaryEntity'), { options: this.updateBeneficiaries() });
      this.form.get('beneficiaryEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] =
      FccGlobalConstant.APPLICANT_BENE_STYLE_CLASS;
      this.form.updateValueAndValidity();

      if (this.updatedBeneficiaries.length === 1) {
        this.patchFieldParameters(this.form.get('beneficiaryEntity'), { readonly: true });
        //this.onClickBeneficiaryEntity(this.updatedBeneficiaries[0]);
        this.form.get('beneficiaryEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] =
        FccGlobalConstant.SINGLE_BENE_STYLE_CLASS;
        this.form.get('beneficiaryEntity').updateValueAndValidity();
        this.form.updateValueAndValidity();
      } else {
        this.patchFieldParameters(this.form.get('beneficiaryEntity'), { readonly: false });
        this.patchFieldParameters(this.form.get('beneficiaryEntity'), { autoDisplayFirst: false });
        this.form.get('beneficiaryEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] =
        FccGlobalConstant.APPLICANT_BENE_STYLE_CLASS;

      }
      this.multiBankService.updateRefonEntityChangeSub.next(true);
    }

    this.handleLinkedLicense();
  }

  onClickApplicantEntityForAccessibility(values) {
    if(this.screenMode === FccGlobalConstant.INITIATE){
      this.stateService.getSectionData(FccGlobalConstant.BANK_DETAILS).controls['issuingBank'].get('issuerReferenceList').setValue('');
      }
    if (values) {
      this.multiBankService.setCurrentEntity(values.shortName);
      this.patchFieldValueAndParameters(this.form.get('applicantName'), values.name, {});
      this.entities.forEach(value => {
        if (value.value.shortName === values.shortName) {
          const address = this.multiBankService.getAddress(value.value.shortName);
          this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_1),
            address[this.address][this.addressLine1], {});
          this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_2),
            address[this.address][this.addressLine2], {});
          this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_3),
            address[this.address][this.addressLine3], {});
          this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_4),
            address[this.address][this.addressLine4], {});
        }
      });
      this.setBeneficiaryNull();
      this.patchFieldParameters(this.form.get('beneficiaryEntity'), { options: this.updateBeneficiaries() });
      this.form.get('beneficiaryEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] =
      FccGlobalConstant.APPLICANT_BENE_STYLE_CLASS;

      if (this.updatedBeneficiaries.length === 1) {
        this.patchFieldParameters(this.form.get('beneficiaryEntity'), { readonly: true });
        this.form.get('beneficiaryEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] =
        FccGlobalConstant.SINGLE_BENE_STYLE_CLASS;
        this.onClickBeneficiaryEntity(this.updatedBeneficiaries[0]);
      } else {
        this.patchFieldParameters(this.form.get('beneficiaryEntity'), { readonly: false });
        this.patchFieldParameters(this.form.get('beneficiaryEntity'), { autoDisplayFirst: false });
        this.form.get('beneficiaryEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] =
        FccGlobalConstant.APPLICANT_BENE_STYLE_CLASS;

      }
    }
    this.handleLinkedLicense();
  }

  setBeneficiaryNull()
  {
    let setEntityToNull = true;
      if (this.form.get(FccGlobalConstant.BENEFICIARY_ENTITY) && this.form.get(FccGlobalConstant.BENEFICIARY_ENTITY).value &&
        this.form.get(FccGlobalConstant.APPLICANT_NAME) && this.form.get(FccGlobalConstant.APPLICANT_NAME).value
        && this.beneficiaries && this.beneficiaries.length > 0) {
        const selectedbeneEntity = this.beneficiaries
          .filter(rec => rec.label === this.form.get(FccGlobalConstant.BENEFICIARY_ENTITY).value)[0].value.entity;
        if (selectedbeneEntity === '&#x2a;' || selectedbeneEntity === this.form.get(FccGlobalConstant.APPLICANT_NAME).value) {
          setEntityToNull = false;
        }
      }
      if (setEntityToNull) {
        this.form.get(FccGlobalConstant.BENEFICIARY_ADDRESS_1).setValue('');
        this.form.get(FccGlobalConstant.BENEFICIARY_ADDRESS_2).setValue('');
        this.form.get(FccGlobalConstant.BENEFICIARY_ADDRESS_3).setValue('');
        this.form.get(FccGlobalConstant.BENEFICIARY_ADDRESS_4).setValue('');
        this.form.get(FccGlobalConstant.BENEFICIARY_COUNTRY).setValue('');
        this.form.get(FccGlobalConstant.BENEFICIARY_ENTITY).setValue('');
      }
  }

  onKeyupApplicantEntity(event) {
    const keycodeIs = event.which || event.keyCode;
    if (keycodeIs === this.lcConstant.thirtyEight || keycodeIs === this.lcConstant.forty) {
      this.onClickApplicantEntityForAccessibility(this.form.get('applicantEntity').value);
    }
  }

  onClickBeneficiaryName(event) {
    if (this.lcMode === FccBusinessConstantsService.SWIFT) {
    this.form
      .get('beneficiaryFirstAddress')
      .setValue(event.value.swiftAddressLine1);
    this.form
      .get('beneficiarySecondAddress')
      .setValue(event.value.swiftAddressLine2);
    this.form
      .get('beneficiaryThirdAddress')
      .setValue(event.value.swiftAddressLine3);
    this.form.get('beneficiarycountry').setValue({ label: event.value.country, shortName: event.value.country });
    } else if (this.lcMode === FccBusinessConstantsService.COURIER || this.lcMode === FccBusinessConstantsService.TELEX) {
      this.form.get('beneficiarycountry').setValue({ label: event.value.country, shortName: event.value.country });
      this.form.get('beneficiaryFullAddress').setValue(event.value.swiftAddressLine1 + ' ' + event.value.swiftAddressLine2 + ' '
      + event.value.swiftAddressLine3);
    }
  }

  onFocusYesButton() {
    this.stateService.getSectionData('licenseDetails').get('license')[FccGlobalConstant.PARAMS].data = null;
    this.stateService.getSectionData('licenseDetails').get('license')[FccGlobalConstant.PARAMS].sessionCols = null;
    this.stateService.getSectionData('licenseDetails').get('license')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    this.stateService.getSectionData('licenseDetails').get('linkedLicenses').setValue(null) ;
    this.searchLayoutService.searchLayoutDataSubject.unsubscribe();
    this.searchLayoutService.searchLayoutDataSubject = new BehaviorSubject(null);
  }

  handleLinkedLicense() {
    if (( this.licenseData && this.licenseData.length > 0) || ( this.sessionCols && this.sessionCols.length > 0) ||
    (this.licenseValue && this.licenseValue > 0)) {
      const headerField = `${this.translateService.instant('deleteLinkedLicense')}`;
      const obj = {};
      const dir = localStorage.getItem('langDir');
      const dialogRef = this.dialogService.open(ConfirmationDialogComponent, {
        data: obj,
        header: headerField,
        width: '35em',
        styleClass: 'fileUploadClass',
        style: { direction: dir }
      });
      dialogRef.onClose.subscribe((result: any) => {
        if (result.toLowerCase() === 'yes') {
          this.onFocusYesButton();
        }
      });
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
      const beneCountry: { label: string; value: any } = {
        label: value.alpha2code + '-' + value.name,
        value: {
          label: value.alpha2code,
          shortName: value.alpha2code,
          name: value.name
        }
      };
      this.beneficiaryCountry.push(beneCountry);
    });
    this.updateCountry();
    this.updateCountryValue();

  }
  updateCountry() {
    if (this.lcResponseForm.alternateApplicant !== undefined && this.context === 'readonly') {
      this.form.get('altApplicantcountry').setValue( this.country.filter(
      task => task.value.label === this.lcResponseForm.alternateApplicant.country)[0].value);
      this.patchFieldParameters(this.form.get('altApplicantcountry') , { readonly: true });
      this.form.get('beneficiarycountry').setValue( this.beneficiaryCountry.filter(
        task => task.value.label === this.lcResponseForm.beneficiary.country)[0].value);
      this.patchFieldParameters(this.form.get('beneficiarycountry') , { readonly: true });
    }
    if (this.form.get('applicantcountry') && this.form.get('applicantcountry').value) {
      const applicantcountry = this.productStateService.
      getValue(FccGlobalConstant.APPLICANT_BENEFICIARY, 'applicantcountry', this.isMasterRequired);
      const applicantcountryLabel = this.country.filter( task => task.value.label === applicantcountry);
      const applicantcountryName = this.country.filter( task => task.value.name === applicantcountry);
      if (applicantcountryLabel !== undefined && applicantcountryLabel !== null && applicantcountryLabel.length > 0) {
        this.form.get('applicantcountry').setValue(applicantcountryLabel[0].value);
      } else if (applicantcountryName !== undefined && applicantcountryName !== null && applicantcountryName.length > 0) {
        this.form.get('applicantcountry').setValue(applicantcountryName[0].value);
      }
    }
    if (this.form.get('altApplicantcountry') && this.form.get('altApplicantcountry').value
        && this.context !== 'readonly') {
        const altApplicantCountry = this.stateService.
        getValue(FccGlobalConstant.APPLICANT_BENEFICIARY, 'altApplicantcountry', this.isMasterRequired);
        const altApplicantCountryLabel = this.country.filter( task => task.value.label === altApplicantCountry);
        const altApplicantCountryName = this.country.filter( task => task.value.name === altApplicantCountry);
        if (altApplicantCountryLabel !== undefined && altApplicantCountryLabel !== null && altApplicantCountryLabel.length > 0) {
          this.form.get('altApplicantcountry').setValue(altApplicantCountryLabel[0].value);
        } else if (altApplicantCountryName !== undefined && altApplicantCountryName !== null && altApplicantCountryName.length > 0) {
          this.form.get('altApplicantcountry').setValue(altApplicantCountryName[0].value);
        }
    }
    if (this.form.get('beneficiarycountry') && this.form.get('beneficiarycountry').value
        && this.context !== 'readonly') {
        const beneficiarycountry = this.stateService.
        getValue(FccGlobalConstant.APPLICANT_BENEFICIARY, 'beneficiarycountry', this.isMasterRequired);
        const beneficiarycountryLabel = this.country.filter( task => task.value.label === beneficiarycountry);
        const beneficiarycountryName = this.country.filter( task => task.value.name === beneficiarycountry);
        if (beneficiarycountryLabel !== undefined && beneficiarycountryLabel !== null && beneficiarycountryLabel.length > 0) {
          this.form.get('beneficiarycountry').setValue(beneficiarycountryLabel[0].value);
        } else if (beneficiarycountryName !== undefined && beneficiarycountryName !== null && beneficiarycountryName.length > 0) {
          this.form.get('beneficiarycountry').setValue(beneficiarycountryName[0].value);
        }
    }
  }

  updateUserEntities() {
    this.multiBankService.getEntityList().forEach(entity => {
      this.entities.push(entity);
    });
    this.form.get('beneficiaryEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] =
    FccGlobalConstant.APPLICANT_BENE_STYLE_CLASS;
    const valObj = this.dropdownAPIService.getDropDownFilterValueObj(this.entities, 'applicantEntity', this.form);
    if (valObj && valObj[this.VALUE] && !this.taskService.getTaskEntity()) {
      this.form.get('applicantEntity').patchValue(valObj[this.VALUE]);
      this.multiBankService.setCurrentEntity(valObj[this.VALUE].shortName);
    } else if (this.taskService.getTaskEntity()){
      this.form.get('applicantEntity').patchValue(this.taskService.getTaskEntity());
      if (this.commonService.isNonEmptyField(FccGlobalConstant.APPLICANT_NAME, this.form) &&
      this.commonService.isEmptyValue(this.form.get(FccGlobalConstant.APPLICANT_NAME).value))
      {
        this.form.get('applicantName').setValue(this.taskService.getTaskEntity().name);
      }
    }

    if (this.entities.length === 0) {
      this.form.get('applicantName')[this.params].layoutClass = FccGlobalConstant.LAYOUT_LEFTWRAPPER;
      this.form.get('applicantFirstAddress')[this.params].layoutClass = FccGlobalConstant.LAYOUT_RIGHTWRAPPER;
      if (this.form.get('applicantSecondAddress')) {
          this.form.get('applicantSecondAddress')[this.params].layoutClass = FccGlobalConstant.LAYOUT_LEFTWRAPPER;
      }
      this.form.get('applicantThirdAddress')[this.params].layoutClass = FccGlobalConstant.LAYOUT_RIGHTWRAPPER;
      if (this.form.get('applicantEntity')) {
        this.form.get('applicantEntity')[this.params][this.rendered] = false;
        this.setMandatoryField(this.form, 'applicantEntity', false);
        this.form.get('applicantEntity').clearValidators();
        this.form.get('applicantEntity').updateValueAndValidity();
      }
      if (this.commonService.isNonEmptyField(FccGlobalConstant.APPLICANT_NAME, this.form) &&
       (this.form.get(FccGlobalConstant.APPLICANT_NAME).value === undefined ||
        this.form.get(FccGlobalConstant.APPLICANT_NAME).value === null ||
        this.form.get(FccGlobalConstant.APPLICANT_NAME).value === FccGlobalConstant.EMPTY_STRING)) {

          if(this.corporateDetails && this.corporateDetails !== null) {
            if (this.commonService.isNonEmptyField(FccGlobalConstant.APPLICANT_NAME, this.form) &&
              this.commonService.isEmptyValue(this.form.get(FccGlobalConstant.APPLICANT_NAME).value)){
                this.form.get(FccGlobalConstant.APPLICANT_NAME).setValue(this.corporateDetails.name);
            }
            if (this.commonService.addressType && this.commonService.addressType === FccGlobalConstant.POSTAL_ADDRESS_PA) {
              this.entityAddressType = FccGlobalConstant.POSTAL_ADDRESS;
            } else {
              this.entityAddressType = FccGlobalConstant.SWIFT_ADDRESS;
            }

            if (this.corporateDetails[this.entityAddressType]) {
              if(this.isStructuredAddressEnabled) {

                const selectedddressTypeCode = this.structuredAddressService
                        .getAddressTypeCodeByConfig(this.commonService.addressType, false);

                if(selectedddressTypeCode === FccGlobalConstant.POSTAL_ADDRESS_PA) {
                  this.entityAddressType = FccGlobalConstant.POSTAL_ADDRESS;
                } else if(selectedddressTypeCode === FccGlobalConstant.SWIFT_ADDRESS_SA) {
                    this.entityAddressType = FccGlobalConstant.SWIFT_ADDRESS;
                }
                else{
                  this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_1).setValue(this.corporateDetails[this.entityAddressType].line2);
                }

                if(!this.structuredAddressService.isSNAFieldsHasValue(this.form, FccGlobalConstant.APPLICANT_PREFIX)) {
                  this.structuredAddressService.updateStructureFieldAddress(FccGlobalConstant.APPLICANT_PREFIX,
                    this.form, this.corporateDetails[this.entityAddressType], selectedddressTypeCode);
                  this.form.get(FccGlobalConstant.APPLICANT_LEI).setValue(null);
                }
              } else {
                if (!this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_1).value) {
                  if(this.commonService.decodeHtml(this.corporateDetails[this.entityAddressType].line1) !== "undefined"){
                  this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_1)
                  .setValue(this.commonService.decodeHtml(this.corporateDetails[this.entityAddressType].line1));
                  }
                }

                if (!this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_2).value) {
                  if(this.commonService.decodeHtml(this.corporateDetails[this.entityAddressType].line2) !== "undefined"){
                  this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_2)
                  .setValue(this.commonService.decodeHtml(this.corporateDetails[this.entityAddressType].line2));
                  }
                }
                if (!this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_3).value) {
                  if(this.commonService.decodeHtml(this.corporateDetails[this.entityAddressType].line3) !== "undefined"){
                  this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_3)
                  .setValue(this.commonService.decodeHtml(this.corporateDetails[this.entityAddressType].line3));
                  }

                }
              }
              this.form.get(FccGlobalConstant.APPLICANT_COUNTRY).setValue(this.country.filter(
                task => task.value.label === this.corporateDetails?.country)?.[0].value);
              if (this.commonService.isNonEmptyField(FccGlobalConstant.APPLICANT_LEI, this.form)){
                if (this.form.get(FccGlobalConstant.APPLICANT_LEI).value === undefined ||
                  this.form.get(FccGlobalConstant.APPLICANT_LEI).value === null) {
                  if(this.corporateDetails?.leiCode !== "undefined"){
                    this.form.get(FccGlobalConstant.APPLICANT_LEI)
                    .setValue(this.corporateDetails?.leiCode);
                  this.structuredAddressService.setValidationsOnLEI(this.form, FccGlobalConstant.APPLICANT_PREFIX, this.LEIValidationRegex);
                  }
                }
              }
          }
        }
      }
      this.patchFieldParameters(this.form.get('beneficiaryEntity'), { options: this.updateBeneficiaries() });

    } else if (this.entities.length === 1) {
      this.form.get('applicantEntity')[this.params][FccGlobalConstant.REQUIRED] = true;
      this.form.get('applicantEntity')[this.params][FccGlobalConstant.RENDERED] = true;
      this.form.get('applicantEntity').setValue({ label: this.entities[0].value.label, name: this.entities[0].value.name,
         shortName: this.entities[0].value.shortName });
      this.form.get('applicantEntity')[this.params][this.readonly] = true;
      this.multiBankService.setCurrentEntity(this.entities[0].value.shortName);
      if (this.commonService.isNonEmptyField(FccGlobalConstant.APPLICANT_NAME, this.form) &&
      this.commonService.isEmptyValue(this.form.get(FccGlobalConstant.APPLICANT_NAME).value)){
        this.form.get('applicantName').setValue(this.entities[0].value.name);
      }
      this.form.get('applicantName')[this.params].layoutClass = FccGlobalConstant.LAYOUT_RIGHTWRAPPER;
      this.form.get('applicantFirstAddress')[this.params].layoutClass = FccGlobalConstant.LAYOUT_LEFTWRAPPER;
      if (this.form.get('applicantSecondAddress')) {
        this.form.get('applicantSecondAddress')[this.params].layoutClass = FccGlobalConstant.LAYOUT_RIGHTWRAPPER;
      }
      if(this.form.get('applicantThirdAddress') && this.form.get('applicantThirdAddress')[this.params]) {
      this.form.get('applicantThirdAddress')[this.params].layoutClass = FccGlobalConstant.LAYOUT_LEFTWRAPPER;
      this.patchFieldParameters(this.form.get('beneficiaryEntity'), { options: this.updateBeneficiaries() });
      }

      if (this.updatedBeneficiaries.length === 1 && !this.benePreviousValue && !this.form.get('beneficiaryEntity').value) {
        this.patchFieldParameters(this.form.get('beneficiaryEntity'), { autoDisplayFirst : true });
        this.patchFieldParameters(this.form.get('beneficiaryEntity'), { readonly: true });
        this.form.get('beneficiaryEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] =
        FccGlobalConstant.SINGLE_BENE_STYLE_CLASS;
        // this.onClickBeneficiaryEntity(this.updatedBeneficiaries[0]);
        this.form.get('beneficiaryEntity').updateValueAndValidity();
      } else {
        this.patchFieldParameters(this.form.get('beneficiaryEntity'), { readonly: false });
        this.patchFieldParameters(this.form.get('beneficiaryEntity'), { autoDisplayFirst : false });
        this.form.get('beneficiaryEntity')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] =
        FccGlobalConstant.APPLICANT_BENE_STYLE_CLASS;
        this.form.get('beneficiaryEntity').updateValueAndValidity();
      }

      const address = this.multiBankService.getAddress(this.entities[0].value.shortName);
      if(this.isStructuredAddressEnabled) {

        if(!this.structuredAddressService.isSNAFieldsHasValue(this.form, FccGlobalConstant.APPLICANT_PREFIX)) {
          this.structuredAddressService.updateStructureFieldAddress(FccGlobalConstant.APPLICANT_PREFIX,
            this.form, address[this.address],
            this.structuredAddressService.getAddressTypeCodeByConfig(address[FccGlobalConstant.ADDRESS_TYPE], true));
            this.form.get(FccGlobalConstant.APPLICANT_LEI).setValue(null);
        }
      } else {
        if (!this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_1).value) {
          this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_1),
          address[this.address][this.addressLine1], {});
         }
        if (this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_2) && !this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_2).value) {
          this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_2),
          address[this.address][this.addressLine2], {});
        }
        if ((this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_3)) && !this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_3).value) {
          this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_3),
          address[this.address][this.addressLine3], {});
        }
        if ((this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_4)) && !this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_4).value) {
          this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_4),
          address[this.address][this.addressLine4], {});
        }
      }
      if(this.form.get('applicantcountry')) {
        this.form.get('applicantcountry').setValue( this.country.filter(
          task => task.value.label === address[this.address][this.countryLabel])[0]?.value);
      }
      if (this.commonService.isNonEmptyField(FccGlobalConstant.APPLICANT_LEI, this.form)){
        if (this.form.get(FccGlobalConstant.APPLICANT_LEI).value === undefined ||
        this.form.get(FccGlobalConstant.APPLICANT_LEI).value === null) {
          if(this.corporateDetails?.leiCode !== "undefined"){
          this.form.get(FccGlobalConstant.APPLICANT_LEI)
          .setValue(this.corporateDetails?.leiCode);
          this.structuredAddressService.setValidationsOnLEI(this.form, FccGlobalConstant.APPLICANT_PREFIX, this.LEIValidationRegex);
          }
        }
      }
    } else if (this.entities.length > 1) {
      this.form.get('applicantEntity')[this.params][FccGlobalConstant.REQUIRED] = true;
      this.form.get('applicantEntity')[this.params][FccGlobalConstant.RENDERED] = true;
      this.patchFieldParameters(this.form.get('beneficiaryEntity'), { options: [] });
      this.form.get('applicantName')[this.params].layoutClass = FccGlobalConstant.LAYOUT_RIGHTWRAPPER;
      if(this.form.get('applicantFirstAddress')){
        this.form.get('applicantFirstAddress')[this.params].layoutClass = FccGlobalConstant.LAYOUT_LEFTWRAPPER;
      }
      if (this.form.get('applicantSecondAddress')) {
          this.form.get('applicantSecondAddress')[this.params].layoutClass = FccGlobalConstant.LAYOUT_RIGHTWRAPPER;
      }
      if(this.form.get('applicantThirdAddress')){
        this.form.get('applicantThirdAddress')[this.params].layoutClass = FccGlobalConstant.LAYOUT_LEFTWRAPPER;
      }
    }

    if (this.form.get(FccGlobalConstant.BENEFICIARY_ENTITY).value !== undefined &&
    this.form.get(FccGlobalConstant.BENEFICIARY_ENTITY).value !== FccGlobalConstant.EMPTY_STRING) {
      this.benePreviousValue = this.form.get(FccGlobalConstant.BENEFICIARY_ENTITY).value;
    }

    this.patchFieldParameters(this.form.get('beneficiaryEntity'), { options: this.updateBeneficiaries() });
    this.UpdateEntityBeni();
    this.updateBeneSaveToggleDisplay();
    this.removeMandatory(['applicantEntity']);
  }

  UpdateEntityBeni() {
    if (this.lcResponseForm.applicant && this.lcResponseForm.applicant.entityShortName !== undefined && this.context === 'readonly') {
      this.form.get('applicantEntity').setValue( this.entities.filter(
      task => task.label === this.lcResponseForm.applicant.entityShortName)[0].value);
      this.patchFieldParameters(this.form.get('applicantEntity'), { readonly: true });
      this.form.get('beneficiaryEntity').setValue( this.updatedBeneficiaries.filter(
        task => task.value.label === this.lcResponseForm.beneficiary.name)[0].value);
      this.patchFieldParameters(this.form.get('beneficiaryEntity'), { readonly: true });
    }
    if (this.form.get(FccGlobalConstant.APPLICANT_ENTITY) && this.form.get(FccGlobalConstant.APPLICANT_ENTITY).value
    && this.context !== 'readonly') {
      const applicantEntity = this.stateService.getValue(FccGlobalConstant.APPLICANT_BENEFICIARY,
          FccGlobalConstant.APPLICANT_ENTITY, false);
      if (applicantEntity ) {
        const exist = this.entities.filter( task => task.value.label === applicantEntity);
        if (exist.length > 0) {
        this.form.get(FccGlobalConstant.APPLICANT_ENTITY).setValue( this.entities.filter(
          task => task.value.label === applicantEntity)[0].value);
        }
      }
    }
    if (this.form.get(FccGlobalConstant.BENEFICIARY_ENTITY) && this.form.get(FccGlobalConstant.BENEFICIARY_ENTITY).value
        && this.context !== 'readonly') {
      const beneficiaryEntity = this.stateService.getValue(FccGlobalConstant.APPLICANT_BENEFICIARY, 'beneficiaryEntity', false);
      if (beneficiaryEntity ) {
        const beneficiaryNameLabel = this.updatedBeneficiaries.filter( task => task.value.label === beneficiaryEntity);
        const beneficiaryName = this.updatedBeneficiaries.filter( task => task.value.name === beneficiaryEntity);
        if (beneficiaryNameLabel !== undefined && beneficiaryNameLabel !== null && beneficiaryNameLabel.length > 0) {
          this.form.get(FccGlobalConstant.BENEFICIARY_ENTITY).setValue(beneficiaryNameLabel[0].value);
        } else if (beneficiaryName !== undefined && beneficiaryName !== null && beneficiaryName.length > 0) {
          this.form.get(FccGlobalConstant.BENEFICIARY_ENTITY).setValue(beneficiaryName[0].value);
        }
      }
    }
    else if (this.benePreviousValue !== undefined && this.benePreviousValue !== null) {
      this.form.get(FccGlobalConstant.BENEFICIARY_ENTITY).setValue(this.benePreviousValue);
    }

    if(this.commonService.isEmptyValue(this.form.get('beneficiaryEntity').value) &&
    this.tnxTypeCode === FccGlobalConstant.N002_AMEND){
      const beneficearyEntityStateValue = this.stateService.getSectionData(FccGlobalConstant.APPLICANT_BENEFICIARY,
        FccGlobalConstant.BENEFICIARIES_NAME,false)?.value?.applicantName;
        if(this.commonService.isNonEmptyValue(beneficearyEntityStateValue)){
            const benfEntityValue = this.updatedBeneficiaries.filter(
            task => task.value.name === beneficearyEntityStateValue);
            this.benePreviousValue = benfEntityValue;
            this.patchFieldValueAndParameters(this.form.get('beneficiaryEntity'), benfEntityValue,
            { readonly: false });
            this.patchFieldParameters(this.form.get('beneficiaryEntity'), { infoIcon: false, groupLabel: false });
            this.patchFieldParameters(this.form.get('beneficiaryEntity'), { isAmendedLabel: false, infoIcon: false });
            this.form.get('beneficiaryEntity')['params']['notAmended'] = true;
            this.onClickBeneficiaryEntity(this.form.get('beneficiaryEntity').value[0],true);
        }
    }

    // validate beneficaryEntity once value is set
    this.beneficiaryInputValValidation();
  }

  getBeneficiariesAsList(body: any) {
    this.counterpartyDetailsList = body;
    if (this.commonService.addressType && this.commonService.addressType === FccGlobalConstant.POSTAL_ADDRESS_PA) {
      this.entityAddressType = FccGlobalConstant.POSTAL_ADDRESS;
    } else {
      this.entityAddressType = FccGlobalConstant.SWIFT_ADDRESS_LOWERCASE;
    }
    this.counterpartyDetailsList.items.forEach(value => {
      const beneficiary: { label: string; value: any } = {
        label: this.commonService.decodeHtml(value.name),
        value: {
          label: this.commonService.decodeHtml(value.shortName),
          swiftAddressLine1: this.commonService.decodeHtml(value[this.entityAddressType].line1 ?? ""),
          swiftAddressLine2: this.commonService.decodeHtml(value[this.entityAddressType].line2 ?? ""),
          swiftAddressLine3: this.commonService.decodeHtml(value[this.entityAddressType].line3 ?? ""),
          country: value.country,
          entity: decodeURI(value.entityShortName),
          shortName: this.commonService.decodeHtml(value.shortName),
          name: this.commonService.decodeHtml(value.name),
          leiCode: this.commonService.decodeHtml(value.leiCode ?? ""),
          id: value.id
        }
      };
      this.abbvNameList.push(this.commonService.decodeHtml(value.shortName));
      this.entityNameList.push(this.commonService.decodeHtml(value.name));
      this.beneficiaries.push(beneficiary);
      this.updatedBeneficiaries.push(beneficiary);
    });
    if (this.operation === FccGlobalConstant.PREVIEW && this.screenMode === FccGlobalConstant.VIEW_MODE) {
      if (this.form.get('beneficiaryEntity').value !== FccGlobalConstant.EMPTY_STRING &&
      typeof(this.form.get('beneficiaryEntity').value) === 'object') {
        const adhocBene: { label: string; value: any } = {
          label: this.form.get('beneficiaryEntity').value.label,
          value: {
            label: this.form.get('beneficiaryEntity').value.label,
            swiftAddressLine1: '',
            swiftAddressLine2: '',
            swiftAddressLine3: '',
            entity: '&#x2a;',
            shortName: '',
            name: ''
          }
        };
        this.beneficiaries.push(adhocBene);
        this.updatedBeneficiaries.push(adhocBene);
      }
     }
    if (this.form.get('beneficiaryEntity') && !this.commonService.isEmptyValue(this.form.get('beneficiaryEntity').value)) {
      const valObj = this.dropdownAPIService.getDropDownFilterValueObj(this.updatedBeneficiaries, 'beneficiaryEntity', this.form);
      if (valObj && valObj[`value`]) {
        this.form.get('beneficiaryEntity').patchValue(valObj[`value`]);
        this.form.get('beneficiaryId').setValue(valObj[`value`].id);
        this.form.get('beneficiaryEntity').clearValidators();
        this.form.get('beneficiaryEntity').setErrors(null);
        this.form.get('beneficiaryEntity').updateValueAndValidity();
      } else {
        this.form.get('beneficiaryEntity').patchValue(this.form.get('beneficiaryEntity').value);
        this.form.get('beneficiaryEntity').clearValidators();
        this.form.get('beneficiaryEntity').setErrors(null);
        this.form.get('beneficiaryEntity').updateValueAndValidity();
      }
    }
    this.beneficiaryInputValValidation();
  }

  updateBeneficiaries(): any[] {
    this.updatedBeneficiaries = [];
    if (!this.form.get('applicantEntity')[this.params][this.rendered]) {
      this.beneficiaries.forEach(value => {
        if (value.value.entity === '&#x2a;') {
          const beneficiary: { label: string; value: any } = {
            label: value.label,
            value: value.value
          };
          this.updatedBeneficiaries.push(beneficiary);
        }
      });
    }
    if (this.form.get('applicantEntity').value.shortName !== undefined && this.form.get('applicantEntity').value.shortName !== '') {
      this.beneficiaries.forEach(value => {
        if (this.form.get('applicantEntity').value.shortName === value.value.entity || value.value.entity === '&#x2a;') {
          const beneficiary: { label: string; value: any } = {
            label: value.label,
            value: value.value
          };
          this.updatedBeneficiaries.push(beneficiary);
        }
      });
    }
    return this.updatedBeneficiaries;
  }

  updateBeneSaveToggleDisplay(){
    const beneAbbvNameValue = this.form.get(FccGlobalConstant.BENE_ABBV_NAME).value;
    if (this.benePreviousValue !== undefined &&
      (!(this.tnxTypeCode === FccGlobalConstant.N002_AMEND) && this.screenMode === FccGlobalConstant.DRAFT_OPTION)){
      this.checkBeneSaveAllowedForAmend(this.benePreviousValue.name);
      if (this.saveTogglePreviousValue === FccBusinessConstantsService.YES && this.beneAbbvPreviousValue) {
        this.form.get(FccGlobalConstant.SAVE_BENEFICIARY)[this.params][this.rendered] = true;
        this.form.get(FccGlobalConstant.BENE_ABBV_NAME)[this.params][this.rendered] = true;
      }
    }
    if (beneAbbvNameValue !== null && beneAbbvNameValue !== FccGlobalConstant.EMPTY_STRING){
      if (this.benePreviousValue !== undefined &&
        !(this.entityNameList.includes(this.benePreviousValue.name ? this.benePreviousValue.name : this.benePreviousValue))){
        this.onBlurBeneAbbvName();
      } else {
        this.form.get(FccGlobalConstant.SAVE_BENEFICIARY)[this.params][FccGlobalConstant.DISABLED] = true;
        this.form.get(FccGlobalConstant.BENE_ABBV_NAME)[this.params][this.readonly] = true;
        this.clearBeneAbbvValidator();
        this.commonService.beneAbbvNameDisabled('beneAbbvName');
      }
    }
  }

  handleAddressFields() {
    this.form.get('applicantFirstAddress')[this.params][this.rendered] = true;
    this.setMandatoryField(this.form, 'applicantFirstAddress', true);
    this.form.get('applicantFirstAddress')[this.params][this.maxlength] = this.address1TradeLength;

    this.form.get('applicantSecondAddress')[this.params][this.rendered ] = true;
    this.form.get('applicantSecondAddress')[this.params][this.maxlength] = this.address2TradeLength;

    this.form.get('applicantThirdAddress')[this.params][this.rendered] = true;
    this.form.get('applicantThirdAddress')[this.params][this.maxlength] = this.domTradeLength;

    if (this.mode === FccBusinessConstantsService.SWIFT){
      this.form.addFCCValidators('', Validators.compose([Validators.pattern(this.appBenAddressRegex)]), 0);
      this.form.addFCCValidators('', Validators.compose([Validators.pattern(this.appBenAddressRegex)]), 0);
      this.form.addFCCValidators('', Validators.compose([Validators.pattern(this.appBenAddressRegex)]), 0);
    }

    this.form.get('applicantFourthAddress')[this.params][this.rendered] = false;
    this.form.get('applicantFullAddress').clearValidators();
    this.form.get('applicantFullAddress').updateValueAndValidity();

    this.form.get('applicantFullAddress')[this.params][this.rendered] = false;
    this.setMandatoryField(this.form, 'applicantFullAddress', false);
    this.form.get('applicantFullAddress').clearValidators();
    this.form.get('applicantFullAddress').updateValueAndValidity();

    this.form.get('altApplicantFirstAddress')[this.params][this.rendered] = false;
    this.form.get('altApplicantSecondAddress')[this.params][this.rendered] = false;
    this.form.get('altApplicantThirdAddress')[this.params][this.rendered] = false;
    this.form.get('altApplicantFourthAddress')[this.params][this.rendered] = false;
    this.form.get('altApplicantFullAddress')[this.params][this.rendered] = false;
    this.form.get('altApplicantFirstAddress').clearValidators();
    this.form.get('altApplicantSecondAddress').clearValidators();
    this.form.get('altApplicantThirdAddress').clearValidators();
    this.form.get('altApplicantFourthAddress').clearValidators();
    this.form.get('altApplicantFullAddress').clearValidators();
    this.setMandatoryFields(this.form, ['altApplicantName', 'altApplicantFirstAddress', 'altApplicantSecondAddress',
        'altApplicantThirdAddress', 'altApplicantFourthAddress', 'altApplicantcountry'], false);

    this.form.get('beneficiaryFirstAddress')[this.params][this.rendered] = true;
    this.form.get('beneficiaryFirstAddress')[this.params][this.maxlength] = this.address1TradeLength;
    this.setMandatoryField(this.form, 'beneficiaryFirstAddress', true);

    this.form.get('beneficiarySecondAddress')[this.params][this.rendered] = true;
    this.form.get('beneficiarySecondAddress')[this.params][this.maxlength] = this.address2TradeLength;

    this.form.get('beneficiaryThirdAddress')[this.params][this.rendered] = true;
    this.form.get('beneficiaryThirdAddress')[this.params][this.maxlength] = this.domTradeLength;

    if (this.mode === FccBusinessConstantsService.SWIFT){
      this.form.addFCCValidators('', Validators.compose([Validators.pattern(this.appBenAddressRegex)]), 0);
      this.form.addFCCValidators('', Validators.compose([Validators.pattern(this.appBenAddressRegex)]), 0);
      this.form.addFCCValidators('', Validators.compose([Validators.pattern(this.appBenAddressRegex)]), 0);
    }

    this.form.get('beneficiaryFourthAddress')[this.params][this.rendered] = false;
    this.form.get('beneficiaryFourthAddress').clearValidators();
    this.form.get('beneficiaryFourthAddress').updateValueAndValidity();

    this.form.get('beneficiaryFullAddress')[this.params][this.rendered] = false;
    this.setMandatoryField(this.form, 'beneficiaryFullAddress', false);
    this.form.get('beneficiaryFullAddress').clearValidators();
    this.form.get('beneficiaryFullAddress').updateValueAndValidity();

    this.form.get('altApplicantcountry')[this.params][this.rendered] = false;
    this.form.get('altApplicantcountry').clearValidators();
    this.removeMandatory(['applicantFirstAddress', 'beneficiaryFirstAddress']);
    if (this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('requestOptionsLC') &&
      this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('requestOptionsLC').value === '04' ||
      this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('requestOptionsLC').value === '02') {
      if (this.form.get(FccGlobalConstant.BENEFICIARY_ENTITY)) {
        this.form.get(FccGlobalConstant.BENEFICIARY_ENTITY)[this.params][FccGlobalConstant.REQUIRED] = false;
        this.form.get(FccGlobalConstant.BENEFICIARY_ENTITY)[this.params][this.rendered] = true;
        this.form.get(FccGlobalConstant.BENEFICIARY_ENTITY).clearValidators();
        this.form.get(FccGlobalConstant.BENEFICIARY_ENTITY).updateValueAndValidity();
      }
      if (this.form.get('beneficiaryFirstAddress')) {
        this.form.get('beneficiaryFirstAddress')[this.params][FccGlobalConstant.REQUIRED] = false;
        this.form.get('beneficiaryFirstAddress')[this.params][this.rendered] = true;
        this.form.get('beneficiaryFirstAddress').clearValidators();
        this.form.get('beneficiaryFirstAddress').updateValueAndValidity();
      }
    }
    if (this.mode !== FccBusinessConstantsService.SWIFT) {
      this.form.get('applicantFourthAddress')[this.params][this.rendered] = true;
      this.form.get('beneficiaryFourthAddress')[this.params][this.rendered] = true;
      this.form.get('applicantFirstAddress')[this.params][this.maxlength] = this.address1TradeLength;
      this.form.get('applicantSecondAddress')[this.params][this.maxlength] = this.address2TradeLength;
      this.form.get('applicantThirdAddress')[this.params][this.maxlength] = this.domTradeLength;
      this.form.get('applicantFourthAddress')[this.params][this.maxlength] = this.address4TradeLength;
    }
    this.form.updateValueAndValidity();
  }

  amendFormFields() {
    if (this.commonService.checkPendingClientBankViewForAmendTnx()) {
    const addressDelimiter = ', ';
    this.handleAmendApplicant(addressDelimiter);

    this.onClickApplicantToggle();
    // this.handleBeneficiaryForAmendment(addressDelimiter);
    if ((this.mode !== FccGlobalConstant.VIEW_MODE && this.operation !== FccGlobalConstant.PREVIEW) ||
      (this.mode === FccGlobalConstant.VIEW_MODE && this.operation === FccGlobalConstant.LIST_INQUIRY)) {
    this.amendCommonService.setValueFromMasterToPrevious(FccGlobalConstant.APPLICANT_BENEFICIARY);
    }
    this.patchFieldParameters(this.form.get(this.applicantclubbedAddress), { previousValue: this.applicantFullAddressValue });
    // this.patchFieldParameters(this.form.get('applicantFullAddress'), { previousValue: this.applicantFullAddressValue });
    // this.patchFieldParameters(this.form.get('beneficiaryFullAddress'), {previousValue: beneficiaryFullAddress});
    this.form.addFCCValidators(FccGlobalConstant.BENEFICIARY_ENTITY,
      Validators.compose([Validators.required]), 0);
    this.form.get('beneficiaryEntity').updateValueAndValidity();
    this.form.addFCCValidators(FccGlobalConstant.BENEFICIARY_ADDRESS_1,
      Validators.compose([Validators.required]), 0);
    this.form.get('beneficiaryFirstAddress').updateValueAndValidity();
    if(this.form.get('applicantcountry')) {
      this.form.get('applicantcountry')[this.params][this.rendered] = false;
    }
  }
  if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND && (this.screenMode === FccGlobalConstant.DRAFT_OPTION ||
    this.screenMode === FccGlobalConstant.EXISTING)){
    const beneficiarycountry = this.form.get(FccGlobalConstant.BENEFICIARY_COUNTRY);
    const beneficiarycountryValue = beneficiarycountry?.value;
    if (beneficiarycountryValue?.label === beneficiarycountry[`params`]?.previousCompareValue) {
      this.removeAmendLabel(beneficiarycountry);
    }
    const beneficiaryEntity = this.form.get(FccGlobalConstant.BENEFICIARY_ENTITY);
    const beneficiaryEntityValue = beneficiaryEntity?.value;
    if (beneficiaryEntityValue?.name === beneficiaryEntity[`params`]?.previousCompareValue) {
      this.removeAmendLabel(beneficiaryEntity);
    }
    this.checkBeneficiaryForAmend();
    const altApplicantcountry = this.form.get('altApplicantcountry');
    const altApplicantcountryValue = altApplicantcountry?.value;
    if (altApplicantcountryValue?.label === altApplicantcountry[`params`]?.previousCompareValue) {
      this.removeAmendLabel(altApplicantcountry);
    }
    this.checkAltApplicantForAmend();
  }
}

checkBeneficiaryForAmend(){
  const beneEntity = this.form.get(FccGlobalConstant.BENEFICIARY_ENTITY);
  const beneEntityValue = beneEntity?.value;
  const benefirstaddr = this.form.get('beneficiaryFirstAddress');
  const benefirstaddrValue = benefirstaddr.value ?? benefirstaddr.setValue('');
  const benesecondaddr = this.form.get('beneficiarySecondAddress');
  const benesecondaddrValue = benesecondaddr.value ?? benesecondaddr.setValue('');
  const benethirdaddr = this.form.get('beneficiaryThirdAddress');
  const benethirdaddrValue = benethirdaddr.value ?? benethirdaddr.setValue('');
  const benecountry = this.form.get('beneficiarycountry');
  const benecountryValue = benecountry?.value;
  const beneficiaryEntityHeader = this.form.get(FccGlobalConstant.BENEFICIARY_HEADER);
  if (beneEntityValue && beneEntityValue.name === beneEntity[`params`].previousCompareValue &&
    benefirstaddrValue === benefirstaddr[`params`].previousCompareValue &&
    benesecondaddrValue === benesecondaddr[`params`].previousCompareValue &&
    benethirdaddrValue === benethirdaddr[`params`].previousCompareValue &&
    benecountryValue.label === benecountry[`params`].previousCompareValue) {
      this.removeAmendLabel(beneficiaryEntityHeader);
     }
  if(benefirstaddrValue === benefirstaddr[`params`].previousCompareValue) {
    this.removeAmendLabel(benefirstaddr);
  }
  if(benesecondaddrValue === benesecondaddr[`params`].previousCompareValue) {
    this.removeAmendLabel(benesecondaddr);
  }
  if(benethirdaddrValue === benethirdaddr[`params`].previousCompareValue) {
    this.removeAmendLabel(benethirdaddr);
  }
}

checkAltApplicantForAmend(){
  const altApplicant = this.form.get('altApplicantName');
  const altApplicantValue = altApplicant?.value;
  const altApplicantfirstaddr = this.form.get('altApplicantFirstAddress');
  const altApplicantfirstaddrValue = altApplicantfirstaddr.value ?? altApplicantfirstaddr.setValue('');
  const altApplicantsecondaddr = this.form.get('altApplicantSecondAddress');
  const altApplicantsecondaddrValue = altApplicantsecondaddr.value ?? altApplicantsecondaddr.setValue('');
  const altApplicantthirdaddr = this.form.get('altApplicantThirdAddress');
  const altApplicantthirdaddrValue = altApplicantthirdaddr.value ?? altApplicantthirdaddr.setValue('');
  const altApplicantcountry = this.form.get('altApplicantcountry');
  const altApplicantcountryValue = altApplicantcountry?.value;
  const altApplicantHeader = this.form.get('altApplicantHeader');
  if (altApplicantValue && altApplicantValue === altApplicant[`params`].previousCompareValue &&
    altApplicantfirstaddrValue === altApplicantfirstaddr[`params`].previousCompareValue &&
    altApplicantsecondaddrValue === altApplicantsecondaddr[`params`].previousCompareValue &&
    altApplicantthirdaddrValue === altApplicantthirdaddr[`params`].previousCompareValue &&
    altApplicantcountryValue.label === altApplicantcountry[`params`].previousCompareValue) {
      this.removeAmendLabel(altApplicantHeader);
     }
  if(altApplicantfirstaddrValue === altApplicantfirstaddr[`params`].previousCompareValue) {
    this.removeAmendLabel(altApplicantfirstaddr);
  }
  if(altApplicantsecondaddrValue === altApplicantsecondaddr[`params`].previousCompareValue) {
    this.removeAmendLabel(altApplicantsecondaddr);
  }
  if(altApplicantthirdaddrValue === altApplicantthirdaddr[`params`].previousCompareValue) {
    this.removeAmendLabel(altApplicantthirdaddr);
  }
}


  protected handleBeneficiaryForAmendment() {
    if (this.form.get('beneficiaryEntity')) {
      this.form.get('beneficiaryEntity')[this.params][this.rendered] = true;
    }
    // let beneficiaryFourthAddressValue = '';
    if (this.commonService.isNonEmptyField('beneficiaryFirstAddress', this.form)) {
      // this.form.get('beneficiaryFirstAddress')[this.params][this.rendered] = false;
      this.form.get('beneficiarySecondAddress').clearValidators();
    }
    if (this.commonService.isNonEmptyField('beneficiarySecondAddress', this.form)) {
      // this.form.get('beneficiarySecondAddress')[this.params][this.rendered] = false;
      this.form.get('beneficiarySecondAddress').clearValidators();
    }
    if (this.form.get('beneficiaryThirdAddress') !== undefined && this.form.get('beneficiaryThirdAddress') !== null) {
      // this.form.get('beneficiaryThirdAddress')[this.params][this.rendered] = false;
      this.form.get('beneficiaryThirdAddress').clearValidators();
      this.setMandatoryFields(this.form, ['beneficiaryThirdAddress'], false);
    }
    if (this.form.get('beneficiaryFourthAddress') !== undefined && this.form.get('beneficiaryFourthAddress') !== null) {
      // this.form.get('beneficiaryFourthAddress')[this.params][this.rendered] = false;
      this.form.get('beneficiaryFourthAddress').clearValidators();
      this.setMandatoryFields(this.form, ['beneficiaryFourthAddress'], false);
    }
    this.form.get('beneficiarycountry')[this.params][this.rendered] = false;
    this.form.get('beneficiaryFirstAddress').clearValidators();
    this.form.get('beneficiarycountry').clearValidators();
    this.setMandatoryFields(this.form, ['beneficiaryFirstAddress', 'beneficiarySecondAddress', 'beneficiarycountry'], false);
    // this.form.get('beneficiaryFullAddress')[this.params][this.rendered] = true;
    // const beneficiaryFirstAddressValue = this.stateService.getValue(FccGlobalConstant.APPLICANT_BENEFICIARY,
    //   'beneficiaryFirstAddress', false);
    // const beneficiarySecondAddressValue = this.stateService.getValue(FccGlobalConstant.APPLICANT_BENEFICIARY,
    //   'beneficiarySecondAddress', false);
    // let beneficiaryThirdAddressValue = '';
    // if (this.form.get('beneficiaryThirdAddress') !== undefined && this.form.get('beneficiaryThirdAddress') !== null) {
    //   beneficiaryThirdAddressValue = this.stateService.getValue(FccGlobalConstant.APPLICANT_BENEFICIARY,
    //     'beneficiaryThirdAddress', false);
    // }
    // const beneficiaryCountryValue = this.stateService.getValue(FccGlobalConstant.APPLICANT_BENEFICIARY,
    //   'beneficiarycountry', false);
    // let beneficiaryFullAddress = beneficiaryFirstAddressValue;
    // if (beneficiarySecondAddressValue !== undefined && beneficiarySecondAddressValue !== null && beneficiarySecondAddressValue !== ' ') {
    //   beneficiaryFullAddress = beneficiaryFullAddress.concat(addressDelimiter).concat(beneficiarySecondAddressValue);
    // }
    // if (beneficiaryThirdAddressValue !== undefined && beneficiaryThirdAddressValue !== null &&
    //   beneficiaryThirdAddressValue !== ' ' && beneficiaryThirdAddressValue !== '') {
    //   beneficiaryFullAddress = beneficiaryFullAddress.concat(addressDelimiter).concat(beneficiaryThirdAddressValue);
    // }
    // if (this.mode !== FccBusinessConstantsService.SWIFT && this.form.get('beneficiaryFourthAddress') !== undefined &&
    //   this.form.get('beneficiaryFourthAddress') !== null) {
    //   beneficiaryFourthAddressValue =
    //   this.stateService.getValue(FccGlobalConstant.APPLICANT_BENEFICIARY, 'beneficiaryFourthAddress', false);
    // if (beneficiaryFourthAddressValue !== undefined && beneficiaryFourthAddressValue !== null && beneficiaryFourthAddressValue !== ' ') {
    //     beneficiaryFullAddress = beneficiaryFullAddress.concat(addressDelimiter).concat(beneficiaryFourthAddressValue);
    //   }
    // }
    // if (beneficiaryCountryValue !== undefined && beneficiaryCountryValue !== null && beneficiaryCountryValue !== ' ') {
    //   beneficiaryFullAddress = beneficiaryFullAddress.concat(addressDelimiter).concat(beneficiaryCountryValue);
    // }
    // this.patchFieldValueAndParameters(this.form.get('beneficiaryFullAddress'), beneficiaryFullAddress,
    //   { readonly: true });
    // this.patchFieldParameters(this.form.get('beneficiaryFullAddress'), { previousValue: beneficiaryFullAddress });
    this.form.get('beneficiaryEntity').updateValueAndValidity();
    this.form.get('beneficiaryFirstAddress').updateValueAndValidity();
    if (this.mode !== FccBusinessConstantsService.SWIFT && this.form.get('beneficiaryFourthAddress') !== undefined &&
      this.form.get('beneficiaryFourthAddress') !== null) {
      this.form.get('beneficiaryFourthAddress').updateValueAndValidity();
    }
    this.form.get('beneficiaryFullAddress').updateValueAndValidity();
    // return beneficiaryFullAddress;
  }

  protected handleAmendApplicant(addressDelimiter) {
    this.handleBeneficiaryData();
    this.form.get('beneficiaryFourthAddress')[this.params][this.rendered] = false;
    this.form.get('beneficiaryFullAddress')[this.params][this.rendered] = false;
    this.form.get('altApplicantFullAddress')[this.params][this.rendered] = false;
    let applicantFourthAddressValue = '';
    if (this.form.get('applicantEntity')) {
      this.form.get('applicantEntity')[this.params][this.rendered] = true;
    }
    this.form.get('applicantName')[this.params][this.rendered] = true;
    if (this.commonService.isNonEmptyField('applicantFirstAddress', this.form)) {
      this.form.get('applicantFirstAddress')[this.params][this.rendered] = false;
      this.form.get('applicantFirstAddress').clearValidators();
    }
    if (this.commonService.isNonEmptyField('applicantSecondAddress', this.form)) {
      this.form.get('applicantSecondAddress')[this.params][this.rendered] = false;
      this.form.get('applicantSecondAddress').clearValidators();
    }
    if (this.commonService.isNonEmptyField('applicantThirdAddress', this.form)) {
      this.form.get('applicantThirdAddress')[this.params][this.rendered] = false;
      this.form.get('applicantThirdAddress').clearValidators();
    }
    if (this.form.get('applicantFourthAddress') !== undefined && this.form.get('applicantFourthAddress') !== null) {
      this.form.get('applicantFourthAddress')[this.params][this.rendered] = false;
      this.form.get('applicantFourthAddress').clearValidators();
      this.setMandatoryFields(this.form, ['applicantFourthAddress'], false);
    }
    const clubbedControl = this.form.get(this.applicantclubbedAddress) as FCCFormControl;
    const isapplicantMigrated =
    this.structuredAddressService.isNewAddressDataAvailable(clubbedControl, this.form.controls);
    if(this.isStructuredAddressEnabled && isapplicantMigrated) {
      this.applicantFullAddressValue = this.structuredAddressService.getClubbedData(this.form, 'applicant');

    } else {
    this.form.get('applicantFullAddress')[this.params][this.rendered] = false;
    const applicantFirstAddressValue =
    this.stateService.getValue(FccGlobalConstant.APPLICANT_BENEFICIARY, 'applicantFirstAddress', false);
    const applicantSecondAddressValue =
    this.stateService.getValue(FccGlobalConstant.APPLICANT_BENEFICIARY, 'applicantSecondAddress', false);
    const applicantThirdAddresssValue =
    this.stateService.getValue(FccGlobalConstant.APPLICANT_BENEFICIARY, 'applicantThirdAddress', false);
    this.applicantFullAddressValue = applicantFirstAddressValue;
    if (this.commonService.isnonBlankString(applicantSecondAddressValue)) {
      this.applicantFullAddressValue = this.applicantFullAddressValue.concat(addressDelimiter).concat(applicantSecondAddressValue);
    }
    if (this.commonService.isnonBlankString(applicantThirdAddresssValue)) {
      this.applicantFullAddressValue = this.applicantFullAddressValue.concat(addressDelimiter).concat(applicantThirdAddresssValue);
    }
    if (this.mode !== FccBusinessConstantsService.SWIFT) {
      applicantFourthAddressValue = this.stateService.getValue(FccGlobalConstant.APPLICANT_BENEFICIARY, 'applicantFourthAddress', false);
      if (this.commonService.isnonBlankString(applicantFourthAddressValue)) {
        this.applicantFullAddressValue = this.applicantFullAddressValue.concat(addressDelimiter).concat(applicantFourthAddressValue);
      }
    }
    this.form.get('applicantName').updateValueAndValidity();
    this.form.get('applicantFirstAddress').updateValueAndValidity();
    if (this.form.get('applicantSecondAddress')) {
        this.form.get('applicantSecondAddress').updateValueAndValidity();
    }
    if(this.form.get('applicantThirdAddress')) {
    this.form.get('applicantThirdAddress').updateValueAndValidity();
    }
    if (this.form.get('applicantFourthAddress') !== undefined && this.form.get('applicantFourthAddress') !== null) {
      this.form.get('applicantFourthAddress').updateValueAndValidity();
    }
    }
    const applicantCountryValue =
      this.stateService.getValue(FccGlobalConstant.APPLICANT_BENEFICIARY, 'applicantcountry', false);
    if(applicantCountryValue !== undefined && applicantCountryValue !== null &&
      applicantCountryValue !== '' && applicantCountryValue !== ' ') {
      if(typeof(applicantCountryValue) === FccGlobalConstant.OBJECT) {
        this.applicantFullAddressValue = this.applicantFullAddressValue.concat(addressDelimiter).concat(applicantCountryValue['label']);
      } else {
        this.applicantFullAddressValue = this.applicantFullAddressValue.concat(addressDelimiter).concat(applicantCountryValue);
      }
    }
    this.patchFieldValueAndParameters(this.form.get(this.applicantclubbedAddress), this.applicantFullAddressValue,
        { readonly: true });
    this.form.get(this.applicantclubbedAddress).updateValueAndValidity();
  }

  handleBeneficiaryData() {
    let applicantEntity = this.commonService.isNonEmptyField('applicantEntity', this.form) ?
    this.form.get('applicantEntity').value : this.form.get('applicantEntity');
    if (typeof applicantEntity === 'object') {
      applicantEntity = applicantEntity.label;
    }
    const applicantEntityLabel = this.entities.filter( task => task.value.label === applicantEntity);
    if (applicantEntityLabel !== undefined && applicantEntityLabel !== null && applicantEntityLabel.length > 0) {
         this.form.get('applicantEntity').setValue(applicantEntityLabel[0].value.shortName);
    }
    // let beneficiaryEntity = this.commonService.isNonEmptyField('beneficiaryEntity', this.form) ?
    // this.form.get('beneficiaryEntity').value : this.form.get('beneficiaryEntity');
    // if (typeof beneficiaryEntity === 'object') {
    //   beneficiaryEntity = beneficiaryEntity.label ? beneficiaryEntity.label : FccGlobalConstant.EMPTY_STRING;
    // }
    // const beneficiaryEntityLabel = this.beneficiaries.filter( task => task.value.label === beneficiaryEntity);
    // if (beneficiaryEntityLabel !== undefined && beneficiaryEntityLabel !== null && beneficiaryEntityLabel.length > 0) {
    //      this.form.get('beneficiaryEntity').setValue(beneficiaryEntityLabel[0].value.name);
    // }
    // let beneficiaryCountry = this.commonService.isNonEmptyField('beneficiarycountry', this.form) ?
    // this.form.get('beneficiarycountry').value : this.form.get('beneficiarycountry');
    // if (typeof beneficiaryCountry === 'object') {
    //   beneficiaryCountry = beneficiaryCountry.label ? beneficiaryCountry.label : FccGlobalConstant.EMPTY_STRING;
    //   this.form.get('beneficiarycountry').setValue(beneficiaryCountry);
    // }
  }
  initializeFormGroup() {
    // this.formModelService.getFormModel('LC').subscribe(formModelJson => {
      const sectionName = 'applicantBeneficiaryDetails';
      this.form = this.stateService.getSectionData(sectionName, undefined, this.isMasterRequired);
      this.getCountryDetail();
      this.getBeneficiaries();
      this.getUserEntities();
      if (this.tnxTypeCode !== FccGlobalConstant.N002_AMEND) {
        this.patchFieldParameters(this.form.get('applicantEntity'), { options: this.entities });
      }
      const applicantEntityField = this.form.get(FccGlobalConstant.APPLICANT_ENTITY);
      if ((!applicantEntityField)
      || (applicantEntityField && this.commonService.isEmptyValue(applicantEntityField.value))) {
       this.patchFieldParameters(this.form.get(FccGlobalConstant.BENEFICIARY_ENTITY), { options: this.beneficiaries });
     }
       //this.patchFieldParameters(this.form.get('beneficiaryEntity'), { options: this.beneficiaries });
       this.patchFieldParameters(this.form.get('applicantcountry'), { options: this.country });
      this.patchFieldParameters(this.form.get('beneficiarycountry'), { options: this.beneficiaryCountry });
      this.patchFieldParameters(this.form.get('altApplicantcountry'), { options: this.country });
      this.form.get('altApplicantHeader')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    // });
  }

  removeMandatory(fields: any) {
    if (this.option === FccGlobalConstant.TEMPLATE) {
      this.setMandatoryFields(this.form, fields, false);
    }
  }

  // method to check if adhoc beneficiary save can be performed
  checkBeneSaveAllowed(toggleValue){
    this.syBeneAdd = this.commonService.getUserPermissionFlag(FccGlobalConstant.SY_POPUP_BENE_ADD);
    this.clearBeneAbbvValidator();
    this.beneEditToggleVisible = toggleValue;
    if (this.syBeneAdd && this.beneEditToggleVisible){
      this.form.get(FccGlobalConstant.SAVE_BENEFICIARY)[this.params][this.rendered] = true;
      this.form.get(FccGlobalConstant.SAVE_BENEFICIARY)[this.params][FccGlobalConstant.DISABLED] = false;
      this.form.get(FccGlobalConstant.SAVE_BENEFICIARY).setValue(FccBusinessConstantsService.NO);
      this.onClickBeneficiarySaveToggle();
      this.beneficiaryInputValValidation();
    }
    else{
      if (!this.syBeneAdd || !this.beneEditToggleVisible){
        this.form.get(FccGlobalConstant.SAVE_BENEFICIARY)[this.params][this.rendered] = false;
        this.form.get(FccGlobalConstant.SAVE_BENEFICIARY).setValue(FccBusinessConstantsService.NO);
        this.form.get(FccGlobalConstant.BENE_ABBV_NAME)[this.params][this.rendered] = false;
        this.setMandatoryField(this.form, FccGlobalConstant.BENE_ABBV_NAME, false);
        this.clearBeneAbbvValidator();
        this.clearBeneEntityValidator();
        this.beneficiaryDropdownValueValidation();
      }
    }
  }

  clearBeneEntityValidator()
    {
      this.form.get('beneficiaryEntity').clearValidators();
      this.form.get('beneficiaryEntity').updateValueAndValidity();
    }

    // method to check if adhoc beneficiary save can be performed for amend
    checkBeneSaveAllowedForAmend(beneAmendValue: any) {
      this.syBeneAdd = this.commonService.getUserPermissionFlag(FccGlobalConstant.SY_POPUP_BENE_ADD);
      this.clearBeneAbbvValidator();
      if (this.syBeneAdd && this.entityNameList !== undefined && this.entityNameList.length > 0
        && (this.entityNameList.indexOf(beneAmendValue) === -1)){
        this.form.get(FccGlobalConstant.SAVE_BENEFICIARY)[this.params][this.rendered] = true;
        this.form.get(FccGlobalConstant.SAVE_BENEFICIARY)[this.params][FccGlobalConstant.DISABLED] = false;
        this.onClickBeneficiarySaveToggle();
      }
      else {
          this.form.get(FccGlobalConstant.SAVE_BENEFICIARY)[this.params][this.rendered] = false;
          this.form.get(FccGlobalConstant.BENE_ABBV_NAME)[this.params][this.rendered] = false;
          this.setMandatoryField(this.form, FccGlobalConstant.BENE_ABBV_NAME, false);
          this.clearBeneAbbvValidator();
          this.clearBeneEntityValidator();
          this.beneficiaryDropdownValueValidation();
      }
    }
  // clear bene abbv validator
  clearBeneAbbvValidator()
  {
    this.form.get(FccGlobalConstant.BENE_ABBV_NAME).clearValidators();
    this.form.get(FccGlobalConstant.BENE_ABBV_NAME).updateValueAndValidity();
  }

  // Display bene abbv name after turning on bene save toggle
  onClickBeneficiarySaveToggle() {
    const togglevalue = this.form.get(FccGlobalConstant.SAVE_BENEFICIARY).value;
    if (togglevalue === FccBusinessConstantsService.YES) {
      this.form.addFCCValidators(FccGlobalConstant.BENE_ABBV_NAME, Validators.required, 1);
      //For abbv name validation swiftChar validation is notapplicable in case transmission mode is swift
      this.form.addFCCValidators(FccGlobalConstant.BENE_ABBV_NAME,
      Validators.compose([Validators.required, Validators.pattern(this.beneAbbvNameRegex)]), 0);
      this.form.get(FccGlobalConstant.BENE_ABBV_NAME)[this.params][FccGlobalConstant.REQUIRED] = true;
      this.form.get(FccGlobalConstant.BENE_ABBV_NAME)[this.params][this.rendered] = true;
      this.form.get(FccGlobalConstant.BENE_ABBV_NAME)[this.params][this.readonly] = false;
      this.form.get(FccGlobalConstant.BENE_ABBV_NAME).updateValueAndValidity();
    } else {
      this.form.get(FccGlobalConstant.BENE_ABBV_NAME)[this.params][this.rendered] = false;
      this.setMandatoryField(this.form, FccGlobalConstant.BENE_ABBV_NAME, false);
      this.form.get(FccGlobalConstant.BENE_ABBV_NAME).setValue(FccGlobalConstant.EMPTY_STRING);
      this.clearBeneAbbvValidator();
    }
  }
  // to create adhoc beneficiary object
  getCounterPartyObject(form: FCCFormGroup): CounterpartyRequest {
    const counterpartyRequest: CounterpartyRequest = {
      name: this.commonService.validateValue(form.get(FccGlobalConstant.BENEFICIARY_ENTITY).value),
      shortName: this.commonService.validateValue(form.get(FccGlobalConstant.BENE_ABBV_NAME).value),
      swiftAddress: {
        line1: this.commonService.validateValue(form.get(FccGlobalConstant.BENEFICIARY_ADDRESS_1).value),
        line2: this.commonService.validateValue(form.get(FccGlobalConstant.BENEFICIARY_ADDRESS_2).value),
        line3: this.commonService.validateValue(form.get(FccGlobalConstant.BENEFICIARY_ADDRESS_3).value),
      },
      country: this.commonService.validateValue(form.get(FccGlobalConstant.BENEFICIARY_COUNTRY).value.shortName),
      entityShortName: FccGlobalConstant.ENTITY_DEFAULT,
      postalAddress: {
        department: form.get('beneficiarydepartment')?.value,
        subDepartment: form.get('beneficiarysubDepartment')?.value,
        streetName: form.get('beneficiarystreetName')?.value,
        buildingNumber: form.get('beneficiarybuildingNumber')?.value,
        buildingName: form.get('beneficiarybuildingName')?.value,
        floor: form.get('beneficiaryfloor')?.value,
        postBox: form.get('beneficiarypostBox')?.value,
        room: form.get('beneficiaryroom')?.value,
        postCode: form.get('beneficiarypostCode')?.value,
        townName: form.get('beneficiarytownName')?.value,
        townLocation: form.get('beneficiarytownLocation')?.value,
        districtName: form.get('beneficiarydistrictName')?.value,
        countrySubDivision: form.get('beneficiarycountrySubDiv')?.value,
      },
      leiCode: this.commonService.validateValue(form.get('beneficiaryLEI').value)
    };
    return counterpartyRequest;
  }

  // to create adhoc beneficiary object
  getCounterPartyObjectForAmend(form: FCCFormGroup): CounterpartyRequest {
    let beneName: string;
    if (form.get(FccGlobalConstant.BENEFICIARY_ENTITY).value.name !== undefined){
          beneName = form.get(FccGlobalConstant.BENEFICIARY_ENTITY).value.name;
        } else {
          beneName = form.get(FccGlobalConstant.BENEFICIARY_ENTITY).value;
        }
    const counterpartyRequest: CounterpartyRequest = {
            name: this.commonService.validateValue(beneName),
          shortName: this.commonService.validateValue(form.get(FccGlobalConstant.BENE_ABBV_NAME).value),
          swiftAddress: {
            line1: this.commonService.validateValue(form.get(FccGlobalConstant.BENEFICIARY_ADDRESS_1).value),
            line2: this.commonService.validateValue(form.get(FccGlobalConstant.BENEFICIARY_ADDRESS_2).value),
            line3: this.commonService.validateValue(form.get(FccGlobalConstant.BENEFICIARY_ADDRESS_3).value),
          },
          country: this.commonService.validateValue(form.get(FccGlobalConstant.BENEFICIARY_COUNTRY).value.shortName),
          entityShortName: FccGlobalConstant.ENTITY_DEFAULT,
        };
    return counterpartyRequest;
  }
  // validation on change of beneAbbvName field
  onBlurBeneAbbvName() {
    const abbvName = this.form.get(FccGlobalConstant.BENE_ABBV_NAME)?.value?.toUpperCase();
    if(abbvName) {
    this.form.get(FccGlobalConstant.BENE_ABBV_NAME)?.setValue(abbvName);
    }
    this.form.get(FccGlobalConstant.BENE_ABBV_NAME).setErrors(null);
    this.form.addFCCValidators(FccGlobalConstant.BENE_ABBV_NAME,
      Validators.compose([Validators.required, Validators.pattern(this.beneAbbvNameRegex)]), 0);
    this.form.get(FccGlobalConstant.BENE_ABBV_NAME).updateValueAndValidity();
    
    if (this.abbvNameList.indexOf(abbvName) > -1 && !this.form.get(FccGlobalConstant.BENE_ABBV_NAME)[this.params][this.readonly]) {
      this.form.get(FccGlobalConstant.BENE_ABBV_NAME).setErrors({ duplicateCounterpartyAbbvName: { abbvName } });
    }
    if ((abbvName.split(' ').length-1) !== 0) {
      this.form.get(FccGlobalConstant.BENE_ABBV_NAME).setErrors({ whiteSpaceNotAllowed: { abbvName } });
    }
  }

}
