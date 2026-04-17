import { Component, OnDestroy, OnInit } from '@angular/core';
import { Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, DynamicDialogRef, SelectItem } from 'primeng';
import { FCCFormGroup } from '../../../../../../base/model/fcc-control.model';
import { FccBusinessConstantsService } from '../../../../../../common/core/fcc-business-constants.service';
import { FccGlobalConstantService } from '../../../../../../common/core/fcc-global-constant.service';
import { FccGlobalConstant } from '../../../../../../common/core/fcc-global-constants';
import { CommonService } from '../../../../../../common/services/common.service';
import { ResolverService } from '../../../../../../common/services/resolver.service';
import { SearchLayoutService } from '../../../../../../common/services/search-layout.service';
import { AmendCommonService } from '../../../../../common/services/amend-common.service';
import { LeftSectionService } from '../../../../../common/services/leftSection.service';
import { LcConstant } from '../../../common/model/constant';
import { ProductStateService } from '../../../common/services/product-state.service';
import { CurrencyConverterPipe } from '../../pipes/currency-converter.pipe';
import { CustomCommasInCurrenciesPipe } from '../../pipes/custom-commas-in-currencies.pipe';
import { FilelistService } from '../../services/filelist.service';
import { FormControlService } from '../../services/form-control.service';
import { LcReturnService } from '../../services/lc-return.service';
import { PrevNextService } from '../../services/prev-next.service';
import { UtilityService } from '../../services/utility.service';
import { compareLastShipmentDate, compareNewExpiryDateToOld, lastDateLesserThanEarlierDate, earlierDateGreaterThanLastDate, earlierDateGreaterThanExpiryDate } from '../../validator/ValidateLastShipDate';
import { EventEmitterService } from './../../../../../../common/services/event-emitter-service';
import { FormModelService } from './../../../../../../common/services/form-model.service';
import { LcTemplateService } from './../../../../../../common/services/lc-template.service';
import { CorporateCommonService } from './../../../../../../corporate/common/services/common.service';
import { ImportLetterOfCreditResponse } from './../../model/importLetterOfCreditResponse';
import { LcProductComponent } from './../lc-product/lc-product.component';
import { LcProductService } from '../../../services/lc-product.service';
import { HOST_COMPONENT } from './../../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { FccConstants } from '../../../../../../common/core/fcc-constants';
@Component({
  selector: 'fcc-trade-app-shipmentdetails',
  templateUrl: './shipmentdetails.component.html',
  styleUrls: ['./shipmentdetails.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: ShipmentdetailsComponent }]
})
export class ShipmentdetailsComponent extends LcProductComponent implements OnInit, OnDestroy {
  form: FCCFormGroup;
  shipmentFormLength;
  module: string;
  subheader = '';
  swiftXCharRegex: string;
  shipmentForm = 'shipmentForm';
  shipmentTo = 'shipmentTo';
  placeOfLoading = 'shipmentPlaceOfLoading';
  placeOfDischarge = 'shipmentPlaceOfDischarge';
  lastShipmentDate = 'shipmentLastDate';
  shipmentPeriod = 'shipmentPeriod';
  partialshipment = 'partialshipment';
  transhipment = 'transhipment';
  purchaseTerms = 'purchaseTerms';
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
  allowed = 'allowed';
  conditional = 'conditional';
  notallowed = 'notallowed';
  params = 'params';
  enteredCharCount = 'enteredCharCount';
  warning = 'warning';
  warningmessage = 'warningmessage';
  mutualExclusiveMessage = 'mutualExclusiveMessage';
  label = 'label';
  readonly = 'readonly';
  previewScreen = 'previewScreen';
  year2020 = '2020';
  year2010 = '2010';
  yearOther = 'OTHER';
  summaryDetails: any;
  expiryDate: any;
  lcResponseForm = new ImportLetterOfCreditResponse();
  lcConstant = new LcConstant();
  rendered = this.lcConstant.rendered;
  allowedCharCount = this.lcConstant.allowedCharCount;
  tnxTypeCode: any;
  purchasetermsvalue: SelectItem[] = [];
  termValues = [];
  incoTermsRules = [];
  expiryDateBackToBack: any;
  option;
  incotermsDetails: any;
  sectionName = 'shipmentDetails';
  shipmentNamedPlaceLength;
  shipmentDate = 'shipmentLastDate';
  shipmentPeriodTxt = 'shipmentPeriodText';
  isMasterRequired: any;
  enquiryRegex;
  mode: any;
  transmissionMode: any;
  fieldNames = [];
  regexType: string;
  maxlength: any;
  swiftZchar;
  productCode: any;
  shipmentStandardConfig;
  hideFields : any;
  modeValue: any;
  currentSwiftVersion : any;
  applicableVal: any;
  paramDataList: any[] = [];
  maxLength = this.lcConstant.maximumlength;
  maxRowCount = this.lcConstant.maxRowCount;
  paramFieldMaxAllowedChars = 0;
  paramFieldMaxRowCount = 0;
  paramFieldMaxColumnCount = 0;

  constructor(protected router: Router, protected translationService: TranslateService, protected lcReturnService: LcReturnService,
              protected leftSectionService: LeftSectionService, protected searchLayoutService: SearchLayoutService,
              protected utilityService: UtilityService, protected prevNextService: PrevNextService,
              protected lcTemplateService: LcTemplateService, protected resolverService: ResolverService,
              protected formModelService: FormModelService, protected formControlService: FormControlService,
              protected commonService: CommonService, protected stateService: ProductStateService,
              protected emitterService: EventEmitterService, protected corporateCommonService: CorporateCommonService,
              protected fccGlobalConstantService: FccGlobalConstantService, protected amendCommonService: AmendCommonService,
              protected confirmationService: ConfirmationService, protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe,
              protected fileList: FilelistService, protected dialogRef: DynamicDialogRef,
              protected currencyConverterPipe: CurrencyConverterPipe, protected lcProductService: LcProductService
  ) {
    super(emitterService, stateService, commonService, translationService, confirmationService, customCommasInCurrenciesPipe,
          searchLayoutService, utilityService, resolverService, fileList, dialogRef, currencyConverterPipe, lcProductService);
    this.module = `${this.translationService.instant('shipmentDetails')}`;
  }

  ngOnInit() {
    this.transmissionMode = this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('transmissionMode').value;
    this.productCode = this.commonService.getQueryParametersFromKey (FccGlobalConstant.PRODUCT);
    this.mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    this.operation = this.commonService.getQueryParametersFromKey (FccGlobalConstant.OPERATION);
    this.getIncotermsDetails();
    super.ngOnInit();
    this.tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
    this.option = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION);
    window.scroll(0, 0);
    this.initializeFormGroup();
    this.expiryDate = this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('expiryDate').value;
    this.form.get('purchaseTermsValue')[this.params][this.readonly] = this.form.get('incoTermsRules').value ? false : true;
    this.form.get('namedPlace')[this.params][this.readonly] = this.form.get('incoTermsRules').value &&
    this.form.get('purchaseTermsValue').value ? false : true;
    this.patchLayoutForReadOnlyMode();
    this.fieldNames = ['shipmentForm', 'shipmentTo',
    'shipmentPlaceOfLoading', 'shipmentPlaceOfDischarge', 'shipmentPeriodText'];
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.shipmentNamedPlaceLength = response.shipmentNamedPlaceLength;
        this.enquiryRegex = response.swiftXCharacterSet;
        this.swiftZchar = response.swiftZChar;
        this.shipmentStandardConfig = response.ShipmentPeriodConfig;
        this.clearingFormValidators(['shipmentForm', 'shipmentTo',
        'shipmentPlaceOfLoading', 'shipmentPlaceOfDischarge', 'shipmentPeriodText']);
        if (this.shipmentStandardConfig === FccGlobalConstant.STRING_FALSE && this.mode === FccGlobalConstant.INITIATE &&
          !this.form.get(FccGlobalConstant.SHIPMENT_PERIOD_VALUE)?.value) {
          this.form.get(FccGlobalConstant.SHIPMENT_PERIOD_VALUE)?.setValue(FccGlobalConstant.SHIPMENT_PERIOD_NO);
        }
        if ((this.transmissionMode === FccBusinessConstantsService.SWIFT) ||
        (this.transmissionMode[0] && this.transmissionMode[0].value === FccBusinessConstantsService.SWIFT)) {
          this.fieldNames.forEach(ele => {
            this.form.get(ele).clearValidators();
            this.commonService.getSwiftVersionValue();
            for(let i=0; i<this.form.get(ele)[FccGlobalConstant.PARAMS][FccGlobalConstant.APPLICABLE_VALIDATION].length; i++) {

            this.applicableVal = this.form.get(ele)[FccGlobalConstant.PARAMS][FccGlobalConstant.APPLICABLE_VALIDATION];
            this.currentSwiftVersion = this.applicableVal[i][FccGlobalConstant.SWIFTVERSION];
            if(this.currentSwiftVersion === this.commonService.swiftVersion) {
              if((ele === FccGlobalConstant.SHIPMENT_FORM) || (ele === FccGlobalConstant.SHIPMENT_TO)
              || (ele === FccGlobalConstant.PLACE_OF_LOAD) || (ele == FccGlobalConstant.PLACE_OF_DISCHARGE)){
              this.regexType = this.applicableVal[i][FccGlobalConstant.CHARACTER_VALIDATION];
              this.maxlength = this.applicableVal[i][FccGlobalConstant.MAXLENGTH];
              if(this.commonService.swiftVersion < FccGlobalConstant.SWIFT_2023){
              this.form.get(ele)[this.params][this.allowedCharCount] = this.maxlength;
              //this.form.get(ele)[this.params]['maxlength'] = this.maxlength;
              }
              //this.form.addFCCValidators(ele, Validators.maxLength(this.maxlength), 0);
              }
            }

            if(ele === FccGlobalConstant.SHIPMENT_PERIOD_TEXT) {
              this.regexType =this.applicableVal[0][FccGlobalConstant.CHARACTER_VALIDATION];
            }
            if(this.regexType !== null){
              if((this.transmissionMode === FccBusinessConstantsService.SWIFT) ||
              (this.transmissionMode[0] && this.transmissionMode[0].value === FccBusinessConstantsService.SWIFT)){
                if (this.regexType === FccGlobalConstant.SWIFT_Z) {
                  this.regexType = this.swiftZchar;
                }
                else if (this.regexType === FccGlobalConstant.SWIFT_X) {
                  this.regexType = this.enquiryRegex;
                }
                if (this.commonService.validateProduct(this.form, ele, this.productCode)) {
                  this.form.addFCCValidators(ele, Validators.pattern(this.regexType), 0);
                  this.form.get(ele).updateValueAndValidity();
                }
              }
              if ((this.transmissionMode === FccBusinessConstantsService.SWIFT) ||
              (this.transmissionMode[0] && this.transmissionMode[0].value === FccBusinessConstantsService.SWIFT)) {
                if(this.commonService.swiftVersion >= FccGlobalConstant.SWIFT_2023){
                  this.form.get('shipmentPeriodText').clearValidators();
                  this.form.get('shipmentPeriodText').setErrors(null);
                  this.form.get('shipmentPeriodText').setValidators(null);
                  this.form.get('shipmentPeriodText').setValidators([Validators.pattern(this.swiftZchar)]);
                  this.form.get('shipmentPeriodText').updateValueAndValidity();
                  this.form.updateValueAndValidity();
                  }
                  else{
                    this.form.get('shipmentPeriodText').setValidators([Validators.pattern(this.enquiryRegex)]);
                    this.form.get('shipmentPeriodText').updateValueAndValidity();
                  }
              }
            }

            }
          });
          this.form.updateValueAndValidity();
        }
      }
    });
    if (this.commonService.getShipmentExpiryDateForBackToBack()) {
      const dateParts = this.commonService.getShipmentExpiryDateForBackToBack().toString().split('/');
      this.expiryDateBackToBack = new Date(dateParts[FccGlobalConstant.LENGTH_2],
        dateParts[FccGlobalConstant.LENGTH_1] - FccGlobalConstant.LENGTH_1, dateParts[FccGlobalConstant.LENGTH_0]);
      this.form.get(FccGlobalConstant.SHIPMENT_DATE_FIELD).patchValue(this.expiryDateBackToBack);
    }
    if (this.commonService.getClearBackToBackLCfields() === 'yes') {
      const fields = ['shipmentForm', 'shipmentTo', 'shipmentPlaceOfLoading', 'shipmentPlaceOfDischarge', 'shipmentPeriodText',
        'incoTermsRules', 'purchaseTermsValue', 'namedPlace'];
      fields.forEach(ele => {
        this.form.get(ele).setValue('');
        this.form.get(ele).updateValueAndValidity();
      });
    }
    if (this.form.get('incoTermsRules') && this.form.get('incoTermsRules').value && this.context !== 'view') {
       this.setPurchaseTermField();
    }
    this.form.get('namedPlace')[this.params][FccGlobalConstant.MAXLENGTH] = this.shipmentNamedPlaceLength;
    if (this.transmissionMode === FccBusinessConstantsService.SWIFT || (this.transmissionMode[0]
      && this.transmissionMode[0].value === FccBusinessConstantsService.SWIFT)){
        if (this.commonService.isnonEMptyString(this.form.get('shipmentName').value)) {
          this.form.addFCCValidators('shipmentName', Validators.pattern(this.swiftZchar), 0);
          this.form.get('shipmentName').updateValueAndValidity();
        }
      this.form.addFCCValidators('namedPlace', Validators.pattern(this.swiftZchar), 0);
      this.form.get('namedPlace').updateValueAndValidity();
    } else {
      this.form.get('namedPlace').clearValidators();
    }
    this.commonService.checkForBankName(this.stateService, this.form, FccGlobalConstant.BANK_DETAILS,
      FccGlobalConstant.LC_ISSUING_BANK, FccGlobalConstant.INCO_TERMS_RULES, FccGlobalConstant.INCO_TERM_RULES_MESSAGE);
    if (this.shipmentStandardConfig === 'false' && !this.form.get('shipmentPeriodvalue').value) {
      this.form.get('shipmentPeriodvalue').setValue(FccGlobalConstant.SHIPMENT_PERIOD_NO);
    }
    this.updateValues();
    this.updateNarrativeCount();
    if (this.mode === FccGlobalConstant.DRAFT_OPTION) {
    this.validateTextAreaCount(this.form,'shipmentPeriodText');
    }
    this.updateCount(FccGlobalConstant.SHIPMENT_FORM);
    this.updateCount(FccGlobalConstant.SHIPMENT_TO);
    this.updateCount(FccGlobalConstant.PLACE_OF_DISCHARGE);
    this.updateCount(FccGlobalConstant.PLACE_OF_LOAD);
    this.updateCount(FccGlobalConstant.NAMED_PLACE);
    if (this.shipmentStandardConfig === 'true') {
      this.form.get('shipmentPeriod')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.form.get('shipmentPeriodvalue')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.form.get(FccGlobalConstant.SHIPMENT_PERIOD_VALUE).setValue(null);
      this.form.get('shipmentName')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.form.get('shipmentEarliestDate')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    }
    if (this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS) &&
      this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('requestOptionsLC') &&
      this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('requestOptionsLC').value === '04') {
      const fields = ['partialshipmentvalue'];
      fields.forEach(ele => {
        if (this.form.get(ele)) {
          this.form.get(ele).setValue('');
          this.form.get(ele).updateValueAndValidity();
        }
      });
    }
    if (this.mode === FccGlobalConstant.DRAFT_OPTION)
    {
      this.form.markAsTouched();
      this.form.markAsDirty();
      this.form.updateValueAndValidity();
    }
    if (this.tnxTypeCode === FccGlobalConstant.N002_NEW || this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      this.updateshipmentPeriodTextField();
    }

    if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND && this.mode === FccGlobalConstant.DRAFT_OPTION) {
      if (this.form.get('namedPlace') &&
      this.commonService.isnonEMptyString(this.form.get('namedPlace')[this.params][FccGlobalConstant.PREVIOUSCOMPAREVALUE])
      && this.form.get('namedPlace').value !==
      this.form.get('namedPlace')[this.params][FccGlobalConstant.PREVIOUSCOMPAREVALUE]) {
        this.addAmendLabelIcon(this.form.get('namedPlace'), this.form.controls);
      }
    }

  }
  updateNarrativeCount() {
    if (this.form.get('shipmentPeriodText').value) {
      const shipmentPeriodTextVal= this.form.get('shipmentPeriodText').value;
      if (shipmentPeriodTextVal.indexOf('\n') > -1) {
        this.form.get('shipmentPeriodText').setValue(shipmentPeriodTextVal.replaceAll(/[\r\n]/g,''));
      }
      const count = this.commonService.counterOfPopulatedData(this.form.get('shipmentPeriodText').value);
      this.form.get('shipmentPeriodText')[this.params][this.enteredCharCount] = count;
    }
  }

  public validateTextAreaCount(form: any, key) {
    if (form && form.get(key)) {
      const count = form.get(key)['params']['enteredCharCount'];
      const maxLimit = form.get(key)['params']['allowedCharCount'];
          if (count > maxLimit){
      const validationError = {
      maxlength: { actualLength: count, requiredLength: maxLimit } };
      form.addFCCValidators(key, Validators.compose([() =>validationError]), 0);
      form.get(key).markAsDirty();
      form.get(key).markAsTouched();
    } 
    form.get(key).updateValueAndValidity();
    form.updateValueAndValidity();
   }
  }

  updateValues() {
    this.onClickPartialshipmentvalue();
    this.onClickTranshipmentvalue();
    this.onClickShipmentPeriodvalue();
    this.onClickShipmentEarliestDate();
    this.onClickShipmentLastDate();
    this.onBlurShipmentPeriodText();
  }
  patchLayoutForReadOnlyMode() {
    if (this.form.getFormMode() === 'view') {

      const controls = Object.keys(this.form.controls);
      let index: any;
      for (index = 0; index < controls.length; index++) {
        this.viewModeChange(this.form, controls[index]);
      }
    }
  }

  ngAfterViewInit(): void {
    if ((this.transmissionMode === FccBusinessConstantsService.SWIFT) ||
    (this.transmissionMode[0] && this.transmissionMode[0].value === FccBusinessConstantsService.SWIFT)) {
    const fields = ['shipmentForm', 'shipmentTo', 'shipmentPlaceOfLoading', 'shipmentPlaceOfDischarge', 'shipmentPeriodText',
    'incoTermsRules', 'purchaseTermsValue', 'namedPlace'];
     fields.forEach(ele => {
      if(typeof this.form.get(ele) != 'undefined' &&
      this.form.get(ele).value != ''){
        this.form.get(ele)?.markAsTouched();
        this.form.get(ele)?.updateValueAndValidity();
      }
     });
   }
   if(this.isEmptyValue(this.form.get('incoTermsRules').value)){
    this.form.get('incoTermsRules').setValue(null);
  }
  }

  ngOnDestroy() {
    this.setNamedPlaceField();
    this.onClickShipmentPeriodvalue();
    this.onClickShipmentEarliestDate();
    this.onClickShipmentLastDate();
    this.setDateValidation();
    this.stateService.setStateSection(FccGlobalConstant.SHIPMENT_DETAILS, this.form, this.isMasterRequired);
  }

  onClickPartialshipmentvalue() {
    this.toggleValue(this.form.get('partialshipmentvalue').value, 'partialshipmentvalue');
  }

  onClickTranshipmentvalue() {
    this.toggleValue(this.form.get('transhipmentvalue').value, 'transhipmentvalue');
  }

  onClickShipmentPeriodvalue() {
    if(this.shipmentStandardConfig === 'false') {
    const shipPeriodValue = this.form.get('shipmentPeriodvalue').value;
      if (shipPeriodValue === FccGlobalConstant.SHIPMENT_PERIOD_NO) {
        this.hideFields = ['shipmentEarliestDate', 'shipmentPeriodText'];
        this.form.get('shipmentPeriodvalue').clearValidators();
        this.form.get('shipmentPeriodText').clearValidators();
        this.form.get('shipmentEarliestDate')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
        this.form.get('shipmentLastDate')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
        this.form.get('shipmentPeriodText')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
        if (this.option !== FccGlobalConstant.TEMPLATE) {
          this.form.get('shipmentLastDate')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
        }
      } else if (shipPeriodValue === FccGlobalConstant.SHIPMENT_PERIOD_YES) {
        this.hideFields = ['shipmentEarliestDate', 'shipmentLastDate'];
        this.form.get('shipmentPeriodvalue').clearValidators();
        this.form.get('shipmentEarliestDate')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
        this.form.get('shipmentLastDate')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
        this.form.get('shipmentPeriodText')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
        if (this.option !== FccGlobalConstant.TEMPLATE) {
          this.form.get('shipmentPeriodText')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
          this.form.get('shipmentPeriodText').addValidators([Validators.required]);
          this.form.get('shipmentPeriodText').setErrors({ required: true });

        }
        if (this.mode === FccGlobalConstant.DRAFT_OPTION) {
          this.form.get('shipmentPeriodText').markAsDirty();
          this.form.get('shipmentPeriodText').markAsTouched();
        }
        this.form.updateValueAndValidity();

      } else if (shipPeriodValue === FccGlobalConstant.SHIPMENT_PERIOD_BETWEEN) {
        this.hideFields = ['shipmentPeriodText'];
        this.form.get('shipmentPeriodvalue').clearValidators();
        this.form.get('shipmentPeriodText').clearValidators();
        this.form.get('shipmentEarliestDate')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
        this.form.get('shipmentPeriodText')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
        this.form.get('shipmentLastDate')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
        if (this.option !== FccGlobalConstant.TEMPLATE) {
          this.form.get('shipmentEarliestDate')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
          this.form.get('shipmentLastDate')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
        }
      }
      if (this.commonService.isNonEmptyValue(this.hideFields)) {
        this.setValueToNull(this.hideFields);
      }
      this.form.get('shipmentPeriodvalue').updateValueAndValidity();
      this.form.get('shipmentPeriodText').updateValueAndValidity();
      this.form.updateValueAndValidity();
    }
  }

  onClickIncoTermsRules(event) {
    if (this.form.get('incoTermsRules').value) {
      this.form.get('purchaseTermsValue')[this.params][this.readonly] = false;
      if (this.option !== FccGlobalConstant.TEMPLATE) {
        this.setMandatoryField(this.form, 'purchaseTermsValue', true);
        this.form.get('purchaseTermsValue')[this.params][FccGlobalConstant.REQUIRED] = true;
        this.form.get('purchaseTermsValue').setValidators([Validators.required]);
        this.form.get('purchaseTermsValue').setErrors({ required: true });
      }
      this.form.get('purchaseTermsValue').updateValueAndValidity();
      this.setPurchaseTerms();
      this.form.get('purchaseTermsValue')?.setValue(this.termValues.filter(
        data => data.value === this.form.get('purchaseTermsValue').value)[0]?.value);
    }
    if (this.commonService.isEmptyValue(this.form.get('incoTermsRules').value)) {
      this.form.get('incoTermsRules').setValue('');
      this.form.get('purchaseTermsValue').setValue('');
      this.form.get('purchaseTermsValue')[this.params][FccGlobalConstant.REQUIRED] = false;
      this.form.get('purchaseTermsValue').clearValidators();
      this.setMandatoryField(this.form, 'purchaseTermsValue', false);
      this.patchFieldParameters(this.form.get('purchaseTermsValue'), { options: [] });
      this.resetNamedPlace();

      if(event && event.value === '') {
        this.handleIncoFieldsForAmend();
      }
    }
    this.removeMandatory(['purchaseTermsValue']);
  }

  handleIncoFieldsForAmend() {
    if(this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      this.addAmendLabelIcon(this.form.get('purchaseTermsValue'), this.form.controls);
      this.addAmendLabelIcon(this.form.get('namedPlace'), this.form.controls);
    }
  }

  onBlurIncoTermsRules() {
    if(this.isEmptyValue(this.form.get('incoTermsRules').value)){
      this.form.get('incoTermsRules').setValue(null);
    }
  }

  setPurchaseTermField() {
    if (this.form.get('incoTermsRules').value) {
      this.form.get('purchaseTermsValue')[this.params][this.readonly] = false;
      if (this.option !== FccGlobalConstant.TEMPLATE)
      {
        this.setMandatoryField(this.form, 'purchaseTermsValue', true);
        this.form.get('purchaseTermsValue')[this.params][FccGlobalConstant.REQUIRED] = true;
        this.setMandatoryField(this.form, 'purchaseTermsValue', true);
        this.form.get('purchaseTermsValue').setValidators([Validators.required]);
        this.form.get('purchaseTermsValue').setErrors({ required: true });
      }
      this.form.get('purchaseTermsValue').markAsDirty();
      this.form.get('purchaseTermsValue').markAsTouched();
      this.form.get('purchaseTermsValue').updateValueAndValidity();
      this.setPurchaseTerms();
    }
    if (this.form.get('purchaseTermsValue').value) {
      this.setNamedPlaceField();
    }
    if (this.form.get('purchaseTermsValue').value === '') {
     this.resetNamedPlace();
    }
  }

  resetNamedPlace(){
    this.form.get('namedPlace').reset();
    this.form.get('namedPlace').setValue('');
    this.updateCount(FccGlobalConstant.NAMED_PLACE);
    this.form.get('namedPlace').clearValidators();
    this.form.get('namedPlace').setErrors({ required: false });
    this.form.get('namedPlace')[this.params][FccGlobalConstant.REQUIRED] = false;
    this.form.get('namedPlace')[this.params][FccGlobalConstant.READONLY] = true;
    this.form.get('namedPlace').updateValueAndValidity();
  }

  setNamedPlaceField() {
    if (this.commonService.isnonEMptyString(this.form.get('purchaseTermsValue').value)) {
      if (this.option !== FccGlobalConstant.TEMPLATE) {
        this.form.get('namedPlace')[this.params][FccGlobalConstant.REQUIRED] = true;
        this.form.get('namedPlace').setValidators([Validators.required]);
      }
      if ((this.form.get('namedPlace').value === '' || this.form.get('namedPlace').value === null)
      && this.form.get('namedPlace').value !== undefined) {
        if (this.option !== FccGlobalConstant.TEMPLATE) {
          this.form.get('namedPlace').setErrors({ required: true });
        }
        this.form.get('namedPlace')[this.params][this.readonly] = false;
        this.form.get('namedPlace').markAsDirty();
        this.form.get('namedPlace').markAsTouched();
        this.form.get('namedPlace').updateValueAndValidity();
        if (this.transmissionMode === FccBusinessConstantsService.SWIFT){
          this.form.get('namedPlace').setValidators([Validators.pattern(this.swiftZchar)]);
        }
      }
    }
  }

  setDateValidation() {
    const shipPeriodValue = this.form.get('shipmentPeriodvalue').value;
    const shipmentEarliestDate = this.form.get('shipmentEarliestDate').value;
    const shipmentLastDate = this.form.get(FccGlobalConstant.SHIPMENT_DATE_FIELD).value;
    if((this.shipmentStandardConfig === 'false') && (shipPeriodValue === FccGlobalConstant.SHIPMENT_PERIOD_BETWEEN)){
      if ((shipmentEarliestDate === '' || shipmentEarliestDate === null) && shipmentEarliestDate !== undefined) {
        if (this.option !== FccGlobalConstant.TEMPLATE) {
          this.form.get('shipmentEarliestDate')[this.params][FccGlobalConstant.REQUIRED] = true;
          this.form.get('shipmentEarliestDate').setValidators([Validators.required]);
          this.form.get('shipmentEarliestDate').setErrors({ required: true });
        }
    }
    if ((shipmentLastDate === '' || shipmentLastDate === null) && shipmentLastDate !== undefined) {
      if (this.option !== FccGlobalConstant.TEMPLATE) {
        this.form.get(FccGlobalConstant.SHIPMENT_DATE_FIELD)[this.params][FccGlobalConstant.REQUIRED] = true;
        this.form.get(FccGlobalConstant.SHIPMENT_DATE_FIELD).setValidators([Validators.required]);
        this.form.get(FccGlobalConstant.SHIPMENT_DATE_FIELD).setErrors({ required: true });
      }
  }
  }
}

setValueToNull(fieldName: any[]) {
  let index: any;
  if (fieldName) {
    for (index = 0; index < fieldName.length; index++) {
      this.form.controls[fieldName[index]].setValue('');
    }
  }
}

  onClickPurchaseTermsValue(event) {
    const termsValue = event.value;
    if (this.commonService.isNonEmptyValue(termsValue)) {
      if (termsValue !== '') {
        if (this.option !== FccGlobalConstant.TEMPLATE) {
          this.form.get('namedPlace')[this.params][FccGlobalConstant.REQUIRED] = true;
          this.form.get('namedPlace').setValidators([Validators.required]);
          this.form.get('namedPlace').setErrors({ required: true });
        }
        this.form.get('namedPlace')[this.params][this.readonly] = false;
        this.form.get('namedPlace').markAsDirty();
        this.form.get('namedPlace').markAsTouched();
        this.form.get('namedPlace').updateValueAndValidity();
        if (this.transmissionMode === FccBusinessConstantsService.SWIFT){
          this.form.get('namedPlace').setValidators([Validators.pattern(this.swiftZchar)]);
        }
      } else if (termsValue === '') {
        this.form.get('namedPlace').reset();
        this.form.get('namedPlace').clearValidators();
        this.form.get('namedPlace').setErrors({ required: false });
        this.form.get('namedPlace')[this.params][FccGlobalConstant.REQUIRED] = false;
        this.form.get('namedPlace')[this.params][this.readonly] = true;
      }
      this.form.get('namedPlace').updateValueAndValidity();
    } else {
      if(this.commonService.isEmptyValue(this.form.get('purchaseTermsValue').value)) {
        this.form.get('namedPlace').clearValidators();
        this.form.get('namedPlace').setErrors({ required: false });
        this.form.get('namedPlace')[this.params][this.readonly] = true;
        this.form.get('namedPlace')[this.params][FccGlobalConstant.REQUIRED] = false;
        this.form.get('namedPlace').updateValueAndValidity();
      }
    }
  }

  toggleValue(value, feildValue) {
    if (value === 'CONDITIONAL') {
      this.form.get(feildValue)[this.params][this.warning] = `${this.translationService.instant(this.warningmessage)}`;
    } else {
      this.form.get(feildValue)[this.params][this.warning] = '';
    }
  }

  onClickShipmentEarliestDate() {
    this.calculateShipmentEarliestDate();
  }
  onBlurShipmentEarliestDate(){
    this.calculateShipmentLastDate();
  }

  calculateShipmentEarliestDate(){
    const shipmentDate = this.form.get('shipmentEarliestDate');
    const shipmentEarliestDate = this.form.get('shipmentEarliestDate').value;
    const shipmentLastDate = this.form.get(FccGlobalConstant.SHIPMENT_DATE_FIELD).value;
    const expDate = this.stateService.getSectionData(FccGlobalConstant.GENERAL_DETAILS).get('expiryDate').value;
    if (((shipmentLastDate && (shipmentLastDate !== null || shipmentLastDate.value !== '' || shipmentLastDate !== undefined))
      && (shipmentEarliestDate && (shipmentEarliestDate !== null || shipmentEarliestDate.value !== '' ||
      shipmentEarliestDate !== undefined))) && (shipmentEarliestDate >= shipmentLastDate)) {
      shipmentDate.setValidators([earlierDateGreaterThanLastDate]);
      shipmentDate.updateValueAndValidity();
    }
    else if (((expDate && (expDate !== null || expDate.value !== '' || expDate !== undefined))
      && (shipmentEarliestDate && (shipmentEarliestDate !== null || shipmentEarliestDate.value !== '' ||
      shipmentEarliestDate !== undefined))) && (shipmentEarliestDate > expDate)){
      shipmentDate.setValidators([earlierDateGreaterThanExpiryDate]);
      shipmentDate.updateValueAndValidity();
    }
    else {
      this.form.get(FccGlobalConstant.SHIPMENT_DATE_FIELD).clearValidators();
      this.form.get(FccGlobalConstant.SHIPMENT_DATE_FIELD).updateValueAndValidity();
       if (!shipmentDate.errors?.invalidDate) {
        shipmentDate.clearValidators();
        shipmentDate.updateValueAndValidity();
      }
    }
 }

 calculateShipmentLastDate(){
    const shipmentEarliestDate = this.form.get('shipmentEarliestDate').value;
    const lastshipmentdate = this.form.get('shipmentLastDate').value;
    const shipPeriodValue = this.form.get('shipmentPeriodvalue').value;
    if (((shipmentEarliestDate && (shipmentEarliestDate !== null || shipmentEarliestDate.value !== '' ||
      shipmentEarliestDate !== undefined)) || (shipPeriodValue === FccGlobalConstant.SHIPMENT_PERIOD_NO))
      && (lastshipmentdate !== null && lastshipmentdate !== '' && this.expiryDate !== '' && lastshipmentdate > this.expiryDate)) {
      this.form.get('shipmentLastDate').setValidators([compareLastShipmentDate]);
      this.form.get('shipmentLastDate').updateValueAndValidity();
    } else if ((lastshipmentdate && (lastshipmentdate !== null || lastshipmentdate.value !== '' || lastshipmentdate !== undefined)) &&
      (shipmentEarliestDate && (this.form.get(FccGlobalConstant.SHIPMENT_DATE_FIELD).value <= shipmentEarliestDate))) {
      this.form.get('shipmentLastDate').setValidators([lastDateLesserThanEarlierDate]);
      this.form.get('shipmentLastDate').updateValueAndValidity();
    } else {
      if (!this.form.get('shipmentEarliestDate').errors?.invalidDate) {
        this.form.get('shipmentEarliestDate').clearValidators();
        this.form.get('shipmentEarliestDate').updateValueAndValidity();
      }
      this.form.get(FccGlobalConstant.SHIPMENT_DATE_FIELD).clearValidators();
      this.form.get(FccGlobalConstant.SHIPMENT_DATE_FIELD).updateValueAndValidity();
    }
 }

  onClickShipmentLastDate() {
    if (this.shipmentStandardConfig === 'true') {
    if (this.form.get(FccGlobalConstant.SHIPMENT_DATE_FIELD).value && this.expiryDateBackToBack &&
      this.form.get(FccGlobalConstant.SHIPMENT_DATE_FIELD).value > this.expiryDateBackToBack) {
      this.form.get(FccGlobalConstant.SHIPMENT_DATE_FIELD).setValidators([compareNewExpiryDateToOld]);
      this.form.get(FccGlobalConstant.SHIPMENT_DATE_FIELD).updateValueAndValidity();
    } else {
      this.form.get(FccGlobalConstant.SHIPMENT_DATE_FIELD).clearValidators();
      this.form.get(FccGlobalConstant.SHIPMENT_DATE_FIELD).updateValueAndValidity();
    }
    const lastshipmentdate = this.form.get('shipmentLastDate').value;
    const previewScreenToggleControls = ['shipmentPeriodText'];
    if (lastshipmentdate !== null && lastshipmentdate !== '') {
      this.form.get('shipmentPeriodText')[this.params][this.readonly] = true;
      this.form.controls[this.shipmentPeriodTxt].disable();
      this.form.get('shipmentLastDate')[this.params][this.warning] = `${this.translationService.instant(this.mutualExclusiveMessage)}`;
      this.togglePreviewScreen(this.form, previewScreenToggleControls, false);
    } else if (lastshipmentdate === null || lastshipmentdate === '') {
      this.patchFieldParameters(this.form.get('shipmentPeriodText'), { readonly: false });
      this.form.controls[this.shipmentPeriodTxt].enable();
      this.form.get('shipmentPeriodText')[this.params][this.rendered] = true;
      this.form.get('shipmentLastDate')[this.params][this.warning] = FccGlobalConstant.EMPTY_STRING;
      this.togglePreviewScreen(this.form, previewScreenToggleControls, true);
    }
    if (lastshipmentdate !== null && lastshipmentdate !== '' && this.expiryDate !== '' && lastshipmentdate > this.expiryDate) {
      this.form.get('shipmentLastDate').setValidators([compareLastShipmentDate]);
      this.form.get('shipmentLastDate').updateValueAndValidity();
    } else {
      this.form.get('shipmentLastDate').clearValidators();
      this.form.get('shipmentLastDate').updateValueAndValidity();
    }
    this.form.get('shipmentPeriodText').updateValueAndValidity();
    this.form.updateValueAndValidity();
    } else {
      this.calculateShipmentLastDate();
    }
  }
  onBlurShipmentLastDate() {
    this.onBlurLastShipmentDate();
  }
  onBlurLastShipmentDate() {
    const lastshipmentdate = this.form.get('shipmentLastDate').value;
    const previewScreenToggleControls = ['shipmentPeriodText'];
    if (lastshipmentdate !== null && lastshipmentdate !== '' && this.shipmentStandardConfig === 'true') {
      this.form.get('shipmentPeriodText')[this.params][this.readonly] = true;
      this.form.controls[this.shipmentPeriodTxt].disable();
      this.form.get('shipmentLastDate')[this.params][this.warning] = `${this.translationService.instant(this.mutualExclusiveMessage)}`;
      this.togglePreviewScreen(this.form, previewScreenToggleControls, false);
    } else if ((lastshipmentdate === null || lastshipmentdate === '') && this.shipmentStandardConfig === 'true') {
      this.patchFieldParameters(this.form.get('shipmentPeriodText'), { readonly: false });
      this.form.controls[this.shipmentPeriodTxt].enable();
      this.form.get('shipmentPeriodText')[this.params][this.rendered] = true;
      this.togglePreviewScreen(this.form, previewScreenToggleControls, true);
      this.form.get('shipmentLastDate')[this.params][this.warning] = FccGlobalConstant.EMPTY_STRING;
    }
    if (lastshipmentdate !== null && lastshipmentdate !== '' && lastshipmentdate > this.expiryDate && this.expiryDate !== '') {
      this.form.get('shipmentLastDate').setValidators([compareLastShipmentDate]);
      this.form.get('shipmentLastDate').updateValueAndValidity();
    } else {
      this.form.get('shipmentLastDate').clearValidators();
      this.form.get('shipmentLastDate').updateValueAndValidity();
    }
    if(this.shipmentStandardConfig === 'false') {
      const shipPeriodValue = this.form.get('shipmentPeriodvalue').value;
      if(shipPeriodValue === FccGlobalConstant.SHIPMENT_PERIOD_BETWEEN){
        this.calculateShipmentLastDate();
        this.calculateShipmentEarliestDate();
      }
    }
    this.form.get('shipmentPeriodText').updateValueAndValidity();
    this.form.updateValueAndValidity();
  }
  onBlurShipmentPeriodText() {
    const shipmentPeriod = this.form.get('shipmentPeriodText').value;
    const previewScreenToggleControls = ['shipmentLastDate'];
    if (this.shipmentStandardConfig === 'true') {
    if (this.form.get('shipmentPeriodText')['type'] === 'highlight-texteditor' &&
    this.form.get('shipmentPeriodText').value === '\n') {
      this.form.get('shipmentPeriodText').setValue('');
      this.form.get('shipmentPeriodText').updateValueAndValidity();
    }
      if (shipmentPeriod !== null && shipmentPeriod !== '') {
        this.form.get('shipmentLastDate').setValue('');
        this.patchFieldParameters(this.form.get('shipmentLastDate'), { readonly: true });
        this.form.controls[this.shipmentDate].disable();
        this.togglePreviewScreen(this.form, previewScreenToggleControls, false);
        this.form.get('shipmentLastDate')[this.params][this.warning] = `${this.translationService.instant(this.mutualExclusiveMessage)}`;
        this.validateCharCount();

      } else if (this.commonService.isEmptyValue(shipmentPeriod)) {
        this.form.get('shipmentPeriodText').setErrors(null);
        this.patchFieldParameters(this.form.get('shipmentLastDate'), { readonly: false });
        this.form.controls[this.shipmentDate].enable();
        this.togglePreviewScreen(this.form, previewScreenToggleControls, true);
        this.form.get('shipmentLastDate')[this.params][this.warning] = FccGlobalConstant.EMPTY_STRING;
      }
      this.form.get('shipmentLastDate').updateValueAndValidity();
      this.form.updateValueAndValidity();
    }

    if (this.shipmentStandardConfig === 'false' && shipmentPeriod !== null && shipmentPeriod !== '') {
      if (this.transmissionMode === FccBusinessConstantsService.SWIFT) {
        this.form.get('shipmentPeriodText').setValidators([Validators.pattern(this.enquiryRegex)]);
        this.form.get('shipmentPeriodText').updateValueAndValidity();
        this.form.updateValueAndValidity();
      }
    }
    if ((this.transmissionMode === FccBusinessConstantsService.SWIFT) ||
    (this.transmissionMode[0] && this.transmissionMode[0].value === FccBusinessConstantsService.SWIFT) ||
   (this.form.get('shipmentPeriodvalue').value === FccGlobalConstant.SHIPMENT_PERIOD_YES) ) {
      if(this.commonService.swiftVersion >= FccGlobalConstant.SWIFT_2023){
        this.form.get('shipmentPeriodText').clearValidators();
        this.form.get('shipmentPeriodText').setErrors(null);
        this.form.get('shipmentPeriodText').setValidators(null);
        this.form.get('shipmentPeriodText').setValidators([Validators.pattern(this.swiftZchar)]);
        this.form.get('shipmentPeriodText').updateValueAndValidity();
        this.form.updateValueAndValidity();
        }
        else{
          this.form.get('shipmentPeriodText').setValidators([Validators.pattern(this.enquiryRegex)]);
          this.form.get('shipmentPeriodText').updateValueAndValidity();
        }
    }
  }

  validateCharCount() {
    this.updateNarrativeCount();
    const count = this.form.get('shipmentPeriodText')[this.params][this.enteredCharCount];
    const shipmentPeriodTextReqLen = this.form.get('shipmentPeriodText')[this.params][this.allowedCharCount];
    const validationError = {
      maxlength: { actualLength: count, requiredLength: shipmentPeriodTextReqLen } };
    if (count > shipmentPeriodTextReqLen) {
      this.form.addFCCValidators('shipmentPeriodText', Validators.compose([() =>validationError]), 0);
      this.form.get('shipmentPeriodText').markAsDirty();
      this.form.get('shipmentPeriodText').markAsTouched();
      this.form.get('shipmentPeriodText').setErrors({ maxlength: true });
    }
    this.form.get('shipmentPeriodText').updateValueAndValidity();
    this.form.updateValueAndValidity();
  }

  initializeFormGroup() {
    this.form = this.stateService.getSectionData(this.sectionName, FccGlobalConstant.PRODUCT_LC, this.isMasterRequired);
    this.patchFieldParameters(this.form.get('incoTermsRules'), { options: this.incoTermsRules });
    this.patchFieldParameters(this.form.get('purchaseTermsValue'), { amendinfo: true });
    if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      this.form.get('shipmentPeriod')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      this.amendFormFields();
    }
  }

  updateshipmentPeriodTextField()
  {
    const defaultParamFieldName = this.lcConstant.shipmentPeriod;
    const defaultParamModeOfTransmission = ((this.transmissionMode === FccBusinessConstantsService.SWIFT) ||
    (this.transmissionMode[0] && this.transmissionMode[0].value === FccBusinessConstantsService.SWIFT))
      ? FccBusinessConstantsService.SWIFT : FccConstants.DEFAULT_CRITERIA;
      this.paramFieldMaxRowCount = 6;
      this.paramFieldMaxColumnCount = 65;
      this.paramFieldMaxAllowedChars = 390;

    const productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
    if(productCode && (productCode === FccGlobalConstant.PRODUCT_LC) && this.transmissionMode) {

      this.commonService.getParameterConfiguredValues(FccGlobalConstant.PRODUCT_LC,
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
    //const maxAllowedLength = (Number(this.paramFieldMaxAllowedChars) + Number(this.paramFieldMaxRowCount - 1));
    //this.patchFieldParameters(this.form.get('shipmentPeriodText'), { maxlength: maxAllowedLength });
    this.patchFieldParameters(this.form.get('shipmentPeriodText'), { allowedCharCount: this.paramFieldMaxAllowedChars });
    this.patchFieldParameters(this.form.get('shipmentPeriodText'), { cols: this.paramFieldMaxColumnCount });
    this.patchFieldParameters(this.form.get('shipmentPeriodText'), { maxRowCount: this.paramFieldMaxRowCount });
    this.form.get('shipmentPeriodText').updateValueAndValidity();
  }
  amendFormFields() {
    const purchaseTermsValue = this.stateService.getValue('shipmentDetails', 'purchaseTermsValue', false);
    const incoTermsRules = this.stateService.getValue('shipmentDetails', 'incoTermsRules', false);
    if (purchaseTermsValue !== undefined && purchaseTermsValue !== '') {
      this.setPurchaseTerms();
      const exist = this.termValues.filter(task => task.label === purchaseTermsValue);
      if (exist.length > 0) {
        this.form.get('purchaseTermsValue').setValue(this.termValues.filter(
          task => task.label === purchaseTermsValue)[0].value);
      }
    }
    if ((incoTermsRules !== undefined && incoTermsRules !== '')) {
      const exist = this.incoTermsRules.filter(task => task.label === incoTermsRules);
      if (exist.length > 0) {
      this.form.get('incoTermsRules').setValue(this.incoTermsRules.filter(
        task => task.label === incoTermsRules)[0].value);
      }
    }
    if ((this.mode !== FccGlobalConstant.VIEW_MODE && this.operation !== FccGlobalConstant.PREVIEW) ||
    (this.mode === FccGlobalConstant.VIEW_MODE && this.operation === FccGlobalConstant.LIST_INQUIRY)) {
    this.amendCommonService.setValueFromMasterToPrevious(this.sectionName);
    }
  }

  onChangeincoTermsRules() {
    this.form.get('purchaseTermsValue').setValue('');
    this.form.get('namedPlace').setValue('');
    this.setMandatoryField(this.form, 'namedPlace', false);
    this.form.get('namedPlace').updateValueAndValidity();
  }

  removeMandatory(fields: any) {
    if (this.option === FccGlobalConstant.TEMPLATE) {
      this.setMandatoryFields(this.form, fields, false);
    }
  }

  getIncotermsDetails() {
    this.corporateCommonService.getValues(this.fccGlobalConstantService.incotermDetails).subscribe(
      response => {
        if (response.status === FccGlobalConstant.LENGTH_200) {
          const sectionForm : FCCFormGroup= this.stateService.getSectionData(FccGlobalConstant.BANK_DETAILS);
          const sectionForm2 : FCCFormGroup = sectionForm.get('issuingBank') as FCCFormGroup;
          let bankName;
          if (this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE) === FccGlobalConstant.N002_AMEND) {
            bankName = sectionForm2.get('bankNameList')[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] ?
                sectionForm2.get('bankNameList')[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS][0]?.value :
                sectionForm2.get('bankNameList').value;
          } else {
            bankName = sectionForm2.get('bankNameList').value;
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
  }

  setPurchaseTerms() {
    const incotermValue = this.form.get('incoTermsRules').value;
    const sectionForm : FCCFormGroup = this.stateService.getSectionData(FccGlobalConstant.BANK_DETAILS);
    const sectionForm2 : FCCFormGroup = sectionForm.get('issuingBank') as FCCFormGroup;
    let bankName;
    if(sectionForm2 && sectionForm2.get('bankNameList')) {
      if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
        bankName = sectionForm2.get('bankNameList')[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS] ?
                  sectionForm2.get('bankNameList')[FccGlobalConstant.PARAMS][FccGlobalConstant.OPTIONS][0]?.value :
                  sectionForm2.get('bankNameList').value;
      } else {
        bankName = sectionForm2.get('bankNameList').value;
      }
    }
    if (bankName !== undefined || bankName !== '') {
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
                this.termValues.push({ label: `${this.translationService.instant(incoparams[k])}`, value: incoparams[k] });
              }

            }
          }
        }

      }
    }
    }
    this.patchFieldParameters(this.form.get('purchaseTermsValue'), { options: this.termValues });
  }
  clearingFormValidators(fields: any){
    for (let i = 0; i < fields.length; i++) {
      this.form.get(fields[i]).clearValidators();
    }
  }

  onKeyupShipmentForm()
  {
    this.renderValue(FccGlobalConstant.SHIPMENT_FORM);
    this.updateCount(FccGlobalConstant.SHIPMENT_FORM);
  }
  onBlurShipmentForm()
  {
    this.renderValue(FccGlobalConstant.SHIPMENT_FORM);
    this.updateCount(FccGlobalConstant.SHIPMENT_FORM);
  }
  onKeyupShipmentTo()
  {
    this.renderValue(FccGlobalConstant.SHIPMENT_TO);
    this.updateCount(FccGlobalConstant.SHIPMENT_TO);
  }
  onBlurShipmentTo()
  {
    this.renderValue(FccGlobalConstant.SHIPMENT_TO);
    this.updateCount(FccGlobalConstant.SHIPMENT_TO);
  }
  onClickShipmentName() {
    this.renderValue(FccGlobalConstant.SHIP_NAME);
    this.updateCount(FccGlobalConstant.SHIP_NAME);
  }
  onBlurShipmentName() {
    this.renderValue(FccGlobalConstant.SHIP_NAME);
    this.updateCount(FccGlobalConstant.SHIP_NAME);
  }
  onKeyupShipmentName() {
    this.renderValue(FccGlobalConstant.SHIP_NAME);
    this.updateCount(FccGlobalConstant.SHIP_NAME);
  }
  onKeyupShipmentPlaceOfDischarge()
  {
    this.renderValue(FccGlobalConstant.PLACE_OF_DISCHARGE);
    this.updateCount(FccGlobalConstant.PLACE_OF_DISCHARGE);
  }
  onBlurShipmentPlaceOfDischarge()
  {
    this.renderValue(FccGlobalConstant.PLACE_OF_DISCHARGE);
    this.updateCount(FccGlobalConstant.PLACE_OF_DISCHARGE);
  }
  onKeyupShipmentPlaceOfLoading()
  {
    this.renderValue(FccGlobalConstant.PLACE_OF_LOAD);
    this.updateCount(FccGlobalConstant.PLACE_OF_LOAD);
  }
  onBlurShipmentPlaceOfLoading()
  {
    this.renderValue(FccGlobalConstant.PLACE_OF_LOAD);
    this.updateCount(FccGlobalConstant.PLACE_OF_LOAD);
  }
  onKeyupNamedPlace()
  {
    //This change avoids adding a new line and increase char count on enter
    this.renderValue(FccGlobalConstant.NAMED_PLACE);
    this.updateCount(FccGlobalConstant.NAMED_PLACE);
  }
  onBlurNamedPlace()
  {
    this.renderValue(FccGlobalConstant.NAMED_PLACE);
    this.updateCount(FccGlobalConstant.NAMED_PLACE);
  }
  renderValue(key)
  {
    const data = this.form.get(key).value;
    const checkForValue = this.commonService.isNonEmptyValue(data) ? data.replace( /[\r\n]+/gm, '' ) : '';
    this.form.get(key).setValue(checkForValue);
    this.form.get(key).setErrors({ invalid: checkForValue });
    if(this.transmissionMode === FccBusinessConstantsService.SWIFT
      || (this.transmissionMode[0] && this.transmissionMode[0].value === FccBusinessConstantsService.SWIFT)) {
        this.form.addFCCValidators(key, Validators.pattern(this.swiftZchar), 0);
      }
    this.form.get(key).updateValueAndValidity();
  }
  updateCount(key)
  {
    if (this.form.get(key).value || this.form.get(key).value === '' ) {
      const text = this.form.get(key).value;
      const cols = this.form.get(key)[this.params]['cols'];
      const count = this.commonService.counterOfPopulatedData(text, cols);
      this.form.get(key)[this.params]['enteredCharCount'] = count;
    }
}



}
