import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService } from 'primeng';
import { Dialog } from 'primeng/dialog';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { BehaviorSubject } from 'rxjs';

import { FCCFormControl, FCCFormGroup } from '../../../../../../base/model/fcc-control.model';
import { FccBusinessConstantsService } from '../../../../../../common/core/fcc-business-constants.service';
import { FccGlobalConstantService } from '../../../../../../common/core/fcc-global-constant.service';
import { FccGlobalConstant } from '../../../../../../common/core/fcc-global-constants';
import { EventEmitterService } from '../../../../../../common/services/event-emitter-service';
import { ResolverService } from '../../../../../../common/services/resolver.service';
import { SearchLayoutService } from '../../../../../../common/services/search-layout.service';
import { LcConstant } from '../../../common/model/constant';
import { ProductStateService } from '../../../common/services/product-state.service';
import { CurrencyConverterPipe } from '../../pipes/currency-converter.pipe';
import { CustomCommasInCurrenciesPipe } from '../../pipes/custom-commas-in-currencies.pipe';
import { FilelistService } from '../../services/filelist.service';
import { FormControlService } from '../../services/form-control.service';
import { UtilityService } from '../../services/utility.service';
import { LcProductComponent } from '../lc-product/lc-product.component';
import { BankDetails } from './../../../../../../common/model/bankDetails';
import { CommonService } from './../../../../../../common/services/common.service';
import { CorporateCommonService } from './../../../../../../corporate/common/services/common.service';
import { LcProductService } from '../../../services/lc-product.service';
import { HOST_COMPONENT } from './../../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { StructuredAddressService } from './../../../../../common/services/structured-address.service';
import { CountryList } from './../../../../../../common/model/countryList';
import { TradeCommonService } from './../../../../common/service/trade-common.service';


@Component({
  selector: 'app-advising-bank',
  templateUrl: './advising-bank.component.html',
  styleUrls: ['./advising-bank.component.scss'],
  providers: [DialogService, { provide: HOST_COMPONENT, useExisting: AdvisingBankComponent }]
})
export class AdvisingBankComponent extends LcProductComponent implements OnInit, OnDestroy {

  @Input() parentForm: FCCFormGroup;
  @Input() data;
  @Input() controlName;
  @ViewChild(Dialog) public dialog;
  form: FCCFormGroup;
  module = '';
  mode;
  lcConstant = new LcConstant();
  params = this.lcConstant.params;
  rendered = this.lcConstant.rendered;
  maxlength = this.lcConstant.maximumlength;
  swifCodeRegex: any;
  appBenAddressRegex: any;
  appBenNameLength: any;
  fullAddressLength1024 = this.lcConstant.fullAddressLength1024;
  advisingBankResponse;
  bankDetails: BankDetails;
  corporateBanks = [];
  swiftXcharRegex: any;
  fieldNames = [];
  regexType: string;
  swiftZchar;
  productCode: any;
  tnxTypeCode;
  confirmationPartyValue;
  isStructuredAddressEnabled: boolean;
  country = [];
  countryList: CountryList;
  advisingBankFullAddressValue: any;
  screenMode;
  ADVISING_BANK_COUNTRY = 'advisingBankcountry';
  ADVISING_BANK_NAME = 'advisingBankName';
  advisingBankClubbedAddress = 'advisingBankclubbedAddress';

  constructor(protected stateService: ProductStateService, protected emitterService: EventEmitterService,
              protected formControlService: FormControlService, protected commonService: CommonService,
              protected translateService: TranslateService, protected searchLayoutService: SearchLayoutService,
              protected corporateCommonService: CorporateCommonService, protected fccGlobalConstantService: FccGlobalConstantService,
              protected resolverService: ResolverService, protected confirmationService: ConfirmationService,
              protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe, protected utilityService: UtilityService,
              protected fileList: FilelistService, protected dialogRef: DynamicDialogRef,
              protected currencyConverterPipe: CurrencyConverterPipe, protected lcProductService: LcProductService,
              protected structuredAddressService: StructuredAddressService, protected tradeCommonService: TradeCommonService
  ) {
    super(emitterService, stateService, commonService, translateService, confirmationService, customCommasInCurrenciesPipe,
          searchLayoutService, utilityService, resolverService, fileList, dialogRef, currencyConverterPipe, lcProductService);
  }

  ngOnInit(): void {
    this.mode = this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('transmissionMode').value;
    this.tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
    this.confirmationPartyValue = this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('confirmationOptions').value;
    if (this.tnxTypeCode && this.tnxTypeCode === FccGlobalConstant.N002_AMEND && this.stateService.
      getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('transmissionMode').value[0] ) {
      this.mode = this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('transmissionMode').value[0].value;
    }
    this.productCode = this.commonService.getQueryParametersFromKey (FccGlobalConstant.PRODUCT);
    this.screenMode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    const obj = this.parentForm.controls[this.controlName];
    if (obj !== null) {
      this.form = obj as FCCFormGroup;
    }
    this.fieldNames = ['advisingBankName', 'advisingBankFirstAddress',
    'advisingBankSecondAddress', 'advisingBankThirdAddress', 'advisingBankFourthAddress', 'advisingBankFullAddress'];
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.swifCodeRegex = response.bigSwiftCode;
        this.appBenAddressRegex = response.BeneficiaryAddressRegex;
        this.appBenNameLength = response.BeneficiaryNameLength;
        this.swiftXcharRegex = response.swiftXCharacterSet;
        this.swiftZchar = response.swiftZChar;
        this.isStructuredAddressEnabled = response.enableStructuredAddress;
        this.clearingFormValidators(['advisingswiftCode', 'advisingBankName', 'advisingBankFirstAddress',
          'advisingBankSecondAddress', 'advisingBankThirdAddress', 'advisingBankFourthAddress', 'advisingBankFullAddress']);
        if ((this.mode === FccBusinessConstantsService.SWIFT ||
          (this.mode && this.mode[0] && this.mode[0].value === FccBusinessConstantsService.SWIFT))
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
          if (this.form.get('advisingswiftCode').value !== null && this.form.get('advisingswiftCode').value !== undefined ) {
              this.form.addFCCValidators('advisingswiftCode', Validators.pattern(this.swifCodeRegex), 0);
          }
        }
        if (this.tnxTypeCode !== FccGlobalConstant.N002_AMEND) {
          this.form.addFCCValidators('advisingswiftCode', Validators.pattern(this.swifCodeRegex), 0);
        }
        if(this.form.get('advisingBankName')) {
          this.form.get('advisingBankName')[this.params][this.maxlength] = this.appBenNameLength;
        }
        if(this.form.get('advisingBankFirstAddress')) {
          this.form.get('advisingBankFirstAddress')[this.params][this.maxlength] = this.appBenNameLength;
        }
        if(this.form.get('advisingBankSecondAddress')) {
          this.form.get('advisingBankSecondAddress')[this.params][this.maxlength] = this.appBenNameLength;
        }
        if(this.form.get('advisingBankThirdAddress')) {
          this.form.get('advisingBankThirdAddress')[this.params][this.maxlength] = this.appBenNameLength;
        }
        if(this.form.get('advisingBankFourthAddress')) {
          this.form.get('advisingBankFourthAddress')[this.params][this.maxlength] = this.appBenNameLength;
        }
        if(this.form.get('advisingBankFullAddress')) {
          this.form.get('advisingBankFullAddress')[this.params][this.maxlength] = FccGlobalConstant.LENGTH_1024;
        }
      }
    });
    if(this.form.get('advisingBankFullAddress')) {
      this.form.get('advisingBankFullAddress')[this.params][this.rendered] = false;
    }
    if(this.form.get('advisingBankFirstAddress')) {
      this.form.get('advisingBankFirstAddress')[this.params][this.rendered] = true;
    }
    if(this.form.get('advisingBankSecondAddress')) {
      this.form.get('advisingBankSecondAddress')[this.params][this.rendered] = true;
    }
    if(this.form.get('advisingBankThirdAddress')) {
      this.form.get('advisingBankThirdAddress')[this.params][this.rendered] = true;
    }
    if(this.form.get('advisingBankFourthAddress')) {
        if (this.mode !== FccBusinessConstantsService.SWIFT) {
          this.form.get('advisingBankFourthAddress')[this.params][this.rendered] = true;
        } else {
          this.form.get('advisingBankFourthAddress')[this.params][this.rendered] = false;
      }
    }
    if(this.form.get('advisingBankFullAddress')) {
      this.form.get('advisingBankFullAddress').reset();
    }

    if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      this.amendFormFields();

    }

    if (this.screenMode === FccGlobalConstant.DRAFT_OPTION){
      this.form.markAllAsTouched();
      this.form.updateValueAndValidity();
    }
    this.structuredAddressService
    .handleMTMXAddressfields(this.form, FccGlobalConstant.ADVISING_BANK_PREFIX, this.productCode, this.mode, false);
    if(this.isStructuredAddressEnabled === true) {
      this.structuredAddressService.handleBankNameValueChange(this.form, FccGlobalConstant.ADVISING_BANK_PREFIX);
      this.form.get(this.ADVISING_BANK_NAME)[this.params][this.maxlength] = FccGlobalConstant.LENGTH_140;
    }
    this.getCountryDetail();
    this.patchFieldParameters(this.form.get('advisingBankcountry'), { options: this.country });
    if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      if(this.isStructuredAddressEnabled) {
        this.structuredAddressService.handleReadOnlyStructuredFields(this.form, FccGlobalConstant.ADVISING_BANK_PREFIX);
      }
      this.structuredAddressService.handleAmendFields(this.form, FccGlobalConstant.ADVISING_BANK_PREFIX);
      if(this.screenMode === FccGlobalConstant.DRAFT_OPTION || this.screenMode === FccGlobalConstant.EXISTING ||
        this.operation === FccGlobalConstant.LIST_INQUIRY) {
        this.form.get(this.advisingBankClubbedAddress)[this.params][this.rendered] = true;
      }
    }
    const advisingBankHeader = this.form.get('advisingBankHeader');
    const advisingswiftCode = this.form.get('advisingswiftCode');
    const advisingBankName = this.form.get('advisingBankName');
    const advisingBankclubbedAddress = this.form.get('advisingBankclubbedAddress');
    if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND && this.screenMode === FccGlobalConstant.DRAFT_OPTION){
    if (
      (advisingswiftCode?.value === advisingswiftCode?.['params']?.previousCompareValue) &&
      (advisingBankName?.value === advisingBankName?.['params']?.previousCompareValue) &&
      (advisingBankclubbedAddress?.value === advisingBankclubbedAddress?.['params']?.previousValue)
  ) {
      this.removeAmendLabel(advisingBankHeader);
  }
}
    this.form.updateValueAndValidity();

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

  amendFormFields() {
    const addressDelimiter = ', ';
    this.handleAmendAdvising(addressDelimiter);
    this.patchFieldParameters(this.form.get(this.advisingBankClubbedAddress), { previousValue: this.advisingBankFullAddressValue });
    this.patchFieldParameters(this.form.get('advisingBankHeader'), { infoIcon: false, isAmendedLabel: false, });

    if(this.form.get(this.ADVISING_BANK_COUNTRY)) {
      this.form.get(this.ADVISING_BANK_COUNTRY)[this.params][this.rendered] = false;

    }
  }



  removeAmendLabel(control){
    this.patchFieldParameters(control, { infoIcon: false, isAmendedLabel: false, });
  }

  onClickAdvisingBankIcons() {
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
    this.advisingBankResponse = this.searchLayoutService.searchLayoutDataSubject.subscribe((advResponse) => {

      if (advResponse && advResponse !== null && advResponse.responseData && advResponse.responseData !== null) {
        advResponse.responseData.ISO_CODE ? this.form.get('advisingswiftCode').patchValue(advResponse.responseData.ISO_CODE) :
        this.form.get('advisingswiftCode').patchValue(advResponse.responseData[4]);
        advResponse.responseData.NAME ? this.form.get('advisingBankName')?.patchValue(advResponse.responseData.NAME) :
        this.form.get('advisingBankName')?.patchValue(advResponse.responseData[0]);
        if (this.isStructuredAddressEnabled) {
          let addressJSON = undefined;
        const addressTypeCode = this.structuredAddressService.getAddressTypeCodeByConfig(this.commonService.addressType, false);
        if (addressTypeCode === FccGlobalConstant.POSTAL_ADDRESS_PA) {
          addressJSON = FccGlobalConstant.POSTAL_ADDRESS;
        } else if (addressTypeCode === FccGlobalConstant.SWIFT_ADDRESS_SA) {
          addressJSON = FccGlobalConstant.SWIFT_ADDRESS_LOWERCASE;
        }
          this.structuredAddressService.
          updateStructureFieldAddress(FccGlobalConstant.ADVISING_BANK_PREFIX, this.form, advResponse.responseData,
            addressTypeCode, true);
        }
        else
        {
        advResponse.responseData.ADDRESS_LINE_1 ? this.form.get('advisingBankFirstAddress')
        .patchValue(advResponse.responseData.ADDRESS_LINE_1) :
        this.form.get('advisingBankFirstAddress').patchValue(advResponse.responseData[1]);
        advResponse.responseData.ADDRESS_LINE_2 ? this.form.get('advisingBankSecondAddress')
        .patchValue(advResponse.responseData.ADDRESS_LINE_2) :
        this.form.get('advisingBankSecondAddress').patchValue(advResponse.responseData[2]);
        advResponse.responseData.DOM ? this.form.get('advisingBankThirdAddress').patchValue(advResponse.responseData.DOM) :
        this.form.get('advisingBankThirdAddress').patchValue(advResponse.responseData[3]);
        if (this.mode !== FccBusinessConstantsService.SWIFT && advResponse.responseData.ADDRESS_LINE_4 != null) {
          this.form.get('advisingBankFourthdAddress').patchValue(advResponse.responseData.ADDRESS_LINE_4);
        }
      }
      this.form.get(this.ADVISING_BANK_NAME).markAsTouched();
      if (advResponse.responseData.COUNTRY && this.form.get(this.ADVISING_BANK_COUNTRY)) {
        this.form.get(this.ADVISING_BANK_COUNTRY).setValue(advResponse.responseData.COUNTRY);
        this.updateCountry();
      }
      if (advResponse.responseData[8] && this.form.get(this.ADVISING_BANK_COUNTRY)) {
        this.form.get(this.ADVISING_BANK_COUNTRY).setValue(advResponse.responseData[8]);
        this.updateCountry();
      }
        const val: string = this.form.get('advisingswiftCode').value;
        const regex = new RegExp(this.swifCodeRegex);
        if(this.commonService.isnonEMptyString(val) && !regex.test(val)) {
          this.form.get('advisingswiftCode').setErrors({ invalidBICError: true });
          this.form.get('advisingswiftCode').markAsDirty();
          this.form.get('advisingswiftCode').markAsTouched();
        }
        this.form.updateValueAndValidity();
        if (FccGlobalConstant.N002_AMEND === tnxType) {
          if ( this.form.get('advisingBankName') && (this.form.get('advisingBankName').value == null 
          || this.form.get('advisingBankName').value === '')) {
            this.addAmendLabelIcon(this.form.get('advisingswiftCode'), this.form.controls);
          } else {
            this.addAmendLabelIcon(this.form.get('advisingswiftCode'), this.form.controls);
            this.addAmendLabelIconDataFromPopup(this.form.get('advisingswiftCode'), this.form.controls);
          }
        }
      }
    });
  }

  updateCountry() {
    if (this.form.get(this.ADVISING_BANK_COUNTRY) && this.form.get(this.ADVISING_BANK_COUNTRY).value) {
      const applicantcountry = this.productStateService.getTabValue(this.form.get(this.ADVISING_BANK_COUNTRY));
      const applicantcountryLabel = this.country.filter( task => task.value.label === applicantcountry);
      const applicantcountryName = this.country.filter( task => task.value.name === applicantcountry);
      if (applicantcountryLabel !== undefined && applicantcountryLabel !== null && applicantcountryLabel.length > 0) {
        this.form.get(this.ADVISING_BANK_COUNTRY).setValue(applicantcountryLabel[0].value);
      } else if (applicantcountryName !== undefined && applicantcountryName !== null && applicantcountryName.length > 0) {
        this.form.get(this.ADVISING_BANK_COUNTRY).setValue(applicantcountryName[0].value);
      }
  }
}

  handleAmendAdvising(addressDelimiter) {
    if(this.form.get('advisingBankName')) {
      this.form.get('advisingBankName')[this.params][this.rendered] = true;
    }
    if (this.commonService.isNonEmptyField('advisingBankFirstAddress', this.form)) {
      this.form.get('advisingBankFirstAddress')[this.params][this.rendered] = false;
      this.form.get('advisingBankFirstAddress').clearValidators();
    }
    if (this.commonService.isNonEmptyField('advisingBankSecondAddress', this.form)) {
      this.form.get('advisingBankSecondAddress')[this.params][this.rendered] = false;
      this.form.get('advisingBankSecondAddress').clearValidators();
    }
    if (this.commonService.isNonEmptyField('advisingBankThirdAddress', this.form)) {
      this.form.get('advisingBankThirdAddress')[this.params][this.rendered] = false;
      this.form.get('advisingBankThirdAddress').clearValidators();
    }
    if (this.form.get('advisingBankFourthAddress') !== undefined && this.form.get('advisingBankFourthAddress') !== null) {
      this.form.get('advisingBankFourthAddress')[this.params][this.rendered] = false;
      this.form.get('advisingBankFourthAddress').clearValidators();
      this.setMandatoryFields(this.form, ['advisingBankFourthAddress'], false);
    }
    this.form.get(this.advisingBankClubbedAddress)[this.params][this.rendered] = true;
    const clubbedControl = this.form.get(this.advisingBankClubbedAddress) as FCCFormControl;
    const isadvisingBankMigrated =
    this.structuredAddressService.isNewAddressDataAvailable(clubbedControl, this.form.controls);
    if(this.isStructuredAddressEnabled && isadvisingBankMigrated) {
      this.advisingBankFullAddressValue = this.structuredAddressService.getClubbedData(this.form, FccGlobalConstant.ADVISING_BANK_PREFIX);

    } else {
      const advisingBankFirstAddressValue =
      this.form.get("advisingBankFirstAddress")?.value;
      const advisingBankSecondAddressValue =
      this.form.get("advisingBankSecondAddress")?.value;
      const advisingBankThirdAddressValue =
      this.form.get("advisingBankThirdAddress")?.value;

      this.advisingBankFullAddressValue = advisingBankFirstAddressValue;
      if (this.commonService.isnonBlankString(advisingBankSecondAddressValue)) {
        this.advisingBankFullAddressValue =
        this.advisingBankFullAddressValue.concat(addressDelimiter).concat(advisingBankSecondAddressValue);
      }
      if (this.commonService.isnonBlankString(advisingBankThirdAddressValue)) {
        this.advisingBankFullAddressValue =
        this.advisingBankFullAddressValue.concat(addressDelimiter).concat(advisingBankThirdAddressValue);
      }
      if (this.mode !== FccBusinessConstantsService.SWIFT) {
        const advisingBankFourthAddressValue =
        this.form.get("advisingBankFourthAddress")?.value;
        if (this.commonService.isnonBlankString(advisingBankFourthAddressValue)) {
          this.advisingBankFullAddressValue =
          this.advisingBankFullAddressValue.concat(addressDelimiter).concat(advisingBankFourthAddressValue);
        }
      }
    }
    const advisingBankCountryValue =
    this.form.get(this.ADVISING_BANK_COUNTRY)?.value;
    if(advisingBankCountryValue !== undefined && advisingBankCountryValue !== null &&
      advisingBankCountryValue !== '' && advisingBankCountryValue !== ' ') {
      if(typeof(advisingBankCountryValue) === FccGlobalConstant.OBJECT) {
        this.advisingBankFullAddressValue =
        this.advisingBankFullAddressValue.concat(addressDelimiter).concat(advisingBankCountryValue['label']);
      } else {
        this.advisingBankFullAddressValue =
        this.advisingBankFullAddressValue.concat(addressDelimiter).concat(advisingBankCountryValue);
      }
    }
    this.patchFieldValueAndParameters(this.form.get(this.advisingBankClubbedAddress), this.advisingBankFullAddressValue,
        { readonly: true });
    // this.patchFieldParameters(this.form.get(this.advisingBankClubbedAddress), { previousValue: this.advisingBankFullAddressValue });
    this.form.get(this.advisingBankClubbedAddress).updateValueAndValidity();
  }

  ngOnDestroy() {

    const form1 = this.stateService.getSectionData('paymentDetails', undefined, false);
    if (form1.get('paymentDetailsBankEntity').value === '08') {
      if(this.form.get('advisingBankName')) {
        form1.get('paymentDetailsBankName').setValue(this.form.get('advisingBankName').value);
      }
      if(this.form.get('advisingBankFirstAddress')) {
        form1.get("paymentDetailsBankFirstAddress").setValue(this.form.get("advisingBankFirstAddress").value);
      }
      if(this.form.get("advisingBankSecondAddress")) {
        form1.get("paymentDetailsBankSecondAddress").setValue(this.form.get("advisingBankSecondAddress").value);
      } 
      if(this.form.get("advisingBankThirdAddress")) {
        form1.get("paymentDetailsBankThirdAddress").setValue(this.form.get("advisingBankThirdAddress").value);
      }
      if(this.form.get("advisingBankFourthAddress")) {
        form1.get("paymentDetailsBankFourthAddress").setValue(this.form.get("advisingBankFourthAddress").value);
      }
      form1.updateValueAndValidity();
    }
    this.parentForm.controls[this.controlName] = this.form;
    if (this.advisingBankResponse !== undefined) {
      this.searchLayoutService.searchLayoutDataSubject.unsubscribe();
      this.advisingBankResponse = null;
      this.searchLayoutService.searchLayoutDataSubject = new BehaviorSubject(null);
    }
  }

  clearingFormValidators(fields: any){
    for (let i = 0; i < fields.length; i++) {
      this.form.get(fields[i])?.clearValidators();
    }
  }

  onFocusAdvisingBankSecondAddress() {
    const checknull = this.form.get('advisingBankFirstAddress').value;
    if (checknull === null || (checknull !== null && checknull.length === 0 ) ) {
     this.updatingValidity('advisingBankFirstAddress');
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

  onBlurAdvisingBankFirstAddress() {
    const checkvalue = this.form.get('advisingBankSecondAddress').value;
    const checkFirstnull = this.form.get('advisingBankFirstAddress').value;
    const checkThird = this.form.get('advisingBankThirdAddress').value;
    const checkFourth = this.form.get('advisingBankFourthAddress').value;
    if ((checkvalue === null && checkFirstnull === null && checkThird === null && checkFourth === null ) ||
    (checkvalue !== null && checkvalue.length === 0 && checkFirstnull === null &&
      checkThird !== null && checkThird.length === 0 && checkFourth !== null && checkFourth.length === 0 ) ) {
           this.updatingValidity('advisingBankFirstAddress');
    } else if ((checkFirstnull === null || (checkFirstnull !== null && checkFirstnull.length === 0 ))
    && ((checkThird !== null && checkThird.length !== 0) ||
    (checkFourth !== null && checkFourth.length !== 0 ) || (checkvalue !== null && checkvalue.length !== 0)) ) {
      this.updatingValidity('advisingBankFirstAddress');
    }

    if ((checkvalue === null && checkThird === null && checkFourth === null ) ||
    (checkvalue !== null && checkvalue.length === 0 &&
      checkThird !== null && checkThird.length === 0 && checkFourth !== null && checkFourth.length === 0 ) ) {
        this.updatingRegex('advisingBankFirstAddress');
      }
  }

  onBlurAdvisingBankSecondAddress() {
    const checkFirstnull = this.form.get('advisingBankFirstAddress').value;
    const checkvalue = this.form.get('advisingBankSecondAddress').value;
    const checkThird = this.form.get('advisingBankThirdAddress').value;
    const checkFourth = this.form.get('advisingBankFourthAddress').value;
    if ( (checkFirstnull === null && checkvalue === null && checkThird === null && checkFourth === null )
    || (checkvalue !== null && checkvalue.length === 0 &&
      checkFirstnull !== null && checkFirstnull.length === 0 &&
      checkThird !== null && checkThird.length === 0 &&
      checkFourth !== null && checkFourth.length === 0 ) ) {
           this.updatingRegex('advisingBankFirstAddress');
    } else if ((checkvalue === null || (checkvalue !== null && checkvalue.length === 0 ))
    && ((checkThird !== null && checkThird.length !== 0) ||
      (checkFourth !== null && checkFourth.length !== 0 )) ) {
        this.updatingValidity('advisingBankSecondAddress');
      }
  }

  onFocusAdvisingBankThirdAddress() {
    const checkFirstnull = this.form.get('advisingBankFirstAddress').value;
    const checkSecondnull = this.form.get('advisingBankSecondAddress').value;
    if (checkFirstnull === null || (checkFirstnull !== null && checkFirstnull.length === 0 )) {
      this.updatingValidity('advisingBankFirstAddress');
    }
    if (checkSecondnull === null || (checkSecondnull !== null && checkSecondnull.length === 0 )) {
      this.updatingValidity('advisingBankSecondAddress');
    }
  }

  onBlurAdvisingBankThirdAddress() {
    this.handleThirdAddressField();
  }

  handleThirdAddressField() {
    const checknull = this.form.get('advisingBankThirdAddress').value;
    const checkFirst = this.form.get('advisingBankFirstAddress').value;
    const checkSecond = this.form.get('advisingBankSecondAddress').value;
    const checkFourth = this.form.get('advisingBankFourthAddress').value;
    if ((checknull === null && checkFirst === null && checkSecond === null ) ||
    (checknull !== null && checknull.length === 0 &&
      checkFirst !== null && checkFirst.length === 0 &&
      checkSecond !== null && checkSecond.length === 0 &&
      checkFourth !== null && checkFourth.length === 0)) {
      this.updatingRegex('advisingBankFirstAddress');
      this.updatingRegex('advisingBankSecondAddress');
    } else if ((checknull === null || (checknull !== null && checknull.length === 0 ))
    && ((checkFirst !== null && checkFirst.length > 0) ||
      (checkSecond !== null && checkSecond.length > 0 ) || (checkFourth !== null && checkFourth.length > 0 )) ) {
        this.updatingValidity('advisingBankThirdAddress');
      }

    if ((checkSecond === null || (checkSecond !== null && checkSecond.length === 0 ) ) &&
      ( (checknull === null || (checknull !== null && checknull.length === 0))) && (checkFourth !== null && checkFourth.length === 0 ) ) {
        this.updatingRegex('advisingBankSecondAddress');
        this.updatingRegex('advisingBankThirdAddress');
    }
  }

  onFocusAdvisingBankFourthAddress() {
    const checkFirstnull = this.form.get('advisingBankFirstAddress').value;
    const checkSecondnull = this.form.get('advisingBankSecondAddress').value;
    const checkThirdnull = this.form.get('advisingBankThirdAddress').value;
    if (checkFirstnull === null || (checkFirstnull !== null && checkFirstnull.length === 0 )) {
      this.updatingValidity('advisingBankFirstAddress');
   }
    if (checkSecondnull === null || (checkSecondnull !== null && checkSecondnull.length === 0 )) {
      this.updatingValidity('advisingBankSecondAddress');
    }
    if (checkThirdnull === null || (checkThirdnull !== null && checkThirdnull.length === 0 )) {
      this.updatingValidity('advisingBankThirdAddress');
    }
  }

  onBlurAdvisingBankFourthAddress() {
    this.handleForthAddressField();
  }

  handleForthAddressField() {
    const checknull = this.form.get('advisingBankFourthAddress').value;
    const checkFirst = this.form.get('advisingBankFirstAddress').value;
    const checkSecond = this.form.get('advisingBankSecondAddress').value;
    const checkThird = this.form.get('advisingBankThirdAddress').value;
    if ((checknull === null && checkFirst === null && checkSecond === null && checkThird === null )
    || (checknull !== null && checknull.length === 0 &&
      checkFirst !== null && checkFirst.length === 0 && checkSecond !== null && checkSecond.length === 0 &&
      checkThird !== null && checkThird.length === 0 )) {
      this.updatingRegex('advisingBankFirstAddress');
      this.updatingRegex('advisingBankSecondAddress');
      this.updatingRegex('advisingBankThirdAddress');
    }

    if ((checkThird === null || (checkThird !== null && checkThird.length === 0 ) ) &&
    ( (checknull === null || (checknull !== null && checknull.length === 0)))) {
    this.updatingRegex('advisingBankFourthAddress');
    this.updatingRegex('advisingBankThirdAddress');
  }
    if ((checkSecond === null || (checkSecond !== null && checkSecond.length === 0 ) ) &&
  ( (checknull === null || (checknull !== null && checknull.length === 0)))) {
  this.updatingRegex('advisingBankSecondAddress');
}
  }

  onKeyupAdvisingBankIcons(event) {
    const keycodeIs = event.which || event.keyCode;
    if (keycodeIs === this.lcConstant.thirteen) {
      this.onClickAdvisingBankIcons();
    }
  }
  onBlurAdvisingswiftCode() {
    this.tradeCommonService.handleBlurSwiftCode(this.form, FccGlobalConstant.ADVISING_SWIFT_CODE, this.swifCodeRegex);
  }

  onKeyupAdvisingswiftCode() {
    this.tradeCommonService.handleKeyupSwiftCode(this.form, FccGlobalConstant.ADVISING_SWIFT_CODE);
  }

}
