import { Component, Input, OnInit } from '@angular/core';
import { Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, DynamicDialogRef } from 'primeng';
import { BehaviorSubject } from 'rxjs';
import { CurrencyConverterPipe } from './../../../../lc/initiation/pipes/currency-converter.pipe';

import { FCCFormGroup } from '../../../../../../base/model/fcc-control.model';
import { FccBusinessConstantsService } from '../../../../../../common/core/fcc-business-constants.service';
import { FccGlobalConstant } from '../../../../../../common/core/fcc-global-constants';
import { CommonService } from '../../../../../../common/services/common.service';
import { EventEmitterService } from '../../../../../../common/services/event-emitter-service';
import { ResolverService } from '../../../../../../common/services/resolver.service';
import { SearchLayoutService } from '../../../../../../common/services/search-layout.service';
import { CustomCommasInCurrenciesPipe } from '../../../../lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { FilelistService } from '../../../../lc/initiation/services/filelist.service';
import { UtilityService } from '../../../../lc/initiation/services/utility.service';
import { SiProductComponent } from '../si-product/si-product.component';
import { LcConstant } from './../../../../../../corporate/trade/lc/common/model/constant';
import { ProductStateService } from './../../../../../../corporate/trade/lc/common/services/product-state.service';
import { FormControlService } from './../../../../../../corporate/trade/lc/initiation/services/form-control.service';
import { SiProductService } from '../../../services/si-product.service';
import { HOST_COMPONENT } from './../../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { StructuredAddressService } from './../../../../../common/services/structured-address.service';
import { CountryList } from './../../../../../../common/model/countryList';

@Component({
  selector: 'app-si-confirmation-party',
  templateUrl: './si-confirmation-party.component.html',
  styleUrls: ['./si-confirmation-party.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: SiConfirmationPartyComponent }]
})
export class SiConfirmationPartyComponent extends SiProductComponent implements OnInit {

  module = '';
  @Input() parentForm: FCCFormGroup;
  @Input() data;
  @Input() controlName;
  form: FCCFormGroup;
  lcConstant = new LcConstant();
  params = this.lcConstant.params;
  rendered = this.lcConstant.rendered;
  options = this.lcConstant.options;
  selectarr: any[] = [];
  valueArray = [];
  mode;
  swifCodeRegex: any;
  appBenAddressRegex: any;
  appBenNameLength: any;
  fullAddressLength1024 = this.lcConstant.fullAddressLength1024;
  confirmationBankOtherResponse: any;
  advisingBankValue;
  adviceThroughValue;
  issuingBankalue;
  issuingBank = 'siIssuingBank';
  advisingBank = 'siAdvisingBank';
  adviceThrough = 'siAdviseThroughBank';
  controls = 'controls';
  confirmationOption: any;
  swiftXcharRegex: any;
  maxlength = this.lcConstant.maximumlength;
  country = [];
  countryList: CountryList;
  productCode;
  CONFIRMATION_PARTY_COUNTRY = 'confirmationcountry';
  required = 'required';

  constructor(protected stateService: ProductStateService, protected emitterService: EventEmitterService,
              protected formControlService: FormControlService, protected translateService: TranslateService,
              protected commonService: CommonService, protected searchLayoutService: SearchLayoutService,
              protected resolverService: ResolverService, protected confirmationService: ConfirmationService,
              protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe, protected utilityService: UtilityService,
              protected fileArray: FilelistService, protected dialogRef: DynamicDialogRef,
              protected currencyConverterPipe: CurrencyConverterPipe, protected siProductService: SiProductService,
              protected structuredAddressService: StructuredAddressService
    ) {
    super(emitterService, stateService, commonService, translateService, confirmationService,
      customCommasInCurrenciesPipe, searchLayoutService, utilityService, resolverService, fileArray,
      dialogRef, currencyConverterPipe, siProductService);
  }

  ngOnInit(): void {
    this.mode = this.stateService.getSectionData(FccGlobalConstant.SI_GENERAL_DETAILS).get('transmissionMode').value;
    this.confirmationOption = this.stateService.getSectionData(FccGlobalConstant.SI_GENERAL_DETAILS).get('confirmationOptions').value;
    this.productCode = this.commonService.getQueryParametersFromKey (FccGlobalConstant.PRODUCT);
    const obj = this.parentForm.controls[this.controlName];
    if (obj !== null) {
      this.form = obj as FCCFormGroup;
    }
    const urlOption = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION);
    if (this.confirmationOption !== FccBusinessConstantsService.WITHOUT_03 && urlOption !== FccGlobalConstant.TEMPLATE) {
      this.setMandatoryFields(this.form, ['counterPartyList'], true);
    }
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.swifCodeRegex = response.bigSwiftCode;
        this.appBenAddressRegex = response.BeneficiaryAddressRegex;
        this.appBenNameLength = response.BeneficiaryNameLength;
        this.swiftXcharRegex = response.swiftXCharacterSet;
        this.clearingFormValidators(['confirmationPartySwiftCode', 'confirmationBankName', 'confirmationFirstAddress',
          'confirmationSecondAddress', 'confirmationThirdAddress', 'confirmationFourthAddress', 'confirmationFullAddress']);
        if (this.mode === FccBusinessConstantsService.SWIFT ||
            (this.mode[0] && this.mode[0].value === FccBusinessConstantsService.SWIFT)) {
          this.form.addFCCValidators('confirmationBankName', Validators.pattern(this.swiftXcharRegex), 0);
          this.form.addFCCValidators('confirmationFirstAddress', Validators.pattern(this.swiftXcharRegex), 0);
          this.form.addFCCValidators('confirmationSecondAddress', Validators.pattern(this.swiftXcharRegex), 0);
          this.form.addFCCValidators('confirmationThirdAddress', Validators.pattern(this.swiftXcharRegex), 0);
          this.form.addFCCValidators('confirmationFourthAddress', Validators.pattern(this.swiftXcharRegex), 0);
          this.form.addFCCValidators('confirmationFullAddress', Validators.pattern(this.swiftXcharRegex), 0);
        }
        this.form.addFCCValidators('confirmationPartySwiftCode', Validators.pattern(this.swifCodeRegex), 0);
        this.form.get('confirmationBankName')[this.params][this.maxlength] = this.appBenNameLength;
        this.form.get('confirmationFirstAddress')[this.params][this.maxlength] = this.appBenNameLength;
        this.form.get('confirmationSecondAddress')[this.params][this.maxlength] = this.appBenNameLength;
        this.form.get('confirmationThirdAddress')[this.params][this.maxlength] = this.appBenNameLength;
        this.form.get('confirmationFourthAddress')[this.params][this.maxlength] = this.appBenNameLength;
        this.form.get('confirmationFullAddress')[this.params][this.maxlength] = FccGlobalConstant.LENGTH_1024;
      }
    });

    this.setCnfirmtionDropDownData();
    this.onClickCounterPartyList();
  }

  getCountryDetail() {
    this.commonService.getCountries().subscribe(data => {
     this.updateCountries(data);
     this.updateCountry();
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

  updateCountry() {
    if (this.form.get(this.CONFIRMATION_PARTY_COUNTRY) && this.form.get(this.CONFIRMATION_PARTY_COUNTRY).value) {
      const applicantcountry = this.productStateService.getTabValue(this.form.get(this.CONFIRMATION_PARTY_COUNTRY));
      const applicantcountryLabel = this.country.filter( task => task.value.label === applicantcountry);
      const applicantcountryName = this.country.filter( task => task.value.name === applicantcountry);
      if (applicantcountryLabel !== undefined && applicantcountryLabel !== null && applicantcountryLabel.length > 0) {
        this.form.get(this.CONFIRMATION_PARTY_COUNTRY).setValue(applicantcountryLabel[0].value);
      } else if (applicantcountryName !== undefined && applicantcountryName !== null && applicantcountryName.length > 0) {
        this.form.get(this.CONFIRMATION_PARTY_COUNTRY).setValue(applicantcountryName[0].value);
      }
  }
}

  clearingFormValidators(fields: any){
    for (let i = 0; i < fields.length; i++) {
      this.form.get(fields[i]).clearValidators();
    }
  }

  setCnfirmtionDropDownData() {
    this.form.get('counterPartyList')[this.params][this.options] = this.addConfirmationPartArray('Other');
    const obj = this.parentForm;

    // removing as not required in confirmation
    // if (obj.contains('siIssuingBank')) {
    //   this.issuingBankalue = obj.controls[this.issuingBank][this.controls].bankNameList.value;
    //   if (this.issuingBankalue !== null && this.issuingBankalue !== '') {
    //     this.form.get('counterPartyList')[this.params][this.options] = this.addConfirmationPartArray(FccGlobalConstant.ISSUING_BANK);
    //   }
    // }
    if (obj.contains('siAdvisingBank')) {
      this.advisingBankValue = obj.controls[this.advisingBank][this.controls].advisingswiftCode.value;
      const bankName = obj.controls[this.advisingBank][this.controls].advisingBankName.value;
      if ((this.advisingBankValue !== null && this.advisingBankValue !== '') || (bankName !== null && bankName !== '')) {
        this.form.get('counterPartyList')[this.params][this.options] = this.addConfirmationPartArray(FccGlobalConstant.ADVISING_BANK);
      }
    }
    if (obj.contains('siAdviseThroughBank')) {
      this.adviceThroughValue = obj.controls[this.adviceThrough][this.controls].advThroughswiftCode.value;
      const bankName = obj.controls[this.adviceThrough][this.controls].adviceThroughName.value;
      if ((this.adviceThroughValue !== null && this.adviceThroughValue !== '') || (bankName !== null && bankName !== '')) {
        this.form.get('counterPartyList')[this.params][this.options] = this.addConfirmationPartArray(FccGlobalConstant.ADVISING_THROUGH);
      }
    }
  }

  addConfirmationPartArray(dropDownType): any[] {
    if (dropDownType === 'Other') {
      if (this.selectarr.length === 0) {
        this.selectarr.push({ label: `${this.translateService.instant('otherBank')}`, value: 'Other' });
      } else {
        for (let i = 0; i < this.selectarr.length; i++) {
          this.valueArray.push(this.selectarr[i].value);
          if (this.valueArray.indexOf(dropDownType) === -1) {
            this.selectarr.push({ label: `${this.translateService.instant('otherBank')}`, value: 'Other' });
          }
        }
      }
    }

    if (dropDownType === FccGlobalConstant.ADVISING_BANK) {
      this.valueArrayPush();
      if (this.valueArray.indexOf(dropDownType) === -1) {
        this.selectarr.push({ label: `${this.translateService.instant('advisingBank')}`, value: FccGlobalConstant.ADVISING_BANK });
      }
    }

    if (dropDownType === FccGlobalConstant.ADVISING_THROUGH) {
      this.valueArrayPush();
      if (this.valueArray.indexOf(dropDownType) === -1) {
        this.selectarr.push({ label: `${this.translateService.instant('adviceThrough')}`, value: FccGlobalConstant.ADVISING_THROUGH });
      }
    }

    if (dropDownType === FccGlobalConstant.ISSUING_BANK) {
      this.valueArrayPush();
      if (this.valueArray.indexOf(dropDownType) === -1) {
        this.selectarr.push({ label: `${this.translateService.instant('issuingBank')}`, value: FccGlobalConstant.ISSUING_BANK });
      }
    }
    return this.selectarr;
  }

  valueArrayPush() {
    for (let i = 0; i < this.selectarr.length; i++) {
      this.valueArray.push(this.selectarr[i].value);
    }
  }

  onClickCounterPartyList() {
    const getValue = this.form.get('counterPartyList').value;
    if (getValue !== undefined && getValue === 'Other') {
      this.form.get('confirmationPartySwiftCode')[this.params][this.rendered] = true;
      this.form.get('confirmationBankName')[this.params][this.rendered] = true;
      this.form.get('confirmationFirstAddress')[this.params][this.rendered] = true;
      this.form.get('confirmationSecondAddress')[this.params][this.rendered] = true;
      this.form.get('confirmationThirdAddress')[this.params][this.rendered] = true;
      this.setMandatoryField(this.form, FccGlobalConstant.CONFIRMATION_BANK_NAME, true);
      this.setMandatoryField(this.form, FccGlobalConstant.CONFIRMATION_BANK_FIRST_ADDRESS, true);
      if (this.mode !== FccBusinessConstantsService.SWIFT) {
        this.form.get('confirmationFourthAddress')[this.params][this.rendered] = true;
      } else {
        this.form.get('confirmationFourthAddress')[this.params][this.rendered] = false;
        this.form.get('confirmationFourthAddress').reset();
      }
      this.form.get('confirmationFullAddress')[this.params][this.rendered] = false;
      this.form.get('confirmationBankIcons')[this.params][this.rendered] = true;
      this.form.get('confirmationFullAddress').reset();
      this.addAmendLabelIcon(this.form.get('confirmationPartySwiftCode'), this.form.controls);
      this.addAmendLabelIcon(this.form.get('confirmationBankName'), this.form.controls);
      this.addAmendLabelIcon(this.form.get('confirmationFirstAddress'), this.form.controls);
      this.addAmendLabelIcon(this.form.get('confirmationSecondAddress'), this.form.controls);
      this.addAmendLabelIcon(this.form.get('confirmationThirdAddress'), this.form.controls);
      this.addAmendLabelIcon(this.form.get('confirmationFourthAddress'), this.form.controls);
      this.structuredAddressService.
      handleMTMXAddressfields(this.form, FccGlobalConstant.CONFIRMATION_PARTY_PREFIX, this.productCode, this.mode);
      if(this.structuredAddressService.enableStructuredAddress === true) {
        this.form.get('confirmationBankName')[this.params][this.maxlength] = FccGlobalConstant.LENGTH_140;
      }
      this.getCountryDetail();
      this.patchFieldParameters(this.form.get(this.CONFIRMATION_PARTY_COUNTRY), { options: this.country });
      this.form.updateValueAndValidity();
    } else {

      this.form.get('confirmationPartySwiftCode')[this.params][this.rendered] = false;
      this.form.get('confirmationBankName')[this.params][this.rendered] = false;
      this.form.get('confirmationFirstAddress')[this.params][this.rendered] = false;
      this.form.get('confirmationSecondAddress')[this.params][this.rendered] = false;
      this.form.get('confirmationThirdAddress')[this.params][this.rendered] = false;
      this.form.get('confirmationFourthAddress')[this.params][this.rendered] = false;
      this.form.get('confirmationFullAddress')[this.params][this.rendered] = false;
      this.form.get('confirmationFirstAddress').reset();
      this.form.get('confirmationSecondAddress').reset();
      this.form.get('confirmationThirdAddress').reset();
      this.form.get('confirmationFourthAddress').reset();
      this.form.get('confirmationBankName').reset();
      this.form.get('confirmationPartySwiftCode').reset();
      this.setMandatoryField(this.form, FccGlobalConstant.CONFIRMATION_BANK_NAME, false);
      this.setMandatoryField(this.form, FccGlobalConstant.CONFIRMATION_BANK_FIRST_ADDRESS, false);
      this.form.get(FccGlobalConstant.CONFIRMATION_BANK_NAME).setErrors(null);
      this.form.get(FccGlobalConstant.CONFIRMATION_BANK_FIRST_ADDRESS).setErrors(null);

      this.form.updateValueAndValidity();

      // For Icon Display
      this.form.get('confirmationBankIcons')[this.params][this.rendered] = false;
      this.removeAmendIcon(this.form.get('confirmationPartySwiftCode'), this.form.controls);
      this.removeAmendIcon(this.form.get('confirmationBankName'), this.form.controls);

      this.form.get(FccGlobalConstant.CONFIRMATION_BANK_NAME)[this.params][this.required] = false;
      this.structuredAddressService.hideAndClearAllSNAFields(this.form, FccGlobalConstant.CONFIRMATION_PARTY_PREFIX);
    }

  }

  onClickConfirmationBankIcons() {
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
    this.confirmationBankOtherResponse = this.searchLayoutService.searchLayoutDataSubject.subscribe((confResponse) => {
      if (confResponse && confResponse !== null && confResponse.responseData && confResponse.responseData !== null) {
        confResponse.responseData.ISO_CODE ? this.form.get('confirmationPartySwiftCode').patchValue(confResponse.responseData.ISO_CODE) :
        this.form.get('confirmationPartySwiftCode').patchValue(confResponse.responseData[4]);
        confResponse.responseData.NAME ? this.form.get('confirmationBankName').patchValue(confResponse.responseData.NAME) :
        this.form.get('confirmationBankName').patchValue(confResponse.responseData[0]);

        if (this.structuredAddressService.enableStructuredAddress) {
          const addressTypeCode = this.structuredAddressService.getAddressTypeCodeByConfig(this.commonService.addressType, false);
          this.structuredAddressService.
          updateStructureFieldAddress(FccGlobalConstant.CONFIRMATION_PARTY_PREFIX, this.form, confResponse.responseData,
            addressTypeCode,true);

          } else {
            confResponse.responseData.ADDRESS_LINE_1 ? this.form.get('confirmationFirstAddress')
            .patchValue(confResponse.responseData.ADDRESS_LINE_1) :
            this.form.get('confirmationFirstAddress').patchValue(confResponse.responseData[1]);
            confResponse.responseData.ADDRESS_LINE_2 ? this.form.get('confirmationSecondAddress')
            .patchValue(confResponse.responseData.ADDRESS_LINE_2) :
            this.form.get('confirmationSecondAddress').patchValue(confResponse.responseData[2]);
            confResponse.responseData.DOM ? this.form.get('confirmationThirdAddress').patchValue(confResponse.responseData.DOM) :
            this.form.get('confirmationThirdAddress').patchValue(confResponse.responseData[3]);
            if (this.mode !== FccBusinessConstantsService.SWIFT && confResponse.responseData.ADDRESS_LINE_4 != null) {
              this.form.get('confirmationFourthAddress').patchValue(confResponse.responseData.ADDRESS_LINE_4);
            }
        }

        if (this.form.get(this.CONFIRMATION_PARTY_COUNTRY)) {
          if (confResponse.responseData.COUNTRY) {
           this.form.get(this.CONFIRMATION_PARTY_COUNTRY ).setValue(confResponse.responseData.COUNTRY);
          } else if (confResponse.responseData[8]) {
           this.form.get(this.CONFIRMATION_PARTY_COUNTRY).setValue(confResponse.responseData[8]);
          }
          this.updateCountry();
       }

        const val: string = this.form.get('confirmationPartySwiftCode').value;
        const regex = new RegExp(this.swifCodeRegex);
        if(this.commonService.isnonEMptyString(val) && !regex.test(val)) {
          this.form.get('confirmationPartySwiftCode').setErrors({ invalidBICError: true });
          this.form.get('confirmationPartySwiftCode').markAsDirty();
          this.form.get('confirmationPartySwiftCode').markAsTouched();
        }
        this.form.updateValueAndValidity();
        if (FccGlobalConstant.N002_AMEND === tnxType) {
          if ( this.form.get('confirmationBankName').value == null || this.form.get('confirmationBankName').value === '') {
            this.addAmendLabelIcon(this.form.get('confirmationPartySwiftCode'), this.form.controls);
          } else {
            this.addAmendLabelIcon(this.form.get('confirmationPartySwiftCode'), this.form.controls);
            this.addAmendLabelIcon(this.form.get('confirmationBankName'), this.form.controls);
            this.addAmendLabelIconDataFromPopup(this.form.get('confirmationPartySwiftCode'), this.form.controls);
          }
        }
        this.addAmendLabelIcon(this.form.get('confirmationPartySwiftCode'), this.form.controls);
        this.addAmendLabelIcon(this.form.get('confirmationBankName'), this.form.controls);
        this.addAmendLabelIcon(this.form.get(this.CONFIRMATION_PARTY_COUNTRY), this.form.controls);
      }
    });
  }

  ngOnDestroy() {

    this.parentForm.controls[this.controlName] = this.form;
    if (this.confirmationBankOtherResponse !== undefined) {
      this.searchLayoutService.searchLayoutDataSubject.unsubscribe();
      this.confirmationBankOtherResponse = null;
      this.searchLayoutService.searchLayoutDataSubject = new BehaviorSubject(null);
    }
  }

  onKeyupConfirmationBankIcons(event) {
    const keycodeIs = event.which || event.keyCode;
    if (keycodeIs === this.lcConstant.thirteen) {
      this.onClickConfirmationBankIcons();
    }
  }

}
