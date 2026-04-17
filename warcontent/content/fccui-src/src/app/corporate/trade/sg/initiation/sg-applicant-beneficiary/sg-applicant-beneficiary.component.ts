import { HttpClient } from '@angular/common/http';
import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, DynamicDialogRef } from 'primeng';
import { FccBusinessConstantsService } from '../../../../../common/core/fcc-business-constants.service';
import { CounterpartyRequest } from '../../../../../common/model/counterpartyRequest';
import { FCCFormGroup } from '../../../../../base/model/fcc-control.model';
import { FccGlobalConstantService } from '../../../../../common/core/fcc-global-constant.service';
import { FccGlobalConstant } from '../../../../../common/core/fcc-global-constants';
import { CorporateDetails } from '../../../../../common/model/corporateDetails';
import { CounterpartyDetailsList } from '../../../../../common/model/counterpartyDetailsList';
import { Entities } from '../../../../../common/model/entities';
import { CommonService } from '../../../../../common/services/common.service';
import { DropDownAPIService } from '../../../../../common/services/dropdownAPI.service';
import { EventEmitterService } from '../../../../../common/services/event-emitter-service';
import { FccTaskService } from '../../../../../common/services/fcc-task.service';
import { MultiBankService } from '../../../../../common/services/multi-bank.service';
import { ResolverService } from '../../../../../common/services/resolver.service';
import { SearchLayoutService } from '../../../../../common/services/search-layout.service';
import { LcConstant } from '../../../lc/common/model/constant';
import { ProductStateService } from '../../../lc/common/services/product-state.service';
import { ImportLetterOfCreditResponse } from '../../../lc/initiation/model/models';
import { CurrencyConverterPipe } from '../../../lc/initiation/pipes/currency-converter.pipe';
import { CustomCommasInCurrenciesPipe } from '../../../lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { FilelistService } from '../../../lc/initiation/services/filelist.service';
import { UtilityService } from '../../../lc/initiation/services/utility.service';
import { SgProductComponent } from '../../sg-product/sg-product.component';
import { CorporateCommonService } from './../../../../../corporate/common/services/common.service';
import { Validators } from '@angular/forms';
import { SgProductService } from '../../services/sg-product.service';
import { HOST_COMPONENT } from './../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { StructuredAddressService } from './../../../../../corporate/common/services/structured-address.service';
import { CountryList } from './../../../../../common/model/countryList';

@Component({
  selector: 'app-sg-applicant-beneficiary',
  templateUrl: './sg-applicant-beneficiary.component.html',
  styleUrls: ['./sg-applicant-beneficiary.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: SgApplicantBeneficiaryComponent }]
})
export class SgApplicantBeneficiaryComponent extends SgProductComponent implements OnInit, OnDestroy {

  lcConstant = new LcConstant();
  params = this.lcConstant.params;
  rendered = this.lcConstant.rendered;
  entities = [];
  beneficiaries = [];
  updatedBeneficiaries = [];
  entity: Entities;
  counterpartyDetailsList: CounterpartyDetailsList;
  corporateDetails: CorporateDetails;
  readonly = this.lcConstant.readonly;
  lcMode: string;
  autoDisplayFirst = this.lcConstant.autoDisplayFirst;
  lcResponseForm = new ImportLetterOfCreditResponse();
  responseStatusCode = 200;
  @Output() messageToEmit = new EventEmitter<string>();
  form: FCCFormGroup;
  module = `${this.translateService.instant(FccGlobalConstant.SG_APPLICANT_BENEFICIARY)}`;
  appBenAddressRegex;
  beneAbbvNameRegex;
  maxlength = this.lcConstant.maximumlength;
  addressLine1 = 'line1';
  addressLine2 = 'line2';
  addressLine3 = 'line3';
  addressLine4 = 'line4';
  address = 'Address';
  syBeneAdd: boolean;
  beneEditToggleVisible: boolean;
  beneAbbvName: string;
  contentType: any;
  counterpartyRequest: CounterpartyRequest;
  abbvNameList = [];
  benePreviousValue: any;
  operation;
  screenMode;
  entityAddressType: any;
  tnxTypeCode: any;
  entityNameList = [];
  beneficiaryFlag = false;
  saveTogglePreviousValue: any;
  beneAbbvPreviousValue: any;
  isStructuredAddressEnabled: boolean;
  productCode;
  isLEIEnabled;
  LEIValidationRegex;
  countryLabel = 'country';
  country = [];
  beneficiaryCountry = [];
  countryList: CountryList;
  applicantName: any;

  constructor(
    protected commonService: CommonService,
    protected stateService: ProductStateService,
    protected eventEmitterService: EventEmitterService,
    protected translateService: TranslateService,
    protected corporateCommonService: CorporateCommonService,
    protected fccGlobalConstantService: FccGlobalConstantService,
    protected multiBankService: MultiBankService,
    protected dropdownAPIService: DropDownAPIService,
    protected confirmationService: ConfirmationService,
    protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe,
    protected searchLayoutService: SearchLayoutService,
    protected utilityService: UtilityService,
    protected resolverService: ResolverService,
    protected fileList: FilelistService,
    protected dialogRef: DynamicDialogRef,
    protected taskService: FccTaskService,
    protected structuredAddressService: StructuredAddressService,
    protected http: HttpClient,
    protected currencyConverterPipe: CurrencyConverterPipe, protected sgProductService: SgProductService) {
    super(eventEmitterService, stateService, commonService, translateService, confirmationService, customCommasInCurrenciesPipe,
      searchLayoutService, utilityService, resolverService, fileList, dialogRef, currencyConverterPipe, sgProductService);
    }

  ngOnInit(): void {
    this.initializeFormGroup();
    this.stateService.getSectionData(FccGlobalConstant.SG_GENERAL_DETAILS).get('crossRefChildRefId')
          .setValue(this.commonService.referenceId);
    this.stateService.getSectionData(FccGlobalConstant.SG_GENERAL_DETAILS).get('crossRefChildTnxId')
          .setValue(this.commonService.eventId);
    //this.checkBeneSaveAllowed();
    if (this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY).value !== undefined &&
    this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY).value !== FccGlobalConstant.EMPTY_STRING) {
      this.benePreviousValue = this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY).value;
    }
    if (this.form.get(FccGlobalConstant.SAVE_BENEFICIARY) && this.form.get(FccGlobalConstant.SAVE_BENEFICIARY).value){
      this.saveTogglePreviousValue = this.form.get(FccGlobalConstant.SAVE_BENEFICIARY).value;
    }
    if (this.form.get(FccGlobalConstant.BENE_ABBV_NAME) &&
    this.commonService.isNonEmptyValue(this.form.get(FccGlobalConstant.BENE_ABBV_NAME).value) &&
    this.form.get(FccGlobalConstant.BENE_ABBV_NAME).value !== FccGlobalConstant.EMPTY_STRING) {
     this.beneAbbvPreviousValue = this.form.get(FccGlobalConstant.BENE_ABBV_NAME).value;
    }
    this.operation = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPERATION);
    this.screenMode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    this.tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
    if(this.entities.length === 0 && this.screenMode === FccGlobalConstant.VIEW_MODE){
        this.getUserEntities();
    }
    const transBeneEntityControl = this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY);
    if (transBeneEntityControl && this.commonService.isEmptyValue(transBeneEntityControl.value)) {
      transBeneEntityControl.clearValidators();
      transBeneEntityControl.updateValueAndValidity();
    }
  }

  // method to check if adhoc beneficiary save can be performed
  // checkBeneSaveAllowed(){
  //   this.syBeneAdd = this.commonService.getUserPermissionFlag(FccGlobalConstant.SY_POPUP_BENE_ADD);
  //   this.setMandatoryField(this.form, FccGlobalConstant.BENE_ABBV_NAME, false);
  //   this.form.get(FccGlobalConstant.BENE_ABBV_NAME).clearValidators();
  //   this.form.get(FccGlobalConstant.BENE_ABBV_NAME).updateValueAndValidity();
  //   this.toggleVisibilityChange.subscribe(value => {
  //     this.beneEditToggleVisible = value;
  //     if (this.syBeneAdd && this.beneEditToggleVisible){
  //     this.form.get(FccGlobalConstant.SAVE_BENEFICIARY)[this.params][this.rendered] = true;
  //     this.form.get(FccGlobalConstant.SAVE_BENEFICIARY)[this.params][FccGlobalConstant.DISABLED] = false;
  //     this.form.get(FccGlobalConstant.SAVE_BENEFICIARY).setValue(FccBusinessConstantsService.NO);
  //     this.onClickBeneficiarySaveToggle();
  //   }
  //   else{
  //     if (!this.syBeneAdd || !this.beneEditToggleVisible){
  //       this.form.get(FccGlobalConstant.SAVE_BENEFICIARY)[this.params][this.rendered] = false;
  //       this.form.get(FccGlobalConstant.SAVE_BENEFICIARY).setValue(FccBusinessConstantsService.NO);
  //       this.form.get(FccGlobalConstant.BENE_ABBV_NAME)[this.params][this.rendered] = false;
  //       this.setMandatoryField(this.form, FccGlobalConstant.BENE_ABBV_NAME, false);
  //       this.form.get(FccGlobalConstant.BENE_ABBV_NAME).clearValidators();
  //       this.form.get(FccGlobalConstant.BENE_ABBV_NAME).updateValueAndValidity();
  //     }
  //   } });
  // }

  checkBeneSaveAllowed(toggleValue){
    this.syBeneAdd = this.commonService.getUserPermissionFlag(FccGlobalConstant.SY_POPUP_BENE_ADD);
    this.clearBeneAbbvValidator();
    this.beneEditToggleVisible = toggleValue;
    if (this.syBeneAdd && this.beneEditToggleVisible){
      this.form.get(FccGlobalConstant.SAVE_BENEFICIARY)[this.params][this.rendered] = true;
      this.form.get(FccGlobalConstant.SAVE_BENEFICIARY)[this.params][FccGlobalConstant.DISABLED] = false;
      this.form.get(FccGlobalConstant.SAVE_BENEFICIARY).setValue(FccBusinessConstantsService.NO);
      this.onClickBeneficiarySaveToggle();
    }
    else{
      if (!this.syBeneAdd || !this.beneEditToggleVisible){
        this.form.get(FccGlobalConstant.SAVE_BENEFICIARY)[this.params][this.rendered] = false;
        this.form.get(FccGlobalConstant.SAVE_BENEFICIARY).setValue(FccBusinessConstantsService.NO);
        this.form.get(FccGlobalConstant.BENE_ABBV_NAME)[this.params][this.rendered] = false;
        this.setMandatoryField(this.form, FccGlobalConstant.BENE_ABBV_NAME, false);
        this.clearBeneAbbvValidator();
      }
    }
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
    }
  }

  // clear bene abbv validator
  clearBeneAbbvValidator() {
    this.form.get(FccGlobalConstant.BENE_ABBV_NAME).clearValidators();
    this.form.get(FccGlobalConstant.BENE_ABBV_NAME).updateValueAndValidity();
  }

  ngOnDestroy() {
    this.stateService.setStateSection(FccGlobalConstant.SG_APPLICANT_BENEFICIARY, this.form);
    if (this.form.get(FccGlobalConstant.SAVE_BENEFICIARY) !== null) {
      const togglevalue = this.form.get(FccGlobalConstant.SAVE_BENEFICIARY).value;
      if (togglevalue !== undefined && togglevalue === FccBusinessConstantsService.YES &&
        !this.form.get(FccGlobalConstant.BENE_ABBV_NAME).hasError('duplicateCounterpartyAbbvName')){
          if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND || this.screenMode === FccGlobalConstant.DRAFT_OPTION){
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
    if (this.beneficiaryFlag){
      this.commonService.setLiCopyFrom(null);
    }
    if (this.form.get('transBeneficiaryEntity').value !== FccGlobalConstant.EMPTY_STRING) {
      const valObj = this.dropdownAPIService.getDropDownFilterValueObj(this.updatedBeneficiaries, 'transBeneficiaryEntity', this.form);
      if (valObj && valObj[`value`]) {
        this.form.get('beneficiaryId').setValue(valObj[`value`].id);
      } else {
        this.form.get('beneficiaryId').setValue("");
      }
    }
  }

  initializeFormGroup() {
    const sectionName = FccGlobalConstant.SG_APPLICANT_BENEFICIARY;
    this.form = this.stateService.getSectionData(sectionName);
    this.productCode = this.commonService.getQueryParametersFromKey (FccGlobalConstant.PRODUCT);
    this.getBeneficiaries();
    this.getCountryDetail();
    if (this.tnxTypeCode !== FccGlobalConstant.N002_AMEND) {
      this.patchFieldParameters(this.form.get('applicantEntity'), { options: this.entities });
    }
    const applicantEntityField = this.form.get(FccGlobalConstant.APPLICANT_ENTITY);
    if ((!applicantEntityField)
    || (applicantEntityField && this.commonService.isEmptyValue(applicantEntityField.value))) {
     this.patchFieldParameters(this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY), { options: this.beneficiaries });
   }
    this.patchFieldParameters(this.form.get(FccGlobalConstant.TRANS_BENE_COUNTRY), { options: this.country });
    this.patchFieldParameters(this.form.get(FccGlobalConstant.APPLICANT_COUNTRY), { options: this.country });
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        const address1TradeLength = response.address1TradeLength;
        const address2TradeLength = response.address2TradeLength;
        const domTradeLength = response.domTradeLength;
        const address4TradeLength = response.address4TradeLength;
        this.appBenAddressRegex = response.BeneficiaryAddressRegex;
        const appBenNameLength = response.nameTradeLength;
        this.beneAbbvNameRegex = response.BeneficiaryAbbvNameRegex;
        this.isStructuredAddressEnabled = response.enableStructuredAddress;
        this.isLEIEnabled = response.enableLei;
        this.LEIValidationRegex = response.LEIValidationRegex;
        if(this.isStructuredAddressEnabled) {
          this.structuredAddressService.handleNameFieldLength(this.form, FccGlobalConstant.APPLICANT_PREFIX, this.tnxTypeCode, this.mode);
          this.structuredAddressService.handleSNANameFieldLength(this.form, FccGlobalConstant.TRANS_BENE_ENTITY);
        }
        else{
        // this.form.addFCCValidators(FccGlobalConstant.APPLICANT_NAME, Validators.pattern(this.appBenAddressRegex), 0);
        this.form.get(FccGlobalConstant.APPLICANT_NAME)[this.params][this.maxlength] = appBenNameLength;
        this.form.get(FccGlobalConstant.APPLICANT_NAME).updateValueAndValidity();
        }
        // this.form.addFCCValidators(FccGlobalConstant.APPLICANT_ADDRESS_1, Validators.pattern(this.appBenAddressRegex), 0);
        this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_1)[this.params][this.maxlength] = address1TradeLength;
        this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_1).updateValueAndValidity();
        // this.form.addFCCValidators(FccGlobalConstant.APPLICANT_ADDRESS_2, Validators.pattern(this.appBenAddressRegex), 0);
        this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_2)[this.params][this.maxlength] = address2TradeLength;
        this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_2).updateValueAndValidity();
        // this.form.addFCCValidators(FccGlobalConstant.APPLICANT_ADDRESS_3, Validators.pattern(this.appBenAddressRegex), 0);
        this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_3)[this.params][this.maxlength] = domTradeLength;
        this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_3).updateValueAndValidity();
        // this.form.addFCCValidators(FccGlobalConstant.APPLICANT_ADDRESS_4, Validators.pattern(this.appBenAddressRegex), 0);
        this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_4)[this.params][this.maxlength] = address4TradeLength;
        this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_4).updateValueAndValidity();
        // this.form.addFCCValidators(FccGlobalConstant.TRANS_BENE_ADDRESS_1, Validators.pattern(this.appBenAddressRegex), 0);
        this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_1)[this.params][this.maxlength] = address1TradeLength;
        this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_1).updateValueAndValidity();
        // this.form.addFCCValidators(FccGlobalConstant.TRANS_BENE_ADDRESS_2, Validators.pattern(this.appBenAddressRegex), 0);
        this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_2)[this.params][this.maxlength] = address2TradeLength;
        this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_2).updateValueAndValidity();
        // this.form.addFCCValidators(FccGlobalConstant.TRANS_BENE_ADDRESS_3, Validators.pattern(this.appBenAddressRegex), 0);
        this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_3)[this.params][this.maxlength] = domTradeLength;
        this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_3).updateValueAndValidity();
        // this.form.addFCCValidators(FccGlobalConstant.TRANS_BENE_ADDRESS_4, Validators.pattern(this.appBenAddressRegex), 0);
        this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_4)[this.params][this.maxlength] = address4TradeLength;
        this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_4).updateValueAndValidity();
        this.structuredAddressService.handleMTMXAddressfields(this.form, FccGlobalConstant.APPLICANT_PREFIX, this.productCode, this.mode);
        this.structuredAddressService.handleMTMXAddressfields(this.form, FccGlobalConstant.TRANS_BENEFICIARY_PREFIX, this.productCode,
           this.mode);
        this.structuredAddressService.hideNameField(this.form, FccGlobalConstant.TRANS_BENEFICIARY_PREFIX);
        
        
        if(this.form.get('transBeneficiaryName') && this.form.get('transBeneficiaryName')[this.params] !==null) {
          this.form.get('transBeneficiaryName')[this.params][FccGlobalConstant.VIEW_DISPLAY] = false;
          this.form.get('transBeneficiaryName')[this.params][FccGlobalConstant.PREVIEW_SCREEN] = false;
        }
        this.structuredAddressService.handleLEIField(this.form,
            FccGlobalConstant.APPLICANT_PREFIX, this.isLEIEnabled, this.LEIValidationRegex);
        this.structuredAddressService.handleLEIField(this.form,
          FccGlobalConstant.BENEFICIARY_PREFIX, this.isLEIEnabled, this.LEIValidationRegex);
        this.structuredAddressService.hideNameField(this.form, FccGlobalConstant.TRANS_BENEFICIARY_PREFIX);
        if(this.form.get('transBeneficiaryName')) {
        this.form.get('transBeneficiaryName')[this.params][FccGlobalConstant.VIEW_DISPLAY] = false;
        this.form.get('transBeneficiaryName')[this.params][FccGlobalConstant.PREVIEW_SCREEN] = false;     
        }}
    });
    this.patchFieldParameters(this.form.get(FccGlobalConstant.APPLICANT_COUNTRY), { options: this.country });
      this.patchFieldParameters(this.form.get(FccGlobalConstant.TRANS_BENE_COUNTRY), { options: this.beneficiaryCountry });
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

    }

    updateCountry() {
      if (this.form.get(FccGlobalConstant.APPLICANT_COUNTRY) && this.form.get(FccGlobalConstant.APPLICANT_COUNTRY).value) {
        const applicantcountry = this.productStateService.getTabValue(this.form.get(FccGlobalConstant.APPLICANT_COUNTRY));
        const applicantcountryLabel = this.country.filter( task => task.value.label === applicantcountry);
        const applicantcountryName = this.country.filter( task => task.value.name === applicantcountry);
        if (applicantcountryLabel !== undefined && applicantcountryLabel !== null && applicantcountryLabel.length > 0) {
          this.form.get(FccGlobalConstant.APPLICANT_COUNTRY).setValue(applicantcountryLabel[0].value);
        } else if (applicantcountryName !== undefined && applicantcountryName !== null && applicantcountryName.length > 0) {
          this.form.get(FccGlobalConstant.APPLICANT_COUNTRY).setValue(applicantcountryName[0].value);
        }
    }
    if (this.form.get(FccGlobalConstant.TRANS_BENE_COUNTRY) && this.form.get(FccGlobalConstant.TRANS_BENE_COUNTRY).value) {
      const transbenecountry = this.productStateService.getTabValue(this.form.get(FccGlobalConstant.TRANS_BENE_COUNTRY));
      const transbenecountryLabel = this.country.filter( task => task.value.label === transbenecountry);
      const transbenecountryName = this.country.filter( task => task.value.name === transbenecountry);
      if (transbenecountryLabel !== undefined && transbenecountryLabel !== null && transbenecountryLabel.length > 0) {
        this.form.get(FccGlobalConstant.TRANS_BENE_COUNTRY).setValue(transbenecountryLabel[0].value);
      } else if (transbenecountryName !== undefined && transbenecountryName !== null && transbenecountryName.length > 0) {
        this.form.get(FccGlobalConstant.TRANS_BENE_COUNTRY).setValue(transbenecountryName[0].value);
      }
  }
  }


  updateBeneficiary() {
    let beneficiaryEntity;
    if (this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY).value) {
      if (this.commonService.liCopyFrom){
        beneficiaryEntity = this.commonService.getLcResponse().beneficiary_name;
        this.setRecordFromBene();
      } else {
       beneficiaryEntity =
      this.stateService.getValue(FccGlobalConstant.SG_APPLICANT_BENEFICIARY, FccGlobalConstant.TRANS_BENE_ENTITY, false);
      }
      if (beneficiaryEntity && this.beneficiaries.length > 0
        && this.beneficiaries.filter(task => task.label === beneficiaryEntity).length > 0) {
        const beneFilteredValue = this.beneficiaries.filter(task => task.label === beneficiaryEntity)[0].value;
        if (beneFilteredValue) {
          this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY).setValue(beneFilteredValue);
        } else {
          this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY).setValue('');
        }
        this.onClickBeneficiaryAccessibility(beneFilteredValue);
      }
    } else if ( this.commonService.getLcResponse() && this.commonService.getLcResponse().beneficiary_name) {
      if(!this.commonService.liCopyFrom && this.commonService.liCopyFrom === null){
        beneficiaryEntity = this.commonService.getLcResponse().beneficiary_name;
        const beneFilteredValue = this.beneficiaries.filter(task => task.label === beneficiaryEntity)[0].value;
        if (beneFilteredValue) {
          this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY).setValue(beneFilteredValue);
        } else {
          this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY).setValue('');
        }
        this.onClickBeneficiaryAccessibility(beneFilteredValue);
      }
    }
    this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY).updateValueAndValidity();
    this.beneficiaryFlag = true;
  }
  setRecordFromBene(){
    const entity = this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY).value;
    const party = this.counterpartyDetailsList.items.filter(party => party.name === entity.name)[0];
    const applicantAddress:any = {};
    const addressTypeCode = this.structuredAddressService.getAddressTypeCodeByConfig(this.commonService.addressType, false);
    if (addressTypeCode === FccGlobalConstant.POSTAL_ADDRESS_PA) {
      applicantAddress['addressType'] = party[FccGlobalConstant.POSTAL_ADDRESS_PA];
    } else if (addressTypeCode === FccGlobalConstant.SWIFT_ADDRESS_SA) {
      applicantAddress['addressType'] = party[FccGlobalConstant.SWIFT_ADDRESS_SA];
    }
    applicantAddress['Address']=this.commonService.getLcResponse().beneficiary_address;
    if(this.isStructuredAddressEnabled) {
      if (applicantAddress.Address !== undefined) {
      this.structuredAddressService.updateStructureFieldAddress(FccGlobalConstant.TRANS_BENEFICIARY_PREFIX,
        this.form, applicantAddress.Address, addressTypeCode);
      }

      } else {
        const appliaddr=this.commonService.getLcResponse();
        this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY).setValue(appliaddr.entity);
        this.form.get(FccGlobalConstant.TRANS_BENE_NAME)?.setValue(appliaddr.beneficiary_name);
        this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_1).setValue(appliaddr.beneficiary_address_line_1);
        this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_2).setValue(appliaddr.beneficiary_address_line_2);
        this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_3).setValue(appliaddr.beneficiary_address_line_3);
        if (this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_4)) {
          this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_4).setValue(appliaddr.swiftAddressLine4);
        }
    }
    if (this.commonService.getLcResponse()?.beneficiary_lei !== null || this.commonService.getLcResponse()?.beneficiary_lei !== '') {
      this.form.get(FccGlobalConstant.BENEFICIARY_LEI).setValue(this.commonService.getLcResponse()?.beneficiary_lei);
      this.structuredAddressService.setValidationsOnLEI(this.form, FccGlobalConstant.TRANS_BENEFICIARY_PREFIX, this.LEIValidationRegex);
    }
    const beneficiarycountry = this.commonService.getLcResponse().beneficiary_country;
    if (!beneficiarycountry){
      this.form.get(FccGlobalConstant.TRANS_BENE_COUNTRY).setValue(null);
    } else {
      const exist = this.beneficiaryCountry.filter(task => task.value.shortName === beneficiarycountry);
      if (exist !== null && exist.length > 0) {
        this.form.get(FccGlobalConstant.TRANS_BENE_COUNTRY).setValue(this.beneficiaryCountry.filter(
          task => task.value.shortName === beneficiarycountry)[0].value);
      } else if (!this.form.get(FccGlobalConstant.TRANS_BENE_COUNTRY).value) {
        this.patchFieldValueAndParameters(
          this.form.get(FccGlobalConstant.TRANS_BENE_COUNTRY), { label: beneficiarycountry, shortName: beneficiarycountry }, {});
      }
    }
  }
  onClickBeneficiaryAccessibility(value) {
    if (value) {
      this.form.get(FccGlobalConstant.TRANS_BENE_NAME)?.setValue(value.name);
      if (this.commonService.isNonEmptyField(FccGlobalConstant.TRANS_BENE_ADDRESS_1, this.form) &&
        this.commonService.isEmptyValue(this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_1).value)){
        this.form
          .get(FccGlobalConstant.TRANS_BENE_ADDRESS_1)
          .setValue(value.swiftAddressLine1);
      }
      if (this.commonService.isNonEmptyField(FccGlobalConstant.TRANS_BENE_ADDRESS_2, this.form) &&
        this.commonService.isEmptyValue(this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_2).value)){
      this.form
        .get(FccGlobalConstant.TRANS_BENE_ADDRESS_2)
        .setValue(value.swiftAddressLine2);
      }
      if (this.commonService.isNonEmptyField(FccGlobalConstant.TRANS_BENE_ADDRESS_3, this.form) &&
        this.commonService.isEmptyValue(this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_3).value)){
      this.form
        .get(FccGlobalConstant.TRANS_BENE_ADDRESS_3)
        .setValue(value.swiftAddressLine3);
      }
      if (this.commonService.isNonEmptyField(FccGlobalConstant.TRANS_BENE_ADDRESS_4, this.form) &&
        this.commonService.isEmptyValue(this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_4).value)){
      this.form
        .get(FccGlobalConstant.TRANS_BENE_ADDRESS_4)
        .setValue(value.postalAddressLine4);
      }
    }
     }

    getBeneficiaries() {
      this.corporateCommonService.getCounterparties(
        this.fccGlobalConstantService.getStaticDataLimit(), this.fccGlobalConstantService.counterparties)
      .subscribe(response => {
        if (response.status === this.responseStatusCode) {
          this.getBeneficiariesAsList(response.body);
        }
        this.getUserEntities();
      });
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
            swiftAddressLine1: value[this.entityAddressType].line1 
            ? this.commonService.decodeHtml(value[this.entityAddressType].line1) : value[this.entityAddressType].line1,
            swiftAddressLine2: value[this.entityAddressType].line2
            ? this.commonService.decodeHtml(value[this.entityAddressType].line2) : value[this.entityAddressType].line2,
            swiftAddressLine3: value[this.entityAddressType].line3
            ? this.commonService.decodeHtml(value[this.entityAddressType].line3) : value[this.entityAddressType].line3,
            postalAddressLine4: value[this.entityAddressType].line4 
            ? this.commonService.decodeHtml(value[this.entityAddressType].line4) : value[this.entityAddressType].line4,
            entity: decodeURI(value.entityShortName),
            shortName: this.commonService.decodeHtml(value.shortName),
            name: this.commonService.decodeHtml(value.name),
            country: value.country,
            leiCode: this.commonService.decodeHtml(value.leiCode ?? "")
          }
        };
        this.abbvNameList.push(this.commonService.decodeHtml(value.shortName));
        if (this.entityNameList !== undefined) {
          this.entityNameList.push(this.commonService.decodeHtml(value.name));
        }
        this.beneficiaries.push(beneficiary);
        this.updatedBeneficiaries.push(beneficiary);
      });
      if (this.operation === FccGlobalConstant.PREVIEW && this.screenMode === FccGlobalConstant.VIEW_MODE) {
        if (this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY).value !== FccGlobalConstant.EMPTY_STRING &&
        typeof(this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY).value) === 'object') {
          const adhocBene: { label: string; value: any } = {
            label: this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY).value.label,
            value: {
              label: this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY).value.label,
              swiftAddressLine1: '',
              swiftAddressLine2: '',
              swiftAddressLine3: '',
              postalAddressLine4: '',
              entity: '&#x2a;',
              shortName: '',
              name: ''
            }
          };
          this.beneficiaries.push(adhocBene);
          this.updatedBeneficiaries.push(adhocBene);
        }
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
    }

    updateUserEntities() {
      this.multiBankService.getEntityList().forEach(entity => {
        this.entities.push(entity);
      });
      const valObj = this.dropdownAPIService.getDropDownFilterValueObj(this.entities, FccGlobalConstant.APPLICANT_ENTITY, this.form);
      if (valObj && !this.taskService.getTaskEntity() && valObj[FccGlobalConstant.VALUE]){
          this.form.get(FccGlobalConstant.APPLICANT_ENTITY).patchValue(valObj[FccGlobalConstant.VALUE]);
          this.multiBankService.setCurrentEntity(valObj[FccGlobalConstant.VALUE].name);
        } else if (this.taskService.getTaskEntity()){
        this.form.get('applicantEntity').patchValue(this.taskService.getTaskEntity());
        if (this.commonService.isNonEmptyField(FccGlobalConstant.APPLICANT_NAME, this.form) &&
          this.commonService.isEmptyValue(this.form.get(FccGlobalConstant.APPLICANT_NAME).value)){
          this.form.get('applicantName').setValue(this.taskService.getTaskEntity().name);
        }
      }
      if (this.entities.length === 0) {
        this.form.get(FccGlobalConstant.APPLICANT_NAME)[this.params].layoutClass = FccGlobalConstant.LAYOUT_LEFTWRAPPER;
        this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_1)[this.params].layoutClass = FccGlobalConstant.LAYOUT_RIGHTWRAPPER;
        this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_2)[this.params].layoutClass = FccGlobalConstant.LAYOUT_LEFTWRAPPER;
        this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_3)[this.params].layoutClass = FccGlobalConstant.LAYOUT_RIGHTWRAPPER;
        if (this.form.get(FccGlobalConstant.APPLICANT_ENTITY)) {
          this.form.get(FccGlobalConstant.APPLICANT_ENTITY)[this.params][this.rendered] = false;
          this.setMandatoryField(this.form, FccGlobalConstant.APPLICANT_ENTITY, false);
          this.form.get(FccGlobalConstant.APPLICANT_ENTITY).clearValidators();
          this.form.get(FccGlobalConstant.APPLICANT_ENTITY).updateValueAndValidity();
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
                  this.commonService.getCountries().subscribe(data => {
                    this.updateCountries(data);
                    this.patchFieldParameters(this.form.get('applicantcountry'), { options: this.country });
                  this.form.get(FccGlobalConstant.APPLICANT_COUNTRY)?.setValue(this.country.filter(
                    task => task.value.label === this.corporateDetails?.country)[0]?.value);
                  });
                if (this.commonService.isNonEmptyField(FccGlobalConstant.APPLICANT_LEI, this.form)){
                  if (this.form.get(FccGlobalConstant.APPLICANT_LEI).value === undefined ||
                    this.form.get(FccGlobalConstant.APPLICANT_LEI).value === null) {
                    if(this.corporateDetails?.leiCode !== "undefined" && this.corporateDetails?.leiCode !== ''){
                      this.form.get(FccGlobalConstant.APPLICANT_LEI)
                      .setValue(this.corporateDetails?.leiCode);
                    this.structuredAddressService.setValidationsOnLEI(this.form,
                      FccGlobalConstant.APPLICANT_PREFIX, this.LEIValidationRegex);
                  }
                  else if(this.commonService.getLcResponse()?.applicant_lei !== null ||
                  this.commonService.getLcResponse()?.applicant_lei !== ''){
                    this.form.get(FccGlobalConstant.APPLICANT_LEI).setValue(this.commonService.getLcResponse()?.applicant_lei);
                    this.structuredAddressService.setValidationsOnLEI(this.form, FccGlobalConstant.APPLICANT_PREFIX,
                    this.LEIValidationRegex);
                  }
                }
              }
          }
        }
      }
        this.patchFieldParameters(this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY), { options: this.updateBeneficiaries() });
      } else if (this.entities.length === 1) {
        this.form.get(FccGlobalConstant.APPLICANT_ENTITY)[this.params][FccGlobalConstant.REQUIRED] = true;
        this.form.get(FccGlobalConstant.APPLICANT_ENTITY)[this.params][FccGlobalConstant.RENDERED] = true;
        this.form.get(FccGlobalConstant.APPLICANT_ENTITY).setValue({ label: this.entities[0].value.label, name: this.entities[0].value.name,
           shortName: this.entities[0].value.shortName });
        this.form.get(FccGlobalConstant.APPLICANT_ENTITY)[this.params][this.readonly] = true;
        this.multiBankService.setCurrentEntity(this.entities[0].value.label);
        if (this.commonService.isNonEmptyField(FccGlobalConstant.APPLICANT_NAME, this.form) &&
          this.commonService.isEmptyValue(this.form.get(FccGlobalConstant.APPLICANT_NAME).value)){
          this.form.get(FccGlobalConstant.APPLICANT_NAME).setValue(this.entities[0].value.name);
        }
        this.form.get(FccGlobalConstant.APPLICANT_NAME)[this.params].layoutClass = FccGlobalConstant.LAYOUT_RIGHTWRAPPER;
        this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_1)[this.params].layoutClass = FccGlobalConstant.LAYOUT_LEFTWRAPPER;
        this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_2)[this.params].layoutClass = FccGlobalConstant.LAYOUT_RIGHTWRAPPER;
        this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_3)[this.params].layoutClass = FccGlobalConstant.LAYOUT_LEFTWRAPPER;
        this.patchFieldParameters(this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY), { options: this.updateBeneficiaries() });
        if (this.updatedBeneficiaries.length === 1 && !this.benePreviousValue &&
          !this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY).value) {
          this.patchFieldParameters(this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY), { autoDisplayFirst : true });
          this.patchFieldParameters(this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY), { readonly: true });
          // this.onClickTransBeneficiaryEntity(this.updatedBeneficiaries[0]);
          this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY).updateValueAndValidity();
        } else {
          this.patchFieldParameters(this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY), { readonly: false });
          this.patchFieldParameters(this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY), { autoDisplayFirst : false });
          this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY).updateValueAndValidity();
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
        if (!this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_2).value) {
          this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_2),
          address[this.address][this.addressLine2], {});
        }
        if (!this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_3).value) {
          this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_3),
          address[this.address][this.addressLine3], {});
        }
        if (!this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_4).value) {
          this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_4),
          address[this.address][this.addressLine4], {});
        }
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
      if (this.commonService.isNonEmptyField('applicantcountry', this.form)){
        this.form.get('applicantcountry')?.setValue( this.country.filter(
          task => task.value.label === address[this.address][this.countryLabel])[0]?.value);
      }
      } else if (this.entities.length > 1) {
        this.form.get(FccGlobalConstant.APPLICANT_ENTITY)[this.params][FccGlobalConstant.REQUIRED] = true;
        this.form.get(FccGlobalConstant.APPLICANT_ENTITY)[this.params][FccGlobalConstant.RENDERED] = true;
        this.patchFieldParameters(this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY), { options: [] });
        this.form.get(FccGlobalConstant.APPLICANT_NAME)[this.params].layoutClass = FccGlobalConstant.LAYOUT_RIGHTWRAPPER;
        this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_1)[this.params].layoutClass = FccGlobalConstant.LAYOUT_LEFTWRAPPER;
        this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_2)[this.params].layoutClass = FccGlobalConstant.LAYOUT_RIGHTWRAPPER;
        this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_3)[this.params].layoutClass = FccGlobalConstant.LAYOUT_LEFTWRAPPER;
        let flag = true;
        if (this.stateService.getValue(FccGlobalConstant.SG_GENERAL_DETAILS, FccGlobalConstant.CREATE_FROM_OPERATIONS, false)) {
          if (((this.form.get(FccGlobalConstant.APPLICANT_ENTITY).value === undefined) ||
            (this.form.get(FccGlobalConstant.APPLICANT_ENTITY).value === null) ||
              (this.form.get(FccGlobalConstant.APPLICANT_ENTITY).value === ''))) {
            this.setEntityFromLC();
            flag = false;
          }
          if (this.commonService.liCopyFrom && flag) {
            this.setEntityFromLC();
          }
        }
      }
      this.patchFieldParameters(this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY), { options: this.updateBeneficiaries() });
      this.UpdateEntityBeni();
      this.patchFieldParameters(this.form.get(FccGlobalConstant.APPLICANT_ENTITY), { options: this.entities });
      const applicantEntityField = this.form.get(FccGlobalConstant.APPLICANT_ENTITY);
      if ((!applicantEntityField)
      || (applicantEntityField && this.commonService.isEmptyValue(applicantEntityField.value))) {
       this.patchFieldParameters(this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY), { options: this.beneficiaries });
     }
      //this.patchFieldParameters(this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY), { options: this.beneficiaries });
      this.updateBeneficiary();
      this.updateBeneSaveToggleDisplay();
    }

    setEntityFromLC() {
      const entityName = this.commonService.getLcResponse().entity;
      let entityValue: any;
      const entity = this.entities.find( item => {
        entityValue = item.value.name;
        return item.value.shortName === entityName;
      });
      const entityAddress = this.multiBankService.getAddress(entity.value.shortName);
      this.form.get(FccGlobalConstant.APPLICANT_ENTITY).setValue(
        { label: entity.value.label, name: entity.value.name, shortName: entity.value.shortName });
      this.multiBankService.setCurrentEntity(entity.value.shortName);
      this.form.get(FccGlobalConstant.APPLICANT_NAME).setValue(entity.value.name);
      this.taskService.setTaskEntity(entity.value);
      if (entityAddress.Address !== undefined) {
        if(this.isStructuredAddressEnabled) {
          this.structuredAddressService.updateStructureFieldAddress(FccGlobalConstant.APPLICANT_PREFIX,
            this.form, entityAddress.Address,
            this.structuredAddressService.getAddressTypeCodeByConfig(entityAddress[FccGlobalConstant.ADDRESS_TYPE], true));
            if (this.commonService.isNonEmptyField('applicantcountry', this.form)) {
              this.commonService.getCountries().subscribe(data => {
                this.updateCountries(data);
                this.patchFieldParameters(this.form.get('applicantcountry'), { options: this.country });
              this.form.get('applicantcountry')?.setValue(this.country.filter(
                task => task.value.label === entityAddress.Address[this.countryLabel])[0]?.value);
            } );
            }
          if(this.screenMode === FccGlobalConstant.INITIATE && !this.commonService.liCopyFrom){
            if (this.corporateDetails?.leiCode !== null || this.corporateDetails?.leiCode !== '') {
              this.form.get(FccGlobalConstant.APPLICANT_LEI).setValue(this.corporateDetails?.leiCode);
              this.structuredAddressService.setValidationsOnLEI(this.form, FccGlobalConstant.APPLICANT_PREFIX, this.LEIValidationRegex);
            }
          }else{
            if (this.commonService.getLcResponse()?.applicant_lei !== null || this.commonService.getLcResponse()?.applicant_lei !== '') {
              this.form.get(FccGlobalConstant.APPLICANT_LEI).setValue(this.commonService.getLcResponse()?.applicant_lei);
              this.structuredAddressService.setValidationsOnLEI(this.form, FccGlobalConstant.APPLICANT_PREFIX, this.LEIValidationRegex);
            }
          }
         } else { // sna off
          if(this.screenMode === FccGlobalConstant.INITIATE && !this.commonService.liCopyFrom){
            this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_1), entityAddress.Address.line1, '');
            this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_2), entityAddress.Address.line2, '');
            this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_3), entityAddress.Address.line3, '');
          }else{
            if(this.isStructuredAddressEnabled){ // existing LC
              const addr1=entityAddress.Address.applicant_address_line_1;
              const addr2=entityAddress.Address.applicant_address_line_2;
              const addr3=entityAddress.Address.applicant_address_line_3;
              this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_1), addr1, '');
              this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_2), addr2, '');
              this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_3), addr3, '');
            } else{
              this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_1), entityAddress.Address.line1, '');
              this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_2), entityAddress.Address.line2, '');
              this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_3), entityAddress.Address.line3, '');
            }
          }
      }
      if(this.screenMode === FccGlobalConstant.INITIATE && this.commonService.liCopyFrom){
        if (this.commonService.getLcResponse()?.applicant_lei !== null || this.commonService.getLcResponse()?.applicant_lei !== '') {
          this.form.get(FccGlobalConstant.APPLICANT_LEI).setValue(this.commonService.getLcResponse()?.applicant_lei);
          this.structuredAddressService.setValidationsOnLEI(this.form, FccGlobalConstant.APPLICANT_PREFIX, this.LEIValidationRegex);
        }
        if (this.commonService.isNonEmptyField('applicantcountry', this.form)) {
          this.commonService.getCountries().subscribe(data => {
            this.updateCountries(data);
            this.patchFieldParameters(this.form.get('applicantcountry'), { options: this.country });
          this.form.get('applicantcountry')?.setValue(this.country.filter(
            task => task.value.label === entityAddress.Address[this.countryLabel])[0]?.value);
        } );
        }
      }

    }
    }

    updateBeneSaveToggleDisplay(){
      const beneAbbvNameValue = this.form.get(FccGlobalConstant.BENE_ABBV_NAME).value;
      if (this.benePreviousValue !== undefined &&
        (this.tnxTypeCode === FccGlobalConstant.N002_AMEND || this.screenMode === FccGlobalConstant.DRAFT_OPTION)){
        this.checkBeneSaveAllowedForAmend(this.benePreviousValue.name);
        if (this.saveTogglePreviousValue === FccBusinessConstantsService.YES && this.beneAbbvPreviousValue) {
          this.form.get(FccGlobalConstant.SAVE_BENEFICIARY)[this.params][this.rendered] = true;
          this.form.get(FccGlobalConstant.BENE_ABBV_NAME)[this.params][this.rendered] = true;
        }
      }
      if (beneAbbvNameValue !== null && beneAbbvNameValue !== FccGlobalConstant.EMPTY_STRING){
        if (!(this.entityNameList.includes(this.benePreviousValue.name ? this.benePreviousValue.name : this.benePreviousValue))){
          this.onBlurBeneAbbvName();
        }else {
          this.form.get(FccGlobalConstant.SAVE_BENEFICIARY)[this.params][FccGlobalConstant.DISABLED] = true;
          this.form.get(FccGlobalConstant.BENE_ABBV_NAME)[this.params][this.readonly] = true;
          this.clearBeneAbbvValidator();
          this.commonService.beneAbbvNameDisabled('beneAbbvName');
        }
      }
    }

    onKeyupApplicantEntity(event) {
      const keycodeIs = event.which || event.keyCode;
      if (keycodeIs === this.lcConstant.thirtyEight || keycodeIs === this.lcConstant.forty) {
        this.onClickApplicantEntityForAccessibility(this.form.get('applicantEntity').value);
      }
    }

    onClickApplicantEntityForAccessibility(values) {
      if(this.screenMode === FccGlobalConstant.INITIATE){
        this.stateService.getSectionData(FccGlobalConstant.SG_ISSUING_BANK_AMOUNT).controls['sgIssuingBankAndAmount']
        .get('issuerReferenceList').setValue('');
        }
      if (values) {
        this.multiBankService.setCurrentEntity(values.shortName);
        this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_NAME), values.name, '');
        this.entities.forEach(value => {
          if (value.value.shortName === values.shortName) {
            const address = this.multiBankService.getAddress(value.value.shortName);
            this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_1),
              address[this.address][this.addressLine1], '');
            this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_2),
              address[this.address][this.addressLine2], '');
            this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_3),
              address[this.address][this.addressLine3], '');
            this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_4),
              address[this.address][this.addressLine4], '');
          }
        });
        this.setBeneficiaryNull();
        this.patchFieldParameters(this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY), { options: this.updateBeneficiaries() });
        this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] =
        FccGlobalConstant.APPLICANT_BENE_STYLE_CLASS;
        if (this.updatedBeneficiaries.length === 1) {
          this.patchFieldParameters(this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY), { readonly: true });
          this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] =
          FccGlobalConstant.SINGLE_BENE_STYLE_CLASS;
          this.onClickTransBeneficiaryEntity(this.updatedBeneficiaries[0]);
        } else {
          this.patchFieldParameters(this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY), { readonly: false });
          this.patchFieldParameters(this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY), { autoDisplayFirst: false });
          this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY)[FccGlobalConstant.PARAMS][FccGlobalConstant.STYLECLASS] =
          FccGlobalConstant.APPLICANT_BENE_STYLE_CLASS;
        }
      }
  }

    onClickApplicantEntity() {
      const entity = this.form.get(FccGlobalConstant.APPLICANT_ENTITY).value;
      if(this.screenMode === FccGlobalConstant.INITIATE || this.screenMode === FccGlobalConstant.DRAFT_OPTION){
        this.stateService.getSectionData(FccGlobalConstant.SG_ISSUING_BANK_AMOUNT).get('issuerReferenceList').setValue('');
        }
    if (entity) {
      this.multiBankService.setCurrentEntity(entity.shortName);
      this.multiBankService.clearIssueRef();
      this.taskService.setTaskEntity(entity);
      this.form.get(FccGlobalConstant.APPLICANT_NAME).setValue(entity.name);
      this.entities.forEach(value => {
        if (entity.shortName === value.value.shortName) {
          const address = this.multiBankService.getAddress(value.value.shortName);
          if (this.isStructuredAddressEnabled) {
            this.structuredAddressService.updateStructureFieldAddress(FccGlobalConstant.APPLICANT_PREFIX,
              this.form, address[this.address],
              this.structuredAddressService.getAddressTypeCodeByConfig(address[FccGlobalConstant.ADDRESS_TYPE], true));
          } else {
          this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_1),
          address[this.address][this.addressLine1], '');
          this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_2),
          address[this.address][this.addressLine2], '');
          this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_3),
          address[this.address][this.addressLine3], '');
          this.patchFieldValueAndParameters(this.form.get(FccGlobalConstant.APPLICANT_ADDRESS_4),
          address[this.address][this.addressLine4], '');
          this.form.get(FccGlobalConstant.APPLICANT_COUNTRY).setValue({ label: value.value.country, shortName: value.value.country });
        }
        if (this.commonService.isNonEmptyField(FccGlobalConstant.APPLICANT_LEI, this.form)){
          this.form.get(FccGlobalConstant.APPLICANT_LEI).setValue(this.corporateDetails?.leiCode);
          this.structuredAddressService.setValidationsOnLEI(this.form, FccGlobalConstant.APPLICANT_PREFIX, this.LEIValidationRegex);
        }
        if (this.commonService.isNonEmptyField('applicantcountry', this.form)){
          this.form.get('applicantcountry')?.setValue( this.country.filter(
            task => task.value.label === address[this.address][this.countryLabel])[0]?.value);
        }
      }
      });
      this.setBeneficiaryNull();
      this.patchFieldParameters(this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY), { options: this.updateBeneficiaries() });
      if (this.updatedBeneficiaries.length === 1) {
        this.patchFieldParameters(this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY), { readonly: true });
        //this.onClickTransBeneficiaryEntity(this.updatedBeneficiaries[0]);
      } else {
        this.patchFieldParameters(this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY), { readonly: false });
        this.patchFieldParameters(this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY), { autoDisplayFirst : false });
      }
      this.multiBankService.updateRefonEntityChangeSub.next(true);
    }
    }
    setBeneficiaryNull() {
      let setEntityToNull = true;
      if (this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY) && this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY).value &&
        this.form.get(FccGlobalConstant.APPLICANT_NAME) && this.form.get(FccGlobalConstant.APPLICANT_NAME).value
        && this.beneficiaries && this.beneficiaries.length > 0) {
        const selectedbeneEntity = this.beneficiaries
          .filter(rec => rec.value.label === this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY).value.label)[0]?.value.entity;
        if (selectedbeneEntity && (selectedbeneEntity === '&#x2a;'
          || selectedbeneEntity === this.form.get(FccGlobalConstant.APPLICANT_NAME).value)) {
          setEntityToNull = false;
        }
      }
      if (setEntityToNull) {
        this.form.get(FccGlobalConstant.TRANS_BENE_NAME)?.setValue('');
        this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_1).setValue('');
        this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_2).setValue('');
        this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_3).setValue('');
        this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY).setValue('');
        if (this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_4)) {
          this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_4).setValue('');
        }
      }
    }

    onBlurApplicantLEI() {
      this.structuredAddressService.transformLEICode(this.form, FccGlobalConstant.APPLICANT_PREFIX);
      this.structuredAddressService.setValidationsOnLEI(this.form, FccGlobalConstant.APPLICANT_PREFIX, this.LEIValidationRegex);
    }

    onBlurBeneficiaryLEI() {
      this.structuredAddressService.transformLEICode(this.form, FccGlobalConstant.BENEFICIARY_PREFIX);
      this.structuredAddressService.setValidationsOnLEI(this.form, FccGlobalConstant.BENEFICIARY_PREFIX, this.LEIValidationRegex);
    }

    onKeyupTransBeneficiaryEntity(event) {
      const keycodeIs = event.which || event.keyCode;
      if (keycodeIs === this.lcConstant.thirtyEight || keycodeIs === this.lcConstant.forty) {
        this.onClickBeneficiaryEntityForAccessibility(this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY).value);
      }
    }

    onClickBeneficiaryEntityForAccessibility(value) {
      if (value) {
          this.form.get('transBeneficiaryEntity').setValue(value.name);
          this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_1).setValue(value.swiftAddressLine1);
          this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_2).setValue(value.swiftAddressLine2);
          this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_3).setValue(value.swiftAddressLine3);
          if (this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_4)) {
            this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_4).setValue(value.postalAddressLine4);
          }
          this.patchFieldValueAndParameters(
            this.form.get(FccGlobalConstant.TRANS_BENE_COUNTRY), { label: value.country, shortName: value.country }, {});
      }
    }

    onClickTransBeneficiaryEntity(event) {
      if (event.value) {
        const party = this.counterpartyDetailsList.items.filter(party => party.name === event.value.name)[0];

        if(this.isStructuredAddressEnabled) {

          let addressJSON = undefined;
          const addressTypeCode = this.structuredAddressService.getAddressTypeCodeByConfig(this.commonService.addressType, false);

          if (addressTypeCode === FccGlobalConstant.POSTAL_ADDRESS_PA) {
            addressJSON = party[FccGlobalConstant.POSTAL_ADDRESS];
          } else if (addressTypeCode === FccGlobalConstant.SWIFT_ADDRESS_SA) {
            addressJSON = party[FccGlobalConstant.SWIFT_ADDRESS_LOWERCASE];
          }

          this.structuredAddressService.updateStructureFieldAddress(FccGlobalConstant.TRANS_BENEFICIARY_PREFIX,
            this.form, addressJSON, addressTypeCode);

          } else {
        this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY).setValue(event.value);
        this.form.get(FccGlobalConstant.TRANS_BENE_NAME)?.setValue(event.value.name);
        this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_1).setValue(event.value.swiftAddressLine1);
        this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_2).setValue(event.value.swiftAddressLine2);
        this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_3).setValue(event.value.swiftAddressLine3);
        if (this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_4)) {
          this.form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_4).setValue(event.value.postalAddressLine4);
        }
      }
      if(event.value.leiCode) {
        this.form.get(FccGlobalConstant.BENEFICIARY_LEI)?.setValue(event.value.leiCode);
        this.structuredAddressService.setValidationsOnLEI(this.form, FccGlobalConstant.BENEFICIARY_PREFIX, this.LEIValidationRegex);
      }
      if (!event.value.country){
        this.form.get(FccGlobalConstant.TRANS_BENE_COUNTRY).setValue(null);
      } else {
        const exist = this.beneficiaryCountry.filter(task => task.value.shortName === event.value.country);
        if (exist !== null && exist.length > 0) {
          this.form.get(FccGlobalConstant.TRANS_BENE_COUNTRY).setValue(this.beneficiaryCountry.filter(
            task => task.value.shortName === event.value.country)[0].value);
        } else if (!this.form.get(FccGlobalConstant.TRANS_BENE_COUNTRY).value) {
          this.patchFieldValueAndParameters(
            this.form.get(FccGlobalConstant.TRANS_BENE_COUNTRY), { label: event.value.country, shortName: event.value.country }, {});
        }
      }
    }
    }



    UpdateEntityBeni() {
      if (this.lcResponseForm.applicant && this.lcResponseForm.applicant.entityShortName !== undefined && this.context === 'readonly') {
        this.form.get(FccGlobalConstant.APPLICANT_ENTITY).setValue( this.entities.filter(
        task => task.label === this.lcResponseForm.applicant.entityShortName)[0].value);
        this.patchFieldParameters(this.form.get(FccGlobalConstant.APPLICANT_ENTITY), { readonly: true });
        this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY).setValue( this.updatedBeneficiaries.filter(
          task => task.value.label === this.lcResponseForm.beneficiary.name)[0].value);
        this.patchFieldParameters(this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY), { readonly: true });
        }
        else if (this.benePreviousValue !== undefined && this.benePreviousValue !== null) {
          this.form.get(FccGlobalConstant.TRANS_BENE_ENTITY).setValue(this.benePreviousValue);
        }
    }

    updateBeneficiaries(): any[] {
      this.updatedBeneficiaries = [];
      if (!this.form.get(FccGlobalConstant.APPLICANT_ENTITY)[this.params][this.rendered]) {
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
      if (this.form.get(FccGlobalConstant.APPLICANT_ENTITY).value?.shortName !== undefined &&
          this.form.get(FccGlobalConstant.APPLICANT_ENTITY).value?.shortName !== '') {
        this.beneficiaries.forEach(value => {
          // eslint-disable-next-line max-len
          if (this.form.get(FccGlobalConstant.APPLICANT_ENTITY).value?.shortName === value.value.entity || value.value.entity === '&#x2a;') {
            const beneficiary: { label: string; value: any } = {
              label: value?.label,
              value: value?.value
            };
            this.updatedBeneficiaries.push(beneficiary);
          }
        });
      }
      return this.updatedBeneficiaries;
    }
    onClickBeneficiarySaveToggle() {
      const togglevalue = this.form.get(FccGlobalConstant.SAVE_BENEFICIARY).value;
      if (togglevalue === FccBusinessConstantsService.YES) {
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
        this.form.get(FccGlobalConstant.BENE_ABBV_NAME).clearValidators();
        this.form.get(FccGlobalConstant.BENE_ABBV_NAME).updateValueAndValidity();
      }
    }

    getCounterPartyObject(form: FCCFormGroup): CounterpartyRequest {
      const counterpartyRequest: CounterpartyRequest = {
        name: form.get(FccGlobalConstant.TRANS_BENE_ENTITY).value,
        shortName: form.get(FccGlobalConstant.BENE_ABBV_NAME).value,
        swiftAddress: {
          line1: form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_1).value,
          line2: form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_2).value,
          line3: form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_3).value,
        },
        country: form.get(FccGlobalConstant.TRANS_BENE_COUNTRY).value.shortName,
        entityShortName: '*',
        postalAddress: {
          department: form.get('transBeneficiarydepartment')?.value,
          subDepartment: form.get('transBeneficiarysubDepartment')?.value,
          streetName: form.get('transBeneficiarystreetName')?.value,
          buildingNumber: form.get('transBeneficiarybuildingNumber')?.value,
          buildingName: form.get('transBeneficiarybuildingName')?.value,
          floor: form.get('transBeneficiaryfloor')?.value,
          postBox: form.get('transBeneficiarypostBox')?.value,
          room: form.get('transBeneficiaryroom')?.value,
          postCode: form.get('transBeneficiarypostCode')?.value,
          townName: form.get('transBeneficiarytownName')?.value,
          townLocation: form.get('transBeneficiarytownLocation')?.value,
          districtName: form.get('transBeneficiarydistrictName')?.value,
          countrySubDivision: form.get('transBeneficiarycountrySubDiv')?.value,
        },
        leiCode: form.get('beneficiaryLEI').value
      };
      return counterpartyRequest;
    }

    // to create adhoc beneficiary object for Amend
    getCounterPartyObjectForAmend(form: FCCFormGroup): CounterpartyRequest {
      let beneName: string;
      if (form.get(FccGlobalConstant.TRANS_BENE_ENTITY).value.name !== undefined){
      beneName = form.get(FccGlobalConstant.TRANS_BENE_ENTITY).value.name;
    } else {
      beneName = form.get(FccGlobalConstant.TRANS_BENE_ENTITY).value;
    }
      const counterpartyRequest: CounterpartyRequest = {
        name: this.commonService.validateValue(beneName),
        shortName: this.commonService.validateValue(form.get(FccGlobalConstant.BENE_ABBV_NAME).value),
        swiftAddress: {
          line1: this.commonService.validateValue(form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_1).value),
          line2: this.commonService.validateValue(form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_2).value),
          line3: this.commonService.validateValue(form.get(FccGlobalConstant.TRANS_BENE_ADDRESS_3).value),
        },
        country: this.commonService.validateValue(form.get(FccGlobalConstant.TRANS_BENE_COUNTRY).value.shortName),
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


