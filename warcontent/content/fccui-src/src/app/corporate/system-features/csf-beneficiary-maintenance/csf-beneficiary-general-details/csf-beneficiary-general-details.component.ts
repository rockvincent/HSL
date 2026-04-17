import { AfterViewInit, Component, OnDestroy, OnInit } from '@angular/core';
import { CsfBeneficiaryProductComponent } from '../csf-beneficiary-product/csf-beneficiary-product.component';
import { HOST_COMPONENT } from '../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { ProductStateService } from '../../../trade/lc/common/services/product-state.service';
import { TranslateService } from '@ngx-translate/core';
import { FCCFormGroup } from '../../../../base/model/fcc-control.model';
import { FccGlobalConstant } from '../../../../common/core/fcc-global-constants';
import { MultiBankService } from '../../../../common/services/multi-bank.service';
import { CommonService } from '../../../../common/services/common.service';
import { DropDownAPIService } from '../../../../common/services/dropdownAPI.service';
import { ConfirmationService, DynamicDialogRef } from 'primeng';
import { emptyCurrency } from '../../../trade/lc/initiation/validator/ValidateAmt';

import { EventEmitterService } from '../../../../common/services/event-emitter-service';
import { ResolverService } from '../../../../common/services/resolver.service';
import { SearchLayoutService } from '../../../../common/services/search-layout.service';
import { CurrencyConverterPipe } from '../../../trade/lc/initiation/pipes/currency-converter.pipe';
import { CustomCommasInCurrenciesPipe } from '../../../trade/lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { FilelistService } from '../../../trade/lc/initiation/services/filelist.service';
import { UtilityService } from '../../../trade/lc/initiation/services/utility.service';
import { ActivatedRoute } from '@angular/router';
import { AdminCommonService } from '../../../cash/services/admin-common.service';
import { ListDefService } from '../../../../common/services/listdef.service';
import { Validators } from '@angular/forms';
import { FtCashProductService } from '../../../cash/ft/cash-fund-transfer/services/ft-cash-product.service';
import { StructuredAddressService } from '../../../../corporate/common/services/structured-address.service';
import { FtMT103ProductService } from '../../../../corporate/cash/fund transfer/ft/services/ft-mt103-product.service';

@Component({
  selector: 'app-csf-beneficiary-general-details',
  templateUrl: './csf-beneficiary-general-details.component.html',
  styleUrls: ['./csf-beneficiary-general-details.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: CsfBeneficiaryGeneralDetailsComponent }]
})
export class CsfBeneficiaryGeneralDetailsComponent extends CsfBeneficiaryProductComponent implements OnInit,AfterViewInit{
  form: FCCFormGroup;
  module = `${this.translateService.instant('CSFBeneficiaryGeneralDetail')}`;
  mode: any;
  isModify: any;
  productType: any;
  currencyList = [];
  countryList = [];
  requiredFieldsArray = [];
  beneValidationExcludedProducts: any;
  nonPABallowed = false;
  duplicateBeneNameValidation = false;
  duplicateBeneAccValidation = false;
  enableLei = false;
  swifCodeRegex: any;
  LEIValidationRegex: any;
  beneValidationAccNoRegex: any;
  beneNameValidationRegex: any;
  beneLevelEnableIntBankDetails = true;
  beneEmailValidationRegex: any;
  enableStructuredAddressCash = true;
  beneficiaryNameExists = false;
  beneficiaryAccountExists = false;
  isReadOnlyEnabled = false;
  MTPaymentTypes = ['MT103','MT101','FI103','FI202'];
  render = FccGlobalConstant.RENDERED;
  branchAddressFields = ['beneBranchFirstAddress', 'beneBranchSecondAddress', 'beneBranchThirdAddress'];
  interBankAddrFields = ['intBankFirstAddress', 'intBankSecondAddress', 'intBankThirdAddress', 'intBankcountry'];
  accountId: string;
  productCode: any;
  constructor(public stateService: ProductStateService,
    protected translateService: TranslateService,
    protected multiBankService: MultiBankService, protected commonService: CommonService,
    protected dropdownAPIService: DropDownAPIService, protected adminService: AdminCommonService,
    protected eventEmitterService: EventEmitterService,
    protected productStateService: ProductStateService,
    protected confirmationService: ConfirmationService,
    protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe,
    protected searchLayoutService: SearchLayoutService,
    protected cashFtService: FtCashProductService,
    protected utilityService: UtilityService,
    protected resolverService: ResolverService,
    protected fileArray: FilelistService,
    protected dialogRef: DynamicDialogRef,
    protected currencyConverterPipe: CurrencyConverterPipe,
    protected route: ActivatedRoute,
    protected listService: ListDefService,
    protected ftMT103ProductService: FtMT103ProductService,
    protected structuredAddressService: StructuredAddressService
  ) {
    super(eventEmitterService,
      productStateService,
      commonService,
      translateService,
      confirmationService,
      customCommasInCurrenciesPipe,
      searchLayoutService,
      utilityService,
      resolverService,
      fileArray,
      dialogRef,
      currencyConverterPipe,
      adminService);
  }
  
  ngAfterViewInit(): void {
    if(this.mode !== FccGlobalConstant.VIEW && this.form &&
      this.commonService.isNonEmptyValue(this.form.get(FccGlobalConstant.BENE_THRESHOLD_AMT).value)) {
      this.onBlurBeneficiaryThresholdAmount();
    }
  }

  ngOnInit() {
    this.mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    this.isModify = this.commonService.getQueryParametersFromKey('isModify');
    this.productType = this.commonService.getQueryParametersFromKey('otherId');
    this.accountId = this.commonService.getQueryParametersFromKey('accountId');
    this.productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
    this.initialiseFormGroup();
    this.adminService.updateCurrencyDetails().subscribe(currency => {
      this.currencyList = currency;
      this.patchFieldParameters(this.form.get(FccGlobalConstant.BENE_THRESHOLD_CURRCODE), {
        options: this.currencyList
      });
      this.patchFieldParameters(this.form.get('beneAccountCurCode'), {
        options: this.currencyList
      });
      this.patchDropdownValues();
    });
    this.adminService.getCountryDetail().subscribe(beneficiaryCountry => {
      this.countryList = beneficiaryCountry;
      this.patchFieldParameters(this.form.get(FccGlobalConstant.BENE_COUNTRY), {
        options: this.countryList
      });

      const fields = ['intBankcountry', 'beneBankcountry', 'beneficiarycountry'];
      fields.forEach(field => {
          const formField = this.form.get(field);
          if (formField) {
              this.patchFieldParameters(formField, {
                  options: this.countryList
              });
          }
      });
      
      this.patchDropdownValues();
    });
    this.adminService.otherId = this.productType;
    this.adminService.category = this.commonService.getQueryParametersFromKey('category');
    if (this.mode === FccGlobalConstant.DRAFT_OPTION) {
      this.adminService.accountId = this.commonService.getQueryParametersFromKey('accountId');
      this.updateFormModelInViewMode();
      if (this.productType === FccGlobalConstant.FT_DOM) {
        this.form.get('beneBankBranchCodeLookUpIcon')[this.params][FccGlobalConstant.RENDERED] = true;
        const bankCode = this.form.get('beneBankCode').value;
        const branchCode = this.form.get('beneBranchCode').value;
        if (bankCode && branchCode) {
          this.form.get('beneBankBranchCode').setValue(`${bankCode}/${branchCode}`);
        } else {
          this.form.get('beneBankBranchCode').setValue(null);
          this.form.get('beneBankName')[this.params][FccGlobalConstant.RENDERED] = false;
          this.form.get('beneBranchName')[this.params][FccGlobalConstant.RENDERED] = false;
        }
        this.form.updateValueAndValidity();
      }
    }

    if(this.form.get('beneBranchAddressRequired')){
      const event = { checked : false };
      this.branchAddressFields.some(field => {
        const fieldValue = this.form.get(field)?.value;
        if(fieldValue){
          this.form.get('beneBranchAddressRequired').setValue('Y');
          event.checked = true;
          return true;
        }
      });
      this.onClickBeneBranchAddressRequired(event);
      this.onBlurBeneBankswiftCode();
      this.onBlurIntBankswiftCode();
    }
  }

  patchDropdownValues() {
    Object.keys(this.form.controls).forEach(control => {
      if (this.form.get(control) && this.form.get(control)[FccGlobalConstant.PARAMS]
        && this.form.get(control)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS]
          && (this.form.get(control)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS].length > 0)
            && this.form.get(control).value !== FccGlobalConstant.EMPTY_STRING) {
        const valObj = this.dropdownAPIService.getDropDownFilterValueObj(this.form.controls[control]['options'], control, this.form);
        if (valObj) {
          this.form.get(control).patchValue(valObj[`value`]);
        }
      }
    });
  }

  initialiseFormGroup(){
    const sectionName = 'CSFBeneficiaryGeneralDetail';
    this.form = this.stateService.getSectionData(sectionName);
    this.adminService.loadEntity('Entity', this.form);
    this.form.get('benePaymentType').setValue(this.translateService.instant('N117_'+this.productType));
    this.form.get('benePaymentTypeDummy').setValue(this.productType);
    this.loadConfiguration();
    this.displayLEICode();

    if (this.productType === FccGlobalConstant.FT_DOM) {
      this.form.get('beneBankBranchCodeLookUpIcon')[this.params][FccGlobalConstant.RENDERED] = true;
    }
    
    //ONLY MT Payment Types
    if (this.MTPaymentTypes.includes(this.productType)) {
      this.adminService.renderStructuredFields(this.form, this.productType, 'beneficiary');
      this.form.get('beneficiaryHeader')[this.params][FccGlobalConstant.RENDERED] = false;
      this.form.get('beneficiaryHeader')[this.params]['ignoreSubsectionClubbing'] = true;
      if (this.productType !== 'FI202') {
        this.adminService.renderStructuredFields(this.form, this.productType, 'beneBank');
        this.form.get('beneBankswiftCode')[this.params][FccGlobalConstant.MAXLENGTH] = FccGlobalConstant.MAX_LENGTH_11;
        if (this.commonService.isnonEMptyString(this.form.get('beneBankswiftCode').value)) {
          this.onClickBeneBankswiftCode();
        }
      } else {
        this.adminService.renderStructuredFields(this.form, this.productType, 'beneAccount');
        this.form.get('beneAccountswiftCode')[this.params][FccGlobalConstant.MAXLENGTH] = FccGlobalConstant.MAX_LENGTH_11;
      }

      this.displayIntermediaryBankFields();
      if(this.structuredAddressService.enableStructuredAddress) {
        this.structuredAddressService.handleSNANameFieldLength(this.form, 'ftBeneficiaryName');
        this.structuredAddressService
        .handleMTMXAddressfields(this.form, 'beneBank', this.productCode, undefined, undefined, true);
        this.structuredAddressService
        .handleMTMXAddressfields(this.form, 'beneficiary', this.productCode, undefined, undefined, true);
        this.structuredAddressService
          .handleMTMXAddressfields(this.form, 'intBank', this.productCode, undefined, undefined, true);
      } else {
        this.structuredAddressService.hideAndClearAllSNAFields(this.form, 'beneBank');
        this.structuredAddressService.hideAndClearAllSNAFields(this.form, 'beneficiary');
        this.structuredAddressService.hideClubbedAddress(this.form, 'beneBank');
        this.structuredAddressService.hideClubbedAddress(this.form, 'beneficiary');
        this.toggleControls(this.form, this.branchAddressFields, true);
        this.structuredAddressService.hideAndClearAllSNAFields(this.form, 'intBank');
        this.structuredAddressService.hideClubbedAddress(this.form, 'intBank');
        this.toggleControls(this.form, this.interBankAddrFields, true);
      }
      this.structuredAddressService.handleLEIField(this.form,'beneBank', this.enableLei, this.LEIValidationRegex);
    }

    if (this.mode === FccGlobalConstant.VIEW) {
      this.updateFormModelInViewMode();
    }
    if(this.isModify === FccGlobalConstant.CODE_Y) {
      this.form.get('Entity')[this.params][FccGlobalConstant.READONLY] = true;
      this.form.get('Entity')[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = true;
    }
    if (!this.nonPABallowed) {
      this.form.get('beneficiaryPreApproved').setValue('Y');
    }

    this.form.updateValueAndValidity();
    
  }


  loadConfiguration() {
    this.commonService.loadDefaultConfiguration().subscribe((response) => {
      if (response) {
        this.nonPABallowed = response.nonPABallowed;
        this.swifCodeRegex = response.bigSwiftCode;
        this.LEIValidationRegex = response.LEIValidationRegex;
        this.beneEmailValidationRegex = response.beneEmailValidationRegex;
        this.beneValidationAccNoRegex = response.beneValidationAccNoRegex;
        this.beneNameValidationRegex = response.beneNameValidationRegex;
        this.duplicateBeneNameValidation = response.duplicateBeneNameValidation;
        this.duplicateBeneAccValidation = response.duplicateBeneAccValidation;
        this.beneValidationExcludedProducts = response.beneValidationExcludedProducts;
        this.enableLei = response.enableLei;
        this.isReadOnlyEnabled = response.isBeneficiaryAddressReadOnly;
        this.beneLevelEnableIntBankDetails = response.beneLevelEnableIntBankDetails;
        this.enableStructuredAddressCash = response.enableStructuredAddressCash;
        this.structuredAddressService.enableStructuredAddress = response.enableStructuredAddressCash;
        this.changeFormFieldBasedOnConfig();
      }
    });
  }

/**Modify form fields for details page or in view mode */
  
  updateFormModelInViewMode() {
    if (this.form.get(FccGlobalConstant.BENE_PREAPPROVED).value === FccGlobalConstant.CODE_Y && this.nonPABallowed) {
      this.form.get(FccGlobalConstant.BENE_THRESHOLD_CURRCODE)[this.params][FccGlobalConstant.RENDERED] = true;
      this.form.get(FccGlobalConstant.BENE_THRESHOLD_AMT)[this.params][FccGlobalConstant.RENDERED] = true;
      this.patchFieldParameters(this.form.get(FccGlobalConstant.BENE_THRESHOLD_CURRCODE), { previewScreen: true });
      this.patchFieldParameters(this.form.get(FccGlobalConstant.BENE_THRESHOLD_AMT), { previewScreen: true });
    }
    this.form.get(FccGlobalConstant.BENE_ACTIVE_FLAG)[this.params][this.label] = `${this.translateService.instant('beneActiveFlag')}`;
    this.form.get(FccGlobalConstant.BENE_PREAPPROVED)[this.params][FccGlobalConstant.RENDERED] = true;
    if (this.form.get(FccGlobalConstant.BENE_BANK_BRANCH_LOOKUP)) {
      this.form.get(FccGlobalConstant.BENE_BANK_BRANCH_LOOKUP)[this.params][FccGlobalConstant.RENDERED] = false;
      this.patchFieldParameters(this.form.get(FccGlobalConstant.BENE_BANK_BRANCH_LOOKUP), { previewScreen: false });
    }
    if (this.form.get(FccGlobalConstant.BENE_BANK_NAME)) {
      this.form.get(FccGlobalConstant.BENE_BANK_NAME)[this.params][FccGlobalConstant.RENDERED] = true;
    }
    if (this.form.get(FccGlobalConstant.BENE_BRANCH_NAME)) {
      this.form.get(FccGlobalConstant.BENE_BRANCH_NAME)[this.params][FccGlobalConstant.RENDERED] = true;
    }
    if (this.form.get(FccGlobalConstant.BENE_BANK_CODE) && this.form.get(FccGlobalConstant.BENE_BANK_CODE).value) {
      this.form.get(FccGlobalConstant.BENE_BANK_BRANCH_CODE).setValue(this.form.get(FccGlobalConstant.BENE_BANK_CODE).value);
    }
    if (this.form.get(FccGlobalConstant.BENE_BRANCH_CODE) && this.form.get(FccGlobalConstant.BENE_BRANCH_CODE).value) {
      const val = this.form.get(FccGlobalConstant.BENE_BANK_CODE).value + '/' + this.form.get(FccGlobalConstant.BENE_BRANCH_CODE).value;
      this.form.get(FccGlobalConstant.BENE_BANK_BRANCH_CODE).setValue(val);
    }
    if (this.commonService.isEmptyValue(this.form.get(FccGlobalConstant.BM_BANK).value)) {
      this.form.get(FccGlobalConstant.BM_BANK)[this.params][FccGlobalConstant.RENDERED] = false;
    }
    this.form.updateValueAndValidity();
  }

  changeFormFieldBasedOnConfig(){
    if(this.nonPABallowed && this.commonService.getUserPermission('customer_admin_pab_beneficiary_access')){
      this.form.get(FccGlobalConstant.BENE_PREAPPROVED)[this.params][
        FccGlobalConstant.RENDERED
      ] = true;
    }

  }

  /**Request Object Creation Part */
  /**API MAPPING MODEL */
  buildApiModelReqObject(){
    const apiModelReqObject = {
      "productCode" : 'BM',
      "subProductCode" : "",
      "tnxType" : "",
      "mode" : "",
      "subTnxTypeCode" : "",
      "option" : 'BENEFICIARY_MASTER_MAINTENANCE_MC',
      "category" : FccGlobalConstant.CUSTOMER_CSF
    };
    return apiModelReqObject;
  }

  buildRequestObject(mappingModel , actionType,option,mode,refId,referenceId,eventId,tnxId,tnxType,moduleName){
    const requestObj = this.adminService.buildRequestObject(mappingModel,actionType,
      FccGlobalConstant.BENEFICIARY_MASTER_MAINTENANCE_MC,mode,refId,referenceId,eventId,tnxId,
      tnxType,moduleName,'BM');
    return requestObj;
  }

  validateBankBranchCode() {
    const val = this.form.get(FccGlobalConstant.BENE_BANK_BRANCH_CODE).value;
    const regex = new RegExp(FccGlobalConstant.BANK_CODE_BRANCH_REGEX);
    if (this.commonService.isnonEMptyString(val) && !regex.test(val)) {
      this.form.addFCCValidators(FccGlobalConstant.BENE_BANK_BRANCH_CODE, 
        Validators.compose([Validators.pattern(regex)]), 0);
      this.form.get(FccGlobalConstant.BENE_BANK_BRANCH_CODE).setErrors({ invalidBranchCode: true });
      this.form.get(FccGlobalConstant.BENE_BANK_BRANCH_CODE).markAsDirty();
      this.form.get(FccGlobalConstant.BENE_BANK_BRANCH_CODE).markAsTouched();
    } else {
      if (this.commonService.isEmptyValue(this.form.get('beneBankName').value)) {
        this.form.get(FccGlobalConstant.BENE_BANK_BRANCH_CODE).setErrors({ invalidBankCode: true });
        this.form.get(FccGlobalConstant.BENE_BANK_BRANCH_CODE).markAsDirty();
        this.form.get(FccGlobalConstant.BENE_BANK_BRANCH_CODE).markAsTouched();
      } else {
        this.form.get(FccGlobalConstant.BENE_BANK_BRANCH_CODE).setErrors(null);
        this.form.get(FccGlobalConstant.BENE_BANK_BRANCH_CODE).clearValidators();
        this.form.get(FccGlobalConstant.BENE_BANK_BRANCH_CODE).updateValueAndValidity();
      }
    }
  }

  displayLEICode() {
    if (this.enableLei) {
      this.form.get('beneLeiCode')[this.params][
        FccGlobalConstant.RENDERED
      ] = true;
    }
  }
  

  displayIntermediaryBankFields() {
    const prefix = 'intBank';
    const intFields = [
        "Header", 
        "swiftCode",
        "lookUpIcon",
        "Name",
        "clubbedAddress",
        "FirstAddress",
        "SecondAddress",
        "ThirdAddress",
        "FourthAddress",
        "firstAddress",
        "secondAddress",
        "department",
        "subDepartment",
        "streetName",
        "buildingNumber",
        "buildingName",
        "floor",
        "postBox",
        "room",
        "postCode",
        "townName",
        "townLocation",
        "districtName",
        "countrySubDiv",
        "country"
    ];
    if (this.beneLevelEnableIntBankDetails) {
      this.form.get('intBankswiftCode')[this.params][FccGlobalConstant.MAXLENGTH] = FccGlobalConstant.MAX_LENGTH_11;
      if (this.structuredAddressService.enableStructuredAddress) {
        this.adminService.renderStructuredFields(this.form, this.productType, prefix);
      } else {
        this.adminService.disableStructuredFields(this.form, prefix);
      }

      if (this.commonService.isnonEMptyString(this.form.get('intBankswiftCode').value)) {
        this.onClickIntBankswiftCode();
      }
    } else {
      this.adminService.disableStructuredFields(this.form, prefix);
      intFields.forEach(field => {
        if (field) {
          this.form.get(prefix.concat(field))[this.params][FccGlobalConstant.RENDERED] = false;
          this.form.get(prefix.concat(field))[this.params][FccGlobalConstant.PREVIEW_SCREEN] = false;
        }
      });
    }
  }

  onClickBeneBranchAddressRequired(event) {
      this.branchAddressFields.forEach(field => {
        if (event.checked) {
          this.form.get(field)[this.params]['rendered'] = true;
          this.form.get('beneBranchFirstAddress')[this.params]['required'] = true;
          this.form.get(field)[this.params][FccGlobalConstant.PREVIEW_SCREEN] = true;
          this.form.get(field).updateValueAndValidity();
        } else {
          this.form.get(field)[this.params]['rendered'] = false;
          this.form.get('beneBranchFirstAddress')[this.params]['required'] = false;
          this.form.get(field)[this.params][FccGlobalConstant.PREVIEW_SCREEN] = false;
        }
      });
  }

  onClickBeneBankswiftCode() {
    const prefix = 'beneBank';
    this.adminService.bicCodeCheck(this.form, prefix, 'intBank');
    this.adminService.validateSwiftCodeField(this.form, this.swifCodeRegex, prefix);
    if (!this.commonService.isnonEMptyString(this.form.get(prefix.concat('swiftCode')).value)) {
      this.adminService.clearFields(this.form, prefix, this.enableStructuredAddressCash);
    }
  }
  
  onKeyupBeneBankswiftCode() {
    this.onClickBeneBankswiftCode();
  }

  onFocusBeneBankswiftCode() {
    this.onClickBeneBankswiftCode();
  }

  onClickIntBankswiftCode() {
    const prefix = 'intBank';
    this.adminService.bicCodeCheck(this.form, prefix, 'beneBank');
    this.adminService.validateSwiftCodeField(this.form, this.swifCodeRegex, prefix);
    if (!this.commonService.isnonEMptyString(this.form.get(prefix.concat('swiftCode')).value)) {
      this.adminService.clearFields(this.form, prefix, this.enableStructuredAddressCash);
    }
  }

  onKeyupIntBankswiftCode() {
    this.onClickIntBankswiftCode();
  }

  onFocusIntBankswiftCode() {
    this.onClickIntBankswiftCode();
  }

  onBlurBeneBankswiftCode() {
    this.onClickBeneBankcountry();
    this.swiftCodePatchFields(event, 'beneBank');
  }

  onBlurIntBankswiftCode() {
    this.onClickIntBankcountry();
    this.swiftCodePatchFields(event, 'intBank');
  }

  onClickBeneAccountswiftCode() {
    const prefix = 'beneAccount';
    this.adminService.bicCodeCheck(this.form, prefix, 'beneBank');
    this.adminService.validateSwiftCodeField(this.form, this.swifCodeRegex, prefix);
    if (!this.commonService.isnonEMptyString(this.form.get(prefix.concat('swiftCode')).value)) {
      this.adminService.clearFields(this.form, prefix, this.enableStructuredAddressCash);
    }
  }

  onKeyupBeneAccountswiftCode() {
    this.onClickBeneAccountswiftCode();
  }

  onBlurBeneAccountswiftCode() {
    this.onClickBeneAccountcountry();
    this.swiftCodePatchFields(event, 'beneAccount');
  }

  swiftCodePatchFields($event, prefix) {
    let swiftCode;
    let value = $event?.target?.value?.replace(' ', '');
    value = value?.split('/');
    if(value?.length && value?.length == 1) {
      swiftCode = value[0];
    }
    const listdefName = 'core/listdef/systemfeatures/swiftBanks';
    const filterValues = {
      bic: swiftCode,
      action: FccGlobalConstant.STATIC_DATA_ACTION,
      internal: "N"
    };
    if(swiftCode && swiftCode.length) {
      this.listService.getTableData(listdefName, JSON.stringify(filterValues), '', false).subscribe((data) => {
        if(data && data.rowDetails && data.rowDetails.length) {
          const response = JSON.parse(data.rowDetails[0].index[22].value).fieldValuePassbackParameters;
          this.form.get(`${prefix}swiftCode`).patchValue(response[4]);
          if (this.form.get(`${prefix}swiftCode`).errors?.bicCodeNotFound) {
            this.form.get(`${prefix}swiftCode`).setErrors(null);
          }
          this.form.get(`${prefix}Name`).patchValue(response[0]);
          this.form.get(`${prefix}country`)?.setValue(this.adminService.checkAndReturnIfDataAvailable(response[8]));
          this.adminService.patchDropdownValue(`${prefix}country`, this.form);
          if (this.enableStructuredAddressCash) {
            this.form.get(`${prefix}firstAddress`)?.patchValue(response[1]);
            this.form.get(`${prefix}postCode`)?.patchValue(response[2]);
            this.form.get(`${prefix}secondAddress`)?.patchValue(response[3]);
            this.form.get(`${prefix}department`)?.patchValue(response[10]);
            this.form.get(`${prefix}subDepartment`)?.patchValue(response[11]);
            this.form.get(`${prefix}townName`)?.patchValue(response[20]);
            this.form.get(`${prefix}townLocation`)?.patchValue(response[17]);
            this.form.get(`${prefix}districtName`)?.patchValue(response[22]);
            this.form.get(`${prefix}buildingNumber`)?.patchValue(response[12]);
            this.form.get(`${prefix}buildingName`)?.patchValue(response[13]);
            this.form.get(`${prefix}floor`)?.patchValue(response[14]);
            this.form.get(`${prefix}postBox`)?.patchValue(response[15]);
            this.form.get(`${prefix}room`)?.patchValue(response[16]);
            this.form.get(`${prefix}countrySubDiv`)?.patchValue(response[18]);
            this.form.get(`${prefix}streetName`)?.patchValue(response[21]);
          } else {
            this.form.get(`${prefix}FirstAddress`)?.patchValue(response[1]);
            this.form.get(`${prefix}SecondAddress`)?.patchValue(response[2]);
          }
          this.adminService.setReadOnlyFields(this.form, prefix, this.enableStructuredAddressCash, this.isReadOnlyEnabled);
        } else {
          this.adminService.isBicCodeAvailable(this.form, prefix, this.enableStructuredAddressCash);
        }
        this.form.updateValueAndValidity();
      });
    } else {
      this.form.get(`${prefix}swiftCode`).setErrors(null);
    }
  }

  onClickBeneCountry() {
    this.patchFieldParameters(this.form.get('beneCountry'), {
      options: this.countryList,
    });
  }

  onClickBeneficiarycountry() {
    this.patchFieldParameters(this.form.get('beneficiarycountry'), {
      options: this.countryList,
    });
  }

  onClickBeneBankcountry() {
    this.patchFieldParameters(this.form.get('beneBankcountry'), {
      options: this.countryList,
    });
  }

  onClickIntBankcountry() {
    this.patchFieldParameters(this.form.get('intBankcountry'), {
      options: this.countryList,
    });
  }

  onClickBeneAccountcountry() {
    this.patchFieldParameters(this.form.get('beneAccountcountry'), {
      options: this.countryList,
    });
  }

  onClickBeneficiaryThresholdCurCode() {
    if(this.form.get(FccGlobalConstant.BENE_THRESHOLD_CURRCODE).value){
      this.form.get(FccGlobalConstant.BENE_THRESHOLD_CURRCODE).clearValidators();
      this.form.get(FccGlobalConstant.BENE_THRESHOLD_CURRCODE).updateValueAndValidity();
    }
    this.patchFieldParameters(this.form.get(FccGlobalConstant.BENE_THRESHOLD_CURRCODE), {
      options: this.currencyList,
    });
  }

  onClickBeneAccountCurCode() {
    this.patchFieldParameters(this.form.get('beneAccountCurCode'), {
      options: this.currencyList,
    });
  }

  onKeyupBeneAccountCurCode() {
    this.onClickBeneAccountCurCode();
  }

  onKeyupBeneficiaryThresholdCurCode() {
    this.onClickBeneficiaryThresholdCurCode();
  }

  onClickBeneBankCurCode() {
    this.patchFieldParameters(this.form.get('beneBankCurCode'), {
      options: this.currencyList,
    });
  }

  onKeyupBeneBankCurCode() {
    this.onClickBeneBankCurCode();
  }

  onClickBeneBanklookUpIcon() {
    this.onClickBeneBankcountry();
    this.adminService.fetchSwiftBankDetails(this.form, 'beneBank', this.enableStructuredAddressCash, 'intBank', this.isReadOnlyEnabled);
    this.onFocusBeneBankswiftCode();
  }

  onKeyupBeneBanklookUpIcon(event: any) {
    const keycodeIs = event.which || event.keyCode;
    if (keycodeIs == FccGlobalConstant.LENGTH_13) {
      this.onClickBeneBanklookUpIcon();
    }
  }

  onClickIntBanklookUpIcon() {
    this.onClickIntBankcountry();
    this.adminService.fetchSwiftBankDetails(this.form, 'intBank', this.enableStructuredAddressCash, 'beneBank', this.isReadOnlyEnabled);
    this.onFocusIntBankswiftCode();
  }

  onKeyupIntBanklookUpIcon(event: any) {
    const keycodeIs = event.which || event.keyCode;
    if (keycodeIs == FccGlobalConstant.LENGTH_13) {
      this.onClickIntBanklookUpIcon();
    }
  }

  onClickBeneAccountlookUpIcon() {
    this.onClickBeneAccountcountry();
    this.adminService.fetchSwiftBankDetails(this.form, 'beneAccount', this.enableStructuredAddressCash, 'intBank', this.isReadOnlyEnabled);
    this.onClickBeneAccountswiftCode();
  }

  onKeyupBeneAccountlookUpIcon(event: any) {
    const keycodeIs = event.which || event.keyCode;
    if (keycodeIs == FccGlobalConstant.LENGTH_13) {
      this.onClickBeneAccountlookUpIcon();
    }
  }

  onClickBeneficiaryPreApproved(event) {
    if (event.checked) {
      this.form.get(FccGlobalConstant.BENE_THRESHOLD_CURRCODE)[this.params][
        FccGlobalConstant.RENDERED
      ] = true;
      this.form.get(FccGlobalConstant.BENE_THRESHOLD_AMT)[this.params][
        FccGlobalConstant.RENDERED
      ] = true;
      this.patchFieldParameters(this.form.get(FccGlobalConstant.BENE_THRESHOLD_CURRCODE), { previewScreen: true });
      this.patchFieldParameters(this.form.get(FccGlobalConstant.BENE_THRESHOLD_AMT), { previewScreen: true });
      this.patchFieldParameters(this.form.get(FccGlobalConstant.BENE_THRESHOLD_CURRCODE), {
        options: this.currency,
      });
    } else {
      this.form.get(FccGlobalConstant.BENE_THRESHOLD_CURRCODE)[this.params][
        FccGlobalConstant.RENDERED
      ] = false;
      this.form.get(FccGlobalConstant.BENE_THRESHOLD_AMT)[this.params][
        FccGlobalConstant.RENDERED
      ] = false;
      this.form.get(FccGlobalConstant.BENE_THRESHOLD_CURRCODE).reset();
      this.form.get(FccGlobalConstant.BENE_THRESHOLD_CURRCODE).clearValidators();
      this.form.get(FccGlobalConstant.BENE_THRESHOLD_AMT).reset();
      this.patchFieldParameters(this.form.get(FccGlobalConstant.BENE_THRESHOLD_CURRCODE), { previewScreen: false });
      this.patchFieldParameters(this.form.get(FccGlobalConstant.BENE_THRESHOLD_AMT), { previewScreen: false });
    }
  }

  throwDuplicateNameError() {
    const beneficiaryName = this.form.get(FccGlobalConstant.BENE_COUNTERPARTY_NAME);
    beneficiaryName.setErrors({ BeneficiaryNameExists: true });
    beneficiaryName.markAsDirty();
    beneficiaryName.markAsTouched();
  }

  throwDuplicateAccountError() {
    const beneAccountNumber = this.form.get(FccGlobalConstant.BENE_ACCOUNT_DETAILS);
    beneAccountNumber.setErrors({ DuplicateAccountNumber: true });
    beneAccountNumber.markAsDirty();
    beneAccountNumber.markAsTouched();
  }
  
  onClickBeneCounterpartyName() {
    const beneficiaryName = this.form.get(FccGlobalConstant.BENE_COUNTERPARTY_NAME);
    beneficiaryName.clearValidators();
    beneficiaryName.setErrors(null);
    const excludedProducts = this.beneValidationExcludedProducts.split(',');

    if (this.commonService.isnonEMptyString(beneficiaryName.value) && !excludedProducts?.includes(this.productType)) {

        const beneRegex = new RegExp(this.beneNameValidationRegex);
        if (!beneRegex.test(beneficiaryName.value)) {
          const beneNameRegexError = { invalidBeneName:true };
          this.form.addFCCValidators(FccGlobalConstant.BENE_COUNTERPARTY_NAME, Validators.compose([() => beneNameRegexError]), 0);
          beneficiaryName.setErrors(beneNameRegexError);
          beneficiaryName.markAsDirty();
          beneficiaryName.markAsTouched();
        } else {
          if (beneficiaryName.errors?.invalidBeneName) {
            beneficiaryName.markAsDirty();
            beneficiaryName.markAsTouched();
          }
        }
  
      if(this.duplicateBeneNameValidation) {
        this.commonService.getDuplicateBeneDetails(beneficiaryName.value, 
          this.accountId? this.accountId : this.adminService.accountId).subscribe(res => {
          if(res) {
            const beneNamevalidationError = { BeneficiaryNameExists: true };
            this.form.addFCCValidators(FccGlobalConstant.BENE_COUNTERPARTY_NAME, Validators.compose([() => beneNamevalidationError]), 0);
            this.throwDuplicateNameError();
          } else {
            beneficiaryName.setErrors(null);
          }
        });
      }
    } else {
      beneficiaryName.setErrors(null);
      this.form.addFCCValidators(FccGlobalConstant.BENE_COUNTERPARTY_NAME, Validators.required, 0);
    }
    beneficiaryName.updateValueAndValidity();
    this.form.updateValueAndValidity();
  }

  onBlurBeneCounterpartyName() {
    this.onClickBeneCounterpartyName();
  }

  onFocusBeneCounterpartyName() {
    this.onClickBeneCounterpartyName();
  }

  onKeyupBeneCounterpartyName() {
    this.onClickBeneCounterpartyName();
  }

  
  onClickBeneAccountDetails() {
    const beneAccountNumber = this.form.get(FccGlobalConstant.BENE_ACCOUNT_DETAILS);
    beneAccountNumber.clearValidators();
    beneAccountNumber.setErrors(null);
    if (this.commonService.isnonEMptyString(beneAccountNumber.value)) {
      const accountRegex = new RegExp(this.beneValidationAccNoRegex);
      if (!accountRegex.test(beneAccountNumber.value)) {
        const beneAccountregexError = { invalidBeneAccount: true }; 
        this.form.addFCCValidators(FccGlobalConstant.BENE_ACCOUNT_DETAILS, Validators.compose([() => beneAccountregexError]), 0);
        beneAccountNumber.markAsDirty();
        beneAccountNumber.markAsTouched();
      } else {
        beneAccountNumber.setErrors(null);
        beneAccountNumber.clearValidators();
      }
      if (this.duplicateBeneAccValidation) {
        this.commonService.getDuplicateBeneAccountDetails(beneAccountNumber.value, 
          this.accountId? this.accountId : this.adminService.accountId).subscribe(res => {
          if(res) {
            const beneAccountvalidationError = { DuplicateAccountNumber: true };
            this.form.addFCCValidators(FccGlobalConstant.BENE_ACCOUNT_DETAILS, Validators.compose([() => beneAccountvalidationError]), 0);
            this.throwDuplicateAccountError();
          } else {
            beneAccountNumber.setErrors(null);
          }
        });
      } 
    } else {
      beneAccountNumber.setErrors(null);
      this.form.addFCCValidators(FccGlobalConstant.BENE_ACCOUNT_DETAILS, Validators.required, 0);
    }
    beneAccountNumber.updateValueAndValidity();
    this.form.updateValueAndValidity();
  }

  onBlurBeneAccountDetails() {
    this.onClickBeneAccountDetails();
  }

  onFocusBeneAccountDetails() {
    this.onClickBeneAccountDetails();
  }

  onKeyupBeneAccountDetails() {
    this.onClickBeneAccountDetails();
  }

  onClickBeneId() {
    const beneId = this.form.get('beneId');
    let validbeneId = false;
    const regex = new RegExp(FccGlobalConstant.BENE_ID_REGEX);
    if (this.commonService.isnonEMptyString(beneId.value)) {
      if (!regex.test(beneId.value)) {
        const beneIdRegexError = { invalidBeneId: true };
        this.form.addFCCValidators('beneId', Validators.compose([() => beneIdRegexError]), 0);
        beneId.setErrors(beneIdRegexError);
        beneId.markAsDirty();
        beneId.markAsTouched();
      } else {
        beneId.setErrors(null);
        beneId.clearValidators();
        validbeneId = true;
      }

      if (validbeneId) {
        this.commonService.getDuplicateBeneID(beneId.value).subscribe(response => {
          if (!response) {
            const beneIdValidationError = { duplicateBeneId: true };
            this.form.addFCCValidators('beneId', Validators.compose([() => beneIdValidationError]), 0);
            beneId.setErrors(beneIdValidationError);
            beneId.markAsDirty();
            beneId.markAsTouched();
          } else {
            beneId.setErrors(null);
            beneId.clearValidators();
          }
        });
      }
      beneId.updateValueAndValidity();
    } else {
        beneId.setErrors(null);
        beneId.clearValidators();
    }
    this.form.updateValueAndValidity();
  }

  onKeyupBeneId() {
    this.onClickBeneId();
  }

  onBlurBeneId() {
    this.onClickBeneId();
  }

  onFocusBeneId() {
    this.onClickBeneId();
  }

  onClickBenePostalCode() {
    const beneCountry = this.form.get('beneCountry');
    if (!this.commonService.isnonEMptyString(beneCountry.value)
        && this.commonService.isnonEMptyString(this.form.get('benePostalCode').value)) {
      const validationError = { required: true };
      this.form.addFCCValidators('beneCountry', Validators.compose([() => validationError]), 0);
      beneCountry.setErrors({ required: true });
      beneCountry.markAsDirty();
      beneCountry.markAsTouched();
    } else {
      beneCountry.setErrors(null);
      beneCountry.clearValidators();
      beneCountry.updateValueAndValidity();
    }
  }

  onFocusBeneCountry() {
    this.onClickBenePostalCode();
  }

  onFocusBenePostalCode() {
    this.onClickBenePostalCode();
  }

  onKeyupBenePostalCode() {
    this.onClickBenePostalCode();
  }

  onBlurBenePostalCode() {
    this.onClickBenePostalCode();
  }


  onClickBeneficiaryThresholdAmount() {
    if (this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.BENE_THRESHOLD_AMT).value)){
      this.OnClickAmountFieldHandler(FccGlobalConstant.BENE_THRESHOLD_AMT);
    }
  }

  onChangeBeneficiaryThresholdCurCode() {
    this.form.get('beneficiaryThresholdAmount').setValue(null);
  }

  onFocusBeneficiaryThresholdAmount() {
    this.onClickBeneficiaryThresholdAmount();
  }

  onKeyupBeneAddress1() {
    const beneAddressFields = ['beneAddress2','beneAddress3','beneAddress4','beneAddress5'];
    let addrFieldEmpty = true;
    const beneAddress1 = this.form.get(FccGlobalConstant.BENE_ADDR_1).value;
    // if addr1 is empty and either of the other 2 are nonempty, throw error, else reset error
    
    beneAddressFields.forEach(field => {
      if (this.commonService.isnonEMptyString(this.form.get(field).value)) {
        addrFieldEmpty = false;
      }
    });

    if (!this.commonService.isnonEMptyString(beneAddress1)
      && (!addrFieldEmpty)) {

        this.form.get(FccGlobalConstant.BENE_ADDR_1).setErrors({ required: true });
        const validationError = { required: true };
        this.form.addFCCValidators(FccGlobalConstant.BENE_ADDR_1, Validators.compose([() => validationError]), 0);

    } else {

      this.form.get(FccGlobalConstant.BENE_ADDR_1).setErrors(null);
      this.form.get(FccGlobalConstant.BENE_ADDR_1).clearValidators();
      this.form.get(FccGlobalConstant.BENE_ADDR_1).updateValueAndValidity();

      const regex = new RegExp(this.form.get(FccGlobalConstant.BENE_ADDR_1)[this.params]['regexPattern']);
      if (!regex.test(beneAddress1)) {
        const validationError = { invalidBeneAddress: true };
        this.form.get(FccGlobalConstant.BENE_ADDR_1).setErrors(validationError);
        this.form.addFCCValidators(FccGlobalConstant.BENE_ADDR_1, Validators.compose([() => validationError]), 0);
      }
    }
    this.form.updateValueAndValidity();
  }

  //Mailing Address 2
  onClickBeneAddress2() {
    this.onKeyupBeneAddress1();
  }

  onFocuskBeneAddress2() {
    this.onKeyupBeneAddress1();
  }

  onBlurkBeneAddress2() {
    this.onKeyupBeneAddress1();
  }

  onKeyupBeneAddress2() {
    this.onKeyupBeneAddress1();
  }

  //Mailing Address 4
  onClickBeneAddress3() {
    this.onKeyupBeneAddress1();
  }

  onBlurBeneAddress3() {
    this.onKeyupBeneAddress1();
  }

  onKeyupBeneAddress3() {
    this.onKeyupBeneAddress1();
  }

  onFocusBeneAddress3() {
    this.onKeyupBeneAddress1();
  }

  //Mailing Address 4
  onClickBeneAddress4() {
    this.onKeyupBeneAddress1();
  }

  onBlurBeneAddress4() {
    this.onKeyupBeneAddress1();
  }

  onKeyupBeneAddress4() {
    this.onKeyupBeneAddress1();
  }

  onFocusBeneAddress4() {
    this.onKeyupBeneAddress1();
  }

  //Mailing Address 5
  onClickBeneAddress5() {
    this.onKeyupBeneAddress1();
  }

  onBlurBeneAddress5() {
    this.onKeyupBeneAddress1();
  }

  onKeyupBeneAddress5() {
    this.onKeyupBeneAddress1();
  }

  onFocusBeneAddress5() {
    this.onKeyupBeneAddress1();
  }

  onClickBeneEmail1() {
    const beneEmail1 = this.form.get('beneEmail1');
    if (this.commonService.isnonEMptyString(beneEmail1.value)) {
      this.adminService.handleDuplicateEmails(beneEmail1, this.form);
      this.adminService.validateEmailCount(beneEmail1, this.form);
      this.adminService.validateEmailRegex(beneEmail1, this.form, this.beneEmailValidationRegex);

      beneEmail1.updateValueAndValidity();
    } else {
      beneEmail1.setErrors(null);
      beneEmail1.clearValidators();
      beneEmail1.reset();
      beneEmail1.updateValueAndValidity();
    }
    this.form.updateValueAndValidity();
  }

  onKeyupBeneEmail1() {
    this.onClickBeneEmail1();
  }

  onBlurBeneEmail1() {
    this.onClickBeneEmail1();
  }

  onFocusBeneEmail1() {
    this.onClickBeneEmail1();
  }

  onClickBeneEmail2() {
    const beneEmail2 = this.form.get('beneEmail2');
    if (this.commonService.isnonEMptyString(beneEmail2.value)) {
      this.adminService.handleDuplicateEmails(beneEmail2, this.form);
      this.adminService.validateEmailCount(beneEmail2, this.form);
      this.adminService.validateEmailRegex(beneEmail2, this.form, this.beneEmailValidationRegex);

      beneEmail2.updateValueAndValidity();
    } else {
      beneEmail2.setErrors(null);
      beneEmail2.clearValidators();
      beneEmail2.reset();
      beneEmail2.updateValueAndValidity();
    }
    this.form.updateValueAndValidity();
  }

  onKeyupBeneEmail2() {
    this.onClickBeneEmail2();
  }

  onBlurBeneEmail2() {
    this.onClickBeneEmail2();
  }

  onFocusBeneEmail2() {
    this.onClickBeneEmail2();
  }

  onBlurBeneficiaryThresholdAmount() {
    let currCode = null;
    let amount = null;
    const thresholdAmount = this.form.get(FccGlobalConstant.BENE_THRESHOLD_AMT);
    const thresholdCurrCode = this.form.get(FccGlobalConstant.BENE_THRESHOLD_CURRCODE);
    if(!this.commonService.isnonEMptyString(thresholdAmount?.value)){
      this.form.get(FccGlobalConstant.BENE_THRESHOLD_AMT).reset();
      this.form.get(FccGlobalConstant.BENE_THRESHOLD_CURRCODE).setErrors(null);
      this.form.updateValueAndValidity();
      return;
    }
    if(this.commonService.isnonEMptyString(this.form.get(FccGlobalConstant.BENE_THRESHOLD_CURRCODE).value?.label)){
      currCode = this.form.get(FccGlobalConstant.BENE_THRESHOLD_CURRCODE).value.label;
    }
    if(this.commonService.isnonEMptyString(thresholdAmount?.value) && 
    !this.commonService.isnonEMptyString(currCode)){
      const currCodeError = { required: true };
      this.form.addFCCValidators(FccGlobalConstant.BENE_THRESHOLD_CURRCODE, Validators.compose([() => currCodeError]), 0);
      thresholdCurrCode.setErrors(currCodeError);
      thresholdCurrCode.markAsTouched();
    }
    if(this.commonService.isnonEMptyString(thresholdAmount?.value)){
      amount = thresholdAmount.value;
      amount = this.commonService.removeAmountFormatting(amount);
    } else {
      thresholdAmount.setErrors({ required: true });
      thresholdAmount.markAsDirty();
      thresholdAmount.markAsTouched();
    }
    
    if(this.nonNumericCurrencyValidator && currCode) {
      if (localStorage.getItem(FccGlobalConstant.LANGUAGE) !== FccGlobalConstant.LANGUAGE_FR) {
        if(!this.commonService.isValidAmountValue(this.form, FccGlobalConstant.BENE_THRESHOLD_AMT, 
          thresholdAmount.value, currCode, this.currencyDecimalplacesZero, 
          this.currencyDecimalplacesThree)){
          return;
        }
      }
      if (this.commonService.isnonEMptyString(currCode)) {
        let valueupdated = this.commonService.replaceCurrency(amount);
        valueupdated = this.currencyConverterPipe.transform(valueupdated.toString(), currCode);
        thresholdAmount.setValue(valueupdated);
        this.form.updateValueAndValidity();
      } else {
        thresholdAmount.setValidators(emptyCurrency);
      }
      thresholdAmount.setValidators([Validators.pattern(this.commonService.getRegexBasedOnlanguage())]);
    }

    if(this.commonService.isnonEMptyString(thresholdAmount.value)){
      amount = thresholdAmount.value;
      amount = amount.replace(/,/g,'');
      amount = parseInt(amount).toString();
    }

    this.cashFtService.onBlurAmt(this.form,FccGlobalConstant.BENE_THRESHOLD_AMT);
    this.setAmountLengthValidator(FccGlobalConstant.BENE_THRESHOLD_AMT);
    this.OnClickAmountFieldHandler(FccGlobalConstant.BENE_THRESHOLD_AMT);
    this.form.addFCCValidators(FccGlobalConstant.BENE_THRESHOLD_AMT,
      Validators.compose([Validators.required, Validators.pattern(this.commonService.getRegexBasedOnlanguage())]), 0);
      this.form.get(FccGlobalConstant.BENE_THRESHOLD_AMT).updateValueAndValidity();
  }

  onClickBeneLeiCode() {
    this.adminService.validateLEICode(this.form, this.LEIValidationRegex);
  }

  onKeyupBeneLeiCode() {
    this.onClickBeneLeiCode();
  }

  onClickBeneFax() {
    this.adminService.validateContact(this.form, 'beneFax');
  }

  onKeyupBeneFax() {
    this.onClickBeneFax();
  }
  
  onClickBenePhone() {
    this.adminService.validateContact(this.form, 'benePhone');
  }

  onKeyupBenePhone() {
    this.onClickBenePhone();
  }

  ngOnDestroy() {
    this.structuredAddressService.enableStructuredAddress = null;
    if (this.mode === FccGlobalConstant.DRAFT_OPTION) {
      this.adminService.accountId = null;
    }
    if (this.form && this.form.get('beneBankBranchCodeLookUpIcon')) {
      this.form.get('beneBankBranchCodeLookUpIcon')[this.params][FccGlobalConstant.RENDERED] = false;
    }
  }
}
