import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, DynamicDialogRef } from 'primeng';
import { BehaviorSubject } from 'rxjs/internal/BehaviorSubject';
import { CurrencyConverterPipe } from './../../../../lc/initiation/pipes/currency-converter.pipe';

import { FccBusinessConstantsService } from '../../../../../../common/core/fcc-business-constants.service';
import { FccGlobalConstantService } from '../../../../../../common/core/fcc-global-constant.service';
import { CommonService } from '../../../../../../common/services/common.service';
import { DropDownAPIService } from '../../../../../../common/services/dropdownAPI.service';
import { EventEmitterService } from '../../../../../../common/services/event-emitter-service';
import { MultiBankService } from '../../../../../../common/services/multi-bank.service';
import { ResolverService } from '../../../../../../common/services/resolver.service';
import { SearchLayoutService } from '../../../../../../common/services/search-layout.service';
import { CorporateCommonService } from '../../../../../../corporate/common/services/common.service';
import { ProductStateService } from '../../../../../../corporate/trade/lc/common/services/product-state.service';
import { FormControlService } from '../../../../../../corporate/trade/lc/initiation/services/form-control.service';
import { UtilityService } from '../../../../../../corporate/trade/lc/initiation/services/utility.service';
import { CustomCommasInCurrenciesPipe } from '../../../../lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { FilelistService } from '../../../../lc/initiation/services/filelist.service';
import { UiProductComponent } from '../ui-product/ui-product.component';
import { FCCFormGroup, FCCFormControl } from './../../../../../../base/model/fcc-control.model';
import { FccGlobalConstant } from './../../../../../../common/core/fcc-global-constants';
import { UiProductService } from '../../../services/ui-product.service';
import { HOST_COMPONENT } from './../../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { Validators } from '@angular/forms';
import { LcConstant } from '../../../../../../corporate/trade/lc/common/model/constant';
import { StructuredAddressService } from '../../../../../../corporate/common/services/structured-address.service';
import { CountryList } from './../../../../../../common/model/countryList';
import { TradeCommonService } from '../../../../../../corporate/trade/common/service/trade-common.service';

@Component({
  selector: 'app-ui-issuing-bank',
  templateUrl: './ui-issuing-bank.component.html',
  providers: [{ provide: HOST_COMPONENT, useExisting: UiIssuingBankComponent }]
})
export class UiIssuingBankComponent extends UiProductComponent implements OnInit, OnDestroy {

  form: FCCFormGroup;
  @Input() parentForm: FCCFormGroup;
  @Input() data;
  @Input() controlName;
  module = '';
  issuingBankResponse;
  mode;
  lcConstant = new LcConstant();
  swifCodeRegex: any;
  appBenAddressRegex: any;
  appBenNameLength: any;
  fullAddressLength1024 = this.lcConstant.fullAddressLength1024;
  swiftXChar;
  swiftZchar;
  fieldNames = [];
  regexType: string;
  productCode;
  swiftXCharRegex: string;
  swiftZCharRegex: string;
  isStructuredAddressEnabled: boolean;
  country = [];
  countryList: CountryList;
  ISSUING_BANK_COUNTRY = 'issuingBankcountry';
  SNA_FIELD_PREFIX = 'issuingBank';
  maxlength = this.lcConstant.maximumlength;
  screenMode;
  issuingBankFullAddressValue: any;
  issuingBankClubbedAddress = 'issuingBankclubbedAddress';
  rendered = this.lcConstant.rendered;
  issuingBankAddrFields = ['issuingBankswiftCode','issuingBankName', 'issuingBankFirstAddress', 'issuingBankSecondAddress',
    'issuingBankThirdAddress', 'issuingBankFourthAddress'];

  constructor(protected translateService: TranslateService,
              protected stateService: ProductStateService,
              protected emitterService: EventEmitterService,
              protected formControlService: FormControlService,
              protected corporateCommonService: CorporateCommonService,
              protected fccGlobalConstantService: FccGlobalConstantService,
              protected commonService: CommonService,
              protected tradeCommonService: TradeCommonService,
              protected multiBankService: MultiBankService,
              protected dropDownAPIservice: DropDownAPIService,
              protected searchLayoutService: SearchLayoutService,
              protected resolverService: ResolverService,
              protected confirmationService: ConfirmationService,
              protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe,
              protected utilityService: UtilityService,
              protected fileArray: FilelistService, protected dialogRef: DynamicDialogRef,
              protected currencyConverterPipe: CurrencyConverterPipe, protected uiProductService: UiProductService,
              protected structuredAddressService: StructuredAddressService) {
              super(emitterService, stateService, commonService,
                translateService, confirmationService,
                customCommasInCurrenciesPipe, searchLayoutService, utilityService, resolverService, fileArray,
                dialogRef, currencyConverterPipe, uiProductService);
}

  ngOnInit(): void {
    const obj = this.parentForm.controls[this.controlName];
    if (obj !== null) {
      this.form = obj as FCCFormGroup;
    }
    this.mode =
    this.stateService.getSectionData(FccGlobalConstant.UI_GENERAL_DETAIL, undefined, this.isMasterRequired).get('advSendMode').value;

    const sectionForm = this.productStateService.getSectionData(FccGlobalConstant.UI_BANK_DETAILS, undefined, this.isMasterRequired);
    const bankName = sectionForm.get('uiBankNameList').value;
    this.tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
    this.productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
    this.form.get('issuingBankFullAddress')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    this.screenMode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    this.handleSwiftFields();
    this.fieldNames = ['issuingBankName', 'issuingBankFirstAddress', 'issuingBankSecondAddress', 'issuingBankThirdAddress'];
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.swifCodeRegex = response.bigSwiftCode;
        this.swiftXChar = response.swiftXCharacterSet;
        this.swiftZchar = response.swiftZChar;
        this.appBenAddressRegex = response.BeneficiaryAddressRegex;
        this.appBenNameLength = response.BeneficiaryNameLength;
        this.isStructuredAddressEnabled = response.enableStructuredAddress;

        if (this.tnxTypeCode !== FccGlobalConstant.N002_AMEND && this.mode === FccBusinessConstantsService.SWIFT) {
          this.form.addFCCValidators('issuingBankswiftCode', Validators.pattern(this.swifCodeRegex), 0);
          this.fieldNames.forEach(ele => {
            this.form.get(ele).clearValidators();
            const decodedVal = this.commonService.decodeHtml(this.form.get(ele).value);
            this.form.get(ele).setValue(decodedVal);
            this.regexType = this.form.get(ele)[FccGlobalConstant.PARAMS]['applicableValidation'][0]['characterValidation'];
            if (this.regexType === FccGlobalConstant.SWIFT_X) {
              this.regexType = this.swiftXChar;
            } else if (this.regexType === FccGlobalConstant.SWIFT_Z) {
              this.regexType = this.swiftZchar;
            }
            if (this.commonService.validateProduct(this.form, ele, this.productCode)) {
              this.form.addFCCValidators(ele, Validators.pattern(this.regexType), 0);
            }
          });
        }
      }

      if(this.isStructuredAddressEnabled === true) {
        /*
        * To handle form submission faliure, commenting below code
        * Scenario ->
        *   1. Any sna field config present as mandatory
        *   2. Issuing bank address data not having values corresponds to that
        *      mandatory field
        *   3. Form submission will fail
        *
        * */
       // this.structuredAddressService.handleBankNameValueChange(this.form, 'issuingBank');
        this.form.get('issuingBankName')[this.params][this.maxlength] = FccGlobalConstant.LENGTH_140;
      }

      if(this.tnxTypeCode !== FccGlobalConstant.N002_AMEND) {
        this.setIssuingBankAddressDetails(bankName);
      }
    });

    this.structuredAddressService
    .handleMTMXAddressfields(this.form, 'issuingBank', this.productCode, this.mode, false);

    if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      this.amendFormFields();
    }

    this.getCountryDetail();
    this.patchFieldParameters(this.form.get('issuingBankcountry'), { options: this.country });
    if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      if(this.isStructuredAddressEnabled) {
        this.structuredAddressService.handleReadOnlyStructuredFields(this.form, 'issuingBank');
      }
      this.structuredAddressService.handleAmendFields(this.form, 'issuingBank');
      if(this.screenMode === FccGlobalConstant.DRAFT_OPTION || this.screenMode === FccGlobalConstant.EXISTING ||
        this.operation === FccGlobalConstant.LIST_INQUIRY) {
        this.form.get(this.issuingBankClubbedAddress)[this.params][this.rendered] = true;
      }
    }
    this.form.updateValueAndValidity();
  }

  amendFormFields() {
    const addressDelimiter = ', ';
    this.handleAmendAdvising(addressDelimiter);
    this.patchFieldParameters(this.form.get(this.issuingBankClubbedAddress), { previousValue: this.issuingBankFullAddressValue });
    this.form.get(this.ISSUING_BANK_COUNTRY)[this.params][this.rendered] = false;
    this.patchFieldParameters(this.form.get('issuingBankHeader'), { infoIcon: false, isAmendedLabel: false, });
  }

  handleAmendAdvising(addressDelimiter) {
    this.form.get('issuingBankName')[this.params][this.rendered] = true;
    if (this.commonService.isNonEmptyField('issuingBankFirstAddress', this.form)) {
      this.form.get('issuingBankFirstAddress')[this.params][this.rendered] = false;
      this.form.get('issuingBankFirstAddress').clearValidators();
    }
    if (this.commonService.isNonEmptyField('issuingBankSecondAddress', this.form)) {
      this.form.get('issuingBankSecondAddress')[this.params][this.rendered] = false;
      this.form.get('issuingBankSecondAddress').clearValidators();
    }
    if (this.commonService.isNonEmptyField('issuingBankThirdAddress', this.form)) {
      this.form.get('issuingBankThirdAddress')[this.params][this.rendered] = false;
      this.form.get('issuingBankThirdAddress').clearValidators();
    }
    if (this.form.get('issuingBankFourthAddress') !== undefined && this.form.get('issuingBankFourthAddress') !== null) {
      this.form.get('issuingBankFourthAddress')[this.params][this.rendered] = false;
      this.form.get('issuingBankFourthAddress').clearValidators();
      this.setMandatoryFields(this.form, ['issuingBankFourthAddress'], false);
    }
    this.form.get(this.issuingBankClubbedAddress)[this.params][this.rendered] = true;
    const clubbedControl = this.form.get(this.issuingBankClubbedAddress) as FCCFormControl;
    const isIssuingBankMigrated =
    this.structuredAddressService.isNewAddressDataAvailable(clubbedControl, this.form.controls);

    if(this.isStructuredAddressEnabled && isIssuingBankMigrated) {
      this.issuingBankFullAddressValue =
      this.structuredAddressService.getClubbedData(this.form, 'issuingBank');

    } else {
      const issuingBankFirstAddressVal =
      this.form.get("issuingBankFirstAddress")?.value;
      const issuingBankSecondAddressVal =
      this.form.get("issuingBankSecondAddress")?.value;
      const issuingBankThirdAddressVal =
      this.form.get("issuingBankThirdAddress")?.value;

      this.issuingBankFullAddressValue = issuingBankFirstAddressVal;
      if (this.commonService.isnonBlankString(issuingBankSecondAddressVal)) {
        this.issuingBankFullAddressValue =
        this.issuingBankFullAddressValue.concat(addressDelimiter).concat(issuingBankThirdAddressVal);
      }
      if (this.commonService.isnonBlankString(issuingBankThirdAddressVal)) {
        this.issuingBankFullAddressValue =
        this.issuingBankFullAddressValue.concat(addressDelimiter).concat(issuingBankThirdAddressVal);
      }
      if (this.mode !== FccBusinessConstantsService.SWIFT) {
        const issuingBankFourthAddressVal =
        this.form.get("issuingBankFourthAddress")?.value;
        if (this.commonService.isnonBlankString(issuingBankFourthAddressVal)) {
          this.issuingBankFullAddressValue =
          this.issuingBankFullAddressValue.concat(addressDelimiter).concat(issuingBankFourthAddressVal);
        }
      }
    }
    const issuingBankCountryValue =
    this.form.get(this.ISSUING_BANK_COUNTRY)?.value;
    if(issuingBankCountryValue !== undefined && issuingBankCountryValue !== null &&
      issuingBankCountryValue !== '' && issuingBankCountryValue !== ' ') {
      if(typeof(issuingBankCountryValue) === FccGlobalConstant.OBJECT) {
        this.issuingBankFullAddressValue =
        this.issuingBankFullAddressValue.concat(addressDelimiter).concat(issuingBankCountryValue['label']);
      } else {
        this.issuingBankFullAddressValue =
        this.issuingBankFullAddressValue.concat(addressDelimiter).concat(issuingBankCountryValue);
      }
    }
    this.patchFieldValueAndParameters(this.form.get(this.issuingBankClubbedAddress), this.issuingBankFullAddressValue,
        { readonly: true });
    this.form.get(this.issuingBankClubbedAddress).updateValueAndValidity();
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
    if (this.form.get(this.ISSUING_BANK_COUNTRY) && this.form.get(this.ISSUING_BANK_COUNTRY).value) {
      const applicantcountry = this.productStateService.getTabValue(this.form.get(this.ISSUING_BANK_COUNTRY));
      const applicantcountryLabel = this.country.filter( task => task.value.label === applicantcountry);
      const applicantcountryName = this.country.filter( task => task.value.name === applicantcountry);
      if (applicantcountryLabel !== undefined && applicantcountryLabel !== null && applicantcountryLabel.length > 0) {
        this.form.get(this.ISSUING_BANK_COUNTRY).setValue(applicantcountryLabel[0].value);
      } else if (applicantcountryName !== undefined && applicantcountryName !== null && applicantcountryName.length > 0) {
        this.form.get(this.ISSUING_BANK_COUNTRY).setValue(applicantcountryName[0].value);
      }
  }
}

  getCountryDetail() {
    this.commonService.getCountries().subscribe(data => {
     this.updateCountries(data);
     this.updateCountry();
    });
  }

onClickIssuingBankTypeCode() {
  if (this.form.get('issuingBankTypeCode') && (this.form.get('issuingBankTypeCode').value === '02' ||
  this.form.get('issuingBankTypeCode').value[0].shortName === '02')) {
    this.form.get('issuingBankswiftCode').setValue('');
    this.form.get('issuingBankFirstAddress').setValue('');
    this.form.get('issuingBankSecondAddress').setValue('');
    this.form.get('issuingBankThirdAddress').setValue('');
    this.form.get('issuingBankName').setValue('');

    if(this.isStructuredAddressEnabled) {
     this.structuredAddressService.initializeEmptyValuesWithExistingValidators(this.form, this.SNA_FIELD_PREFIX);
    }

    this.form.get(this.ISSUING_BANK_COUNTRY).setValue('');
  }
  const sectionForm = this.productStateService.getSectionData(FccGlobalConstant.UI_BANK_DETAILS, undefined, this.isMasterRequired);
  const bankName = sectionForm.get('uiBankNameList').value;
  this.setIssuingBankAddressDetails(bankName);
}

setIssuingBankDetails() {
  if (this.form.get('issuingBankTypeCode') && (this.form.get('issuingBankTypeCode').value === '01' ||
  this.form.get('issuingBankTypeCode').value[0].shortName === '01')) {
  this.corporateCommonService.getValues(this.fccGlobalConstantService.corporateBanks).subscribe(response => {
  if (response.status === 200) {

        if (response.body.bankName && response.body.bankName !== null) {
          this.form.get('issuingBankName').setValue(response.body.bankName);
        } else {
          response.body.shortName && response.body.shortName !== null ? this.form.get('issuingBankName').setValue(response.body.shortName) :
          this.form.get('issuingBankName').setValue(response.body.name);
        }
        if (response.body.SWIFTAddress) {
          this.form.get('issuingBankFirstAddress').setValue(response.body.SWIFTAddress.line1);
          this.form.get('issuingBankSecondAddress').setValue(response.body.SWIFTAddress.line2);
          this.form.get('issuingBankThirdAddress').setValue(response.body.SWIFTAddress.line3);
        }
        if (response.body.isoCode) {
          this.form.get('issuingBankswiftCode').setValue(response.body.isoCode);
        } else {
          this.form.get('issuingBankswiftCode').setValue('');
        }
      }
  });
  this.form.get('issuingBankIcons')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
  this.form.get('issuingBankName')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = true;
  this.form.get('issuingBankFirstAddress')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = true;
  this.form.get('issuingBankSecondAddress')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = true;
  this.form.get('issuingBankThirdAddress')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = true;
  this.form.get('issuingBankFourthAddress')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = true;
  this.form.get('issuingBankswiftCode')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = true;
  this.form.get('issuingBankIcons')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
  this.setReadonlyClass(this.form, this.issuingBankAddrFields, FccGlobalConstant.READONLY_INPUT_CLASS);
  this.form.get('issuingBankName').updateValueAndValidity();

  } else {
    this.form.get('issuingBankName')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
    this.form.get('issuingBankFirstAddress')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
    this.form.get('issuingBankSecondAddress')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
    this.form.get('issuingBankThirdAddress')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
    this.form.get('issuingBankFourthAddress')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
    this.form.get('issuingBankIcons')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
    this.form.get('issuingBankswiftCode')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
    this.setReadonlyClass(this.form, this.issuingBankAddrFields, FccGlobalConstant.EMPTY_STRING);
    this.form.get('issuingBankName').updateValueAndValidity();

  }

  }
  setIssuingBankAddressDetails(bankName) {
    const reqURl = `${this.fccGlobalConstantService.corporateBanks}/${bankName}`;
    if (this.form.get('issuingBankTypeCode') && (this.form.get('issuingBankTypeCode').value === '01' ||
    this.form.get('issuingBankTypeCode').value[0].shortName === '01')) {
    this.corporateCommonService.getValues(reqURl).subscribe(response => {
    if (response.status === 200) {
          this.form.get('issuingBankName').setValue(response.body.name);
          let country = undefined;
          if(this.isStructuredAddressEnabled) {
            const addressType = this.structuredAddressService.getAddressTypeCodeByConfig(this.commonService.addressType, false);
            let adressJSON = response.body.postalAddress;
            if(addressType === FccGlobalConstant.SWIFT_ADDRESS_SA) {
              adressJSON = response.body.SWIFTAddress;
            }
            country = adressJSON['country'];
            this.structuredAddressService.updateStructureFieldAddress('issuingBank', this.form, adressJSON,
            addressType);
            // Make all field as Disabled
            const readOnly = true;
            this.structuredAddressService.handleReadOnlyStateSNAFields(this.form, this.SNA_FIELD_PREFIX, readOnly,
              FccGlobalConstant.READONLY_INPUT_CLASS);

            if(this.form.get('issuingBankoptionalCheckbox')) {
              this.form.get('issuingBankoptionalCheckbox')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = readOnly;
              this.form.get('issuingBankoptionalCheckbox')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] =
              FccGlobalConstant.READONLY_INPUT_CLASS;
            }

          } else {

             if (response.body.SWIFTAddress) {

              if( response.body.SWIFTAddress.line1 !== undefined){
                this.form.get('issuingBankFirstAddress').setValue(this.commonService.decodeHtml(response.body.SWIFTAddress.line1));
              }
              else{
                this.form.get('issuingBankFirstAddress').setValue('');
              }
              if( response.body.SWIFTAddress.line2 !== undefined){
              this.form.get('issuingBankSecondAddress').setValue(this.commonService.decodeHtml(response.body.SWIFTAddress.line2));
              }
              else{
                this.form.get('issuingBankSecondAddress').setValue('');
              }
              if( response.body.SWIFTAddress.line3 !== undefined){
                this.form.get('issuingBankThirdAddress').setValue(this.commonService.decodeHtml(response.body.SWIFTAddress.line3));
                }
                else{
                  this.form.get('issuingBankThirdAddress').setValue('');
                }

                country = response.body.SWIFTAddress.country;
            }

          }

          if (this.commonService.isnonEMptyString(country) && this.form.get(this.ISSUING_BANK_COUNTRY)) {
            this.form.get(this.ISSUING_BANK_COUNTRY).setValue(country);
            this.updateCountry();
          }

          if (response.body.isoCode) {
            this.form.get('issuingBankswiftCode').setValue(response.body.isoCode);
          } else {
            this.form.get('issuingBankswiftCode').setValue('');
          }
        }
    });
    this.form.get('issuingBankIcons')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    this.form.get('issuingBankName')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = true;
    this.form.get('issuingBankFirstAddress')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = true;
    this.form.get('issuingBankSecondAddress')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = true;
    this.form.get('issuingBankThirdAddress')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = true;
    this.form.get('issuingBankFourthAddress')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = true;
    this.form.get('issuingBankswiftCode')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = true;
    this.form.get('issuingBankIcons')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    this.form.get('issuingBankcountry')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = true;
    this.setReadonlyClass(this.form, this.issuingBankAddrFields, FccGlobalConstant.READONLY_INPUT_CLASS);
    this.form.get('issuingBankName').updateValueAndValidity();
    } else {
       // Make all field as editable
       if(this.isStructuredAddressEnabled) {
        const readOnly = false;
         this.structuredAddressService.handleReadOnlyStateSNAFields(this.form, this.SNA_FIELD_PREFIX,
          readOnly, FccGlobalConstant.EMPTY_STRING);
        if(this.form.get('issuingBankoptionalCheckbox')) {
            this.form.get('issuingBankoptionalCheckbox')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = readOnly;
            this.form.get('issuingBankoptionalCheckbox')[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] =
            FccGlobalConstant.EMPTY_STRING;
        }
       }
      this.form.get('issuingBankName')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
      this.form.get('issuingBankFirstAddress')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
      this.form.get('issuingBankSecondAddress')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
      this.form.get('issuingBankThirdAddress')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
      this.form.get('issuingBankFourthAddress')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
      this.form.get('issuingBankIcons')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
      this.form.get('issuingBankswiftCode')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
      this.form.get('issuingBankcountry')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
      this.setReadonlyClass(this.form, this.issuingBankAddrFields, FccGlobalConstant.EMPTY_STRING);
      this.form.get('issuingBankName').updateValueAndValidity();
    }
    }
  ngOnDestroy() {
    this.parentForm.controls[this.controlName] = this.form;
    if (this.issuingBankResponse !== undefined) {
      this.searchLayoutService.searchLayoutDataSubject.unsubscribe();
      this.issuingBankResponse = null;
      this.searchLayoutService.searchLayoutDataSubject = new BehaviorSubject(null);
    }

  }

  onKeyupIssuingBankswiftCode() {
    this.tradeCommonService.handleKeyupSwiftCode(this.form, FccGlobalConstant.ISSUING_SWIFT_CODE);
  }

  onBlurIssuingBankswiftCode() {
    this.tradeCommonService.handleBlurSwiftCode(this.form, FccGlobalConstant.ISSUING_SWIFT_CODE, this.swifCodeRegex);
  }

  onClickIssuingBankIcons() {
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
    if (urlOption === FccGlobalConstant.TEMPLATE) {
      const templateCreation = 'templateCreation';
      obj[templateCreation] = true;
    }
    this.resolverService.getSearchData(header, obj);
    this.issuingBankResponse = this.searchLayoutService.searchLayoutDataSubject.subscribe((response) => {
      if (response && response !== null && response.responseData && response.responseData !== null) {

        if(this.isStructuredAddressEnabled) {
          const addressTypeCode = this.structuredAddressService.getAddressTypeCodeByConfig(this.commonService.addressType, false);
          this.structuredAddressService.updateStructureFieldAddress('issuingBank', this.form, response.responseData, addressTypeCode, true);
        } else {
          response.responseData.ADDRESS_LINE_1 ?
          this.form.get('issuingBankFirstAddress').patchValue(response.responseData.ADDRESS_LINE_1) :
          this.form.get('issuingBankFirstAddress').patchValue(response.responseData[1]);
          response.responseData.ADDRESS_LINE_2 ?
          this.form.get('issuingBankSecondAddress').patchValue(response.responseData.ADDRESS_LINE_2) :
          this.form.get('issuingBankSecondAddress').patchValue(response.responseData[2]);
          response.responseData.DOM ? this.form.get('issuingBankThirdAddress').patchValue(response.responseData.DOM) :
          this.form.get('issuingBankThirdAddress').patchValue(response.responseData[3]);

          if (this.mode !== FccBusinessConstantsService.SWIFT) {
            this.form.get('issuingBankFourthAddress').patchValue(response.responseData.ADDRESS_LINE_4);
          }
        }

        if (response.responseData.COUNTRY && this.form.get(this.ISSUING_BANK_COUNTRY)) {
          this.form.get(this.ISSUING_BANK_COUNTRY).setValue(response.responseData.COUNTRY);
          this.updateCountry();
        }

        response.responseData.ISO_CODE ? this.form.get('issuingBankswiftCode').patchValue(response.responseData.ISO_CODE) :
        this.form.get('issuingBankswiftCode').patchValue(response.responseData[4]);
        response.responseData.NAME ? this.form.get('issuingBankName').patchValue(response.responseData.NAME) :
        this.form.get('issuingBankName').patchValue(response.responseData[0]);

      }
    });
  }

  handleSwiftFields() {
    this.mode = this.productStateService
    .getSectionData(
      FccGlobalConstant.UI_GENERAL_DETAIL,
      undefined,
      this.isMasterRequired
    )
    .get("advSendMode").value;
    if (this.mode === FccBusinessConstantsService.SWIFT || (this.mode instanceof Array && this.mode.length > 0 &&
      this.mode[0].value === FccBusinessConstantsService.SWIFT)) {
      this.form.get('issuingBankFourthAddress')[this.params][FccGlobalConstant.RENDERED] = false;
    } else if (this.form.get('issuingBankFourthAddress')) {
      this.form.get('issuingBankFourthAddress')[this.params][FccGlobalConstant.RENDERED] = true;
    }
    this.form.updateValueAndValidity();
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.swiftXCharRegex = response.swiftXCharacterSet;
        this.swiftZCharRegex = response.swiftZChar;
        this.swifCodeRegex = response.bigSwiftCode;
        this.form.get('issuingBankName').clearValidators();
        this.form.get('issuingBankFirstAddress').clearValidators();
        this.form.get('issuingBankSecondAddress').clearValidators();
        this.form.get('issuingBankThirdAddress').clearValidators();
        this.form.get('issuingBankswiftCode').clearValidators();  
        if (this.form.get('issuingBankswiftCode').value && 
        this.form.get('issuingBankswiftCode').value.trim() !== '') 
          {
             this.form.addFCCValidators('issuingBankswiftCode', Validators.pattern(this.swifCodeRegex), 0); 
          }
        this.form.get('issuingBankswiftCode').updateValueAndValidity();
        if (this.mode === FccBusinessConstantsService.SWIFT) {
          this.form.addFCCValidators('issuingBankName', Validators.pattern(this.swiftXCharRegex), 0);
          this.form.addFCCValidators('issuingBankFirstAddress', Validators.pattern(this.swiftXCharRegex), 0);
          this.form.addFCCValidators('issuingBankSecondAddress', Validators.pattern(this.swiftXCharRegex), 0);
          this.form.addFCCValidators('issuingBankThirdAddress', Validators.pattern(this.swiftXCharRegex), 0);
          this.form.get('issuingBankName').updateValueAndValidity();
          this.form.get('issuingBankFirstAddress').updateValueAndValidity();
          this.form.get('issuingBankSecondAddress').updateValueAndValidity();
          this.form.get('issuingBankThirdAddress').updateValueAndValidity();
        }
      }
    });
  }

}
