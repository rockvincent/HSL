import { Component, OnInit } from '@angular/core';
import { Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { DynamicDialogRef } from 'primeng';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { CounterpartyRequest } from '../../../../../common/model/counterpartyRequest';
import { CounterpartyDetailsList } from '../../../../../../app/common/model/counterpartyDetailsList';
import { FccGlobalConfiguration } from '../../../../../common/core/fcc-global-configuration';
import { FccGlobalConstantService } from '../../../../../common/core/fcc-global-constant.service';
import { ResolverService } from '../../../../../common/services/resolver.service';
import { SearchLayoutService } from '../../../../../common/services/search-layout.service';
import { LcConstant } from '../../../lc/common/model/constant';
import { ProductStateService } from '../../../lc/common/services/product-state.service';
import { CurrencyConverterPipe } from '../../../lc/initiation/pipes/currency-converter.pipe';
import { CustomCommasInCurrenciesPipe } from '../../../lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { FilelistService } from '../../../lc/initiation/services/filelist.service';
import { FormControlService } from '../../../lc/initiation/services/form-control.service';
import { UtilityService } from '../../../lc/initiation/services/utility.service';
import {
  amountCanNotBeZero,
  assignmentAmtGreaterThanAvailableAmt,
} from '../../../lc/initiation/validator/ValidateAmt';
import { ElProductComponent } from '../../el-product/el-product.component';
import { FCCFormGroup } from './../../../.../../../../base/model/fcc-control.model';
import { FccBusinessConstantsService } from './../../../../../common/core/fcc-business-constants.service';
import { FccGlobalConstant } from './../../../../../common/core/fcc-global-constants';
import { CommonService } from './../../../../../common/services/common.service';
import { EventEmitterService } from './../../../../../common/services/event-emitter-service';
import { FormModelService } from './../../../../../common/services/form-model.service';
import { PhrasesService } from './../../../../../common/services/phrases.service';
import { CorporateCommonService } from './../../../../../corporate/common/services/common.service';
import { LeftSectionService } from './../../../../../corporate/common/services/leftSection.service';
import { ElProductService } from '../../services/el-product.service';
import { HOST_COMPONENT } from './../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { StructuredAddressService } from './../../../../../corporate/common/services/structured-address.service';
import { CountryList } from './../../../../../common/model/countryList';
import { FccConstants } from './../../../../../common/core/fcc-constants';
import { CodeDataService } from './../../../../../common/services/code-data.service';

@Component({
  selector: 'app-assignment-conditions',
  templateUrl: './assignment-conditions.component.html',
  styleUrls: ['./assignment-conditions.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: AssignmentConditionsComponent }]
})
export class AssignmentConditionsComponent extends ElProductComponent implements OnInit {

  form: FCCFormGroup;
  lcConstant = new LcConstant();
  module = `${this.translateService.instant(FccGlobalConstant.ASSIGNMENT_CONDITIONS)}`;
  params = this.lcConstant.params;
  rendered = this.lcConstant.rendered;
  readonly = this.lcConstant.readonly;
  maxlength = this.lcConstant.maximumlength;
  enteredCharCount = this.lcConstant.enteredCharCounts;
  option: any;
  items: MenuItem[];
  swiftXCharRegex: string;
  swiftZCharRegex: string;
  swiftMode = false;
  screenMode;
  configuredKeysList = 'SWIFT_VALIDATION_REGEX,SWIFT_VALIDATION_REGEX_ZCHAR';
  keysNotFoundList: any[] = [];
  validatorPattern = FccGlobalConstant.AMOUNT_VALIDATION;
  productCode: any;
  responseStatusCode = 200;
  counterpartyDetailsList: CounterpartyDetailsList;
  beneficiaries = [];
  lcAmount;
  availableAmt;
  masterAvailableAmt;
  currency;
  assignmentAmount;
  allowedDecimals = -1;
  assignmentAmountField = 'assignmentAmount';
  utilizedAmount;
  setAssignmentAmtNull: boolean;
  mode;
  addressRegex: any;
  nameLength: any;
  nameRegex: any;
  swifCodeRegex: any;
  address1TradeLength;
  address2TradeLength;
  domTradeLength;
  address4TradeLength;
  beneAbbvNameRegex;
  transmissionMode: any;
  flagDecimalPlaces;
  beneEditToggleVisible = false;
  syBeneAdd: any;
  benePreviousValue: any;
  abbvNameList = [];
  entityAddressType: any;
  saveTogglePreviousValue: any;
  beneAbbvPreviousValue: any;
  entityNameList = [];
  assineeName: any;
  isStructuredAddressEnabled: boolean;
  tnxTypeCode: any;
  countryLabel = 'country';
  country = [];
  countryList: CountryList;
  isLEIEnabled;
  LEIValidationRegex;
  isApplicableRulesMandatory: any;
  enquiryRegex: any;

  customerInstructions = 'customerInstructions';
  paramDataList: any[] = [];
  customerInstnsLen : any;
  element = 'customerInstructionText';
  customerInstnsRowCount : number;
  maxLength = FccGlobalConstant.MAXLENGTH;
  cols = FccGlobalConstant.MAX_COL_COUNT;
  allowedCharCount = FccGlobalConstant.ALLOWED_CHAR_COUNT;
  maxRowCount = FccGlobalConstant.MAX_ROW_COUNT;
  customerInstnsColumnCount : number;
  rows = this.lcConstant.rows;
  subProductCode: any;
  codeID: any;
  eventDataArray: any;

  constructor(protected commonService: CommonService, protected leftSectionService: LeftSectionService,
              protected router: Router, protected translateService: TranslateService, protected formModelService: FormModelService,
              protected formControlService: FormControlService, protected utilityService: UtilityService,
              protected fccGlobalConfiguration: FccGlobalConfiguration, protected stateService: ProductStateService,
              protected eventEmitterService: EventEmitterService, protected corporateCommonService: CorporateCommonService,
              protected fccGlobalConstantService: FccGlobalConstantService, protected confirmationService: ConfirmationService,
              protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe, protected phrasesService: PhrasesService,
              protected searchLayoutService: SearchLayoutService, protected resolverService: ResolverService,
              protected fileList: FilelistService, protected dialogRef: DynamicDialogRef,
              protected currencyConverterPipe: CurrencyConverterPipe, protected elProductService: ElProductService,
              protected structuredAddressService: StructuredAddressService,
              protected codeDataService: CodeDataService) {
                super(eventEmitterService, stateService, commonService, translateService, confirmationService,
                      customCommasInCurrenciesPipe, searchLayoutService, utilityService, resolverService, fileList,
                      dialogRef, currencyConverterPipe, elProductService);
  }

  ngOnInit(): void {
    this.productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
    this.mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    this.operation = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPERATION);
    this.tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
    this.option = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION);

    // this.transmissionMode = this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('transmissionMode').value;
    this.initializeFormGroup();
    //this.checkBeneSaveAllowed();
    this.getBeneficiaries();
    this.keysNotFoundList = this.fccGlobalConfiguration.configurationValuesCheck(this.configuredKeysList);
    if (this.keysNotFoundList.length !== 0) {
      this.commonService.getConfiguredValues(this.keysNotFoundList.toString()).subscribe(response => {
        if (response.response && response.response === 'REST_API_SUCCESS') {
          this.fccGlobalConfiguration.addConfigurationValues(response, this.keysNotFoundList);
        }
      });
    }
    this.updateValues();
    this.lcAmount = this.stateService.getValue(FccGlobalConstant.ASSIGNMENT_CONDITIONS, 'lcAmount', false);
    this.availableAmt = this.stateService.getValue(FccGlobalConstant.ASSIGNMENT_CONDITIONS, 'availableAmount', false);
    this.masterAvailableAmt = this.stateService.getValue(FccGlobalConstant.ASSIGNMENT_CONDITIONS, 'masterAvailableAmt', false);
    this.currency = this.stateService.getValue(FccGlobalConstant.ASSIGNMENT_CONDITIONS, 'currency', false);
    this.lcAmount = this.commonService.replaceCurrency(this.lcAmount);
    this.availableAmt = this.commonService.replaceCurrency(this.availableAmt);
    if (this.commonService.isNonEmptyValue(this.form.get('utilizedAmount').value) &&
     this.commonService.isNonEmptyValue(this.currency)) {
      this.utilizedAmount = this.commonService.replaceCurrency(this.form.get('utilizedAmount').value);
      this.utilizedAmount = this.currencyConverterPipe.transform(this.utilizedAmount.toString(), this.currency);
    }
    if (this.utilizedAmount === '') {
      this.utilizedAmount = FccGlobalConstant.ZERO_STRING;
    }
    const orgAmountValue = this.currencyConverterPipe.transform(this.lcAmount, this.currency);
    this.form.get('amount').setValue(this.currency.concat(' ').concat(orgAmountValue));
    this.form.addFCCValidators(this.assignmentAmountField,
      Validators.compose([Validators.required, Validators.pattern(this.validatorPattern)]), 0);
    this.form.get('currency')[this.params][this.rendered] = true;
    this.form.get(this.assignmentAmountField)[this.params][this.rendered] = true;
    this.setAssignmentAmtNull = false;
    this.form.addFCCValidators(this.assignmentAmountField,
      Validators.compose([Validators.required, Validators.pattern(this.validatorPattern)]), 0);
    this.populateAmountFields();
    this.updateAssigneeEntityValue();
    this.updateNarrativeCount();
    if (this.form.get('assigneeEntity').value !== undefined && this.form.get('assigneeEntity').value !== FccGlobalConstant.EMPTY_STRING) {
      this.benePreviousValue = this.form.get('assigneeEntity').value;
      this.assineeName = this.form.get('assigneeEntity').value;
      if (this.assineeName && this.assineeName !== null &&
        this.assineeName.value && this.assineeName.value !== null) {
        this.form.get(FccGlobalConstant.ASSIGNEE_NAME).setValue(this.assineeName.value);
      } else {
        this.form.get(FccGlobalConstant.ASSIGNEE_NAME).setValue(this.assineeName);
      }

      this.form.get('assigneeName').updateValueAndValidity();
    }
    this.form.get('assigneeName')[this.params][this.rendered] = false;
    this.form.get('assigneeName')[this.params][FccGlobalConstant.VIEW_DISPLAY] = false;
    this.commonService.patchFieldParameters(this.form.get('assigneeName'), { previewScreen: false });
    if (this.form.get(FccGlobalConstant.SAVE_BENEFICIARY) && this.form.get(FccGlobalConstant.SAVE_BENEFICIARY).value) {
      this.saveTogglePreviousValue = this.form.get(FccGlobalConstant.SAVE_BENEFICIARY).value;
    }
    if (this.form.get(FccGlobalConstant.BENE_ABBV_NAME) &&
    this.commonService.isNonEmptyValue(this.form.get(FccGlobalConstant.BENE_ABBV_NAME).value) &&
    this.form.get(FccGlobalConstant.BENE_ABBV_NAME).value !== FccGlobalConstant.EMPTY_STRING) {
     this.beneAbbvPreviousValue = this.form.get(FccGlobalConstant.BENE_ABBV_NAME).value;
    }

    if (this.commonService.isEmptyValue(this.form.get('assigneeEntity').value)) {
      this.form.get('assigneeEntity').setErrors(null);
      this.form.updateValueAndValidity();
    }

        //  this.form.markAllAsTouched();
        //  this.form.updateValueAndValidity();

          this.form.get('assigneeEntity').clearValidators();
          this.form.get('assigneeEntity').updateValueAndValidity();
          this.form.get('assigneeFirstAddress').clearValidators();
          this.form.get('assigneeFirstAddress').updateValueAndValidity();
          this.onBlurCustomerInstructionText();
    this.form.get('applicableRulesOptions')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = this.isApplicableRulesMandatory;
    this.onClickApplicableRulesOptions();
    if (!this.isApplicableRulesMandatory){
      this.form.get('applicableRulesOptions').setErrors(null);
      this.form.get('applicableRulesOptions').clearValidators();
    }
    this.form.get('applicableRulesOptions').updateValueAndValidity();



        const defaultParamModeOfTransmission = FccConstants.DEFAULT_CRITERIA;
          this.commonService.getParameterConfiguredValues(FccGlobalConstant.PRODUCT_EL,
          FccGlobalConstant.PARAMETER_P940,).subscribe(responseData => {
          if (responseData) {
          this.paramDataList = responseData.paramDataList;
          this.parameterList(defaultParamModeOfTransmission);
          }
          });
          if (this.mode === FccGlobalConstant.DRAFT_OPTION) {
          this.commonService.validateTextAreaCount(this.form,'customerInstructionText');
          }
  }


  parameterList(defaultParamModeOfTransmission: string) {
    if(defaultParamModeOfTransmission === FccGlobalConstant.TRANS_MODE_SWIFT){
      this.customerInstnsRowCount = FccGlobalConstant.LENGTH_35;
      this.customerInstnsColumnCount = FccGlobalConstant.LENGTH_50;
    }else{
      this.customerInstnsRowCount = FccGlobalConstant.LENGTH_149;
      this.customerInstnsColumnCount = FccGlobalConstant.LENGTH_65;
    }
    this.customerInstnsLen = Number(this.customerInstnsRowCount * this.customerInstnsColumnCount);
    if (this.paramDataList !== null) {
      this.paramDataList.forEach(element => {
        if (element.data_2 === this.lcConstant.customerInstn && element.key_3 === defaultParamModeOfTransmission) {
          if(element.data_1 && FccConstants.DEFAULT_CRITERIA !== element.data_1){
            this.customerInstnsColumnCount = Number(element.data_1);
          }
          if(element.data_3 && FccConstants.DEFAULT_CRITERIA !== element.data_3){
            this.customerInstnsRowCount = Number(element.data_3);
          }
          if((element.data_3 && FccConstants.DEFAULT_CRITERIA !== element.data_3) &&
          (element.data_1 && FccConstants.DEFAULT_CRITERIA !== element.data_1)) {
            this.customerInstnsLen = Number(this.customerInstnsRowCount * this.customerInstnsColumnCount);
          }
          else {
          if(element.data_4 && FccConstants.DEFAULT_CRITERIA !== element.data_4){
            this.customerInstnsLen = Number(element.data_4);
          }
        }
        }
      });
    }
    //const maxAllowedLength = (Number(this.customerInstnsLen) + Number(this.customerInstnsRowCount - 1));
    this.form.get(this.element)[this.params][this.rows] = this.customerInstnsRowCount;
    this.form.get(this.element)[this.params][this.cols] = this.customerInstnsColumnCount;
    //this.form.get(this.element)[this.params][this.maxLength] = maxAllowedLength;
    this.form.get(this.element)[this.params][this.allowedCharCount] = this.customerInstnsLen;
    // this.form.get(this.element)[this.params][this.maxRowCount] = this.customerInstnsRowCount;
    this.form.get(this.element).updateValueAndValidity();
  }

  onBlurCustomerInstructionText() {
    this.updateNarrativeCount();
    this.commonService.validateCustomerInstructionTextAreaCount(this.form);
  }

  onKeyupCustomerInstructionText() {
    this.onBlurCustomerInstructionText();
  }


  updateNarrativeCount() {
    if (this.form.get('customerInstructionText').value) {
      const count = this.commonService.counterOfPopulatedData(this.form.get('customerInstructionText').value);
      this.form.get('customerInstructionText')[this.params][this.enteredCharCount] = count;
    }
  }

  initializeFormGroup() {
    const sectionName = FccGlobalConstant.ASSIGNMENT_CONDITIONS;
    this.form = this.stateService.getSectionData(sectionName);
    this.getCountryDetail();
    this.patchFieldParameters(this.form.get('assigneecountry'), { options: this.country });
    this.setAmountLengthValidator(this.assignmentAmountField);
    if(!this.isStructuredAddressEnabled && this.form.get('assigneecountry')) {
      this.form.get('assigneecountry')[this.params][this.rendered] = false;
    }
  }

  onClickApplicableRulesOptions() {
    const applicableRule = this.form.get(FccGlobalConstant.APPLICABLE_RULES_OPTIONS).value;
    if (applicableRule && applicableRule.toString() === FccBusinessConstantsService.OTHER_99) {
      this.form.get(FccGlobalConstant.OTHER_APPLICABLE_RULES)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
      this.form.get(FccGlobalConstant.OTHER_APPLICABLE_RULES).clearValidators();
      this.form.addFCCValidators(FccGlobalConstant.OTHER_APPLICABLE_RULES,
        Validators.compose([Validators.maxLength(FccGlobalConstant.LENGTH_35)
      ]), 1);
      this.form.get(FccGlobalConstant.APPLICABLE_RULES_OPTIONS)[this.params][FccGlobalConstant.PREVIEW_SCREEN] = false;
      this.setMandatoryField(this.form, FccGlobalConstant.OTHER_APPLICABLE_RULES, true);
      this.form.get(FccGlobalConstant.OTHER_APPLICABLE_RULES).updateValueAndValidity();
    } else {
      this.form.get(FccGlobalConstant.APPLICABLE_RULES_OPTIONS)[this.params][FccGlobalConstant.PREVIEW_SCREEN] = true;
      this.form.get(FccGlobalConstant.OTHER_APPLICABLE_RULES)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.setMandatoryField(this.form, FccGlobalConstant.OTHER_APPLICABLE_RULES, false);
      this.form.get(FccGlobalConstant.OTHER_APPLICABLE_RULES).setValue(null);
      this.form.get(FccGlobalConstant.OTHER_APPLICABLE_RULES).updateValueAndValidity();
    }
    if (this.transmissionMode === FccBusinessConstantsService.SWIFT ||
      (this.form.controls.transmissionMode && this.form.controls.transmissionMode.value[0] &&
        this.form.controls.transmissionMode.value[0].value === FccBusinessConstantsService.SWIFT) ||
        (this.form.controls.transmissionMode && this.form.controls.transmissionMode.value === FccBusinessConstantsService.SWIFT)) {
      this.form.addFCCValidators(FccGlobalConstant.OTHER_APPLICABLE_RULES, Validators.pattern(this.enquiryRegex), 0);
      this.form.get('otherApplicableRules').updateValueAndValidity();
    }
    this.handleApplicableRules();
    this.handleLCApplicableRulesOptions();
  }

  handleApplicableRules() {
    if (this.isApplicableRulesMandatory === true) {
      this.setMandatoryFields(this.form, [FccGlobalConstant.APPLICABLE_RULES_OPTIONS], true);
    } else {
      this.setMandatoryFields(this.form, [FccGlobalConstant.APPLICABLE_RULES_OPTIONS], false);
      this.form.get(FccGlobalConstant.APPLICABLE_RULES_OPTIONS).setErrors(null);
      this.form.get(FccGlobalConstant.APPLICABLE_RULES_OPTIONS).clearValidators();
    }
    this.form.updateValueAndValidity();
  }

  handleLCApplicableRulesOptions() {
    const elementId = FccGlobalConstant.APPLICABLE_RULES_OPTIONS;
    this.productCode = FccGlobalConstant.PRODUCT_EL;
    this.subProductCode = FccGlobalConstant.SUBPRODUCT_DEFAULT;
    const elementValue = this.form.get(FccGlobalConstant.APPLICABLE_RULES_OPTIONS)[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS];
    this.mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    if (this.form.get(FccGlobalConstant.APPLICABLE_RULES_OPTIONS)[FccGlobalConstant.PARAMS][FccGlobalConstant.CODE_ID] !== null &&
        this.form.get(FccGlobalConstant.APPLICABLE_RULES_OPTIONS)[FccGlobalConstant.PARAMS][FccGlobalConstant.CODE_ID] !== '' &&
        this.form.get(FccGlobalConstant.APPLICABLE_RULES_OPTIONS)[FccGlobalConstant.PARAMS][FccGlobalConstant.CODE_ID] !== undefined) {
      this.codeID = this.form.get(FccGlobalConstant.APPLICABLE_RULES_OPTIONS)[FccGlobalConstant.PARAMS][FccGlobalConstant.CODE_ID];
    }
    if (elementValue !== undefined && elementValue.length === 0) {
      if(this.isApplicableRulesMandatory === true) {
      this.eventDataArray = this.codeDataService.getCodeData(this.codeID, this.productCode, '', this.form, elementId);
      } else {
        this.eventDataArray = this.codeDataService.getCodeDataWithEmptyVal(this.codeID, this.productCode,
        this.subProductCode, this.form, elementId);
      }
      this.patchFieldParameters(this.form.get(elementId), { options: this.eventDataArray });
    }
    if (elementValue !== undefined && elementValue.length !== 0) {
      elementValue.forEach((value, index) => {
        if (value.value === '*') {
          elementValue.splice(index, 1);
        }
      });
      this.patchFieldParameters(this.form.get(elementId), { options: elementValue });
      this.form.updateValueAndValidity();
    }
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
    if (this.form.get('assigneecountry') && this.form.get('assigneecountry').value) {
      const assigneecountry = this.productStateService.getTabValue(this.form.get('assigneecountry'));
      const assigneecountryLabel = this.country.filter( task => task.value.label === assigneecountry);
      const assigneecountryName = this.country.filter( task => task.value.name === assigneecountry);
      if (assigneecountryLabel !== undefined && assigneecountryLabel !== null && assigneecountryLabel.length > 0) {
        this.form.get('assigneecountry').setValue(assigneecountryLabel[0].value);
      } else if (assigneecountryName !== undefined && assigneecountryName !== null && assigneecountryName.length > 0) {
        this.form.get('assigneecountry').setValue(assigneecountryName[0].value);
      }
  }
}

  onClickFullAssignment() {
    const toggleValue = this.form.get('fullAssignment').value;
    const availableAmt = this.masterAvailableAmt - this.commonService.replaceCurrency(this.utilizedAmount);
    const availableAmount = this.currencyConverterPipe.transform(availableAmt.toString(), this.currency);
    this.form.get('availableAmount').setValue(this.currency.concat(' ').concat(availableAmount));
    if (toggleValue === FccBusinessConstantsService.NO) {
      this.form.get(this.assignmentAmountField).setValue('');
      this.form.get(this.assignmentAmountField)[this.params][this.readonly] = false;
      this.form.controls[this.assignmentAmountField].enable();
    } else {
      this.form.get(this.assignmentAmountField).setValue(availableAmount);
      this.form.get(this.assignmentAmountField)[this.params][this.readonly] = true;
      this.form.controls[this.assignmentAmountField].disable();
      this.form.get(this.assignmentAmountField).setErrors(null);
      this.form.get(this.assignmentAmountField).clearValidators();
    }
    this.assignmentAmountValidation();
    this.form.get(this.assignmentAmountField).updateValueAndValidity();
  }

  /*validation on change of amount field*/
  onBlurAssignmentAmount() {
    this.setAmountLengthValidator(this.assignmentAmountField);
    let isValid = true;
    this.form.get(this.assignmentAmountField).clearValidators();
    let assignmentAmt = this.form.get(this.assignmentAmountField).value;
    this.allowedDecimals = FccGlobalConstant.LENGTH_0;
    if (assignmentAmt !== '' && this.commonService.isNonEmptyValue(assignmentAmt)) {
      isValid = this.commonService.checkNegativeAmount(this.form, assignmentAmt, this.assignmentAmountField);
      isValid = this.commonService.checkRegexAmount(this.form, assignmentAmt, this.assignmentAmountField);
      if (isValid) {
        assignmentAmt = this.commonService.replaceCurrency(assignmentAmt);
        assignmentAmt = this.currencyConverterPipe.transform(assignmentAmt.toString(), this.currency);
        this.form.get(this.assignmentAmountField).setValue(assignmentAmt);
      }
    }
    this.assignmentAmountValidation();
  }

  onClickAssignmentAmount() {
    this.OnClickAmountFieldHandler(this.assignmentAmountField);
  }

  OnClickAmountFieldHandler(controlName: string) {
    if (this.getAmountOriginalValue(controlName)) {
      this.form.get(controlName).setValue(this.setAmountOriginalValue(controlName));
      this.form.get(controlName).updateValueAndValidity();
      this.form.updateValueAndValidity();
    }
  }

  setAmountOriginalValue(controlName: string) {
    if (this.form.get(controlName)) {
      this.form.get(controlName)[this.params][this.ORIGINAL_VALUE] = this.commonService.replaceCurrency(this.form.get(controlName).value);
    }
  }

  getAmountOriginalValue(controlName: string): string{
    return this.form.get(controlName)[this.params][this.ORIGINAL_VALUE];
  }
  updateValues() {
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.nameRegex = response.BeneficiaryNameRegex;
        this.addressRegex = response.BeneficiaryAddressRegex;
        this.nameLength = response.BeneficiaryNameLength;
        this.swifCodeRegex = response.bigSwiftCode;
        this.address1TradeLength = response.address1TradeLength;
        this.address2TradeLength = response.address2TradeLength;
        this.domTradeLength = response.domTradeLength;
        this.isApplicableRulesMandatory = response.isApplicableRulesMandatory;
        this.enquiryRegex = response.swiftXCharacterSet;
        this.address4TradeLength = response.address4TradeLength;
        this.beneAbbvNameRegex = response.BeneficiaryAbbvNameRegex;
        this.isStructuredAddressEnabled = response.enableStructuredAddress;
        this.isLEIEnabled = response.enableLei;
        this.LEIValidationRegex = response.LEIValidationRegex;
        this.form.get('assigneeFirstAddress')[this.params][this.maxlength] = this.address1TradeLength;
        this.form.get('assigneeSecondAddress')[this.params][this.maxlength] = this.address2TradeLength;
        this.form.get('assigneeThirdAddress')[this.params][this.maxlength] = this.domTradeLength;
        this.form.get('assigneeFourthAddress')[this.params][this.maxlength] = this.address4TradeLength;
        // if (this.transmissionMode === FccBusinessConstantsService.SWIFT) {
        //   this.form.addFCCValidators('assigneeFirstAddress', Validators.pattern(this.addressRegex), 0);
        //   this.form.addFCCValidators('assigneeSecondAddress', Validators.pattern(this.addressRegex), 0);
        //   this.form.addFCCValidators('assigneeThirdAddress', Validators.pattern(this.addressRegex), 0);
        //   this.swiftZCharRegex = FccGlobalConfiguration.configurationValues.get('SWIFT_VALIDATION_REGEX_ZCHAR');
        //   this.form.addFCCValidators('customerInstructions', Validators.pattern(this.swiftZCharRegex), 0);
        //   this.form.addFCCValidators('assigneeName', Validators.pattern(this.nameRegex), 0);
        // }
        this.form.get('assigneeFirstAddress').updateValueAndValidity();
        this.form.get('assigneeSecondAddress').updateValueAndValidity();
        this.form.get('assigneeThirdAddress').updateValueAndValidity();
        this.form.get('customerInstructionText').clearValidators();
        this.form.get('customerInstructionText').markAsDirty();
        this.form.get('customerInstructionText').markAsTouched();
        this.form.get('customerInstructionText').updateValueAndValidity();
        this.form.addFCCValidators('assigneeName', Validators.compose([Validators.maxLength(this.nameLength)]), 1);
        this.form.get('assigneeName').updateValueAndValidity();
        this.structuredAddressService.handleMTMXAddressfields(this.form, FccGlobalConstant.ASSIGNEE_PREFIX,
          this.productCode, this.mode);
        this.structuredAddressService.hideNameField(this.form, FccGlobalConstant.ASSIGNEE_PREFIX);
        if(this.isStructuredAddressEnabled) {
        this.structuredAddressService.handleSNANameFieldLength(this.form, FccGlobalConstant.ASSIGNEE_NAME);
        }
        this.structuredAddressService.handleLEIField(this.form,
          FccGlobalConstant.ASSIGNEE_PREFIX, this.isLEIEnabled, this.LEIValidationRegex);
    }
    });
   }

   getBeneficiaries() {
    this.corporateCommonService.getCounterparties(
      this.fccGlobalConstantService.getStaticDataLimit(), this.fccGlobalConstantService.counterparties)
    .subscribe(response => {
        if (response.status === this.responseStatusCode) {
         this.getBeneficiariesAsList(response.body);
        }
        this.updateAssigneeEntityValue();
    });
  }

  getBeneficiariesAsList(body: any) {
    this.counterpartyDetailsList = body;
    this.beneficiaries = [];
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
          leiCode: this.commonService.decodeHtml(value.leiCode ?? "")
        }
      };
      this.abbvNameList.push(this.commonService.decodeHtml(value.shortName));
      this.entityNameList.push(this.commonService.decodeHtml(value.name));
      this.beneficiaries.push(beneficiary);
    });
    if (this.operation === FccGlobalConstant.PREVIEW && this.mode === FccGlobalConstant.VIEW_MODE) {
      if (this.form.get('assigneeEntity').value !== FccGlobalConstant.EMPTY_STRING &&
      typeof(this.form.get('assigneeEntity').value) === 'object') {
        const adhocBene: { label: string; value: any } = {
          label: this.form.get('assigneeEntity').value.label,
          value: {
            label: this.form.get('assigneeEntity').value.label,
            swiftAddressLine1: '',
            swiftAddressLine2: '',
            swiftAddressLine3: '',
            entity: '&#x2a;',
            shortName: '',
            name: ''
          }
        };
        this.beneficiaries.push(adhocBene);
      }
     }
    this.patchFieldParameters(this.form.get('assigneeEntity'), { options: this.beneficiaries });


  }


  onClickAssigneeEntity(event) {
    if (event.value) {

      const party = this.counterpartyDetailsList.items.filter(party => party.name === event.value.name)[0];
      this.form.get('assigneeName').setValue(event.value.name);

      if(this.isStructuredAddressEnabled) {
        let addressJSON = undefined;
        const addressTypeCode = this.structuredAddressService.getAddressTypeCodeByConfig(this.commonService.addressType, false);
        if (addressTypeCode === FccGlobalConstant.POSTAL_ADDRESS_PA) {
          addressJSON = party[FccGlobalConstant.POSTAL_ADDRESS];
        } else if (addressTypeCode === FccGlobalConstant.SWIFT_ADDRESS_SA) {
          addressJSON = party[FccGlobalConstant.SWIFT_ADDRESS_LOWERCASE];
        }
        this.structuredAddressService.updateStructureFieldAddress(FccGlobalConstant.ASSIGNEE_PREFIX,
          this.form, addressJSON, addressTypeCode);
      }
        else{

      this.form.get('assigneeFirstAddress').setValue(event.value.swiftAddressLine1);
      this.form.get('assigneeSecondAddress').setValue(event.value.swiftAddressLine2);
      this.form.get('assigneeThirdAddress').setValue(event.value.swiftAddressLine3);
      this.form.get('assigneecountry').setValue({ label: event.value.country, shortName: event.value.country });
        }
        if(event.value.leiCode) {
          this.form.get('assigneeLEI')?.setValue(event.value.leiCode);
          this.structuredAddressService.setValidationsOnLEI(this.form,
            FccGlobalConstant.ASSIGNEE_PREFIX, this.LEIValidationRegex);
        }
        if (!event.value.country){
          this.form.get('assigneecountry').setValue(null);
        } else {
          const exist = this.country.filter(task => task.value.shortName === event.value.country);
          if (exist !== null && exist.length > 0) {
            this.form.get('assigneecountry').setValue(this.country.filter(
              task => task.value.shortName === event.value.country)[0].value);
          } else if (!this.form.get('assigneecountry').value) {
            this.patchFieldValueAndParameters(
            this.form.get('assigneecountry'), { label: event.value.country, shortName: event.value.country }, {});
          }
        }
  }
}

onBlurAssigneeLEI() {
  this.structuredAddressService.transformLEICode(this.form, FccGlobalConstant.ASSIGNEE_PREFIX);
  this.structuredAddressService.setValidationsOnLEI(this.form, FccGlobalConstant.ASSIGNEE_PREFIX, this.LEIValidationRegex);
}

  ngOnDestroy() {
    if (this.form.get(FccGlobalConstant.SAVE_BENEFICIARY) !== null) {
      const togglevalue = this.form.get(FccGlobalConstant.SAVE_BENEFICIARY).value;
      if (togglevalue !== undefined && togglevalue === FccBusinessConstantsService.YES &&
        !this.form.get(FccGlobalConstant.BENE_ABBV_NAME).hasError('duplicateCounterpartyAbbvName')) {
        this.commonService.saveBeneficiary(this.getCounterPartyObject(this.form)).subscribe();
      }
    }
    if (this.option === FccGlobalConstant.OPTION_ASSIGNEE) {
      const mandatoryFields: string[] = ['assigneeName', 'customerInstructions'];
       /*
        * MPS-88004 - for mtmx enabled only configured SNA address should be validated
       */
      if(!this.isStructuredAddressEnabled) {
        mandatoryFields.push('assigneeFirstAddress');
      }
      mandatoryFields.forEach((field) => {
        this.commonService.setErrorWhenEmpty(this.form, field);
      });
    }
  }

  populateAmountFields() {
    const availableAmt = this.masterAvailableAmt - this.commonService.replaceCurrency(this.utilizedAmount);
    const availableAmount = this.currencyConverterPipe.transform(availableAmt.toString(), this.currency);
    const availableAmountFloat = parseFloat(this.commonService.replaceCurrency(availableAmount));
    const lcAmountFloat = parseFloat(this.commonService.replaceCurrency(this.lcAmount));
    let tnxAmt = this.commonService.replaceCurrency(this.stateService.getValue(
      FccGlobalConstant.ASSIGNMENT_CONDITIONS,
      this.assignmentAmountField,
      false
    ));
    tnxAmt = this.currencyConverterPipe.transform(tnxAmt.toString(), this.currency);
    if (this.mode === 'DRAFT') {
      if (tnxAmt) {
        const tnxAmtFloat = parseFloat(this.commonService.replaceCurrency(tnxAmt));
        if (tnxAmtFloat === availableAmountFloat || tnxAmtFloat === lcAmountFloat) {
          this.form.get('fullAssignment').setValue(FccBusinessConstantsService.YES);
          this.setAmountFields(FccBusinessConstantsService.YES, tnxAmt);
        } else {
          this.form.get('fullAssignment').setValue(FccBusinessConstantsService.NO);
          this.setAmountFields(FccBusinessConstantsService.NO, tnxAmt);
        }
      } else {
        this.form.get('fullAssignment').setValue(FccBusinessConstantsService.NO);
        this.setAmountFields(FccBusinessConstantsService.NO, tnxAmt);
      }
    } else {
      const toggleValue = this.form.get('fullAssignment').value;
      if (toggleValue === FccBusinessConstantsService.YES) {
        this.setAmountFields(FccBusinessConstantsService.YES, availableAmount);
      } else {
        this.setAmountFields(FccBusinessConstantsService.NO, tnxAmt);
      }
    }
    this.setAssignmentAmtNull = false;
    this.form.get('availableAmount').setValue(this.currency.concat(' ').concat(availableAmount));
  }

  setAmountFields(toggleValue, assignmentAmount) {
    this.form.get(this.assignmentAmountField).clearValidators();
    this.form.get(this.assignmentAmountField).setValue(assignmentAmount);
    if (toggleValue === FccBusinessConstantsService.NO) {
      this.form.get(this.assignmentAmountField)[this.params][this.readonly] = false;
    } else {
      this.form.get(this.assignmentAmountField)[this.params][this.readonly] = true;
      this.form.controls[this.assignmentAmountField].disable();
    }
    this.assignmentAmountValidation();
    this.form.get(this.assignmentAmountField).updateValueAndValidity();
  }

  assignmentAmountValidation() {
    const originalLCAmt = this.commonService.replaceCurrency(this.lcAmount);
    const utilizedAmount = this.commonService.replaceCurrency(this.stateService.getValue(FccGlobalConstant.ASSIGNMENT_CONDITIONS,
      'utilizedAmount', false));
      const availableAmt = +this.masterAvailableAmt - +utilizedAmount;
    const availableFloatAmt = parseFloat(availableAmt.toString());
    let assignmentAmt = this.commonService.replaceCurrency(this.form.get(this.assignmentAmountField).value);
    assignmentAmt = this.currencyConverterPipe.transform(assignmentAmt.toString(), this.currency);
    const assignmentAmtFloatValue = parseFloat(assignmentAmt !== null ? this.commonService.replaceCurrency(assignmentAmt) : 0);
    if (this.commonService.isNonEmptyValue(assignmentAmtFloatValue) && this.commonService.isNonEmptyValue(assignmentAmt) !== null &&
    assignmentAmtFloatValue <= 0) {
      this.form.get(this.assignmentAmountField).clearValidators();
      const amnt = this.form.get(this.assignmentAmountField);
      amnt.setValidators([Validators.pattern(this.commonService.getRegexBasedOnlanguage())]);
      this.form.addFCCValidators(this.assignmentAmountField,
        Validators.compose([Validators.required, amountCanNotBeZero]), 0);
      this.form.get(this.assignmentAmountField).setErrors({ amountCanNotBeZero: true });
      if (this.mode === FccGlobalConstant.DRAFT_OPTION) {
        this.form.get(this.assignmentAmountField).markAsDirty();
        this.form.get(this.assignmentAmountField).markAsTouched();
      }
      this.form.get(this.assignmentAmountField).updateValueAndValidity();
    } else if (this.commonService.isNonEmptyValue(assignmentAmtFloatValue) && assignmentAmtFloatValue > availableFloatAmt) {
      this.form.get(this.assignmentAmountField).clearValidators();
      this.form.addFCCValidators(this.assignmentAmountField,
        Validators.compose([Validators.required, assignmentAmtGreaterThanAvailableAmt]), 0);
      this.form.get(this.assignmentAmountField).setErrors({ assignmentAmtGreaterThanAvailableAmt: true });
      if (this.mode === FccGlobalConstant.DRAFT_OPTION) {
        this.form.get(this.assignmentAmountField).markAsDirty();
        this.form.get(this.assignmentAmountField).markAsTouched();
      }
      this.form.get(this.assignmentAmountField).updateValueAndValidity();
    } else if (this.commonService.isNonEmptyValue(assignmentAmtFloatValue) &&
    assignmentAmtFloatValue > 0 && assignmentAmtFloatValue < availableFloatAmt) {
      if (this.form.get(this.assignmentAmountField).hasError('invalidAmt')) {
            this.form.get(this.assignmentAmountField).setErrors({ invalidAmt: true });
      } else {
        this.form.get(this.assignmentAmountField).clearValidators();
        this.form.get(this.assignmentAmountField).setValue(assignmentAmt);
        this.form.get(this.assignmentAmountField).updateValueAndValidity();
      }
    } else if (this.commonService.isNonEmptyValue(assignmentAmtFloatValue) &&
    assignmentAmtFloatValue > 0 && assignmentAmtFloatValue === availableFloatAmt) {
      this.form.get('fullAssignment').setValue(FccBusinessConstantsService.YES);
      this.form.get(this.assignmentAmountField)[this.params][this.readonly] = true;
    } else if (!(this.commonService.isNonEmptyValue(this.form.get(this.assignmentAmountField).value) &&
    this.form.get(this.assignmentAmountField).value !== '')) {
      this.form.get(this.assignmentAmountField).clearValidators();
      this.form.addFCCValidators(this.assignmentAmountField,
        Validators.compose([Validators.required]), 0);
      if (this.mode === FccGlobalConstant.DRAFT_OPTION) {
        this.form.get(this.assignmentAmountField).markAsDirty();
        this.form.get(this.assignmentAmountField).markAsTouched();
      }
      this.form.get(this.assignmentAmountField).updateValueAndValidity();
    }
  }

  ngAfterViewInit() {
    if (this.form && this.commonService.isNonEmptyField(FccGlobalConstant.AMOUNT_FIELD, this.form) &&
      this.commonService.isNonEmptyValue(this.form.get('amount').value) &&
      this.commonService.isNonEmptyField( FccGlobalConstant.CURRENCY, this.form)) {
      let amount = this.form.get('amount').value;
      amount = amount.split(' ');
      if (amount.length > 1) {
          const currency = amount.shift();
          const numPart = amount.join(' ');
          this.form.get('currency').setValue(currency);
          this.form.get('amount').setValue(currency.concat(' ').concat(numPart));
      } else {
          this.form.get('currency').setValue(amount[0]);
          this.form.get('amount').setValue(this.currency.concat(' ').concat(amount[1]));
    }
  }
      }

  updateAssigneeEntityValue() {
    if (this.form.get('assigneeEntity').value) {
      const assigneeEntity = this.stateService.getValue(FccGlobalConstant.ASSIGNMENT_CONDITIONS, 'assigneeEntity', false);
      const beneFilterLength = (this.beneficiaries.filter(task => task.value === this.form.value.assigneeEntity)).length;
      if (assigneeEntity && this.beneficiaries !== undefined && this.beneficiaries.length > 0 && beneFilterLength > 0) {
        const entityFilteredValue = this.beneficiaries.filter(task => task.label === assigneeEntity)[0].value;
        if (entityFilteredValue) {
          this.form.get('assigneeEntity').setValue(entityFilteredValue);
        } else {
          this.form.get('assigneeEntity').setValue('');
        }
      } else {
        this.form.get('assigneeEntity').setValue(this.form.get('assigneeEntity').value);
      }
    }
    else if (this.benePreviousValue !== undefined && this.benePreviousValue !== null) {
      this.form.get('assigneeEntity').setValue(this.benePreviousValue);
    }
    // if (this.form.get('assigneeEntity') && this.commonService.isEmptyValue(this.form.get('assigneeEntity').value)) {
    //   this.form.get('assigneeEntity')[this.params][FccGlobalConstant.REQUIRED]=true;
    // }
    // if (this.form.get('assigneeFirstAddress') && this.commonService.isEmptyValue(this.form.get('assigneeFirstAddress').value) &&
    //     !this.isStructuredAddressEnabled) {
    //   this.form.get('assigneeFirstAddress')[this.params][FccGlobalConstant.REQUIRED]=true;
    // }
    this.updateBeneSaveToggleDisplay();
  }

  onClickPhraseIcon(event, key) {
    this.phrasesService.getPhrasesDetails(this.form, FccGlobalConstant.PRODUCT_EL, key, '', true);
  }

  // method to check if adhoc beneficiary save can be performed
  checkBeneSaveAllowed(toggleValue){
    this.syBeneAdd = this.commonService.getUserPermissionFlag(FccGlobalConstant.SY_POPUP_BENE_ADD);
      this.beneEditToggleVisible = toggleValue;
      if (this.syBeneAdd && this.beneEditToggleVisible){
        this.form.get(FccGlobalConstant.SAVE_BENEFICIARY)[this.params][this.rendered] = true;
        this.form.get(FccGlobalConstant.SAVE_BENEFICIARY)[this.params][FccGlobalConstant.DISABLED] = false;
        this.form.get(FccGlobalConstant.SAVE_BENEFICIARY).setValue(FccBusinessConstantsService.NO);
        if (this.form.get('assigneeEntity').value !== undefined
        && this.form.get('assigneeEntity').value !== FccGlobalConstant.EMPTY_STRING){
          this.form.get('assigneeName').setValue(this.form.get('assigneeEntity').value);
        }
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
      this.form.get(FccGlobalConstant.BENE_ABBV_NAME)[this.params][FccGlobalConstant.REQUIRED] = true;
      this.form.get(FccGlobalConstant.BENE_ABBV_NAME)[this.params][this.rendered] = true;
      this.form.get(FccGlobalConstant.BENE_ABBV_NAME)[this.params][this.readonly] = false;
      this.form.addFCCValidators(FccGlobalConstant.BENE_ABBV_NAME,
        Validators.compose([Validators.required, Validators.pattern(this.beneAbbvNameRegex)]), 0);
      this.form.get(FccGlobalConstant.BENE_ABBV_NAME).updateValueAndValidity();
    } else {
      this.form.get(FccGlobalConstant.BENE_ABBV_NAME)[this.params][this.rendered] = false;
      this.setMandatoryField(this.form, FccGlobalConstant.BENE_ABBV_NAME, false);
      this.clearBeneAbbvValidator();
    }
  }
  // to create adhoc beneficiary object
  getCounterPartyObject(form: FCCFormGroup): CounterpartyRequest {
    const counterpartyRequest: CounterpartyRequest = {
      name: this.commonService.validateValue(form.get(FccGlobalConstant.ASSIGNEE_NAME).value),
      shortName: this.commonService.validateValue(form.get(FccGlobalConstant.BENE_ABBV_NAME).value),
      swiftAddress: {
        line1: this.commonService.validateValue(form.get(FccGlobalConstant.ASSIGNEE_BENEFICIARY_ADDRESS_1).value),
        line2: this.commonService.validateValue(form.get(FccGlobalConstant.ASSIGNEE_BENEFICIARY_ADDRESS_2).value),
        line3: this.commonService.validateValue(form.get(FccGlobalConstant.ASSIGNEE_BENEFICIARY_ADDRESS_3).value),
      },
      country: this.commonService.validateValue(form.get(FccGlobalConstant.ASSIGNEE_BENEFICIARY_COUNTRY).value.shortName),
      entityShortName: FccGlobalConstant.ENTITY_DEFAULT,
      postalAddress: {
        department: form.get('assigneedepartment')?.value,
        subDepartment: form.get('assigneesubDepartment')?.value,
        streetName: form.get('assigneestreetName')?.value,
        buildingNumber: form.get('assigneebuildingNumber')?.value,
        buildingName: form.get('assigneebuildingName')?.value,
        floor: form.get('assigneefloor')?.value,
        postBox: form.get('assigneepostBox')?.value,
        room: form.get('assigneeroom')?.value,
        postCode: form.get('assigneepostCode')?.value,
        townName: form.get('assigneetownName')?.value,
        townLocation: form.get('assigneetownLocation')?.value,
        districtName: form.get('assigneedistrictName')?.value,
        countrySubDivision: form.get('assigneecountrySubDiv')?.value,
      },
      leiCode: this.commonService.validateValue(form.get('assigneeLEI').value)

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

  updateBeneSaveToggleDisplay(){
    const beneAbbvNameValue = this.form.get(FccGlobalConstant.BENE_ABBV_NAME).value;
    if (this.benePreviousValue !== undefined &&
      (this.mode === FccGlobalConstant.DRAFT_OPTION)){
        if(this.benePreviousValue)
        {
          this.checkBeneSaveAllowedForAmend(this.benePreviousValue.name);
        }
      if (this.saveTogglePreviousValue === FccBusinessConstantsService.YES && this.beneAbbvPreviousValue){
        this.form.get(FccGlobalConstant.SAVE_BENEFICIARY)[this.params][this.rendered] = true;
        this.form.get(FccGlobalConstant.BENE_ABBV_NAME)[this.params][this.rendered] = true;
      }
    }
    if (beneAbbvNameValue !== undefined && beneAbbvNameValue !== null && beneAbbvNameValue !== FccGlobalConstant.EMPTY_STRING){
      if (this.benePreviousValue && (this.entityNameList.indexOf(this.benePreviousValue.name ?
        this.benePreviousValue.name : this.benePreviousValue) === -1)){
        this.onBlurBeneAbbvName();
      } else {
        this.form.get(FccGlobalConstant.SAVE_BENEFICIARY)[this.params][this.rendered] = false;
        this.form.get(FccGlobalConstant.SAVE_BENEFICIARY)[this.params][FccGlobalConstant.DISABLED] = true;
        this.form.get(FccGlobalConstant.BENE_ABBV_NAME)[this.params][this.readonly] = true;
        this.clearBeneAbbvValidator();
        this.commonService.beneAbbvNameDisabled('beneAbbvName');
      }
    }
  }

  checkBeneSaveAllowedForAmend(beneAmendValue: any) {
    this.syBeneAdd = this.commonService.getUserPermissionFlag(FccGlobalConstant.SY_POPUP_BENE_ADD);
    if (this.syBeneAdd && this.entityNameList !== undefined && this.entityNameList.length > 0
      && beneAmendValue !== FccGlobalConstant.EMPTY_STRING && (this.entityNameList.indexOf(beneAmendValue) === -1)){
      this.form.get(FccGlobalConstant.SAVE_BENEFICIARY)[this.params][this.rendered] = true;
      this.form.get(FccGlobalConstant.SAVE_BENEFICIARY)[this.params][FccGlobalConstant.DISABLED] = false;
      if (this.form.get('assigneeEntity').value !== undefined
        && this.form.get('assigneeEntity').value !== FccGlobalConstant.EMPTY_STRING){
          this.form.get('assigneeName').setValue(this.form.get('assigneeEntity').value);
        }
      this.onClickBeneficiarySaveToggle();
    }
    else {
        this.form.get(FccGlobalConstant.SAVE_BENEFICIARY)[this.params][this.rendered] = false;
        this.form.get(FccGlobalConstant.BENE_ABBV_NAME)[this.params][this.rendered] = false;
        this.setMandatoryField(this.form, FccGlobalConstant.BENE_ABBV_NAME, false);
        this.clearBeneAbbvValidator();
    }
  }

}

