import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl } from '@angular/forms';
import { Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, DynamicDialogRef } from 'primeng';
import { BehaviorSubject } from 'rxjs';
import { CurrencyConverterPipe } from './../../../../lc/initiation/pipes/currency-converter.pipe';

import { FCCFormGroup, FCCFormControl } from '../../../../../../base/model/fcc-control.model';
import { FccBusinessConstantsService } from '../../../../../../common/core/fcc-business-constants.service';
import { FccGlobalConstantService } from '../../../../../../common/core/fcc-global-constant.service';
import { FccGlobalConstant } from '../../../../../../common/core/fcc-global-constants';
import { CommonService } from '../../../../../../common/services/common.service';
import { DropDownAPIService } from '../../../../../../common/services/dropdownAPI.service';
import { EventEmitterService } from '../../../../../../common/services/event-emitter-service';
import { MultiBankService } from '../../../../../../common/services/multi-bank.service';
import { ResolverService } from '../../../../../../common/services/resolver.service';
import { SearchLayoutService } from '../../../../../../common/services/search-layout.service';
import { LcConstant } from '../../../../../../corporate/trade/lc/common/model/constant';
import { CorporateCommonService } from '../../../../../common/services/common.service';
import { ProductStateService } from '../../../../lc/common/services/product-state.service';
import { CustomCommasInCurrenciesPipe } from '../../../../lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { FilelistService } from '../../../../lc/initiation/services/filelist.service';
import { FccTradeFieldConstants } from './../../../../common/fcc-trade-field-constants';
import { FormControlService } from '../../../../lc/initiation/services/form-control.service';
import { UtilityService } from '../../../../lc/initiation/services/utility.service';
import { UiProductComponent } from '../ui-product/ui-product.component';
import { UiProductService } from '../../../services/ui-product.service';
import { HOST_COMPONENT } from './../../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { StructuredAddressService } from '../../../../../../corporate/common/services/structured-address.service';
import { CountryList } from './../../../../../../common/model/countryList';
import { TradeCommonService } from '../../../../../../corporate/trade/common/service/trade-common.service';

@Component({
  selector: 'app-ui-confirming-bank',
  templateUrl: './ui-confirming-bank.component.html',
  providers: [{ provide: HOST_COMPONENT, useExisting: UiConfirmingBankComponent }]
})
export class UiConfirmingBankComponent extends UiProductComponent implements OnInit, OnDestroy {

  form: FCCFormGroup;
  module = '';
  @Input() parentForm: FCCFormGroup;
  @Input() data;
  @Input() controlName;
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
  confirmingBankResponse: any;
  advisingBankValue;
  adviceThroughValue;
  issuingBankalue;
  issuingBank = 'issuingBank';
  advisingBank = 'advisingBank';
  adviceThrough = 'adviceThrough';
  uiAdviceThrough = 'uiAdviceThrough';
  uiAdvisingBank = 'uiAdvisingBank';
  confirmingSwiftCode = 'confirmingSwiftCode';
  confirmingBankName = 'confirmingBankName';
  confirmingBankFirstAddress = 'confirmingBankFirstAddress';
  confirmingBankSecondAddress = 'confirmingBankSecondAddress';
  confirmingBankThirdAddress = 'confirmingBankThirdAddress';
  confirmingBankFourthAddress = 'confirmingBankFourthAddress';
  advBankConfReq = 'advBankConfReq';
  adviseThruBankConfReq = 'adviseThruBankConfReq';
  controls = 'controls';
  confirmationOption: any;
  advConf;
  advThruConf;
  maxlength = this.lcConstant.maximumlength;
  swiftXcharRegex: any;
  localAdvThroughConf: any;
  productCode: any;
  isStructuredAddressEnabled: boolean;
  BANK_PREFIX = 'confirmingBank';
  CONFIRMING_BANK_COUNTRY = 'confirmingBankcountry';
  country = [];
  countryList: CountryList;
  confirmingBankFullAddressValue: any;
  confirmingBankClubbedAddress = 'confirmingBankclubbedAddress';
  screenMode;


  constructor(protected translateService: TranslateService,
              protected stateService: ProductStateService,
              protected emitterService: EventEmitterService,
              protected formControlService: FormControlService,
              protected corporateCommonService: CorporateCommonService,
              protected fccGlobalConstantService: FccGlobalConstantService,
              protected utilityService: UtilityService,
              protected commonService: CommonService,
              protected tradeCommonService: TradeCommonService,
              protected multiBankService: MultiBankService,
              protected resolverService: ResolverService,
              protected dropDownAPIservice: DropDownAPIService,
              protected searchLayoutService: SearchLayoutService,
              protected confirmationService: ConfirmationService,
              protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe,
              protected fileArray: FilelistService, protected dialogRef: DynamicDialogRef,
              protected currencyConverterPipe: CurrencyConverterPipe, protected uiProductService: UiProductService,
              protected structuredAddressService: StructuredAddressService) {
              super(emitterService, stateService, commonService, translateService, confirmationService,
                customCommasInCurrenciesPipe, searchLayoutService, utilityService, resolverService, fileArray,
                dialogRef, currencyConverterPipe, uiProductService);
}

ngOnInit(): void {
  this.mode =
  this.stateService.getSectionData(FccGlobalConstant.UI_GENERAL_DETAIL, undefined, this.isMasterRequired).get('advSendMode').value;
  this.productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
  this.confirmationOption = this.stateService.getSectionData(FccGlobalConstant.UI_GENERAL_DETAIL, undefined,
    this.isMasterRequired).get('bgConfInstructions').value;
  this.tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
  this.screenMode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
  const obj = this.parentForm.controls[this.controlName];
  if (obj !== null) {
    this.form = obj as FCCFormGroup;
  }
  this.handleSwiftFields();
  const confirmingBankFields = ['confirmingBankIcons', 'confirmingSwiftCode', 'confirmingBankName',
  'confirmingBankFirstAddress', 'confirmingBankSecondAddress', 'confirmingBankThirdAddress'];
  this.renderDependentFields(confirmingBankFields);
  // IMPORTANT: As per requirement hiding header SNA CHNAGES
 // this.form.get(FccTradeFieldConstants.CONFIRMING_HEADER)[this.params][FccGlobalConstant.RENDERED] = true;
  this.commonService.loadDefaultConfiguration().subscribe(response => {
    if (response) {
      this.swifCodeRegex = response.bigSwiftCode;
      this.appBenAddressRegex = response.BeneficiaryAddressRegex;
      this.appBenNameLength = response.nameTradeLength;
      this.swiftXcharRegex = response.swiftXCharacterSet;
      this.isStructuredAddressEnabled = response.enableStructuredAddress;
      this.clearingFormValidators(['confirmingSwiftCode', 'confirmingBankName', 'confirmingBankFirstAddress',
          'confirmingBankSecondAddress', 'confirmingBankThirdAddress', 'confirmingBankFourthAddress', 'confirmingBankFullAddress']);
      if (this.mode === FccBusinessConstantsService.SWIFT && this.tnxTypeCode !== FccGlobalConstant.N002_AMEND) {
        this.form.addFCCValidators('confirmingSwiftCode', Validators.pattern(this.swifCodeRegex), 0);
        this.form.addFCCValidators('confirmingBankName', Validators.pattern(this.swiftXcharRegex), 0);
        this.form.addFCCValidators('confirmingBankFirstAddress', Validators.pattern(this.swiftXcharRegex), 0);
        this.form.addFCCValidators('confirmingBankSecondAddress', Validators.pattern(this.swiftXcharRegex), 0);
        this.form.addFCCValidators('confirmingBankThirdAddress', Validators.pattern(this.swiftXcharRegex), 0);
        this.form.addFCCValidators('confirmingBankFourthAddress', Validators.pattern(this.swiftXcharRegex), 0);
        this.form.addFCCValidators('confirmingBankFullAddress', Validators.pattern(this.swiftXcharRegex), 0);
      }
      if (this.tnxTypeCode !== FccGlobalConstant.N002_AMEND) {
        this.form.addFCCValidators('confirmingSwiftCode', Validators.pattern(this.swifCodeRegex), 0);
      }
      this.form.get('confirmingBankName')[this.params][this.maxlength] = this.appBenNameLength;
      this.form.get('confirmingBankFirstAddress')[this.params][this.maxlength] = this.appBenNameLength;
      this.form.get('confirmingBankSecondAddress')[this.params][this.maxlength] = this.appBenNameLength;
      this.form.get('confirmingBankThirdAddress')[this.params][this.maxlength] = this.appBenNameLength;
      this.form.get('confirmingBankFourthAddress')[this.params][this.maxlength] = this.appBenNameLength;
      if (this.form.get('confirmingBankFullAddress')) {
        this.form.get('confirmingBankFullAddress')[this.params][this.maxlength] = FccGlobalConstant.LENGTH_1024;
      }
    }
  });

  this.advConf =
  this.stateService.getSectionData(FccGlobalConstant.UI_BANK_DETAILS, undefined, this.isMasterRequired).get('uiAdvisingBank').value;
  this.advThruConf = this.stateService
  .getSectionData(
    FccGlobalConstant.UI_BANK_DETAILS,
    undefined,
    this.isMasterRequired
  )
  .get("uiAdviceThrough").value;

  this.localAdvThroughConf = this.stateService
  .getSectionData(
    FccGlobalConstant.UI_BANK_DETAILS,
    undefined,
    this.isMasterRequired
  )
  .get("uiLocalAdviseThrough").value;

  
  this.structuredAddressService.handleMTMXAddressfields(this.form, this.BANK_PREFIX, this.productCode, this.mode, false);
  // Bank Name validation
    if (this.isStructuredAddressEnabled === true) {
      this.structuredAddressService.handleBankNameValueChange(this.form, this.BANK_PREFIX);
      this.form.get('confirmingBankName')[this.params][this.maxlength] = FccGlobalConstant.LENGTH_140;
      this.structuredAddressService.displayAdditionalFields(this.form, this.BANK_PREFIX);
  }

  if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
    this.amendFormFields();
  }
  
  this.patchFieldParameters(this.form.get('confirmationHeader'), { rendered: false });
  this.getCountryDetail();
  this.patchFieldParameters(this.form.get(this.CONFIRMING_BANK_COUNTRY), { options: this.country });
  this.setConfirmBankValues();

  if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
    if(this.isStructuredAddressEnabled) {
      this.structuredAddressService.handleReadOnlyStructuredFields(this.form, this.BANK_PREFIX);
    }
    this.structuredAddressService.handleAmendFields(this.form, this.BANK_PREFIX);
    if(this.screenMode === FccGlobalConstant.DRAFT_OPTION || this.screenMode === FccGlobalConstant.EXISTING ||
      this.operation === FccGlobalConstant.LIST_INQUIRY) {
      this.form.get(this.confirmingBankClubbedAddress)[this.params][this.rendered] = true;
    }
  }

  this.form.updateValueAndValidity();
}


amendFormFields() {
  const addressDelimiter = ', ';
  this.handleAmendAdvising(addressDelimiter);
  this.patchFieldParameters(this.form.get(this.confirmingBankClubbedAddress), { previousValue: this.confirmingBankFullAddressValue });
  this.form.get(this.CONFIRMING_BANK_COUNTRY)[this.params][this.rendered] = false;
  this.patchFieldParameters(this.form.get('confirmingBankHeader'), { infoIcon: false, isAmendedLabel: false, });
}

handleAmendAdvising(addressDelimiter) {
  this.form.get('confirmingBankHeader')[this.params][this.rendered] = true;
  this.form.get('confirmingBankName')[this.params][this.rendered] = true;
  if (this.commonService.isNonEmptyField('confirmingBankFirstAddress', this.form)) {
    this.form.get('confirmingBankFirstAddress')[this.params][this.rendered] = false;
    this.form.get('confirmingBankFirstAddress').clearValidators();
  }
  if (this.commonService.isNonEmptyField('confirmingBankSecondAddress', this.form)) {
    this.form.get('confirmingBankSecondAddress')[this.params][this.rendered] = false;
    this.form.get('confirmingBankSecondAddress').clearValidators();
  }
  if (this.commonService.isNonEmptyField('confirmingBankThirdAddress', this.form)) {
    this.form.get('confirmingBankThirdAddress')[this.params][this.rendered] = false;
    this.form.get('confirmingBankThirdAddress').clearValidators();
  }
  if (this.form.get('confirmingBankFourthAddress') !== undefined && this.form.get('confirmingBankFourthAddress') !== null) {
    this.form.get('confirmingBankFourthAddress')[this.params][this.rendered] = false;
    this.form.get('confirmingBankFourthAddress').clearValidators();
    this.setMandatoryFields(this.form, ['confirmingBankFourthAddress'], false);
  }
  this.form.get(this.confirmingBankClubbedAddress)[this.params][this.rendered] = true;
  const clubbedControl = this.form.get(this.confirmingBankClubbedAddress) as FCCFormControl;
  const isconfirmingBankMigrated =
  this.structuredAddressService.isNewAddressDataAvailable(clubbedControl, this.form.controls);

  if(this.isStructuredAddressEnabled && isconfirmingBankMigrated) {
    this.confirmingBankFullAddressValue =
    this.structuredAddressService.getClubbedData(this.form, this.BANK_PREFIX);

  } else {
    const confirmingBankFirstAddressVal =
    this.form.get("confirmingBankFirstAddress")?.value;
    const confirmingBankSecondAddressVal =
    this.form.get("confirmingBankSecondAddress")?.value;
    const confirmingBankThirdAddressVal =
    this.form.get("confirmingBankThirdAddress")?.value;

    this.confirmingBankFullAddressValue = confirmingBankFirstAddressVal;
    if (this.commonService.isnonBlankString(confirmingBankSecondAddressVal)) {
      this.confirmingBankFullAddressValue =
      this.confirmingBankFullAddressValue.concat(addressDelimiter).concat(confirmingBankSecondAddressVal);
    }
    if (this.commonService.isnonBlankString(confirmingBankThirdAddressVal)) {
      this.confirmingBankFullAddressValue =
      this.confirmingBankFullAddressValue.concat(addressDelimiter).concat(confirmingBankThirdAddressVal);
    }
    if (this.mode !== FccBusinessConstantsService.SWIFT) {
      const confirmingBankFourthAddressVal =
      this.form.get("confirmingBankFourthAddress")?.value;
      if (this.commonService.isnonBlankString(confirmingBankFourthAddressVal)) {
        this.confirmingBankFullAddressValue =
        this.confirmingBankFullAddressValue.concat(addressDelimiter).concat(confirmingBankFourthAddressVal);
      }
    }
  }
  const confirmingBankCountryValue =
  this.form.get(this.CONFIRMING_BANK_COUNTRY)?.value;
  if(confirmingBankCountryValue !== undefined && confirmingBankCountryValue !== null &&
    confirmingBankCountryValue !== '' && confirmingBankCountryValue !== ' ') {
    if(typeof(confirmingBankCountryValue) === FccGlobalConstant.OBJECT) {
      this.confirmingBankFullAddressValue =
      this.confirmingBankFullAddressValue.concat(addressDelimiter).concat(confirmingBankCountryValue['label']);
    } else {
      this.confirmingBankFullAddressValue =
      this.confirmingBankFullAddressValue.concat(addressDelimiter).concat(confirmingBankCountryValue);
    }
  }
  this.patchFieldValueAndParameters(this.form.get(this.confirmingBankClubbedAddress), this.confirmingBankFullAddressValue,
      { readonly: true });
  this.form.get(this.confirmingBankClubbedAddress).updateValueAndValidity();
}

  setConfirmBankValues() {
    if (this.advConf.advBankConfReq === 'Y') {
      if (this.isStructuredAddressEnabled) {
        const addJSON = {
          "department": (this.commonService.isnonBlankString(this.advConf.advisingBankdepartment) 
          ? this.advConf.advisingBankdepartment : ''),
          "subDepartment": (this.commonService.isnonBlankString(this.advConf.advisingBanksubDepartment) 
          ? this.advConf.advisingBanksubDepartment : ''),
          "buildingNumber": (this.commonService.isnonBlankString(this.advConf.advisingBankbuildingNumber) 
          ? this.advConf.advisingBankbuildingNumber : ''),
          "buildingName": (this.commonService.isnonBlankString(this.advConf.advisingBankbuildingName) 
          ? this.advConf.advisingBankbuildingName : ''),
          "floor": (this.commonService.isnonBlankString(this.advConf.advisingBankfloor) 
          ? this.advConf.advisingBankfloor : ''),
          "postBox": (this.commonService.isnonBlankString(this.advConf.advisingBankpostBox) 
          ? this.advConf.advisingBankpostBox : ''),
          "room": (this.commonService.isnonBlankString(this.advConf.advisingBankroom) 
          ? this.advConf.advisingBankroom : ''),
          "townLocation": (this.commonService.isnonBlankString(this.advConf.advisingBanktownLocation) 
          ? this.advConf.advisingBanktownLocation : ''),
          "districtName": (this.commonService.isnonBlankString(this.advConf.advisingBankdistrictName) 
          ? this.advConf.advisingBankdistrictName : ''),
          "countrySubDiv": (this.commonService.isnonBlankString(this.advConf.advisingBankcountrySubDiv) 
          ? this.advConf.advisingBankcountrySubDiv : ''),
          "streetName": (this.commonService.isnonBlankString(this.advConf.advisingBankstreetName) 
          ? this.advConf.advisingBankstreetName : ''),
          "postCode": (this.commonService.isnonBlankString(this.advConf.advisingBankpostCode) 
          ? this.advConf.advisingBankpostCode : ''),
          "townName": (this.commonService.isnonBlankString(this.advConf.advisingBanktownName) 
          ? this.advConf.advisingBanktownName : ''),
          "ADDRESS_LINE_1": (this.commonService.isnonBlankString(this.advConf.advisingBankFirstAddress)
           ? this.advConf.advisingBankFirstAddress : ''),
          "ADDRESS_LINE_2": (this.commonService.isnonBlankString(this.advConf.advisingBankSecondAddress) 
          ? this.advConf.advisingBankSecondAddress : ''),
          "ADDRESS_LINE_3": (this.commonService.isnonBlankString(this.advConf.advisingBankThirdAddress)
           ? this.advConf.advisingBankThirdAddress : ''),
          "ADDRESS_LINE_4": (this.commonService.isnonBlankString(this.advConf.advisingBankFourthdAddress) 
          ? this.advConf.advisingBankFourthdAddress : ''),
          "DOM": (this.commonService.isnonBlankString(this.advConf.advisingBankdom) ? this.advConf.advisingBankdom : ''),
        };

        const addressType = this.structuredAddressService.getAddressTypeCodeByConfig(this.commonService.addressType, false);
        this.structuredAddressService.updateStructureFieldAddress(this.BANK_PREFIX, this.form, addJSON, addressType, true, false);
      } else {

        this.form.get('confirmingBankFirstAddress').patchValue(this.advConf.advisingBankFirstAddress);
        this.form.get('confirmingBankSecondAddress').patchValue(this.advConf.advisingBankSecondAddress);
        this.form.get('confirmingBankThirdAddress').patchValue(this.advConf.advisingBankThirdAddress);
        if (this.mode !== FccBusinessConstantsService.SWIFT) {
          this.form.get('confirmingBankFourthAddress').patchValue(this.advConf.advisingBankFourthdAddress);
        }
      }

      if(this.commonService.isnonEMptyString(this.advConf.advisingBankcountry)) {
        this.form.get(this.CONFIRMING_BANK_COUNTRY).setValue(this.advConf.advisingBankcountry);
      }
      this.form.get('confirmingSwiftCode').patchValue(this.advConf.advisingswiftCode);
      this.form.get('confirmingBankName').patchValue(this.advConf.advisingBankName);

    } else if (this.advThruConf.adviseThruBankConfReq === 'Y') {

      if (this.isStructuredAddressEnabled) {
        const addJSON = {
          "department": (this.commonService.isnonBlankString(this.advThruConf.adviceThroughdepartment) 
          ? this.advThruConf.adviceThroughdepartment : ''),
          "subDepartment": (this.commonService.isnonBlankString(this.advThruConf.adviceThroughsubDepartment) 
          ? this.advThruConf.adviceThroughsubDepartment : ''),
          "buildingNumber": (this.commonService.isnonBlankString(this.advThruConf.adviceThroughbuildingNumber) 
          ? this.advThruConf.adviceThroughbuildingNumber : ''),
          "buildingName": (this.commonService.isnonBlankString(this.advThruConf.adviceThroughbuildingName) 
          ? this.advThruConf.adviceThroughbuildingName : ''),
          "floor": (this.commonService.isnonBlankString(this.advThruConf.adviceThroughfloor) 
          ? this.advThruConf.adviceThroughfloor : ''),
          "postBox": (this.commonService.isnonBlankString(this.advThruConf.adviceThroughpostBox) 
          ? this.advThruConf.adviceThroughpostBox : ''),
          "room": (this.commonService.isnonBlankString(this.advThruConf.adviceThroughroom) 
          ? this.advThruConf.adviceThroughroom : ''),
          "townLocation": (this.commonService.isnonBlankString(this.advThruConf.adviceThroughtownLocation) 
          ? this.advThruConf.adviceThroughtownLocation : ''),
          "districtName": (this.commonService.isnonBlankString(this.advThruConf.adviceThroughdistrictName) 
          ? this.advThruConf.adviceThroughdistrictName : ''),
          "countrySubDiv": (this.commonService.isnonBlankString(this.advThruConf.adviceThroughcountrySubDiv) 
          ? this.advThruConf.adviceThroughcountrySubDiv : ''),
          "streetName": (this.commonService.isnonBlankString(this.advThruConf.adviceThroughstreetName) 
          ? this.advThruConf.adviceThroughstreetName : ''),
          "postCode": (this.commonService.isnonBlankString(this.advThruConf.adviceThroughpostCode) 
          ? this.advThruConf.adviceThroughpostCode : ''),
          "townName": (this.commonService.isnonBlankString(this.advThruConf.adviceThroughtownName) 
          ? this.advThruConf.adviceThroughtownName : ''),
          "ADDRESS_LINE_1": (this.commonService.isnonBlankString(this.advThruConf.adviceThroughFirstAddress) 
          ? this.advThruConf.adviceThroughFirstAddress : ''),
          "ADDRESS_LINE_2": (this.commonService.isnonBlankString(this.advThruConf.adviceThroughSecondAddress) 
          ? this.advThruConf.adviceThroughSecondAddress : ''),
          "ADDRESS_LINE_3": (this.commonService.isnonBlankString(this.advThruConf.adviceThroughThirdAddress) 
          ? this.advThruConf.adviceThroughThirdAddress : ''),
          "ADDRESS_LINE_4": (this.commonService.isnonBlankString(this.advThruConf.adviceThroughFourthdAddress)
           ? this.advThruConf.adviceThroughFourthdAddress : ''),
          "DOM": (this.commonService.isnonBlankString(this.advThruConf.adviceThroughdom) ? this.advThruConf.adviceThroughdom : ''),
        };

        const addressType = this.structuredAddressService.getAddressTypeCodeByConfig(this.commonService.addressType, false);
        this.structuredAddressService.updateStructureFieldAddress(this.BANK_PREFIX, this.form, addJSON, addressType, true, false);

      } else {
        this.form.get('confirmingBankFirstAddress').patchValue(this.advThruConf.adviceThroughFirstAddress);
        this.form.get('confirmingBankSecondAddress').patchValue(this.advThruConf.adviceThroughSecondAddress);
        this.form.get('confirmingBankThirdAddress').patchValue(this.advThruConf.adviceThroughThirdAddress);
        if (this.mode !== FccBusinessConstantsService.SWIFT) {
          this.form.get('confirmingBankFourthAddress').patchValue(this.advThruConf.adviceThroughFourthdAddress);
        }

      }

      if(this.commonService.isnonEMptyString(this.advThruConf.adviceThroughcountry)) {
        this.form.get(this.CONFIRMING_BANK_COUNTRY).setValue(this.advThruConf.adviceThroughcountry);
      }
      this.form.get('confirmingSwiftCode').patchValue(this.advThruConf.advThroughswiftCode);
      this.form.get('confirmingBankName').patchValue(this.advThruConf.adviceThroughName);
    }
    else if (this.localAdvThroughConf.localAdviseThroughBankConfReq === 'Y') {

      if (this.isStructuredAddressEnabled) {
        this.form.get(this.CONFIRMING_BANK_COUNTRY).setValue(this.localAdvThroughConf.localAdviseThroughcountry);
        const addJSON = {
          "department": (this.commonService.isnonBlankString(this.localAdvThroughConf.localAdviseThroughdepartment) 
          ? this.localAdvThroughConf.localAdviseThroughdepartment : ''),
          "subDepartment": (this.commonService.isnonBlankString(this.localAdvThroughConf.localAdviseThroughsubDepartment) 
          ? this.localAdvThroughConf.localAdviseThroughsubDepartment : ''),
          "buildingNumber": (this.commonService.isnonBlankString(this.localAdvThroughConf.localAdviseThroughbuildingNumber) 
          ? this.localAdvThroughConf.localAdviseThroughbuildingNumber : ''),
          "buildingName": (this.commonService.isnonBlankString(this.localAdvThroughConf.localAdviseThroughbuildingName) 
          ? this.localAdvThroughConf.localAdviseThroughbuildingName : ''),
          "floor": (this.commonService.isnonBlankString(this.localAdvThroughConf.localAdviseThroughfloor) 
          ? this.localAdvThroughConf.localAdviseThroughfloor : ''),
          "postBox": (this.commonService.isnonBlankString(this.localAdvThroughConf.localAdviseThroughpostBox) 
          ? this.localAdvThroughConf.localAdviseThroughpostBox : ''),
          "room": (this.commonService.isnonBlankString(this.localAdvThroughConf.localAdviseThroughroom) 
          ? this.localAdvThroughConf.localAdviseThroughroom : ''),
          "townLocation": (this.commonService.isnonBlankString(this.localAdvThroughConf.localAdviseThroughtownLocation) 
          ? this.localAdvThroughConf.localAdviseThroughtownLocation : ''),
          "districtName": (this.commonService.isnonBlankString(this.localAdvThroughConf.localAdviseThroughdistrictName) 
          ? this.localAdvThroughConf.localAdviseThroughdistrictName : ''),
          "countrySubDiv": (this.commonService.isnonBlankString(this.localAdvThroughConf.localAdviseThroughcountrySubDiv) 
          ? this.localAdvThroughConf.localAdviseThroughcountrySubDiv : ''),
          "streetName": (this.commonService.isnonBlankString(this.localAdvThroughConf.localAdviseThroughstreetName) 
          ? this.localAdvThroughConf.localAdviseThroughstreetName : ''),
          "postCode": (this.commonService.isnonBlankString(this.localAdvThroughConf.localAdviseThroughpostCode) 
          ? this.localAdvThroughConf.localAdviseThroughpostCode : ''),
          "townName": (this.commonService.isnonBlankString(this.localAdvThroughConf.localAdviseThroughtownName) 
          ? this.localAdvThroughConf.localAdviseThroughtownName : ''),
          "ADDRESS_LINE_1": (this.commonService.isnonBlankString(this.localAdvThroughConf.localAdviseThroughFirstAddress) 
          ? this.localAdvThroughConf.localAdviseThroughFirstAddress : ''),
          "ADDRESS_LINE_2": (this.commonService.isnonBlankString(this.localAdvThroughConf.localAdviseThroughSecondAddress) 
          ? this.localAdvThroughConf.localAdviseThroughSecondAddress : ''),
          "ADDRESS_LINE_3": (this.commonService.isnonBlankString(this.localAdvThroughConf.localAdviseThroughThirdAddress) 
          ? this.localAdvThroughConf.localAdviseThroughThirdAddress : ''),
          "ADDRESS_LINE_4": (this.commonService.isnonBlankString(this.localAdvThroughConf.localAdviseThroughFourthdAddress) 
          ? this.localAdvThroughConf.localAdviseThroughFourthdAddress : ''),
          "DOM": (this.commonService.isnonBlankString(this.localAdvThroughConf.localAdviseThroughdom) 
          ? this.localAdvThroughConf.localAdviseThroughdom : ''),
        };

        const addressType = this.structuredAddressService.getAddressTypeCodeByConfig(this.commonService.addressType, false);
        this.structuredAddressService.updateStructureFieldAddress(this.BANK_PREFIX, this.form, addJSON, addressType, true, false);

      } else {
        this.form.get('confirmingBankFirstAddress').patchValue(this.localAdvThroughConf.localAdviseThroughFirstAddress);
        this.form.get('confirmingBankSecondAddress').patchValue(this.localAdvThroughConf.localAdviseThroughSecondAddress);
        this.form.get('confirmingBankThirdAddress').patchValue(this.localAdvThroughConf.localAdviseThroughThirdAddress);
        if (this.mode !== FccBusinessConstantsService.SWIFT) {
          this.form.get('confirmingBankFourthAddress').patchValue(this.localAdvThroughConf.localAdviseThroughFourthAddress);
        }

      }

      if(this.commonService.isnonEMptyString(this.localAdvThroughConf.localAdviseThroughcountry)) {
        this.form.get(this.CONFIRMING_BANK_COUNTRY).setValue(this.localAdvThroughConf.localAdviseThroughcountry);
      }
      this.form.get('confirmingSwiftCode').patchValue(this.localAdvThroughConf.localAdviseThroughSwiftCode);
      this.form.get('confirmingBankName').patchValue(this.localAdvThroughConf.localAdviseThroughName);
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
    if (this.form.get(this.CONFIRMING_BANK_COUNTRY) && this.form.get(this.CONFIRMING_BANK_COUNTRY).value) {
      const applicantcountry = this.productStateService.getTabValue(this.form.get(this.CONFIRMING_BANK_COUNTRY));
      const applicantcountryLabel = this.country.filter( task => task.value.label === applicantcountry);
      const applicantcountryName = this.country.filter( task => task.value.name === applicantcountry);
      if (applicantcountryLabel !== undefined && applicantcountryLabel !== null && applicantcountryLabel.length > 0) {
        this.form.get(this.CONFIRMING_BANK_COUNTRY).setValue(applicantcountryLabel[0].value);
      } else if (applicantcountryName !== undefined && applicantcountryName !== null && applicantcountryName.length > 0) {
        this.form.get(this.CONFIRMING_BANK_COUNTRY).setValue(applicantcountryName[0].value);
      }
  }
  }

clearingFormValidators(fields: any){
  for (let i = 0; i < fields.length; i++) {
    if (this.form.get(fields[i])) {
      this.form.get(fields[i]).clearValidators();
    }
  }
}

  private renderDependentFields(displayFields?: any, hideFields?: any) {
    if (displayFields) {
      this.toggleControls(this.form, displayFields, true);

    }
    if (hideFields) {
      this.toggleControls(this.form, hideFields, false);

    }

  }

  onKeyupConfirmingSwiftCode(): void {
    this.tradeCommonService.handleKeyupSwiftCode(this.form, FccGlobalConstant.CONFIRMING_SWIFT_CODE);
  }

  onBlurConfirmingSwiftCode() {
    this.tradeCommonService.handleBlurSwiftCode(this.form, FccGlobalConstant.CONFIRMING_SWIFT_CODE, this.swifCodeRegex);
  }

  onChangeConfirmingSwiftCode() {
   this.onChangeConfirmingBankValue();
  }

  onChangeConfirmingBankName() {
    this.onChangeConfirmingBankValue();
  }

  onChangeConfirmingBankFirstAddress() {
    this.onChangeConfirmingBankValue();
  }

  onChangeConfirmingBankSecondAddress() {
    this.onChangeConfirmingBankValue();
  }

  onChangeConfirmingBankThirdAddress() {
    this.onChangeConfirmingBankValue();
  }

  onChangeConfirmingBankFourthAddress() {
    this.onChangeConfirmingBankValue();
  }

  onChangeConfirmingBankValue() {
    const advBank =
      this.stateService.getSectionData(FccGlobalConstant.UI_BANK_DETAILS, undefined, this.isMasterRequired).get(this.uiAdvisingBank);
    const advThruBank =
      this.stateService.getSectionData(FccGlobalConstant.UI_BANK_DETAILS, undefined, this.isMasterRequired).get(this.uiAdviceThrough);

    if (this.isAdvBankConfirmationClicked()) {
      this.clearAdvBankConfirmationCheck(advBank);
    }
    else if (this.isAdvThruConfirmationClicked()) {
      this.clearAdvThruConfirmationCheck(advThruBank);
    }
  }

  clearAdvBankConfirmationCheck(advBank: AbstractControl) {
    if (this.commonService.isNonEmptyField(this.confirmingSwiftCode, this.form) &&
      this.form.get(this.confirmingSwiftCode).value !== this.advConf.advisingswiftCode) {
      advBank.get(this.advBankConfReq).patchValue('N');
    }
    else if (this.commonService.isNonEmptyField(this.confirmingSwiftCode, this.form) &&
      (!(this.commonService.isNonEmptyValue(this.form.get(this.confirmingSwiftCode).value)) ||
      this.form.get(this.confirmingSwiftCode).value === '') &&
      !this.isMatchingAddressLines(this.advisingBank)) {
      advBank.get(this.advBankConfReq).patchValue('N');
    }
  }

  clearAdvThruConfirmationCheck(advThruBank: AbstractControl) {
    if (this.commonService.isNonEmptyField(this.confirmingSwiftCode, this.form) &&
      this.form.get(this.confirmingSwiftCode).value !== this.advThruConf.advThroughswiftCode) {
      advThruBank.get(this.adviseThruBankConfReq).patchValue('N');
    }
    else if (this.commonService.isNonEmptyField(this.confirmingSwiftCode, this.form) &&
      (!(this.commonService.isNonEmptyValue(this.form.get(this.confirmingSwiftCode).value)) ||
      this.form.get(this.confirmingSwiftCode).value === '') &&
      !this.isMatchingAddressLines(this.adviceThrough)) {
      advThruBank.get(this.adviseThruBankConfReq).patchValue('N');
    }
  }

  isMatchingAddressLines(advOrAdvThruBank: string): boolean {
    let isMatchingAddress = false;
    const confBankName = this.form.get(this.confirmingBankName).value;
    const confBankFirstAdr = this.form.get(this.confirmingBankFirstAddress).value;
    const confBankSecondAdr = this.form.get(this.confirmingBankSecondAddress).value;
    const confBankThirdAdr = this.form.get(this.confirmingBankThirdAddress).value;
    let confbankFourthAddr;
    if (this.mode !== FccBusinessConstantsService.SWIFT) {
      confbankFourthAddr = this.form.get(this.confirmingBankFourthAddress).value;
    }

    let compareBankName;
    let compareBankFirstAddr;
    let compareBankSecondAddr;
    let compareBankThirdAddr;
    let compareBankFourthAddr;
    if (advOrAdvThruBank === this.adviceThrough) {
      compareBankName = this.advThruConf.adviceThroughName;
      compareBankFirstAddr = this.advThruConf.adviceThroughFirstAddress;
      compareBankSecondAddr = this.advThruConf.adviceThroughSecondAddress;
      compareBankThirdAddr = this.advThruConf.adviceThroughThirdAddress;
      if (this.mode !== FccBusinessConstantsService.SWIFT) {
        compareBankFourthAddr = this.advThruConf.adviceThroughFourthdAddress;
      }
    }
    else if (advOrAdvThruBank === this.advisingBank) {
      compareBankName = this.advConf.advisingBankName;
      compareBankFirstAddr = this.advConf.advisingBankFirstAddress;
      compareBankSecondAddr = this.advConf.advisingBankSecondAddress;
      compareBankThirdAddr = this.advConf.advisingBankThirdAddress;
      if (this.mode !== FccBusinessConstantsService.SWIFT) {
        compareBankFourthAddr = this.advConf.advisingBankFourthdAddress;
      }
    }

    if ((confBankName === compareBankName) &&
      (confBankFirstAdr === compareBankFirstAddr) &&
      (confBankSecondAdr === compareBankSecondAddr) &&
      (confBankThirdAdr === compareBankThirdAddr) &&
      (confbankFourthAddr === compareBankFourthAddr)) {
      isMatchingAddress = true;
    }
    return isMatchingAddress;
  }

  isAdvBankConfirmationClicked(): boolean {
    let isConfChecked = false;
    this.advConf =
      this.stateService.getSectionData(FccGlobalConstant.UI_BANK_DETAILS, undefined, this.isMasterRequired).get('uiAdvisingBank').value;
    if (this.advConf.advBankConfReq === 'Y') {
      isConfChecked = true;
    }
    return isConfChecked;
  }


  isAdvThruConfirmationClicked(): boolean {
    let isConfChecked = false;
    this.advThruConf = this.stateService
    .getSectionData(
      FccGlobalConstant.UI_BANK_DETAILS,
      undefined,
      this.isMasterRequired
    )
    .get("uiAdviceThrough").value;

    if (this.advThruConf.adviseThruBankConfReq === 'Y') {
      isConfChecked = true;
    }
    return isConfChecked;
  }

onClickConfirmingBankIcons() {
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
  this.confirmingBankResponse = this.searchLayoutService.searchLayoutDataSubject.subscribe((advResponse) => {

    if (advResponse && advResponse !== null && advResponse.responseData && advResponse.responseData !== null) {
     
      if(this.isStructuredAddressEnabled) {
        const addressType = this.structuredAddressService.getAddressTypeCodeByConfig(this.commonService.addressType, false);
        this.structuredAddressService.updateStructureFieldAddress(this.BANK_PREFIX, this.form, advResponse.responseData, addressType, true);
      } else {
        advResponse.responseData.ADDRESS_LINE_1 ? this.form.get('confirmingBankFirstAddress')
        .patchValue(advResponse.responseData.ADDRESS_LINE_1) :
        this.form.get('confirmingBankFirstAddress').patchValue(advResponse.responseData[1]);
        advResponse.responseData.ADDRESS_LINE_2 ? this.form.get('confirmingBankSecondAddress')
        .patchValue(advResponse.responseData.ADDRESS_LINE_2) :
        this.form.get('confirmingBankSecondAddress').patchValue(advResponse.responseData[2]);
        advResponse.responseData.DOM ? this.form.get('confirmingBankThirdAddress').patchValue(advResponse.responseData.DOM) :
        this.form.get('confirmingBankThirdAddress').patchValue(advResponse.responseData[3]);
        if (this.mode !== FccBusinessConstantsService.SWIFT) {
          this.form.get('confirmingBankFourthAddress').patchValue(advResponse.responseData.ADDRESS_LINE_4);
        }

      }

      if (advResponse.responseData.COUNTRY && this.form.get(this.CONFIRMING_BANK_COUNTRY)) {
        this.form.get(this.CONFIRMING_BANK_COUNTRY).setValue(advResponse.responseData.COUNTRY);
        this.updateCountry();
      }

      advResponse.responseData.ISO_CODE ? this.form.get('confirmingSwiftCode').patchValue(advResponse.responseData.ISO_CODE) :
      this.form.get('confirmingSwiftCode').patchValue(advResponse.responseData[4]);
      advResponse.responseData.NAME ? this.form.get('confirmingBankName').patchValue(advResponse.responseData.NAME) :
      this.form.get('confirmingBankName').patchValue(advResponse.responseData[0]);
      

      const val: string = this.form.get('confirmingSwiftCode').value;
      const regex = new RegExp(this.swifCodeRegex);
      if(this.commonService.isnonEMptyString(val) && !regex.test(val)) {
        this.form.get('confirmingSwiftCode').setErrors({ invalidBICError: true });
        this.form.get('confirmingSwiftCode').markAsDirty();
        this.form.get('confirmingSwiftCode').markAsTouched();
      }
      this.form.updateValueAndValidity();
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
    this.form.get('confirmingBankFourthAddress')[this.params][FccGlobalConstant.RENDERED] = false;
  } else if (this.form.get('confirmingBankFourthAddress')) {
    this.form.get('confirmingBankFourthAddress')[this.params][FccGlobalConstant.RENDERED] = true;
  }
  this.form.updateValueAndValidity();
}

ngOnDestroy() {

  this.parentForm.controls[this.controlName] = this.form;
  if (this.confirmingBankResponse !== undefined) {
    this.searchLayoutService.searchLayoutDataSubject.unsubscribe();
    this.confirmingBankResponse = null;
    this.searchLayoutService.searchLayoutDataSubject = new BehaviorSubject(null);
  }
}


}
