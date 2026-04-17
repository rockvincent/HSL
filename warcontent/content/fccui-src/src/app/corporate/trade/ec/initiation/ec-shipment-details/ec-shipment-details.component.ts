import { AfterViewInit, Component, ElementRef, EventEmitter, OnInit, Output } from '@angular/core';
import { Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, DynamicDialogRef } from 'primeng';
import { AmendCommonService } from './../../../../common/services/amend-common.service';
import { FccGlobalConstantService } from '../../../../../common/core/fcc-global-constant.service';
import { FccGlobalConstant } from '../../../../../common/core/fcc-global-constants';
import { FormModelService } from '../../../../../common/services/form-model.service';
import { PhrasesService } from '../../../../../common/services/phrases.service';
import { ResolverService } from '../../../../../common/services/resolver.service';
import { SearchLayoutService } from '../../../../../common/services/search-layout.service';
import { TransactionDetailService } from '../../../../../common/services/transactionDetail.service';
import { CorporateCommonService } from '../../../../../corporate/common/services/common.service';
import { FormControlService } from '../../../../../corporate/trade/lc/initiation/services/form-control.service';
import { ProductStateService } from '../../../lc/common/services/product-state.service';
import { SaveDraftService } from '../../../lc/common/services/save-draft.service';
import { CustomCommasInCurrenciesPipe } from '../../../lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { FilelistService } from '../../../lc/initiation/services/filelist.service';
import { PrevNextService } from '../../../lc/initiation/services/prev-next.service';
import { UtilityService } from '../../../lc/initiation/services/utility.service';
import { FCCFormGroup } from './../../../../../base/model/fcc-control.model';
import { CommonService } from './../../../../../common/services/common.service';
import { EventEmitterService } from './../../../../../common/services/event-emitter-service';
import { LeftSectionService } from './../../../../common/services/leftSection.service';
import { EcProductComponent } from './../ec-product/ec-product.component';
import { CurrencyConverterPipe } from '../../../lc/initiation/pipes/currency-converter.pipe';
import { EcProductService } from '../../services/ec-product.service';
import { HOST_COMPONENT } from './../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { LcConstant } from '../../../lc/common/model/constant';
import { FccConstants } from '../../../../../common/core/fcc-constants';

@Component({
  selector: 'app-ec-shipment-details',
  templateUrl: './ec-shipment-details.component.html',
  styleUrls: ['./ec-shipment-details.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: EcShipmentDetailsComponent }]
})
export class EcShipmentDetailsComponent extends EcProductComponent implements OnInit, AfterViewInit{

  @Output() messageToEmit = new EventEmitter<string>();

  form: FCCFormGroup;
  module = `${this.translateService.instant('ecShipmentDetails')}`;
  contextPath: any;
  tnxTypeCode: any;
  params = 'params';
  rendered = 'rendered';
  namedPlace = 'namedPlace';
  exwork = 'exwork';
  freecarrier = 'freecarrier';
  freealong = 'freealong';
  freeboard = 'freeboard';
  costandfreight = 'costandfreight';
  costinfreight = 'costinfreight';
  deleverdterminal = 'deleverdterminal';
  deleverdplace = 'deleverdplace';
  carriagepaid = 'carriagepaid';
  carriageinsurance = 'carriageinsurance';
  deleverdpaid = 'deleverdpaid';
  readonly = 'readonly';
  year2020 = '2020';
  year2010 = '2010';
  yearOther = 'OTHER';
  incoTermValues = [];
  incoTermsRules = [];
  ecdescOfGoodsText = 'ecdescOfGoodsText';
  option: any;
  enteredCharCount = 'enteredCharCount';
  allowedCharCount = 'allowedCharCount';
  incotermsDetails: any;
  termValues = [];
  mode: any;
  fieldNames = [];
  maxlength: any;
  applicableVal: any;
  currentSwiftVersion : any;
  paramDataList: any[] = [];
  lcConstant = new LcConstant();
  maxLength = this.lcConstant.maximumlength;
  maxRowCount = this.lcConstant.maxRowCount;
  paramFieldMaxAllowedChars = 0;
  paramFieldMaxRowCount = 0;
  paramFieldMaxColumnCount = 0;
  constructor(protected commonService: CommonService, protected leftSectionService: LeftSectionService,
              protected router: Router, protected translateService: TranslateService,
              protected prevNextService: PrevNextService, protected corporateCommonService: CorporateCommonService,
              protected utilityService: UtilityService, protected saveDraftService: SaveDraftService,
              protected searchLayoutService: SearchLayoutService,
              protected formModelService: FormModelService, protected formControlService: FormControlService,
              protected stateService: ProductStateService, protected route: ActivatedRoute,
              protected eventEmitterService: EventEmitterService, protected transactionDetailService: TransactionDetailService,
              protected phrasesService: PhrasesService, protected elementRef: ElementRef,
              public fccGlobalConstantService: FccGlobalConstantService, protected resolverService: ResolverService,
              protected fileList: FilelistService, protected dialogRef: DynamicDialogRef,
              protected confirmationService: ConfirmationService, protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe,
              protected currencyConverterPipe: CurrencyConverterPipe, protected amendCommonService: AmendCommonService,
              protected ecProductService: EcProductService) {
    super(eventEmitterService, stateService, commonService, translateService, confirmationService, customCommasInCurrenciesPipe,
      searchLayoutService, utilityService, resolverService, fileList, dialogRef, currencyConverterPipe, ecProductService);
  }
  ngAfterViewInit(): void {
    if(this.isEmptyValue(this.form.get(FccGlobalConstant.INCO_TERMS_RULES)?.value)){
      this.form.get(FccGlobalConstant.INCO_TERMS_RULES)?.setValue(null);
    }
  }

  ngOnInit(): void {
    super.ngOnInit();
    this.contextPath = this.fccGlobalConstantService.contextPath;
    this.tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
    this.option = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION);
    this.mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    this.getIncotermsDetails();
    this.initializeFormGroup();
    this.fieldNames = ['ecShipmentForm', 'ecShipmentTo'];
    this.fieldNames.forEach(ele => {
      this.commonService.getSwiftVersionValue();
      for(let i=0; i<this.form.get(ele)[FccGlobalConstant.PARAMS][FccGlobalConstant.APPLICABLE_VALIDATION].length; i++){
        this.applicableVal = this.form.get(ele)[FccGlobalConstant.PARAMS][FccGlobalConstant.APPLICABLE_VALIDATION];
        this.currentSwiftVersion = this.applicableVal[i][FccGlobalConstant.SWIFTVERSION];
        if(this.currentSwiftVersion === this.commonService.swiftVersion) {
          if((ele === FccGlobalConstant.EC_SHIPMENT_FORM) || (ele === FccGlobalConstant.EC_SHIPMENT_TO)){
            this.maxlength = this.applicableVal[i][FccGlobalConstant.MAXLENGTH];
            this.form.get(ele)[this.params][this.allowedCharCount] = this.maxlength;
            this.form.get(ele)[this.params]['maxlength'] = this.maxlength;
          }
        }
      }
    });
    this.form.updateValueAndValidity();
    this.setIncoTerms();
    this.onClickIncoTerms(this.form.get(FccGlobalConstant.INCO_TERMS));
    this.form.get(FccGlobalConstant.INCO_TERMS)[this.params][this.readonly] =
     this.form.get(FccGlobalConstant.INCO_TERMS_RULES).value ? false : true;
    this.form.get(FccGlobalConstant.NAMED_PLACE)[this.params][this.readonly] = this.form.get(FccGlobalConstant.INCO_TERMS_RULES)?.value &&
     this.form.get(FccGlobalConstant.INCO_TERMS)?.value ? false : true;
    this.commonService.checkForBankName(this.stateService, this.form, FccGlobalConstant.EC_BANK_DETAILS,
      FccGlobalConstant.REMITTING_BANK, FccGlobalConstant.INCO_TERMS_RULES,
      FccGlobalConstant.INCO_TERM_RULES_MESSAGE_FOR_REMITTING_BANK);
    this.updateNarrativeCount();
    this.updateCount(FccGlobalConstant.EC_SHIPMENT_FORM);
    this.updateCount(FccGlobalConstant.EC_SHIPMENT_TO);
    this.updateCount(FccGlobalConstant.EC_SHIPPING_BY);
    this.updateCount(FccGlobalConstant.NAMED_PLACE);
    this.updateCount(FccGlobalConstant.EC_BOL_NUMBER);
    if (this.mode === FccGlobalConstant.DRAFT_OPTION && this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      const productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
      this.amendCommonService.compareTransactionAndMasterForAmend(productCode);
    }
    if(this.mode === FccGlobalConstant.DRAFT_OPTION || this.option === FccGlobalConstant.TEMPLATE){
      this.checkControlValidity(this.form);
    }
    if (this.tnxTypeCode === FccGlobalConstant.N002_NEW || this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      this.updateEcDescOfGoodsField();
    }
    if (this.mode === FccGlobalConstant.DRAFT_OPTION) {
    this.commonService.validateTextAreaCount(this.form,this.ecdescOfGoodsText);
    }

    if (this.tnxTypeCode === FccGlobalConstant.N002_NEW && this.mode === FccGlobalConstant.DRAFT_OPTION) {
        if (this.form.get(FccGlobalConstant.INCO_TERMS) && this.form.get(FccGlobalConstant.INCO_TERMS_RULES)?.value) {
          this.form.get(FccGlobalConstant.INCO_TERMS)[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
          if (this.option !== FccGlobalConstant.TEMPLATE) {
            this.setMandatoryField(this.form, FccGlobalConstant.INCO_TERMS, true);
            this.form.get(FccGlobalConstant.INCO_TERMS)[this.params][FccGlobalConstant.REQUIRED] = true;
            this.form.get(FccGlobalConstant.INCO_TERMS).setValidators([Validators.required]);
            this.form.get(FccGlobalConstant.INCO_TERMS).setErrors({ required: true });
          }
          this.form.get(FccGlobalConstant.INCO_TERMS).markAsDirty();
          this.form.get(FccGlobalConstant.INCO_TERMS).markAsTouched();
          this.form.get(FccGlobalConstant.INCO_TERMS).updateValueAndValidity();
        }
        this.form.markAsTouched();
        this.form.markAsDirty();
        this.form.updateValueAndValidity();
    }

    if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND && this.mode !== FccGlobalConstant.VIEW) {
      if (this.form.get(FccGlobalConstant.INCO_TERMS_RULES) &&
      this.commonService.isnonEMptyString(
        this.form.get(FccGlobalConstant.INCO_TERMS_RULES)[this.params][FccGlobalConstant.PREVIOUSCOMPAREVALUE])
      && this.form.get(FccGlobalConstant.INCO_TERMS_RULES).value !==
      this.form.get(FccGlobalConstant.INCO_TERMS_RULES)[this.params][FccGlobalConstant.PREVIOUSCOMPAREVALUE]) {
        this.addAmendLabelIcon(this.form.get(FccGlobalConstant.INCO_TERMS_RULES), this.form.controls);
      }
    }
  }

  updateEcDescOfGoodsField()
  {
    const defaultParamFieldName = this.lcConstant.descGoods;
    const defaultParamModeOfTransmission = FccConstants.DEFAULT_CRITERIA;
    this.paramFieldMaxRowCount = 100;
    this.paramFieldMaxColumnCount = 65;
    this.paramFieldMaxAllowedChars = 6500;

    const productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
    if(productCode && (productCode === FccGlobalConstant.PRODUCT_EC) && this.mode) {

      this.commonService.getParameterConfiguredValues(FccGlobalConstant.PRODUCT_EC,
        FccGlobalConstant.PARAMETER_P940, defaultParamFieldName, defaultParamModeOfTransmission).subscribe(responseData => {
          if (responseData) {
            this.paramDataList = responseData.paramDataList;
            if (this.paramDataList !== null && this.paramDataList.length > 0) {
              this.paramDataList.forEach(element => {
                if (element.data_2 === defaultParamFieldName && element.key_3 === defaultParamModeOfTransmission) {

                        if(element.data_3 && FccConstants.DEFAULT_CRITERIA !== element.data_3){
                          this.paramFieldMaxRowCount = element.data_3;
                        }
                        if(element.data_1 && FccConstants.DEFAULT_CRITERIA !== element.data_1){
                          this.paramFieldMaxColumnCount = element.data_1;
                        }
                        if((element.data_3 && FccConstants.DEFAULT_CRITERIA !== element.data_3) &&
                           (element.data_1 && FccConstants.DEFAULT_CRITERIA !== element.data_1)) {
                            this.paramFieldMaxAllowedChars = Number(this.paramFieldMaxRowCount * this.paramFieldMaxColumnCount);
                           }
                         else {
                          if(element.data_4 && FccConstants.DEFAULT_CRITERIA !== element.data_4){
                            this.paramFieldMaxAllowedChars = element.data_4;
                          }
                        }
                     }
              });
            }
          }
          this.setParameterData();
        });
    }
  }

  setParameterData() {
    // const maxAllowedLength = (Number(this.paramFieldMaxAllowedChars) + Number(this.paramFieldMaxRowCount - 1));
    // this.patchFieldParameters(this.form.get(this.ecdescOfGoodsText), { maxlength: maxAllowedLength });
    this.patchFieldParameters(this.form.get(this.ecdescOfGoodsText), { allowedCharCount: this.paramFieldMaxAllowedChars });
    this.patchFieldParameters(this.form.get(this.ecdescOfGoodsText), { rows: this.paramFieldMaxRowCount });
    this.patchFieldParameters(this.form.get(this.ecdescOfGoodsText), { cols: this.paramFieldMaxColumnCount });
    this.patchFieldParameters(this.form.get(this.ecdescOfGoodsText), { maxRowCount: this.paramFieldMaxRowCount });
    this.form.get(this.ecdescOfGoodsText).updateValueAndValidity();
  }

  checkControlValidity(form:any) {
      if(form?.controls){
          const controlKeys = Object.keys(form.controls);
          if(controlKeys.length != 0){
              for (let i = 0; i < controlKeys.length; i++) {
                 if((form.controls[controlKeys[i]].params.required &&
                  this.commonService.isNonEmptyOrUndefinedString(form.controls[controlKeys[i]].value)
                    || (form.controls[controlKeys[i]].pristine === true
                      && form.controls[controlKeys[i]].status != FccGlobalConstant.VALID)
                  )
                 ){
                     form.controls[controlKeys[i]].clearValidators();
                     form.controls[controlKeys[i]].updateValueAndValidity();
                 }
              }
              this.form.updateValueAndValidity();
          }
      }
  }

  updateNarrativeCount() {
    if (this.form.get('ecdescOfGoodsText').value) {
      const count = this.commonService.counterOfPopulatedData(this.form.get('ecdescOfGoodsText').value);
      this.form.get('ecdescOfGoodsText')[this.params][this.enteredCharCount] = count;
    }
  }

  updateOtherNarratives() {
    const fieldNames = ['ecBolNumber', 'ecShippingBy', 'ecShipmentForm', 'ecShipmentTo', 'namedPlace'];
    fieldNames.forEach(ele => {
      if (this.form.get(ele).value) {
        const count = this.commonService.counterOfPopulatedData(this.form.get(ele).value);
        this.form.get(ele)[this.params][this.enteredCharCount] = count;
      }
    });
  }

  /**
   * Initialise the form from state servic
   */
  initializeFormGroup() {
    const sectionName = FccGlobalConstant.EC_SHIPMENT_DETAILS;
    this.form = this.stateService.getSectionData(sectionName);
    this.patchFieldParameters(this.form.get(FccGlobalConstant.INCO_TERMS_RULES), { options : this.incoTermsRules });
    if (this.commonService.isEmptyValue(this.form.get(FccGlobalConstant.EC_BOL_NUMBER).value)) {
      this.form.get(FccGlobalConstant.EC_BOL_NUMBER).setErrors({ required: true });
    }
    if (this.commonService.isEmptyValue(this.form.get(this.ecdescOfGoodsText).value)) {
      this.form.get(this.ecdescOfGoodsText).setErrors({ required: true });
    }
    if (this.tnxTypeCode === FccGlobalConstant.N002_NEW) {
      this.form.get(this.ecdescOfGoodsText)[FccGlobalConstant.PARAMS][FccGlobalConstant.PHRASE_ENABLED] = true;
    } else {
      this.form.get(this.ecdescOfGoodsText)[FccGlobalConstant.PARAMS][FccGlobalConstant.PHRASE_ENABLED] = false;
    }
    if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      this.amendFormFields();
    }
  }

    amendFormFields() {
    this.amendCommonService.setValueFromMasterToPrevious(FccGlobalConstant.EC_SHIPMENT_DETAILS);
  }

  onClickIncoTermsRules(event) {
    if (this.form.get(FccGlobalConstant.INCO_TERMS_RULES).value) {
      this.form.get(FccGlobalConstant.INCO_TERMS)[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
      if (this.option !== FccGlobalConstant.TEMPLATE) {
        this.setMandatoryField(this.form, FccGlobalConstant.INCO_TERMS, true);
        this.form.get(FccGlobalConstant.INCO_TERMS)[this.params][FccGlobalConstant.REQUIRED] = true;
        this.form.get(FccGlobalConstant.INCO_TERMS).setValidators([Validators.required]);
        this.form.get(FccGlobalConstant.INCO_TERMS).setErrors({ required: true });
      }
      this.form.get(FccGlobalConstant.INCO_TERMS).updateValueAndValidity();
      this.setIncoTerms();
      this.form.get(FccGlobalConstant.INCO_TERMS)?.setValue(this.termValues.filter(
        data => data.value === this.form.get(FccGlobalConstant.INCO_TERMS).value)[0]?.value);
    }
    if(this.commonService.isEmptyValue(this.form.get(FccGlobalConstant.INCO_TERMS_RULES)?.value)) {
      this.form.get(FccGlobalConstant.INCO_TERMS_RULES)?.setValue('');
      this.form.get(FccGlobalConstant.INCO_TERMS)?.setValue('');
      this.form.get(FccGlobalConstant.INCO_TERMS)?.clearValidators();
      this.setMandatoryField(this.form, FccGlobalConstant.INCO_TERMS, false);
      this.resetNamedPlace();
      if(this.form && this.form.get(FccGlobalConstant.INCO_TERMS)){
        this.patchFieldParameters(this.form.get(FccGlobalConstant.INCO_TERMS), { options: [] });
      }
      if(event && event.value === '') {
        this.handleIncoFieldsForAmend();
      }
    }
    this.removeMandatoryForTemplate([FccGlobalConstant.INCO_TERMS]);
  }

  handleIncoFieldsForAmend() {
    if(this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      this.addAmendLabelIcon(this.form.get(FccGlobalConstant.INCO_TERMS), this.form.controls);
      this.addAmendLabelIcon(this.form.get(FccGlobalConstant.NAMED_PLACE), this.form.controls);
    }
  }

  onBlurIncoTermsRules() {
    if(this.isEmptyValue(this.form.get(FccGlobalConstant.INCO_TERMS_RULES)?.value)){
      this.form.get(FccGlobalConstant.INCO_TERMS_RULES)?.setValue(null);
    }
  }

  onClickIncoTerms(event) {
    const termsValue = event.value;
    if (this.commonService.isNonEmptyValue(termsValue)) {
      if (termsValue !== '') {
        if (this.option !== FccGlobalConstant.TEMPLATE) {
          this.form.get(FccGlobalConstant.NAMED_PLACE)[this.params][FccGlobalConstant.REQUIRED] = true;
          this.form.get(FccGlobalConstant.NAMED_PLACE).setValidators([Validators.required]);
          this.form.get(FccGlobalConstant.NAMED_PLACE).setErrors({ required: true });
        }
        this.form.get(FccGlobalConstant.NAMED_PLACE)[this.params][this.readonly] = false;
        this.form.get(FccGlobalConstant.NAMED_PLACE).markAsDirty();
        this.form.get(FccGlobalConstant.NAMED_PLACE).markAsTouched();
        this.form.get(FccGlobalConstant.NAMED_PLACE).updateValueAndValidity();
      } else if (termsValue === '') {
        this.resetNamedPlace();
      }
      this.form.get(FccGlobalConstant.NAMED_PLACE).updateValueAndValidity();
    }
    else {
      if(this.commonService.isEmptyValue(this.form.get(FccGlobalConstant.INCO_TERMS).value)) {
        this.form.get(FccGlobalConstant.NAMED_PLACE).clearValidators();
        this.form.get(FccGlobalConstant.NAMED_PLACE).setErrors({ required: false });
        this.form.get(FccGlobalConstant.NAMED_PLACE)[this.params][this.readonly] = true;
        this.form.get(FccGlobalConstant.NAMED_PLACE)[this.params][FccGlobalConstant.REQUIRED] = false;
        this.form.get(FccGlobalConstant.NAMED_PLACE).updateValueAndValidity();
      }
    }
    this.removeMandatoryForTemplate([FccGlobalConstant.NAMED_PLACE]);
  }

  resetNamedPlace() {
    this.form.get(FccGlobalConstant.NAMED_PLACE).reset();
    this.form.get(FccGlobalConstant.NAMED_PLACE).setValue('');
    this.updateCount(FccGlobalConstant.NAMED_PLACE);
    this.form.get(FccGlobalConstant.NAMED_PLACE).clearValidators();
    this.setMandatoryField(this.form, FccGlobalConstant.NAMED_PLACE, false);
    this.form.get(FccGlobalConstant.NAMED_PLACE).setErrors({ required: false });
    this.form.get(FccGlobalConstant.NAMED_PLACE)[this.params][FccGlobalConstant.REQUIRED] = false;
    this.form.get(FccGlobalConstant.NAMED_PLACE)[this.params][FccGlobalConstant.READONLY] = true;
    this.form.get(FccGlobalConstant.NAMED_PLACE).setValidators([Validators.maxLength(FccGlobalConstant.LENGTH_60)]);
    this.form.get(FccGlobalConstant.NAMED_PLACE).updateValueAndValidity();
  }

  onClickPhraseIcon(event: any, key: any) {
    this.phrasesService.getPhrasesDetails(this.form, FccGlobalConstant.PRODUCT_EC, key);
  }

  removeMandatoryForTemplate(fields: any) {
    if (this.option === FccGlobalConstant.TEMPLATE) {
      this.setMandatoryFields(this.form, fields, false);
    }
  }
  ngOnDestroy() {
    this.stateService.setStateSection(FccGlobalConstant.EC_SHIPMENT_DETAILS, this.form);
  }

  getIncotermsDetails() {
    this.corporateCommonService.getValues(this.fccGlobalConstantService.incotermDetails).subscribe(
      response => {
        if (response.status === FccGlobalConstant.LENGTH_200) {
          let bankName;
          const sectionForm = this.stateService.getSectionData(FccGlobalConstant.EC_BANK_DETAILS);
          const sectionForm2 = sectionForm.get(FccGlobalConstant.REMITTING_BANK) as FCCFormGroup;
          const bankNameValue = sectionForm2.get(FccGlobalConstant.BANK_NAME_AMMEND)?.value;
          if (this.tnxTypeCode && this.tnxTypeCode === FccGlobalConstant.N002_AMEND
          && bankNameValue !== null && bankNameValue !== '' && bankNameValue !== undefined){
          bankName = bankNameValue;
          }
          else{
          bankName = sectionForm2.get(FccGlobalConstant.BANK_NAME_LIST)?.value;
          }
          if (bankName !== undefined || bankName !== '') {
            this.handleIncoTerms(response, bankName);
          }
        }
      });
  }

  protected handleIncoTerms(response: any, bankName: any) {
    this.incotermsDetails = response.body.incotermDetailsList;
    if (this.incotermsDetails !== undefined && this.incotermsDetails.length > 0) {
      for (const i of this.incotermsDetails) {
        const respBank = i.bankName;
        if (bankName === respBank || respBank === '*') {
          const largeParamKeyListarr = i.largeParamKeyList;
          for (const j of largeParamKeyListarr) {
            const incoRules = j.incotermsRules;
            this.incoTermsRules.push({ label: incoRules, value: incoRules });
          }
        }
      }
    }
    this.setIncoTerms();
  }

  setIncoTerms() {
    const incotermValue = this.form && this.form.get(FccGlobalConstant.INCO_TERMS_RULES) ?
    this.form.get(FccGlobalConstant.INCO_TERMS_RULES).value:'';
    let bankName;
    const sectionForm : FCCFormGroup = this.stateService.getSectionData(FccGlobalConstant.EC_BANK_DETAILS);
    const sectionForm2 : FCCFormGroup = sectionForm.get(FccGlobalConstant.REMITTING_BANK) as FCCFormGroup;
    const bankNameValue = sectionForm2.get(FccGlobalConstant.BANK_NAME_AMMEND).value;
    if (this.tnxTypeCode && this.tnxTypeCode === FccGlobalConstant.N002_AMEND
    && bankNameValue !== null && bankNameValue !== '' && bankNameValue !== undefined){
    bankName = bankNameValue;
    }
    else{
    bankName = sectionForm2.get(FccGlobalConstant.BANK_NAME_LIST).value;
    }
    if (bankName !== undefined || bankName !== '') {
      this.addIncoTermValues(incotermValue, bankName);
    }
    if(this.form && this.form.get(FccGlobalConstant.INCO_TERMS)){
      this.patchFieldParameters(this.form.get(FccGlobalConstant.INCO_TERMS), { options: this.termValues });
    }
  }

  addIncoTermValues(incotermValue: any, bankName: any) {
    if (this.incotermsDetails !== undefined && this.incotermsDetails.length > 0) {
      for (let i = 0; i < this.incotermsDetails.length; i++) {
        const respBank = this.incotermsDetails[i].bankName;
        if (bankName === respBank || respBank === '*') {
          const largeParamKeyListarr = this.incotermsDetails[i].largeParamKeyList;
          for (let j = 0; j < largeParamKeyListarr.length; j++) {
            const incoRules = largeParamKeyListarr[j].incotermsRules;
            if (incotermValue === incoRules) {
              this.termValues = [];
              const incoparams = largeParamKeyListarr[j].incotermValues;
              for (let k = 0; k < incoparams.length; k++) {
                this.termValues.push({ label: `${this.translateService.instant(incoparams[k])}`, value: incoparams[k] });
              }

            }
          }
        }
      }
    }
  }

  onChangeIncoTermsRules() {
    this.form.get(FccGlobalConstant.INCO_TERMS).setValue('');
    this.form.get(FccGlobalConstant.NAMED_PLACE).setValue('');
    this.setMandatoryField(this.form, FccGlobalConstant.NAMED_PLACE, false);
    this.form.get(FccGlobalConstant.NAMED_PLACE).updateValueAndValidity();
  }

  onKeyupEcShipmentForm()
  {
    this.renderValue(FccGlobalConstant.EC_SHIPMENT_FORM);
    this.updateCount(FccGlobalConstant.EC_SHIPMENT_FORM);
  }

  onBlurEcShipmentForm()
  {
    this.renderValue(FccGlobalConstant.EC_SHIPMENT_FORM);
    this.updateCount(FccGlobalConstant.EC_SHIPMENT_FORM);
  }

  onKeyupEcShipmentTo()
  {
    this.renderValue(FccGlobalConstant.EC_SHIPMENT_TO);
    this.updateCount(FccGlobalConstant.EC_SHIPMENT_TO);
  }

  onBlurEcShipmentTo()
  {
    this.renderValue(FccGlobalConstant.EC_SHIPMENT_TO);
    this.updateCount(FccGlobalConstant.EC_SHIPMENT_TO);
  }
  onKeyupEcShippingBy()
  {
    this.renderValue(FccGlobalConstant.EC_SHIPPING_BY);
    this.updateCount(FccGlobalConstant.EC_SHIPPING_BY);
  }
  onBlurEcShippingBy()
  {
    this.renderValue(FccGlobalConstant.EC_SHIPPING_BY);
    this.updateCount(FccGlobalConstant.EC_SHIPPING_BY);
  }
  onKeyupNamedPlace()
  {
    this.renderValue(FccGlobalConstant.NAMED_PLACE);
    this.updateCount(FccGlobalConstant.NAMED_PLACE);
  }
  onBlurNamedPlace()
  {
    this.renderValue(FccGlobalConstant.NAMED_PLACE);
    this.updateCount(FccGlobalConstant.NAMED_PLACE);
  }
  onKeyupEcBolNumber()
  {
    this.renderValue(FccGlobalConstant.EC_BOL_NUMBER);
    this.updateCount(FccGlobalConstant.EC_BOL_NUMBER);
  }
  onBlurEcBolNumber()
  {
    this.renderValue(FccGlobalConstant.EC_BOL_NUMBER);
    this.updateCount(FccGlobalConstant.EC_BOL_NUMBER);
  }


  renderValue(key)
  {
    const data = this.form.get(key).value;
    const checkForValue = this.commonService.isNonEmptyValue(data) ? data.replace( /[\r\n]+/gm, '' ) : '';
    this.form.get(key).setValue(checkForValue);
    this.form.get(key).setErrors({ invalid: checkForValue });
    this.form.get(key).updateValueAndValidity();
  }

  updateCount(key)
  {
    if (this.form.get(key).value || this.form.get(key).value === '') {
      const text = this.form.get(key).value;
      const cols = this.form.get(key)[this.params]['cols'];
      const count = this.commonService.counterOfPopulatedData(text, cols);
      this.form.get(key)[this.params]['enteredCharCount'] = count;
    }
  }
}
