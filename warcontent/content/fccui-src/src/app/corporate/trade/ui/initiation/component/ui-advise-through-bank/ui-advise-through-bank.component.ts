import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService } from 'primeng';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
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
import { LcConstant } from '../../../../../../corporate/trade/lc/common/model/constant';
import { ProductStateService } from '../../../../../../corporate/trade/lc/common/services/product-state.service';
import {
  ConfirmationDialogComponent,
} from '../../../../../../corporate/trade/lc/initiation/component/confirmation-dialog/confirmation-dialog.component';
import { FormControlService } from '../../../../../../corporate/trade/lc/initiation/services/form-control.service';
import { UtilityService } from '../../../../../../corporate/trade/lc/initiation/services/utility.service';
import { CustomCommasInCurrenciesPipe } from '../../../../lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { FilelistService } from '../../../../lc/initiation/services/filelist.service';
import { UiProductComponent } from '../ui-product/ui-product.component';
import { FCCFormGroup, FCCFormControl } from './../../../../../../base/model/fcc-control.model';
import { FccGlobalConstant } from './../../../../../../common/core/fcc-global-constants';
import { UiProductService } from '../../../services/ui-product.service';
import { HOST_COMPONENT } from './../../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { StructuredAddressService } from '../../../../../../corporate/common/services/structured-address.service';
import { CountryList } from './../../../../../../common/model/countryList';
import { TradeCommonService } from '../../../../common/service/trade-common.service';

@Component({
  selector: 'app-ui-advise-through-bank',
  templateUrl: './ui-advise-through-bank.component.html',
  providers: [{ provide: HOST_COMPONENT, useExisting: UiAdviseThroughBankComponent }]
})
export class UiAdviseThroughBankComponent extends UiProductComponent implements OnInit, OnDestroy {

  form: FCCFormGroup;
  @Input() parentForm: FCCFormGroup;
  @Input() data;
  @Input() controlName;
  module = '';
  mode;
  lcConstant = new LcConstant();
  params = this.lcConstant.params;
  rendered = this.lcConstant.rendered;
  swifCodeRegex: any;
  appBenAddressRegex: any;
  appBenNameLength: any;
  fullAddressLength1024 = this.lcConstant.fullAddressLength1024;
  confirmingBank;
  adviseThroughBankResponse: any;
  confirmationPartyValue;
  subProductValue;
  advBankConf;
  adviceThroughName = 'adviceThroughName';
  advThroughswiftCode = 'advThroughswiftCode';
  advThruConfChkBox = 'adviseThruBankConfReq';
  swiftXcharRegex: any;
  maxlength = this.lcConstant.maximumlength;
  localadvBankConf: any;
  productCode: any;
  isStructuredAddressEnabled: boolean;
  prefix = 'adviceThrough';
  country = [];
  countryList: CountryList;
  ADVISE_THROUGH_BANK_COUNTRY = 'adviceThroughcountry';
  advisingThroughFullAddressValue: any;
  adviceThroughClubbedAddress = 'adviceThroughclubbedAddress';
  screenMode;

  constructor(protected translateService: TranslateService, protected stateService: ProductStateService,
              protected emitterService: EventEmitterService,
              protected formControlService: FormControlService,
              protected corporateCommonService: CorporateCommonService,
              protected fccGlobalConstantService: FccGlobalConstantService,
              protected utilityService: UtilityService, protected dialogService: DialogService,
              protected commonService: CommonService, protected multiBankService: MultiBankService,
              protected resolverService: ResolverService, protected dropDownAPIservice: DropDownAPIService,
              protected searchLayoutService: SearchLayoutService, protected confirmationService: ConfirmationService,
              protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe, protected fileArray: FilelistService,
              protected dialogRef: DynamicDialogRef, protected tradeCommonService: TradeCommonService,
              protected currencyConverterPipe: CurrencyConverterPipe, protected uiProductService: UiProductService,
              protected structuredAddressService: StructuredAddressService
  ) {
              super(emitterService, stateService, commonService, translateService, confirmationService,
                customCommasInCurrenciesPipe, searchLayoutService, utilityService, resolverService, fileArray,
                dialogRef, currencyConverterPipe, uiProductService);
    }

  ngOnInit(): void {

    this.mode =
    this.stateService.getSectionData(FccGlobalConstant.UI_GENERAL_DETAIL, undefined, this.isMasterRequired).get('advSendMode').value;
    this.tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
    this.productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
    this.screenMode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    const obj = this.parentForm.controls[this.controlName];
    if (obj !== null) {
      this.form = obj as FCCFormGroup;
    }
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.swifCodeRegex = response.bigSwiftCode;
        this.appBenAddressRegex = response.BeneficiaryAddressRegex;
        this.appBenNameLength = response.BeneficiaryNameLength;
        this.swiftXcharRegex = response.swiftXCharacterSet;
        this.isStructuredAddressEnabled = response.enableStructuredAddress;
        this.clearingFormValidators(['advThroughswiftCode', 'adviceThroughName', 'adviceThroughFirstAddress',
          'adviceThroughSecondAddress', 'adviceThroughThirdAddress', 'adviceThroughFourthAddress', 'adviceThroughFullAddress']);
        if (this.mode === FccBusinessConstantsService.SWIFT && this.tnxTypeCode !== FccGlobalConstant.N002_AMEND) {
          this.form.addFCCValidators('advThroughswiftCode', Validators.pattern(this.swifCodeRegex), 0);
          this.form.addFCCValidators('adviceThroughName', Validators.pattern(this.swiftXcharRegex), 0);
          this.form.addFCCValidators('adviceThroughFirstAddress', Validators.pattern(this.swiftXcharRegex), 0);
          this.form.addFCCValidators('adviceThroughSecondAddress', Validators.pattern(this.swiftXcharRegex), 0);
          this.form.addFCCValidators('adviceThroughThirdAddress', Validators.pattern(this.swiftXcharRegex), 0);
          this.form.addFCCValidators('adviceThroughFourthAddress', Validators.pattern(this.swiftXcharRegex), 0);
          this.form.addFCCValidators('adviceThroughFullAddress', Validators.pattern(this.swiftXcharRegex), 0);
        }
        this.form.get('adviceThroughName')[this.params][this.maxlength] = this.appBenNameLength;
        this.form.get('adviceThroughFirstAddress')[this.params][this.maxlength] = this.appBenNameLength;
        this.form.get('adviceThroughSecondAddress')[this.params][this.maxlength] = this.appBenNameLength;
        this.form.get('adviceThroughThirdAddress')[this.params][this.maxlength] = this.appBenNameLength;
        this.form.get('adviceThroughFourthAddress')[this.params][this.maxlength] = this.appBenNameLength;
        this.form.get('adviceThroughFullAddress')[this.params][this.maxlength] = FccGlobalConstant.LENGTH_1024;
      }
    });
    this.handleSwiftFields();
    this.form.get('adviceThroughFullAddress')[this.params][this.rendered] = false;
    this.form.get('adviceThroughFirstAddress')[this.params][this.rendered] = true;
    this.form.get('adviceThroughSecondAddress')[this.params][this.rendered] = true;
    this.form.get('adviceThroughThirdAddress')[this.params][this.rendered] = true;
    this.confirmationPartyValue =
    this.stateService.getSectionData(FccGlobalConstant.UI_GENERAL_DETAIL, undefined, this.isMasterRequired).get('bgConfInstructions').value;
    this.subProductValue = this.stateService
    .getSectionData(
      FccGlobalConstant.UI_GENERAL_DETAIL,
      undefined,
      this.isMasterRequired
    )
    .get("bgSubProductCode").value;

    if (this.subProductValue === FccGlobalConstant.STBY && this.confirmationPartyValue !== FccBusinessConstantsService.WITHOUT_03) {
      this.form.get('adviseThruBankConfReq')[this.rendered] = true;
      this.updateAdvThruConfirmationChkBox();
     } else {
      this.form.get('adviseThruBankConfReq')[this.rendered] = false;
    }

    if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      this.amendFormFields();
    }

    // Handle Structured Address field
    this.structuredAddressService.handleMTMXAddressfields(this.form, this.prefix, this.productCode, this.mode, false);
    if(this.isStructuredAddressEnabled === true) {
      this.structuredAddressService.handleBankNameValueChange(this.form, FccGlobalConstant.ADVISING_THROUGH_BANK_PREFIX);
      this.form.get('adviceThroughName')[this.params][this.maxlength] = FccGlobalConstant.LENGTH_140;
    }

    this.getCountryDetail();
    this.patchFieldParameters(this.form.get(this.ADVISE_THROUGH_BANK_COUNTRY), { options: this.country });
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
    this.form.updateValueAndValidity();
  }
  
  amendFormFields() {
    const addressDelimiter = ', ';
    this.handleAmendAdvising(addressDelimiter);
    this.patchFieldParameters(this.form.get(this.adviceThroughClubbedAddress), { previousValue: this.advisingThroughFullAddressValue });
    this.form.get(this.ADVISE_THROUGH_BANK_COUNTRY)[this.params][this.rendered] = false;
    this.patchFieldParameters(this.form.get('adviceThroughHeader'), { infoIcon: false, isAmendedLabel: false, });
  }

  handleAmendAdvising(addressDelimiter) {
    this.form.get('adviceThroughName')[this.params][this.rendered] = true;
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
    this.form.get(this.ADVISE_THROUGH_BANK_COUNTRY)?.value;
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
    if (this.form.get(this.ADVISE_THROUGH_BANK_COUNTRY) && this.form.get(this.ADVISE_THROUGH_BANK_COUNTRY).value) {
      const applicantcountry = this.productStateService.getTabValue(this.form.get(this.ADVISE_THROUGH_BANK_COUNTRY));
      const applicantcountryLabel = this.country.filter( task => task.value.label === applicantcountry);
      const applicantcountryName = this.country.filter( task => task.value.name === applicantcountry);
      if (applicantcountryLabel !== undefined && applicantcountryLabel !== null && applicantcountryLabel.length > 0) {
        this.form.get(this.ADVISE_THROUGH_BANK_COUNTRY).setValue(applicantcountryLabel[0].value);
      } else if (applicantcountryName !== undefined && applicantcountryName !== null && applicantcountryName.length > 0) {
        this.form.get(this.ADVISE_THROUGH_BANK_COUNTRY).setValue(applicantcountryName[0].value);
      }
  }
  }
  
  getCountryDetail() {
    this.commonService.getCountries().subscribe(data => {
     this.updateCountries(data);
     this.updateCountry();
    });
  }

  clearingFormValidators(fields: any){
    for (let i = 0; i < fields.length; i++) {
      this.form.get(fields[i]).clearValidators();
    }
  }

  ngAfterViewInit() {
    this.confirmationPartyValue =
    this.stateService.getSectionData(FccGlobalConstant.UI_GENERAL_DETAIL, undefined, this.isMasterRequired).get('bgConfInstructions').value;

    if (this.subProductValue === FccGlobalConstant.STBY && this.confirmationPartyValue !== FccBusinessConstantsService.WITHOUT_03) {
      this.form.get('adviseThruBankConfReq')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
      this.updateAdvThruConfirmationChkBox();
     } else {
      this.form.get('adviseThruBankConfReq')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    }
  }

  onKeyupAdviceThroughName() {
    this.updateAdvThruConfirmationChkBox();
  }

  onKeyupAdvThroughswiftCode() {
    this.tradeCommonService.handleKeyupSwiftCode(this.form, FccGlobalConstant.ADVISE_SWIFT_CODE);
  }

  onBlurAdvThroughswiftCode(){
    this.tradeCommonService.handleBlurSwiftCode(this.form, FccGlobalConstant.ADVISE_SWIFT_CODE, this.swifCodeRegex);
  }

  onChangeAdviceThroughName() {
    this.updateAdvThruConfirmationChkBox();
  }

  onChangeAdvThroughswiftCode() {
    this.updateAdvThruConfirmationChkBox();
  }

  updateAdvThruConfirmationChkBox() {
    if (this.checkIfAdvThruConfirmChkBoxNeeded(this.adviceThroughName) ||
    this.checkIfAdvThruConfirmChkBoxNeeded(this.advThroughswiftCode)) {
      this.form.get(this.advThruConfChkBox)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
    }
    else {
      this.form.get(this.advThruConfChkBox)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.form.get(this.advThruConfChkBox).patchValue('N');
    }
  }

  checkIfAdvThruConfirmChkBoxNeeded(key): boolean {
    let isChkBoxNeeded = false;
    if ((this.commonService.isNonEmptyField(key, this.form) &&
      this.commonService.isNonEmptyValue(this.form.get(key).value) &&
      this.form.get(key).value !== '') && (this.subProductValue === FccGlobalConstant.STBY &&
        this.confirmationPartyValue !== FccBusinessConstantsService.WITHOUT_03)) {
      isChkBoxNeeded = true;
    }
    return isChkBoxNeeded;
  }

  onClickAdviseThruBankConfReq() {
    this.localadvBankConf = this.stateService
    .getSectionData(
      FccGlobalConstant.UI_BANK_DETAILS,
      undefined,
      this.isMasterRequired
    )
    .get("uiLocalAdviseThrough");
    this.advBankConf = this.stateService
    .getSectionData(
      FccGlobalConstant.UI_BANK_DETAILS,
      undefined,
      this.isMasterRequired
    )
    .get("uiAdvisingBank");

    if (this.advBankConf.get('advBankConfReq') && this.advBankConf.get('advBankConfReq').value === 'Y') {
      const dir = localStorage.getItem('langDir');
      const headerField = `${this.translateService.instant('confirmation')}`;
      const obj = {};
      const locaKey = 'locaKey';
      obj[locaKey] = FccGlobalConstant.ADVISINGCHKD;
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
        } else {
          this.form.get('adviseThruBankConfReq').patchValue('N');
        }
      });
    } else if ((this.localadvBankConf.get('localAdviseThroughBankConfReq') 
    && this.localadvBankConf.get('localAdviseThroughBankConfReq').value === 'Y')) {
      const dir = localStorage.getItem('langDir');
      const headerField = `${this.translateService.instant('confirmation')}`;
      const obj = {};
      const locaKey = 'locaKey';
      obj[locaKey] = FccGlobalConstant.LOCALADVTHRUCHKD;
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
        } else {
          this.form.get('adviseThruBankConfReq').patchValue('N');
        }
      });
    }  
    else if (this.advBankConf.get('advBankConfReq') && this.advBankConf.get('advBankConfReq').value === 'N') {
      this.clearConfirmingBank();
    }
  }
onFocusYesButton() {
  this.stateService
  .getSectionData(
    FccGlobalConstant.UI_BANK_DETAILS,
    undefined,
    this.isMasterRequired
  )
  .get("uiAdvisingBank")
  .get("advBankConfReq")
  .patchValue("N");
  this.stateService
  .getSectionData(
    FccGlobalConstant.UI_BANK_DETAILS,
    undefined,
    this.isMasterRequired
  )
  .get("uiLocalAdviseThrough")
  .get("localAdviseThroughBankConfReq")
  .patchValue("N");
  
  this.confirmingBank = this.stateService
  .getSectionData(
    FccGlobalConstant.UI_BANK_DETAILS,
    undefined,
    this.isMasterRequired
  )
  .get("uiConfirmingBank");
  this.confirmingBank.get('confirmingSwiftCode').patchValue(this.form.get('advThroughswiftCode')?.value);
  this.confirmingBank.get('confirmingBankName').patchValue(this.form.get('adviceThroughName')?.value);
  this.confirmingBank.get('confirmingBankFirstAddress').patchValue(this.form.get('adviceThroughFirstAddress')?.value);
  this.confirmingBank.get('confirmingBankSecondAddress').patchValue(this.form.get('adviceThroughSecondAddress')?.value);
  this.confirmingBank.get('confirmingBankThirdAddress').patchValue(this.form.get('adviceThroughThirdAddress')?.value);
  if (this.mode !== FccBusinessConstantsService.SWIFT) {
    this.confirmingBank.get('confirmingBankFourthAddress').patchValue(this.form.get('adviceThroughFourthAddress'));
  }
}

clearConfirmingBank() {
  this.confirmingBank = this.stateService
  .getSectionData(
    FccGlobalConstant.UI_BANK_DETAILS,
    undefined,
    this.isMasterRequired
  )
  .get("uiConfirmingBank");

  this.confirmingBank.get('counterPartyList').patchValue(null);
  this.confirmingBank.get('confirmingSwiftCode').patchValue(null);
  this.confirmingBank.get('confirmingBankName').patchValue(null);
  this.confirmingBank.get('confirmingBankcountry').patchValue(null);
  
  if (this.isStructuredAddressEnabled) {
    FccGlobalConstant.NEW_SNA_FIELD.forEach(value => {
      const fielName = 'confirmingBank'.concat(value);
      if (this.confirmingBank.get(fielName) != null && this.confirmingBank.get(fielName) != undefined) {
        this.confirmingBank.get(fielName).patchValue(null);
      }
    });
  } else {
    this.confirmingBank.get('confirmingBankFirstAddress').patchValue(null);
    this.confirmingBank.get('confirmingBankSecondAddress').patchValue(null);
    this.confirmingBank.get('confirmingBankThirdAddress').patchValue(null);
    if (this.mode !== FccBusinessConstantsService.SWIFT) {
      this.confirmingBank.get('confirmingBankFourthdAddress').patchValue(null);
    }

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
    if (urlOption === FccGlobalConstant.TEMPLATE) {
      const templateCreation = 'templateCreation';
      obj[templateCreation] = true;
    }
    this.resolverService.getSearchData(header, obj);
    this.adviseThroughBankResponse = this.searchLayoutService.searchLayoutDataSubject.subscribe((advResponse) => {

      if (advResponse && advResponse !== null && advResponse.responseData && advResponse.responseData !== null) {

        if(this.isStructuredAddressEnabled) {
          const addressType = this.structuredAddressService.getAddressTypeCodeByConfig(this.commonService.addressType, false);
          this.structuredAddressService.updateStructureFieldAddress(this.prefix, this.form, advResponse.responseData, addressType, true);

        } else {
          advResponse.responseData.ADDRESS_LINE_1 ? this.form.get('adviceThroughFirstAddress')
          .patchValue(advResponse.responseData.ADDRESS_LINE_1) :
          this.form.get('adviceThroughFirstAddress').patchValue(advResponse.responseData[1]);
          advResponse.responseData.ADDRESS_LINE_2 ? this.form.get('adviceThroughSecondAddress')
          .patchValue(advResponse.responseData.ADDRESS_LINE_2) :
          this.form.get('adviceThroughSecondAddress').patchValue(advResponse.responseData[2]);
          advResponse.responseData.DOM ? this.form.get('adviceThroughThirdAddress').patchValue(advResponse.responseData.DOM) :
          this.form.get('adviceThroughThirdAddress').patchValue(advResponse.responseData[3]);
          if (this.mode !== FccBusinessConstantsService.SWIFT) {
            this.form.get('adviceThroughFourthAddress').patchValue(advResponse.responseData.ADDRESS_LINE_4);
          }

        }

        if (advResponse.responseData.COUNTRY && this.form.get(this.ADVISE_THROUGH_BANK_COUNTRY)) {
          this.form.get(this.ADVISE_THROUGH_BANK_COUNTRY).setValue(advResponse.responseData.COUNTRY);
          this.updateCountry();
        }

        advResponse.responseData.ISO_CODE ? this.form.get('advThroughswiftCode').patchValue(advResponse.responseData.ISO_CODE) :
        this.form.get('advThroughswiftCode').patchValue(advResponse.responseData[4]);
        advResponse.responseData.NAME ? this.form.get('adviceThroughName').patchValue(advResponse.responseData.NAME) :
        this.form.get('adviceThroughName').patchValue(advResponse.responseData[0]);
        const val: string = this.form.get('advThroughswiftCode').value;
        const regex = new RegExp(this.swifCodeRegex);
        if(this.commonService.isnonEMptyString(val) && !regex.test(val)) {
          this.form.get('advThroughswiftCode').setErrors({ invalidBICError: true });
          this.form.get('advThroughswiftCode').markAsDirty();
          this.form.get('advThroughswiftCode').markAsTouched();
        }
        this.form.updateValueAndValidity();
        this.updateAdvThruConfirmationChkBox();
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
      this.form.get('adviceThroughFourthAddress')[this.params][FccGlobalConstant.RENDERED] = false;
    } else if (this.form.get('adviceThroughFourthAddress')) {
      this.form.get('adviceThroughFourthAddress')[this.params][FccGlobalConstant.RENDERED] = true;
    }
    this.form.updateValueAndValidity();
  }

  ngOnDestroy() {
    this.parentForm.controls[this.controlName] = this.form;
    if (this.adviseThroughBankResponse !== undefined) {
      this.searchLayoutService.searchLayoutDataSubject.unsubscribe();
      this.adviseThroughBankResponse = null;
      this.searchLayoutService.searchLayoutDataSubject = new BehaviorSubject(null);
    }
  }
}
