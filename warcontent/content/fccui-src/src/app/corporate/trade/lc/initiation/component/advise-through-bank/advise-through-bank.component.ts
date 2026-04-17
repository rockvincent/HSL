import { Component, Input, OnInit } from '@angular/core';
import { Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, DynamicDialogRef } from 'primeng';
import { BehaviorSubject } from 'rxjs';
import { HOST_COMPONENT } from './../../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';

import { FCCFormControl, FCCFormGroup } from '../../../../../../base/model/fcc-control.model';
import { FccBusinessConstantsService } from '../../../../../../common/core/fcc-business-constants.service';
import { FccGlobalConstant } from '../../../../../../common/core/fcc-global-constants';
import { EventEmitterService } from '../../../../../../common/services/event-emitter-service';
import { ResolverService } from '../../../../../../common/services/resolver.service';
import { SearchLayoutService } from '../../../../../../common/services/search-layout.service';
import { LcConstant } from '../../../common/model/constant';
import { ProductStateService } from '../../../common/services/product-state.service';
import { LcProductService } from '../../../services/lc-product.service';
import { CurrencyConverterPipe } from '../../pipes/currency-converter.pipe';
import { CustomCommasInCurrenciesPipe } from '../../pipes/custom-commas-in-currencies.pipe';
import { FilelistService } from '../../services/filelist.service';
import { FormControlService } from '../../services/form-control.service';
import { UtilityService } from '../../services/utility.service';
import { LcProductComponent } from '../lc-product/lc-product.component';
import { CommonService } from './../../../../../../common/services/common.service';
import { StructuredAddressService } from './../../../../../common/services/structured-address.service';
import { CountryList } from './../../../../../../common/model/countryList';
import { TradeCommonService } from './../../../../common/service/trade-common.service';

@Component({
  selector: 'app-advise-through-bank',
  templateUrl: './advise-through-bank.component.html',
  styleUrls: ['./advise-through-bank.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: AdviseThroughBankComponent }]
})
export class AdviseThroughBankComponent extends LcProductComponent implements OnInit {

  @Input() parentForm: FCCFormGroup;
  @Input() data;
  @Input() controlName;
  form: FCCFormGroup;
  module = '';
  mode;
  lcConstant = new LcConstant();
  params = this.lcConstant.params;
  maxlength = this.lcConstant.maximumlength;
  rendered = this.lcConstant.rendered;
  swifCodeRegex: any;
  appBenAddressRegex: any;
  appBenNameLength: any;
  fullAddressLength1024 = this.lcConstant.fullAddressLength1024;
  adviseThroughBankResponse: any;
  swiftXcharRegex: any;
  fieldNames = [];
  regexType: string;
  swiftZchar;
  productCode: any;
  tnxTypeCode;
  screenMode;
  confirmationPartyValue;
  isStructuredAddressEnabled: boolean;
  country = [];
  countryList: CountryList;
  advisingThroughFullAddressValue: any;
  ADVISE_THRU_COUNTRY = 'adviceThroughcountry';
  ADVISE_THRU_NAME = 'adviceThroughName';
  adviceThroughClubbedAddress = 'adviceThroughclubbedAddress';


  constructor(protected stateService: ProductStateService, protected emitterService: EventEmitterService,
              protected formControlService: FormControlService, protected commonService: CommonService,
              protected searchLayoutService: SearchLayoutService, protected translateService: TranslateService,
              protected resolverService: ResolverService, protected confirmationService: ConfirmationService,
              protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe, protected utilityService: UtilityService,
              protected fileList: FilelistService, protected dialogRef: DynamicDialogRef,
              protected currencyConverterPipe: CurrencyConverterPipe, protected lcProductService: LcProductService,
              protected structuredAddressService: StructuredAddressService, protected tradeCommonService: TradeCommonService
              ) {
    super(emitterService, stateService, commonService, translateService, confirmationService,
          customCommasInCurrenciesPipe, searchLayoutService, utilityService, resolverService, fileList,
          dialogRef, currencyConverterPipe, lcProductService);
  }

  ngOnInit(): void {
    this.mode = this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('transmissionMode').value;
    this.tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
    this.confirmationPartyValue = this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('confirmationOptions').value;
    if (this.tnxTypeCode && this.tnxTypeCode === FccGlobalConstant.N002_AMEND && this.stateService.
      getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('transmissionMode').value[0]) {
      this.mode = this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('transmissionMode').value[0].value;
    }
    this.productCode = this.commonService.getQueryParametersFromKey (FccGlobalConstant.PRODUCT);
    this.screenMode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    const obj = this.parentForm.controls[this.controlName];
    if (obj !== null) {
      this.form = obj as FCCFormGroup;
    }
    this.fieldNames = ['adviceThroughName', 'adviceThroughFirstAddress',
    'adviceThroughSecondAddress', 'adviceThroughThirdAddress', 'adviceThroughFourthAddress', 'adviceThroughFullAddress'];
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.swifCodeRegex = response.bigSwiftCode;
        this.appBenAddressRegex = response.BeneficiaryAddressRegex;
        this.appBenNameLength = response.BeneficiaryNameLength;
        this.swiftXcharRegex = response.swiftXCharacterSet;
        this.swiftZchar = response.swiftZChar;
        this.isStructuredAddressEnabled = response.enableStructuredAddress;
        this.clearingFormValidators(['advThroughswiftCode', 'adviceThroughName', 'adviceThroughFirstAddress',
          'adviceThroughSecondAddress', 'adviceThroughThirdAddress', 'adviceThroughFourthAddress', 'adviceThroughFullAddress']);
        if ((this.mode && (this.mode === FccBusinessConstantsService.SWIFT ||
          (this.mode[0] && this.mode[0].value === FccBusinessConstantsService.SWIFT)))
          && this.tnxTypeCode !== FccGlobalConstant.N002_AMEND) {
          this.fieldNames.forEach(ele => {
            this.form.get(ele).clearValidators();
            this.regexType = this.form.get(ele)[FccGlobalConstant.PARAMS]['applicableValidation'][0]['characterValidation'];
            if (this.regexType === FccGlobalConstant.SWIFT_X) {
              this.regexType = this.swiftXcharRegex;
            } else if (this.regexType === FccGlobalConstant.SWIFT_Z) {
              this.regexType = this.swiftZchar;
            }
            if (this.commonService.validateProduct(this.form, ele, this.productCode)) {
              this.form.addFCCValidators(ele, Validators.pattern(this.regexType), 0);
              }
          });
          if (this.form.get('advThroughswiftCode').value !== null && this.form.get('advThroughswiftCode').value !== undefined ) {
          this.form.addFCCValidators('advThroughswiftCode', Validators.pattern(this.swifCodeRegex), 0);
          }
        }
        if (this.tnxTypeCode !== FccGlobalConstant.N002_AMEND) {
          this.form.addFCCValidators('advThroughswiftCode', Validators.pattern(this.swifCodeRegex), 0);
        }
        if(this.form.get('adviceThroughName')) {
          this.form.get('adviceThroughName')[this.params][this.maxlength] = this.appBenNameLength;
        }
        if(this.form.get('adviceThroughFirstAddress')) {
          this.form.get('adviceThroughFirstAddress')[this.params][this.maxlength] = this.appBenNameLength;
        }
        if(this.form.get('adviceThroughSecondAddress')) {
          this.form.get('adviceThroughSecondAddress')[this.params][this.maxlength] = this.appBenNameLength;
        }
        if(this.form.get('adviceThroughThirdAddress')) {
          this.form.get('adviceThroughThirdAddress')[this.params][this.maxlength] = this.appBenNameLength;
        }
        if(this.form.get('adviceThroughFourthAddress')) {
          this.form.get('adviceThroughFourthAddress')[this.params][this.maxlength] = this.appBenNameLength;
        }
        if(this.form.get('adviceThroughFullAddress')) {
          this.form.get('adviceThroughFullAddress')[this.params][this.maxlength] = FccGlobalConstant.LENGTH_1024;
        }
      }
    });
    if(this.form.get('adviceThroughFullAddress')) {
      this.form.get('adviceThroughFullAddress')[this.params][this.rendered] = false;
    }
    if(this.form.get('adviceThroughFirstAddress')) {
      this.form.get('adviceThroughFirstAddress')[this.params][this.rendered] = true;
    }
    if(this.form.get('adviceThroughSecondAddress')) {
      this.form.get('adviceThroughSecondAddress')[this.params][this.rendered] = true;
    }
    if(this.form.get('adviceThroughThirdAddress')) {
      this.form.get('adviceThroughThirdAddress')[this.params][this.rendered] = true;
    }
    if(this.form.get('adviceThroughFourthAddress')) {
      if (this.mode !== FccBusinessConstantsService.SWIFT) {
        this.form.get('adviceThroughFourthAddress')[this.params][this.rendered] = true;
      } else {
        this.form.get('adviceThroughFourthAddress')[this.params][this.rendered] = false;
        this.form.get('adviceThroughFourthAddress').reset();
    }
    }
    if(this.form.get('adviceThroughFullAddress')) {
      this.form.get('adviceThroughFullAddress').reset();
    }
    if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      this.amendFormFields();

    }
    if (this.screenMode === FccGlobalConstant.DRAFT_OPTION){
      this.form.markAllAsTouched();
      this.form.updateValueAndValidity();
    }
    this.structuredAddressService
    .handleMTMXAddressfields(this.form, FccGlobalConstant.ADVISING_THROUGH_BANK_PREFIX, this.productCode, this.mode, false);
    if(this.isStructuredAddressEnabled === true) {
      this.structuredAddressService.handleBankNameValueChange(this.form, FccGlobalConstant.ADVISING_THROUGH_BANK_PREFIX);
      this.form.get(this.ADVISE_THRU_NAME)[this.params][this.maxlength] = FccGlobalConstant.LENGTH_140;
    }
      this.getCountryDetail();
      this.patchFieldParameters(this.form.get('adviceThroughcountry'), { options: this.country });
      if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
        if(this.isStructuredAddressEnabled) {
          this.structuredAddressService.handleReadOnlyStructuredFields(this.form, FccGlobalConstant.ADVISING_THROUGH_BANK_PREFIX);
        }
        this.structuredAddressService.handleAmendFields(this.form, FccGlobalConstant.ADVISING_THROUGH_BANK_PREFIX);
        if(this.screenMode === FccGlobalConstant.DRAFT_OPTION || this.screenMode === FccGlobalConstant.EXISTING ||
          this.operation === FccGlobalConstant.LIST_INQUIRY) {
          this.form.get(this.adviceThroughClubbedAddress)[this.params][this.rendered] = true;
        }
      }
    const adviceThroughHeader = this.form.get('adviceThroughHeader');
    const advThroughswiftCode = this.form.get('advThroughswiftCode');
    const adviceThroughName = this.form.get('adviceThroughName');
    const adviceThroughclubbedAddress = this.form.get('adviceThroughclubbedAddress');
    if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND && this.screenMode === FccGlobalConstant.DRAFT_OPTION){
    if (
      (advThroughswiftCode?.value === advThroughswiftCode?.['params']?.previousCompareValue) &&
      (adviceThroughName?.value === adviceThroughName?.['params']?.previousCompareValue) &&
      (adviceThroughclubbedAddress?.value === adviceThroughclubbedAddress?.['params']?.previousValue)
  ) {
      this.removeAmendLabel(adviceThroughHeader);
  }
}
      this.form.updateValueAndValidity();
  }

  amendFormFields() {
    const addressDelimiter = ', ';
    this.handleAmendAdvising(addressDelimiter);
    this.patchFieldParameters(this.form.get(this.adviceThroughClubbedAddress), { previousValue: this.advisingThroughFullAddressValue });
    this.patchFieldParameters(this.form.get('adviceThroughHeader'), { infoIcon: false, isAmendedLabel: false, });
    if(this.form.get(this.ADVISE_THRU_COUNTRY)) {
      this.form.get(this.ADVISE_THRU_COUNTRY)[this.params][this.rendered] = false;
    }
  }

  removeAmendLabel(control){
    this.patchFieldParameters(control, { infoIcon: false, isAmendedLabel: false, });
  }

  handleAmendAdvising(addressDelimiter) {
    if(this.form.get('adviceThroughName')) {
      this.form.get('adviceThroughName')[this.params][this.rendered] = true;
    }
    if (this.commonService.isNonEmptyField('adviceThroughFirstAddress', this.form)) {
      this.form.get('adviceThroughFirstAddress')[this.params][this.rendered] = false;
      this.form.get('adviceThroughFirstAddress').clearValidators();
    }
    if (this.commonService.isNonEmptyField('adviceThroughSecondAddress', this.form)) {
      this.form.get('adviceThroughSecondAddress')[this.params][this.rendered] = false;
      this.form.get('adviceThroughSecondAddress').clearValidators();
    }
    if (this.commonService.isNonEmptyField('adviceThroughThirdAddress', this.form)) {
      this.form.get('adviceThroughThirdAddress')[this.params][this.rendered] = false;
      this.form.get('adviceThroughThirdAddress').clearValidators();
    }
    if (this.form.get('adviceThroughFourthAddress') !== undefined && this.form.get('adviceThroughFourthAddress') !== null) {
      this.form.get('adviceThroughFourthAddress')[this.params][this.rendered] = false;
      this.form.get('adviceThroughFourthAddress').clearValidators();
      this.setMandatoryFields(this.form, ['adviceThroughFourthAddress'], false);
    }
    this.form.get(this.adviceThroughClubbedAddress)[this.params][this.rendered] = true;
    const clubbedControl = this.form.get(this.adviceThroughClubbedAddress) as FCCFormControl;
    const isadvisingThruMigrated =
    this.structuredAddressService.isNewAddressDataAvailable(clubbedControl, this.form.controls);
    if(this.isStructuredAddressEnabled && isadvisingThruMigrated) {
      this.advisingThroughFullAddressValue =
      this.structuredAddressService.getClubbedData(this.form, FccGlobalConstant.ADVISING_THROUGH_BANK_PREFIX);

    } else {
      const advisingThruFirstAddressValue =
      this.form.get("adviceThroughFirstAddress")?.value;
      const advisingThruSecondAddressValue =
      this.form.get("adviceThroughSecondAddress")?.value;
      const advisingThruThirdAddressValue =
      this.form.get("adviceThroughThirdAddress")?.value;

      this.advisingThroughFullAddressValue = advisingThruFirstAddressValue;
      if (this.commonService.isnonBlankString(advisingThruSecondAddressValue)) {
        this.advisingThroughFullAddressValue =
        this.advisingThroughFullAddressValue.concat(addressDelimiter).concat(advisingThruSecondAddressValue);
      }
      if (this.commonService.isnonBlankString(advisingThruThirdAddressValue)) {
        this.advisingThroughFullAddressValue =
        this.advisingThroughFullAddressValue.concat(addressDelimiter).concat(advisingThruThirdAddressValue);
      }
      if (this.mode !== FccBusinessConstantsService.SWIFT) {
        const advisingThruFourthAddressValue =
        this.form.get("adviceThroughFourthAddress")?.value;
        if (this.commonService.isnonBlankString(advisingThruFourthAddressValue)) {
          this.advisingThroughFullAddressValue =
          this.advisingThroughFullAddressValue.concat(addressDelimiter).concat(advisingThruFourthAddressValue);
        }
      }
    }
    const advisingThruCountryValue =
    this.form.get(this.ADVISE_THRU_COUNTRY)?.value;
    if(advisingThruCountryValue !== undefined && advisingThruCountryValue !== null &&
      advisingThruCountryValue !== '' && advisingThruCountryValue !== ' ') {
      if(typeof(advisingThruCountryValue) === FccGlobalConstant.OBJECT) {
        this.advisingThroughFullAddressValue =
        this.advisingThroughFullAddressValue.concat(addressDelimiter).concat(advisingThruCountryValue['label']);
      } else {
        this.advisingThroughFullAddressValue =
        this.advisingThroughFullAddressValue.concat(addressDelimiter).concat(advisingThruCountryValue);
      }
    }
    this.patchFieldValueAndParameters(this.form.get(this.adviceThroughClubbedAddress), this.advisingThroughFullAddressValue,
        { readonly: true });
    this.form.get(this.adviceThroughClubbedAddress).updateValueAndValidity();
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

  updateCountry() {
    if (this.form.get(this.ADVISE_THRU_COUNTRY) && this.form.get(this.ADVISE_THRU_COUNTRY).value) {
      const applicantcountry = this.productStateService.getTabValue(this.form.get(this.ADVISE_THRU_COUNTRY));
      const applicantcountryLabel = this.country.filter( task => task.value.label === applicantcountry);
      const applicantcountryName = this.country.filter( task => task.value.name === applicantcountry);
      if (applicantcountryLabel !== undefined && applicantcountryLabel !== null && applicantcountryLabel.length > 0) {
        this.form.get(this.ADVISE_THRU_COUNTRY).setValue(applicantcountryLabel[0].value);
      } else if (applicantcountryName !== undefined && applicantcountryName !== null && applicantcountryName.length > 0) {
        this.form.get(this.ADVISE_THRU_COUNTRY).setValue(applicantcountryName[0].value);
      }
  }
}

  getCountryDetail() {
    this.commonService.getCountries().subscribe(data => {
     this.updateCountries(data);
     this.updateCountry();
    });
  }

  initializeFormGroup() {
    this.form = this.formControlService.getFormControls(this.data);
  }

  clearingFormValidators(fields: any){
    for (let i = 0; i < fields.length; i++) {
      this.form.get(fields[i])?.clearValidators();
    }
  }

  onClickAdvThroughBankIcons() {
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
    this.resolverService.getSearchData(header, obj);
    this.adviseThroughBankResponse = this.searchLayoutService.searchLayoutDataSubject.subscribe((responseAdvThru) => {

      if (responseAdvThru && responseAdvThru !== null && responseAdvThru.responseData && responseAdvThru.responseData !== null) {
        responseAdvThru.responseData.ISO_CODE ? this.form.get('advThroughswiftCode').patchValue(responseAdvThru.responseData.ISO_CODE) :
        this.form.get('advThroughswiftCode').patchValue(responseAdvThru.responseData[4]);
        responseAdvThru.responseData.NAME ? this.form.get('adviceThroughName').patchValue(responseAdvThru.responseData.NAME) :
        this.form.get('adviceThroughName').patchValue(responseAdvThru.responseData[0]);
        if (this.isStructuredAddressEnabled) {
          let addressJSON = undefined;
          const addressTypeCode = this.structuredAddressService.getAddressTypeCodeByConfig(this.commonService.addressType, false);

          if (addressTypeCode === FccGlobalConstant.POSTAL_ADDRESS_PA) {
            addressJSON = FccGlobalConstant.POSTAL_ADDRESS;
          } else if (addressTypeCode === FccGlobalConstant.SWIFT_ADDRESS_SA) {
            addressJSON = FccGlobalConstant.SWIFT_ADDRESS_LOWERCASE;
          }
          this.structuredAddressService.
          updateStructureFieldAddress(FccGlobalConstant.ADVISING_THROUGH_BANK_PREFIX, this.form, responseAdvThru.responseData
            , addressTypeCode, true);
        }
        else
        {
        responseAdvThru.responseData.ADDRESS_LINE_1 ? this.form.get('adviceThroughFirstAddress')
        .patchValue(responseAdvThru.responseData.ADDRESS_LINE_1) :
        this.form.get('adviceThroughFirstAddress').patchValue(responseAdvThru.responseData[1]);
        responseAdvThru.responseData.ADDRESS_LINE_2 ? this.form.get('adviceThroughSecondAddress')
        .patchValue(responseAdvThru.responseData.ADDRESS_LINE_2) :
        this.form.get('adviceThroughSecondAddress').patchValue(responseAdvThru.responseData[2]);
        responseAdvThru.responseData.DOM ? this.form.get('adviceThroughThirdAddress').patchValue(responseAdvThru.responseData.DOM) :
        this.form.get('adviceThroughThirdAddress').patchValue(responseAdvThru.responseData[3]);
        if (this.mode !== FccBusinessConstantsService.SWIFT && responseAdvThru.responseData.ADDRESS_LINE_4 != null) {
          this.form.get('adviceThroughFourthAddress').patchValue(responseAdvThru.responseData.ADDRESS_LINE_4);
        }
      }
      this.form.get(this.ADVISE_THRU_NAME).markAsTouched();
      if (responseAdvThru.responseData.COUNTRY && this.form.get(this.ADVISE_THRU_COUNTRY)) {
        this.form.get(this.ADVISE_THRU_COUNTRY).setValue(responseAdvThru.responseData.COUNTRY);
        this.updateCountry();
      }
      if (responseAdvThru.responseData[8] && this.form.get(this.ADVISE_THRU_COUNTRY)) {
        this.form.get(this.ADVISE_THRU_COUNTRY).setValue(responseAdvThru.responseData[8]);
        this.updateCountry();
      }
        const val: string = this.form.get('advThroughswiftCode').value;
        const regex = new RegExp(this.swifCodeRegex);
        if(this.commonService.isnonEMptyString(val) && !regex.test(val)) {
          this.form.get('advThroughswiftCode').setErrors({ invalidBICError: true });
          this.form.get('advThroughswiftCode').markAsDirty();
          this.form.get('advThroughswiftCode').markAsTouched();
        }
        this.form.updateValueAndValidity();
        if (FccGlobalConstant.N002_AMEND === tnxType) {
          if ( this.form.get('adviceThroughName').value == null || this.form.get('adviceThroughName').value === '') {
            this.addAmendLabelIcon(this.form.get('advThroughswiftCode'), this.form.controls);
          } else {
            this.addAmendLabelIcon(this.form.get('advThroughswiftCode'), this.form.controls);
            this.addAmendLabelIconDataFromPopup(this.form.get('advThroughswiftCode'), this.form.controls);
          }
        }
      }
    });
  }

  ngOnDestroy() {

    const form1 = this.stateService.getSectionData('paymentDetails', undefined, false);
    if (form1.get('paymentDetailsBankEntity').value === '08') {
      form1.get('paymentDetailsBankName').setValue(this.form.get('adviceThroughName').value);
      form1.get("paymentDetailsBankFirstAddress").setValue(this.form.get("adviceThroughFirstAddress").value);
      form1.get("paymentDetailsBankSecondAddress").setValue(this.form.get("adviceThroughSecondAddress").value);
      form1.get("paymentDetailsBankThirdAddress").setValue(this.form.get("adviceThroughThirdAddress").value);
      form1.get("paymentDetailsBankFourthAddress").setValue(this.form.get("adviceThroughFourthAddress").value);
      form1.updateValueAndValidity();
    }
    this.parentForm.controls[this.controlName] = this.form;
    if (this.adviseThroughBankResponse !== undefined) {
      this.searchLayoutService.searchLayoutDataSubject.unsubscribe();
      this.adviseThroughBankResponse = null;
      this.searchLayoutService.searchLayoutDataSubject = new BehaviorSubject(null);
    }
  }
  onFocusAdviceThroughSecondAddress() {
    const checknull = this.form.get('adviceThroughFirstAddress').value;
    if (checknull === null || (checknull !== null && checknull.length === 0 ) ) {
     this.updatingValidity('adviceThroughFirstAddress');
    }
  }

  updatingValidity(controlName) {

    this.form.controls[controlName].markAsDirty();
    if (this.confirmationPartyValue === '01') {
      this.form.addFCCValidators(controlName, Validators.required, 1);
     }
    this.form.get(controlName).updateValueAndValidity();

  }

  updatingRegex(controlName) {
    this.form.get(controlName).clearValidators();
    if (this.mode === FccBusinessConstantsService.SWIFT ||
      (this.mode[0] && this.mode[0].value === FccBusinessConstantsService.SWIFT)){
      this.form.addFCCValidators(controlName, Validators.pattern(this.swiftXcharRegex), 0);
    }
    this.form.get(controlName)[this.params][this.maxlength] = this.appBenNameLength;
    this.form.get(controlName).updateValueAndValidity();
  }

  onBlurAdviceThroughFirstAddress() {
    const checkvalue = this.form.get('adviceThroughSecondAddress').value;
    const checkFirstnull = this.form.get('adviceThroughFirstAddress').value;
    const checkThird = this.form.get('adviceThroughThirdAddress').value;
    const checkFourth = this.form.get('adviceThroughFourthAddress').value;
    if ((checkvalue === null && checkFirstnull === null && checkThird === null && checkFourth === null ) ||
    (checkvalue !== null && checkvalue.length === 0 && checkFirstnull === null &&
      checkThird !== null && checkThird.length === 0 && checkFourth !== null && checkFourth.length === 0 ) ) {
           this.updatingValidity('adviceThroughFirstAddress');
    } else if ((checkFirstnull === null || (checkFirstnull !== null && checkFirstnull.length === 0 ))
    && ((checkThird !== null && checkThird.length !== 0) ||
    (checkFourth !== null && checkFourth.length !== 0 ) || (checkvalue !== null && checkvalue.length !== 0)) ) {
      this.updatingValidity('adviceThroughFirstAddress');
    }

    if ((checkvalue === null && checkThird === null && checkFourth === null ) ||
    (checkvalue !== null && checkvalue.length === 0 &&
      checkThird !== null && checkThird.length === 0 && checkFourth !== null && checkFourth.length === 0 ) ) {
        this.updatingRegex('adviceThroughFirstAddress');
      }
  }

  onBlurAdviceThroughSecondAddress() {
    const checkFirstnull = this.form.get('adviceThroughFirstAddress').value;
    const checkvalue = this.form.get('adviceThroughSecondAddress').value;
    const checkThird = this.form.get('adviceThroughThirdAddress').value;
    const checkFourth = this.form.get('adviceThroughFourthAddress').value;
    if ( (checkFirstnull === null && checkvalue === null && checkThird === null && checkFourth === null )
    || (checkvalue !== null && checkvalue.length === 0 &&
      checkFirstnull !== null && checkFirstnull.length === 0 &&
      checkThird !== null && checkThird.length === 0 &&
      checkFourth !== null && checkFourth.length === 0 ) ) {
           this.updatingRegex('adviceThroughFirstAddress');
    } else if ((checkvalue === null || (checkvalue !== null && checkvalue.length === 0 ))
    && ((checkThird !== null && checkThird.length !== 0) ||
      (checkFourth !== null && checkFourth.length !== 0 )) ) {
        this.updatingValidity('adviceThroughSecondAddress');
      }
  }

  onFocusAdviceThroughThirdAddress() {
    const checkFirstnull = this.form.get('adviceThroughFirstAddress').value;
    const checkSecondnull = this.form.get('adviceThroughSecondAddress').value;
    if (checkFirstnull === null || (checkFirstnull !== null && checkFirstnull.length === 0 )) {
      this.updatingValidity('adviceThroughFirstAddress');

    }
    if (checkSecondnull === null || (checkSecondnull !== null && checkSecondnull.length === 0 )) {
      this.updatingValidity('adviceThroughSecondAddress');
    }
  }

  onBlurAdviceThroughThirdAddress() {
    this.handleThirdAddressField();
  }

  handleThirdAddressField() {
    const checknull = this.form.get('adviceThroughThirdAddress').value;
    const checkFirst = this.form.get('adviceThroughFirstAddress').value;
    const checkSecond = this.form.get('adviceThroughSecondAddress').value;
    const checkFourth = this.form.get('adviceThroughFourthAddress').value;
    if ((checknull === null && checkFirst === null && checkSecond === null ) ||
    (checknull !== null && checknull.length === 0 &&
      checkFirst !== null && checkFirst.length === 0 &&
      checkSecond !== null && checkSecond.length === 0 &&
      checkFourth !== null && checkFourth.length === 0 )) {
      this.updatingRegex('adviceThroughFirstAddress');
      this.updatingRegex('adviceThroughSecondAddress');
    } else if ((checknull === null || (checknull !== null && checknull.length === 0 ))
    && ((checkFirst !== null && checkFirst.length > 0) ||
      (checkSecond !== null && checkSecond.length > 0 ) || (checkFourth !== null && checkFourth.length > 0 )) ) {
        this.updatingValidity('adviceThroughThirdAddress');
      }

    if ((checkSecond === null || (checkSecond !== null && checkSecond.length === 0 ) ) &&
      ( (checknull === null || (checknull !== null && checknull.length === 0)) && (checkFourth !== null && checkFourth.length === 0 ) )) {
        this.updatingRegex('adviceThroughSecondAddress');
        this.updatingRegex('adviceThroughThirdAddress');
    }
  }

  onFocusAdviceThroughFourthAddress() {
    const checkFirstnull = this.form.get('adviceThroughFirstAddress').value;
    const checkSecondnull = this.form.get('adviceThroughSecondAddress').value;
    const checkThirdnull = this.form.get('adviceThroughThirdAddress').value;
    if (checkFirstnull === null || (checkFirstnull !== null && checkFirstnull.length === 0 )) {
      this.updatingValidity('adviceThroughFirstAddress');
   }
    if (checkSecondnull === null || (checkSecondnull !== null && checkSecondnull.length === 0 )) {
      this.updatingValidity('adviceThroughSecondAddress');
    }
    if (checkThirdnull === null || (checkThirdnull !== null && checkThirdnull.length === 0 )) {
      this.updatingValidity('adviceThroughThirdAddress');
    }
  }

  onBlurAdviceThroughFourthAddress() {
    this.handleForthAddressField();
  }

  handleForthAddressField() {
    const checknull = this.form.get('adviceThroughFourthAddress').value;
    const checkFirst = this.form.get('adviceThroughFirstAddress').value;
    const checkSecond = this.form.get('adviceThroughSecondAddress').value;
    const checkThird = this.form.get('adviceThroughThirdAddress').value;
    if ((checknull === null && checkFirst === null && checkSecond === null && checkThird === null )
    || (checknull !== null && checknull.length === 0 &&
      checkFirst !== null && checkFirst.length === 0 && checkSecond !== null && checkSecond.length === 0 &&
      checkThird !== null && checkThird.length === 0 )) {
      this.updatingRegex('adviceThroughFirstAddress');
      this.updatingRegex('adviceThroughSecondAddress');
      this.updatingRegex('adviceThroughThirdAddress');
    }

    if ((checkThird === null || (checkThird !== null && checkThird.length === 0 ) ) &&
    ( (checknull === null || (checknull !== null && checknull.length === 0)))) {
    this.updatingRegex('adviceThroughFourthAddress');
    this.updatingRegex('adviceThroughThirdAddress');
  }
    if ((checkSecond === null || (checkSecond !== null && checkSecond.length === 0 ) ) &&
  ( (checknull === null || (checknull !== null && checknull.length === 0)))) {
  this.updatingRegex('adviceThroughSecondAddress');
}
    if ((checkFirst === null || (checkFirst !== null && checkFirst.length === 0 ) ) &&
( (checknull === null || (checknull !== null && checknull.length === 0)))) {
this.updatingRegex('adviceThroughSecondAddress');
}
  }

  onKeyupAdvThroughBankIcons(event) {
    const keycodeIs = event.which || event.keyCode;
    if (keycodeIs === this.lcConstant.thirteen) {
      this.onClickAdvThroughBankIcons();
    }
  }
  onBlurAdvThroughswiftCode() {
    this.tradeCommonService.handleBlurSwiftCode(this.form, FccGlobalConstant.ADVISE_SWIFT_CODE, this.swifCodeRegex);
  }

  onKeyupAdvThroughswiftCode() {
    this.tradeCommonService.handleKeyupSwiftCode(this.form, FccGlobalConstant.ADVISE_SWIFT_CODE);
  }
}
