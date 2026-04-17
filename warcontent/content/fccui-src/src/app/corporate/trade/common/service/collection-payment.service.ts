import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ProductStateService } from '../../lc/common/services/product-state.service';
import { FccGlobalConstant } from '../../../../common/core/fcc-global-constants';
import { CommonService } from '../../../../common/services/common.service';
import { FCCFormControl, FCCFormGroup } from '../../../../base/model/fcc-control.model';
import { Validators } from '@angular/forms';
import { checkNonZeroTenorValue } from '../../ec/validator/EcValidations';
import { PreviewService } from '../../lc/initiation/services/preview.service';
import { FccTradeFieldConstants } from '../fcc-trade-field-constants';
import { FCCBase } from '../../../../base/model/fcc-base';
import { ProductMappingService } from '../../../../common/services/productMapping.service';
import {
  ConfirmationDialogComponent,
} from '../../lc/initiation/component/confirmation-dialog/confirmation-dialog.component';
import { DialogService } from 'primeng/dynamicdialog';
import { ecAmtSameAsTotalMultiPaymentAmt, multiPaymentMandatoryError, multiPaymentToggleValidation } from '../../../../corporate/trade/lc/initiation/validator/ValidateAmt';
import { CurrencyConverterPipe } from '../../lc/initiation/pipes/currency-converter.pipe';

@Injectable({
  providedIn: 'root'
})
export class CollectionPaymentService {

  currentUpdateIndex;
  /**
   * By default single payment, edit mode is enabled
   */
  userInEditMode = true;
  isFormDirty = false;
  totalAmt = null;
  ecPaymentFieldsList = [
    FccTradeFieldConstants.EC_TENOR_TYPE,
    FccTradeFieldConstants.EC_PAYMENT_REFERENCE,
    FccTradeFieldConstants.EC_DRAFT_TEXT,
    FccTradeFieldConstants.EC_TENOR,
    FccTradeFieldConstants.EC_TENOR_OTHER_DETAILS,
    FccGlobalConstant.EC_MATURITY_DATE,
    FccTradeFieldConstants.INPUT_VAL_NUM,
    FccTradeFieldConstants.INPUT_DAYS,
    FccGlobalConstant.INPUT_FROM,
    FccTradeFieldConstants.PAYMENT_INPUT_SELECT,
    FccTradeFieldConstants.PAYMENT_INPUT_SELECT_OTHER,
    FccTradeFieldConstants.EC_BASE_DATE,
    FccTradeFieldConstants.EC_PAYMENT_TENOR_STATUS,
    FccTradeFieldConstants.EC_PAYMENT_TENOR_ID

  ];
  ecMultiPaymentFieldsList = [
    FccTradeFieldConstants.EC_TENOR_TYPE,
    FccTradeFieldConstants.EC_PAYMENT_REFERENCE,
    FccTradeFieldConstants.EC_DRAFT_TEXT,
    FccTradeFieldConstants.EC_MULTIPAYMENT_CUR_CODE,
    FccTradeFieldConstants.EC_MULTIPAYMENT_AMOUNT,
    FccTradeFieldConstants.TENOR_CLUBBED,
    FccTradeFieldConstants.EC_TENOR,
    FccTradeFieldConstants.EC_TENOR_OTHER_DETAILS,
    FccGlobalConstant.EC_MATURITY_DATE,
    FccTradeFieldConstants.INPUT_VAL_NUM,
    FccTradeFieldConstants.INPUT_DAYS,
    FccGlobalConstant.INPUT_FROM,
    FccTradeFieldConstants.PAYMENT_INPUT_SELECT,
    FccTradeFieldConstants.PAYMENT_INPUT_SELECT_OTHER,
    FccTradeFieldConstants.EC_BASE_DATE,
    FccTradeFieldConstants.EC_PAYMENT_TENOR_STATUS,
    FccTradeFieldConstants.EC_PAYMENT_TENOR_ID
  ];

  ecMultiPaymentFieldVaildation = [
    FccTradeFieldConstants.EC_TENOR_TYPE,
    FccTradeFieldConstants.EC_PAYMENT_REFERENCE,
    FccTradeFieldConstants.EC_DRAFT_TEXT,
    FccTradeFieldConstants.EC_MULTIPAYMENT_CUR_CODE,
    FccTradeFieldConstants.EC_MULTIPAYMENT_AMOUNT,
    FccTradeFieldConstants.EC_TENOR,
    FccTradeFieldConstants.EC_TENOR_OTHER_DETAILS,
    FccGlobalConstant.EC_MATURITY_DATE,
    FccTradeFieldConstants.INPUT_VAL_NUM,
    FccTradeFieldConstants.INPUT_DAYS,
    FccGlobalConstant.INPUT_FROM,
    FccTradeFieldConstants.PAYMENT_INPUT_SELECT,
    FccTradeFieldConstants.PAYMENT_INPUT_SELECT_OTHER,
    FccTradeFieldConstants.EC_BASE_DATE
  ];
  //For adding a first new Payment
  multiPaymentFirstButtons = [
    FccTradeFieldConstants.EC_MULTIPAYMENT_SAVE
    // FccTradeFieldConstants.EC_MULTIPAYMENT_SAVE_AND_NEW
  ];
  //For adding a second new Payment
  multiPaymentNextButtons = [
    FccTradeFieldConstants.EC_MULTIPAYMENT_SAVE,
    // FccTradeFieldConstants.EC_MULTIPAYMENT_SAVE_AND_NEW,
    FccTradeFieldConstants.EC_MULTIPAYMENT_CANCEL
  ];
  //For Edit Payment
  mutliPaymentEditButtons = [
    FccTradeFieldConstants.EC_MULTIPAYMENT_UPDATE,
    FccTradeFieldConstants.EC_MULTIPAYMENT_CANCEL
  ];
  /**
   * Fields Specific to Multipayment
   */
  multiPaymentField = [
    FccTradeFieldConstants.EC_MULTIPAYMENT_CUR_CODE,
    FccTradeFieldConstants.EC_MULTIPAYMENT_AMOUNT
  ];

  multiPaymentAllBtns = [
    FccTradeFieldConstants.EC_MULTIPAYMENT_SAVE,
    // FccTradeFieldConstants.EC_MULTIPAYMENT_SAVE_AND_NEW,
    FccTradeFieldConstants.EC_MULTIPAYMENT_UPDATE,
    FccTradeFieldConstants.EC_MULTIPAYMENT_CANCEL
  ];

  paymentDetailsSection = [
    FccTradeFieldConstants.EC_TENOR_TYPE,
    FccTradeFieldConstants.EC_PAYMENT_REFERENCE,
    FccTradeFieldConstants.EC_DRAFT_TEXT,
    FccTradeFieldConstants.EC_MULTIPAYMENT_CUR_CODE,
    FccTradeFieldConstants.EC_MULTIPAYMENT_AMOUNT,
    FccTradeFieldConstants.EC_TENOR,
    FccTradeFieldConstants.EC_TENOR_OTHER_DETAILS,
    FccGlobalConstant.TENOR_PERIOD,
    'ecPaymentDraftOptions',
    FccGlobalConstant.EC_MATURITY_DATE,
    FccTradeFieldConstants.INPUT_VAL_NUM,
    FccTradeFieldConstants.INPUT_DAYS,
    FccGlobalConstant.INPUT_FROM,
    FccTradeFieldConstants.PAYMENT_INPUT_SELECT,
    FccTradeFieldConstants.PAYMENT_INPUT_SELECT_OTHER,
    FccTradeFieldConstants.EC_BASE_DATE,
    FccTradeFieldConstants.MATURITY_DATE_MSG,
    FccTradeFieldConstants.CALCULATED_MATURITY_DATE_MSG,
    FccTradeFieldConstants.EC_PAYMENT_TENOR_ID
  ];

  FieldsNotApplicableForAmendComparison = [
    FccGlobalConstant.TENOR_PERIOD,
    FccTradeFieldConstants.MATURITY_DATE_MSG,
    FccTradeFieldConstants.CALCULATED_MATURITY_DATE_MSG
  ];

  requiredMultiPaymentControls = [
    FccTradeFieldConstants.EC_TENOR_TYPE,
    FccTradeFieldConstants.EC_MULTIPAYMENT_AMOUNT, 
    FccTradeFieldConstants.EC_TENOR,
    FccTradeFieldConstants.EC_TENOR_OTHER_DETAILS,
    FccGlobalConstant.EC_MATURITY_DATE,
    FccTradeFieldConstants.INPUT_VAL_NUM,
    FccTradeFieldConstants.INPUT_DAYS,
    FccGlobalConstant.INPUT_FROM,
    FccTradeFieldConstants.PAYMENT_INPUT_SELECT,
    FccTradeFieldConstants.PAYMENT_INPUT_SELECT_OTHER,
    FccTradeFieldConstants.EC_BASE_DATE
  ];

  previousValues = {};
  params = FccGlobalConstant.PARAMS;
  previousValue = FccGlobalConstant.PREVIOUSVALUE;

  constructor(protected commonService: CommonService, protected previewService: PreviewService,
    protected translateService: TranslateService, protected stateService: ProductStateService,
    protected productMappingService: ProductMappingService, public dialogService: DialogService,
    protected currencyConverterPipe: CurrencyConverterPipe) {
      this.productMappingService.productCode = FccGlobalConstant.PRODUCT_EC;
      this.productMappingService.subProductCode = FccGlobalConstant.SUBPRODUCT_DEFAULT;
    }

  /**
   * 
   * @param form 
   * 
   * This method will initialize the Tenor Period (Fixed - 01, Calculated - 02) based on incoming data.
   */
  initPaymentDraftOptions(form: FCCFormGroup){
    if ((form.get(FccTradeFieldConstants.INPUT_VAL_NUM) || form.get(FccTradeFieldConstants.INPUT_DAYS) 
      || form.get(FccGlobalConstant.INPUT_FROM)
      || form.get(FccTradeFieldConstants.PAYMENT_INPUT_SELECT) || form.get(FccTradeFieldConstants.EC_BASE_DATE))
      && (form.get(FccTradeFieldConstants.INPUT_VAL_NUM).value || form.get(FccTradeFieldConstants.INPUT_DAYS).value || 
      form.get(FccGlobalConstant.INPUT_FROM).value || form.get(FccTradeFieldConstants.PAYMENT_INPUT_SELECT).value || 
      form.get(FccTradeFieldConstants.EC_BASE_DATE).value)) {
      form.get(FccGlobalConstant.EC_PAYMENT_DRAFT_OPTIONS).setValue('02');
      if (this.stateService.getSectionData(FccGlobalConstant.EC_PAYMENT_DETAILS, undefined, false, FccGlobalConstant.EVENT_STATE)) {
        this.stateService.getSectionData(FccGlobalConstant.EC_PAYMENT_DETAILS, undefined, false, FccGlobalConstant.EVENT_STATE)
          .get(FccGlobalConstant.EC_PAYMENT_DRAFT_OPTIONS).setValue('02');
      }
      if (this.stateService.getSectionData(FccGlobalConstant.EC_PAYMENT_DETAILS, undefined, false, FccGlobalConstant.MASTER_STATE)) {
        this.stateService.getSectionData(FccGlobalConstant.EC_PAYMENT_DETAILS, undefined, false, FccGlobalConstant.MASTER_STATE)
          .get(FccGlobalConstant.EC_PAYMENT_DRAFT_OPTIONS).setValue('02');
      }

    } else if (this.commonService.isNonEmptyField(FccGlobalConstant.EC_MATURITY_DATE, form) &&
      this.commonService.isNonEmptyValue(form.get(FccGlobalConstant.EC_MATURITY_DATE).value) &&
      form.get(FccGlobalConstant.EC_MATURITY_DATE).value !== FccGlobalConstant.EMPTY_STRING) {
      form.get(FccGlobalConstant.EC_PAYMENT_DRAFT_OPTIONS).setValue(FccGlobalConstant.FIXED_MATURITY_DATE_VALUE);
      if (this.stateService.getSectionData(FccGlobalConstant.EC_PAYMENT_DETAILS, undefined, false, FccGlobalConstant.EVENT_STATE)) {
        this.stateService.getSectionData(FccGlobalConstant.EC_PAYMENT_DETAILS, undefined, false, FccGlobalConstant.EVENT_STATE)
          .get(FccGlobalConstant.EC_PAYMENT_DRAFT_OPTIONS).setValue(FccGlobalConstant.FIXED_MATURITY_DATE_VALUE);
      }
    }
    // If the draft against selected is 'Other' in case of multiple payment and no payment is not saved. Then opened from draft,
    // draft against will be empty, but tenor period still rendered. So hiding the fields, until user selects any valid dropdown value 
    else if (form.get(FccTradeFieldConstants.EC_TENOR_TYPE) 
      && !this.commonService.isNonEmptyValue(form.get(FccTradeFieldConstants.EC_TENOR_TYPE).value)){
      form.get(FccGlobalConstant.EC_PAYMENT_DRAFT_OPTIONS)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      form.get(FccGlobalConstant.TENOR_PERIOD)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    }
  }

  /**
   * 
   * @param form 
   * @param mode 
   * 
   * This method will add validators to inputValNum control based on mode.
   */
  addInputValNumValidator(form: FCCFormGroup, mode: string){
    const inputValueNumControl = form.get(FccTradeFieldConstants.INPUT_VAL_NUM);
    if (inputValueNumControl && inputValueNumControl.value !== null && inputValueNumControl.value !== undefined &&
      mode === FccGlobalConstant.DRAFT_OPTION) {
      form.addFCCValidators(FccTradeFieldConstants.INPUT_VAL_NUM, 
        Validators.compose([Validators.pattern(FccGlobalConstant.numberPattern)]), 0);
      form.addFCCValidators(FccTradeFieldConstants.INPUT_VAL_NUM, Validators.compose([checkNonZeroTenorValue]), 0);
    }
  }

  /**
   * 
   * @param form 
   * @param mode 
   * 
   * This method will render maturity date false, if tenor period is calculated & mode is view.
   */
  renderMaturityDate(form: FCCFormGroup, mode: string){
    if (form.get('ecMaturityDate').value === '' && mode === FccGlobalConstant.VIEW) {
      if (form.get(FccTradeFieldConstants.INPUT_VAL_NUM) !== undefined && 
        form.get(FccTradeFieldConstants.INPUT_VAL_NUM).value !== undefined &&
        form.get(FccTradeFieldConstants.INPUT_VAL_NUM).value !== null) {
        form.get('ecMaturityDate')[FccGlobalConstant.PARAMS][FccGlobalConstant.PREVIEW_SCREEN] = false;
      }
    }
  }

  /**
   * 
   * @param form 
   * 
   * This method is applicable for single payment. Since for single payment we are not having onClickSave to
   * add it into the table. This method will get called before save to check if its a single payment &
   * it will add the controls data to table as a single row. We are having one row in table which will be updated
   * in only case of single payment.
   */
  getSinglePaymentData(form: FCCFormGroup){
    if (form.get('ecMultiplePayment').value == 'N') {
      const formData = {};
      let amendStatus = '01';
      if (form.get(FccTradeFieldConstants.EC_PAYMENT_DETAILS_HEADER)) {
        if(this.isFieldAmended(form.get(FccTradeFieldConstants.EC_PAYMENT_DETAILS_HEADER))) {
          amendStatus = FccGlobalConstant.AMEND_STATUS_MODIFIED;
        } else {
          amendStatus = FccGlobalConstant.AMEND_STATUS_UNCHANGED;
        }
      }
      this.ecPaymentFieldsList.forEach(control => {
        // Setting the value as per api mapping expected value
        formData[control] = this.previewService.getPersistenceValue(form.get(control), true, false);
      });

      const formArr = [];
      const tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
      if (tnxTypeCode === FccGlobalConstant.N002_AMEND) {
        formData[FccGlobalConstant.MULTI_PAYMENT_AMEND_STATUS] = amendStatus;
      }
      formArr.push(formData);
      form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.PERSIST_DATA] = formArr;
    }
    form.updateValueAndValidity();

  }

  /**
   * 
   * @param form 
   * 
   * This method will render Tenor (ecTenor) based on Payment Type (ecTermCode) and Draft Against (ecTenorType) values.
   * If ecTermCode is "Sight" or "Other"  and ecTenorType is "Other" then ecTenor will be rendered.
   */
  updateEcTenor(form: FCCFormGroup) {
    const ecTermCode = form.get(FccTradeFieldConstants.EC_TERM_CODE);
    const ecTenorType = form.get(FccTradeFieldConstants.EC_TENOR_TYPE);
    if ((ecTermCode.value === FccGlobalConstant.EC_TERM_CODE_OTHER || ecTermCode.value === FccGlobalConstant.EC_TERM_CODE_SIGHT) 
      && ecTenorType.value == '01' && ecTenorType[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED]) {
      form.get('ecTenor')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
      form.get('ecTenor')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = this.isTemplate() ? false : true;
    } else {
      form.get('ecTenor')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      form.get('ecTenor')[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
      form.get('ecTenor').setValue('');
      form.get('ecTenorOtherDetails')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      form.get('ecTenorOtherDetails')[FccGlobalConstant.PARAMS].required = false;
      form.get('ecTenorOtherDetails').setValue('');
    }
  }

  isTemplate() {
    const option = this.commonService.getQueryParametersFromKey(FccGlobalConstant.OPTION);
    const isTemplate = option === FccGlobalConstant.TEMPLATE;
    return isTemplate;
  }

  renderMultiPaymentToggleBtn(form: FCCFormGroup) {
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response.enableCollectionMultipayment) {
        form.get(FccTradeFieldConstants.EC_MULTIPAYMENT)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
        // If the value is N, then hide in the preview screen
        if (form.get(FccTradeFieldConstants.EC_MULTIPAYMENT).value == 'N') {
          this.commonService.togglePreviewScreen(form, [FccTradeFieldConstants.EC_MULTIPAYMENT], false);
        } else if (form.get(FccTradeFieldConstants.EC_MULTIPAYMENT).value == 'Y') {
          this.commonService.togglePreviewScreen(form, [FccTradeFieldConstants.EC_MULTIPAYMENT], true);
        }
      } else if (!response.enableCollectionMultipayment){
        form.get(FccTradeFieldConstants.EC_MULTIPAYMENT)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      }
    });

  }
  toggleControlsForMultiplePayment(form: FCCFormGroup) {
    this.toggleBackMultiPaymentIfValidationFails(form);
    if (form.get(FccTradeFieldConstants.EC_MULTIPAYMENT).value == 'N' || form.get(FccTradeFieldConstants.EC_MULTIPAYMENT).errors) {
      this.commonService.toggleControls(form, this.multiPaymentField, false);
      this.commonService.setMandatoryFields(form, this.multiPaymentField, false);
      this.commonService.toggleControls(form, this.multiPaymentFirstButtons, false);
      this.commonService.toggleControls(form, this.mutliPaymentEditButtons, false);
      this.commonService.toggleControl(form, FccTradeFieldConstants.EC_MULTIPAYMENT_ADD_NEW, false);
      this.commonService.toggleControls(form, [FccTradeFieldConstants.EC_PAYMENT_TENORS], false);
      this.commonService.togglePreviewScreen(form, ['ecPaymentDetailsheader'], true);
      this.commonService.togglePreviewScreen(form, [FccTradeFieldConstants.EC_MULTIPAYMENT], false);
    } else {
      this.commonService.toggleControls(form, this.multiPaymentField, true);
      this.commonService.setMandatoryFields(form, this.multiPaymentField, this.isTemplate() ? false : true);
      this.commonService.toggleControls(form, this.multiPaymentFirstButtons, true);
      this.commonService.togglePreviewScreen(form, ['ecPaymentDetailsheader'], false);
      this.commonService.togglePreviewScreen(form, [FccTradeFieldConstants.EC_MULTIPAYMENT], true);
    }
    this.resetMultiPaymentTable(form);
    form.updateValueAndValidity();
  }

  resetMultiPaymentTable(form: FCCFormGroup){
    form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA] = [];
    const tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
    if (tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      const persistData = form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.PERSIST_DATA];
      persistData.forEach((data) => {
        data[FccGlobalConstant.MULTI_PAYMENT_AMEND_STATUS] = FccGlobalConstant.AMEND_STATUS_DELETED;
      });
      form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.PERSIST_DATA] = persistData;
    } else {
      form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.PERSIST_DATA] = [];
    }
  }

  toggleBackMultiPaymentIfValidationFails(form: FCCFormGroup){
    
    if (form.get(FccGlobalConstant.CURRENCY) && form.get(FccGlobalConstant.CURRENCY).value ){
      this.changeMultiPaymentCurCode(form);
      form.get(FccTradeFieldConstants.EC_MULTIPAYMENT).clearValidators();
      form.get(FccTradeFieldConstants.EC_MULTIPAYMENT).setErrors(null);
    }else{
      setTimeout(() => {
        form.get(FccTradeFieldConstants.EC_MULTIPAYMENT).setValue('N');
      }, 2000);
      form.addFCCValidators(FccTradeFieldConstants.EC_MULTIPAYMENT,
        Validators.compose([multiPaymentToggleValidation]), 0);
      form.get(FccTradeFieldConstants.EC_MULTIPAYMENT).markAsTouched();
      form.get(FccTradeFieldConstants.EC_MULTIPAYMENT).markAsDirty();
      form.get(FccTradeFieldConstants.EC_MULTIPAYMENT).setErrors({ multiPaymentToggleValidation: true });
    }
    form.get(FccTradeFieldConstants.EC_MULTIPAYMENT).updateValueAndValidity();
  }

  updatePaymentButton(form: FCCFormGroup) {
    const isValid = this.validateFormForMultiPayment(form);
    if (isValid) {
      const formArr = form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA];
      let orgFormArr = form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.PERSIST_DATA];
      const formData = {};
      const orgFormData = {};
      
      this.getFormDataFromControls(form, formData, orgFormData);
      const tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
      if ( (tnxTypeCode === FccGlobalConstant.N002_AMEND) &&
       (this.isNewlyAddedPayment(form.get(FccTradeFieldConstants.EC_PAYMENT_TENOR_ID)?.value, form)) ) {
        formData[FccGlobalConstant.MULTI_PAYMENT_AMEND_STATUS] = FccGlobalConstant.AMEND_STATUS_NEW;
        orgFormData[FccGlobalConstant.MULTI_PAYMENT_AMEND_STATUS] = FccGlobalConstant.AMEND_STATUS_NEW;
      }
      const deletedPaymentTenors = orgFormArr.filter(record => record.amendStatus === FccGlobalConstant.AMEND_STATUS_DELETED);
      const filteredPaymentTenors = orgFormArr.filter(record => record.amendStatus !== FccGlobalConstant.AMEND_STATUS_DELETED);
      orgFormArr = filteredPaymentTenors;
      formArr[this.currentUpdateIndex] = formData;
      orgFormArr[this.currentUpdateIndex] = orgFormData;
      orgFormArr.push(...deletedPaymentTenors);
      form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA] = formArr;
      form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.PERSIST_DATA] = orgFormArr;
      this.currentUpdateIndex = null;
      this.renderPaymentTable(form);
      this.hideAllControlsForPayment(form);
      this.userInEditMode = false;
      this.isFormDirty = false;
    }
  }

  getFormDataFromControls(form: FCCFormGroup, formData, orgFormData) {
    const clubbedFieldsList = form
      .get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.MAT_CLUBBED_FIELDS_LIST];
    const clubbedFieldsMap = new Map();
    const clubbedFieldsWithCriteriaMap = new Map();
    this.productMappingService.getClubbedCriteria(clubbedFieldsList, clubbedFieldsMap, clubbedFieldsWithCriteriaMap);
    let amendStatus = FccGlobalConstant.AMEND_STATUS_UNCHANGED;
    const tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
    this.ecMultiPaymentFieldsList.forEach(controlName => {
      const fieldControl = form.get(controlName);
     if (this.isFieldAmended(fieldControl)) {
        amendStatus = FccGlobalConstant.AMEND_STATUS_MODIFIED;
     }
      if (clubbedFieldsMap.has(controlName)) {
        const fieldsList = clubbedFieldsMap.get(controlName);
        formData[controlName] = this.getClubbedFieldsValueForArray(fieldsList, form);
      } else if (clubbedFieldsWithCriteriaMap.has(controlName)) {
        formData[controlName] = this.getClubbedValue(form, clubbedFieldsWithCriteriaMap.get(controlName));
      } else if (controlName === FccTradeFieldConstants.EC_MULTIPAYMENT_AMOUNT) {
        let iso = this.commonService.isNonEmptyValue(form.get(FccGlobalConstant.CURRENCY).value) ?
        form.get(FccGlobalConstant.CURRENCY).value : '';
        iso = typeof iso === "object" ? iso.currencyCode : iso;
        const amtValue = this.commonService.replaceCurrency(form.get(controlName).value);
        formData[controlName] = this.currencyConverterPipe.transform(amtValue.toString(), iso);
        orgFormData[controlName] = formData[controlName];
      } else if (fieldControl && fieldControl[FccGlobalConstant.VALUE] && this.productMappingService.isCodeField(fieldControl)) {
        const codeId = fieldControl[FccGlobalConstant.PARAMS][FccGlobalConstant.CODE_ID];
        if (this.isTemplate() && (fieldControl as FCCFormControl).key === FccTradeFieldConstants.EC_PAYMENT_TENOR_STATUS){
          formData[controlName] = `—`;
        } else {
          formData[controlName] = this.productMappingService.getCodeFieldDisplayValue(codeId, fieldControl[FccGlobalConstant.VALUE]);
        }
        orgFormData[controlName] = fieldControl[FccGlobalConstant.VALUE];
      } else {
        // Setting the value as per api mapping expected value
        formData[controlName] = this.previewService.getPersistenceValue(form.get(controlName), true, false);
        orgFormData[controlName] = formData[controlName];
      }

    });
    if (tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      formData[FccGlobalConstant.MULTI_PAYMENT_AMEND_STATUS] = amendStatus;
      orgFormData[FccGlobalConstant.MULTI_PAYMENT_AMEND_STATUS] = amendStatus;
    }
  }

  isNewlyAddedPayment(currentPaymentTenorId: string, form: FCCFormGroup) : boolean {
    const previousComparePaymentTenors =
     form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.PREVIOUSCOMPAREVALUE];
     if (previousComparePaymentTenors) {
      const existingPaymentTenorIdList: string[] = previousComparePaymentTenors.map(paymentTenor => paymentTenor.paymentTenorId);
      if (existingPaymentTenorIdList && existingPaymentTenorIdList.length > 0) {
        return !existingPaymentTenorIdList.includes(currentPaymentTenorId);
      }
     }
     return false;
  }

  isFieldAmended(fieldControl): boolean {
    const tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
    return (fieldControl && tnxTypeCode === FccGlobalConstant.N002_AMEND &&
           fieldControl[FccGlobalConstant.PARAMS][FccGlobalConstant.INFO_ICON] &&
           (
             fieldControl[FccGlobalConstant.PARAMS][FccGlobalConstant.INFO_LABEL] === FccGlobalConstant.AMENDED || 
             fieldControl[FccGlobalConstant.PARAMS][FccGlobalConstant.IS_AMENDED_LABEL]
            )
           );
  }

  editPayment(form: FCCFormGroup, index){
    const orgTenors = form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.PERSIST_DATA];
    const filteredPaymentTenors = orgTenors.filter(record => record.amendStatus !== FccGlobalConstant.AMEND_STATUS_DELETED);
    this.currentUpdateIndex = index;
    const paymenTenor = filteredPaymentTenors[index];
    this.paymentDetailsSection.forEach(controlName => {
      if (form.get(controlName)) {
        let data;
        if (paymenTenor[controlName] && this.commonService.isnonEMptyString(paymenTenor[controlName]) && 
        (controlName === FccTradeFieldConstants.EC_BASE_DATE || controlName === FccGlobalConstant.EC_MATURITY_DATE)){
          data = this.commonService.convertDate(paymenTenor[controlName]);
        } else if (paymenTenor[controlName] && this.commonService.isnonEMptyString(paymenTenor[controlName])) {
          data = paymenTenor[controlName];
        }
        const fieldControl = form.get(controlName);
        fieldControl.setValue(data);
        fieldControl.updateValueAndValidity();
      }
    });
    const tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
    if (tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      this.setPreviousValueForCurrentRecord(form, index);
    }
    this.initPaymentDraftOptions(form);
    this.commonService.toggleControls(form, this.multiPaymentField, true);
    this.commonService.toggleControls(form, this.mutliPaymentEditButtons, true);
    this.commonService.toggleControls(form, [FccTradeFieldConstants.EC_MULTIPAYMENT_ADD_NEW, 
      FccTradeFieldConstants.EC_MULTIPAYMENT_SAVE], false);
  }

  setPreviousValueForCurrentRecord(form: FCCFormGroup, index) {
    const orgTenors = form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.PERSIST_DATA];
    const filteredPaymentTenors = orgTenors.filter(record => record.amendStatus !== FccGlobalConstant.AMEND_STATUS_DELETED);
    this.currentUpdateIndex = index;
    const paymenTenor = filteredPaymentTenors[index];

    const deletedPaymentTenors = orgTenors.filter(record => record.amendStatus === FccGlobalConstant.AMEND_STATUS_DELETED);
    const deletePaymentTenorIds = deletedPaymentTenors.map(record => record.paymentTenorId);
   
    // filter the deleted records to avoid index mismatch
    const previousPaymentTenors =
     form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.PREVIOUSVALUE];
    const filteredPreviousPaymentTenors = previousPaymentTenors ?
     previousPaymentTenors.filter(record => !deletePaymentTenorIds.includes(record.paymentTenorId)) : null; 
    const previousPaymentTenor = filteredPreviousPaymentTenors ? filteredPreviousPaymentTenors[index] : null;
   

    const previousComparePaymentTenors =
     form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.PREVIOUSCOMPAREVALUE];
    const filteredPreviousComparePaymentTenors = previousComparePaymentTenors ?
      previousComparePaymentTenors.filter(record => !deletePaymentTenorIds.includes(record.paymentTenorId)) : null;  
    const previousComparePaymentTenor = filteredPreviousComparePaymentTenors ? filteredPreviousComparePaymentTenors[index] : null;

    this.paymentDetailsSection.forEach(controlName => {
      if (form.get(controlName)) {
        let data;
        let previousValue;
        let previousCompareValue;
        if (paymenTenor[controlName] && this.commonService.isnonEMptyString(paymenTenor[controlName]) && 
        (controlName === FccTradeFieldConstants.EC_BASE_DATE || controlName === FccGlobalConstant.EC_MATURITY_DATE)){
          data = this.commonService.convertDate(paymenTenor[controlName]);
          if (previousPaymentTenor) {
            previousValue = previousPaymentTenor[controlName];
          }
          if (previousComparePaymentTenor) {
            previousCompareValue = previousComparePaymentTenor[controlName];
          }
        } else if (paymenTenor[controlName] && this.commonService.isnonEMptyString(paymenTenor[controlName])) {
          data = paymenTenor[controlName];
          if (previousPaymentTenor) {
            previousValue = previousPaymentTenor[controlName];
          }
          if (previousComparePaymentTenor) {
            previousCompareValue = previousComparePaymentTenor[controlName];
          }
        }
        const fieldControl = form.get(controlName);
        fieldControl.setValue(data);
        if (previousValue === undefined) {
          previousValue = '';
        }
        if (previousCompareValue === undefined) {
            previousCompareValue = '';
        }
          fieldControl[FccGlobalConstant.PARAMS] = Object.assign(fieldControl[FccGlobalConstant.PARAMS],
            { previousValue: previousValue, previousCompareValue: previousCompareValue });
        fieldControl.updateValueAndValidity();
      }
    });
    this.addAmendLableForPayment(form);
  }

  deletePayment(form: FCCFormGroup, index){
    const locaKeyValue = this.translateService.instant('paymentConfirmationMsg');
    const dir = localStorage.getItem('langDir');
    const dialogRef = this.dialogService.open(ConfirmationDialogComponent, {
      header: `${this.translateService.instant('deletePayment')}`,
      width: '35em',
      styleClass: 'fileUploadClass',
      style: { direction: dir },
      data: { locaKey: locaKeyValue }
    });
    dialogRef.onClose.subscribe((result: any) => {
      if (result.toLowerCase() === 'yes') {
        const formArr = form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA];
        let orgFormArr = form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.PERSIST_DATA];
        const data = formArr[index];
        const tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
        if (data) {
          formArr.splice(index, 1);
          //update amend status as deleted in case of amendment
          if (tnxTypeCode === FccGlobalConstant.N002_AMEND &&
             (!this.isNewlyAddedPayment(data.paymentTenorId, form))) {
            orgFormArr[index][FccGlobalConstant.MULTI_PAYMENT_AMEND_STATUS] = '04';
          }
          else if (tnxTypeCode === FccGlobalConstant.N002_AMEND &&
            this.isNewlyAddedPayment(data.paymentTenorId, form)) {
            const deletedPaymentTenors = orgFormArr.filter(record => record.amendStatus === FccGlobalConstant.AMEND_STATUS_DELETED);
            const newPaymentTenors = orgFormArr.filter(record => record.amendStatus !== FccGlobalConstant.AMEND_STATUS_DELETED);
            newPaymentTenors.splice(index, 1);
            deletedPaymentTenors.push(...newPaymentTenors);
            orgFormArr = deletedPaymentTenors;
          }
          else {
            orgFormArr.splice(index, 1);
          }
        }
        form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA] = formArr;
        form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.PERSIST_DATA] = orgFormArr;

        if(this.isOnlySightPaymentPresent(form)) {
          form.get(FccGlobalConstant.BILL_OF_EXCHANGE_GENERATION).setValue('N');
          form.get(FccGlobalConstant.BILL_OF_EXCHANGE_GENERATION)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
        }

        this.renderPaymentTable(form);
      }
    });
  }
  
  isOnlySightPaymentPresent(form: FCCFormGroup) {
    const orgTenors = form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.PERSIST_DATA];
    let isOnlySightPayment = true;
    if (orgTenors){
      orgTenors.forEach(paymenTenor => {
        const tenorType = paymenTenor['ecTenorType'];

        if (tenorType === '02' || tenorType === '03') {
          isOnlySightPayment = false;
          return;
        }
      });
    }
   
    return isOnlySightPayment;
  }
 /**
   * Iterates through the multi payment fields, fetched the value for each from the form and pushes to data param of the table. 
   * @param form 
   */
  saveNewPaymentToTable(form: FCCFormGroup){
    const isValid = this.validateFormForMultiPayment(form);
    if (isValid){
      let formArr = form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA];
      let orgFormArr = form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.PERSIST_DATA];
      //Added since for template, user can save without adding any payments. In that case formArr/orgFormArr will be undefined.
      if(formArr === undefined || orgFormArr === undefined){
        formArr = [];
        orgFormArr = [];
      }
      const formData = {};
      const persistantFormData = {};
      this.getFormDataFromControls(form, formData, persistantFormData);
      
      //update amend status for newly added payment in case of amendment
      const tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
      if (tnxTypeCode === FccGlobalConstant.N002_AMEND) {
        formData[FccGlobalConstant.MULTI_PAYMENT_AMEND_STATUS] = '02';
        persistantFormData[FccGlobalConstant.MULTI_PAYMENT_AMEND_STATUS] = '02';
      }
      // setting the payment tenor id as empty for  the newly addde
      formData[FccTradeFieldConstants.EC_PAYMENT_TENOR_ID] = '';
      persistantFormData[FccTradeFieldConstants.EC_PAYMENT_TENOR_ID] = '';
      formArr.push(formData);
      orgFormArr.push(persistantFormData);
      form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA] = formArr;
      form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.PERSIST_DATA] = orgFormArr;
      this.renderPaymentTable(form);
      this.hideAllControlsForPayment(form);
      this.userInEditMode = false;
      this.currentUpdateIndex = null;
      this.isFormDirty = false;
    }
  }

  getClubbedValue(form: FCCFormGroup, clubbedFieldsWithCriterias: Map<string, any>){
    let value = '';
    clubbedFieldsWithCriterias.forEach(clubbedFieldsWithCriteria => {
      const dependControl = clubbedFieldsWithCriteria.get("dependControl");
      const requiredValues = clubbedFieldsWithCriteria.get("requiredValues");

      const fieldsList = clubbedFieldsWithCriteria.get("clubbedFieldsWithCriteria");
      // If the depend control value from the element is equal to the required values defined in the criteria.
      if (requiredValues !== undefined && requiredValues instanceof Array &&
        requiredValues.indexOf(form.get(dependControl).value) > -1) {
        value = this.getClubbedFieldsValueForArray(fieldsList, form);
      }
    });
    return value;
  }

  getClubbedFieldsValueForArray(fieldsList, form: FCCFormGroup) {
    let value = '';
    //Iterate through the clubbed fields, prepare the value and set it against the column.
    fieldsList.forEach(childField => {
      const fieldControl = form.get(childField);
      const previewScreen = fieldControl[FccGlobalConstant.PARAMS][FccGlobalConstant.PREVIEW_SCREEN];
      if (fieldControl.value && previewScreen) {
        value +=
          this.productMappingService.getFieldValueFromApiResponse(form.value, childField, form, childField)
          + FccGlobalConstant.BLANK_SPACE_STRING;
      }
    });
    return value;
  }

  renderPaymentTable(form: FCCFormGroup){
    const paymentTenors = form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS);
    const totalPayment = form.get(FccTradeFieldConstants.EC_MULTIPAYMENT_TOTAL_AMOUNT);
    this.updateTotalPaymentAmount(form);
    const formArr = paymentTenors[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA];
    if (formArr && formArr.length > 0){
      paymentTenors[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
      totalPayment[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = this.isTemplate()? false : true;
    } else {
      paymentTenors[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
      totalPayment[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    }
    paymentTenors.updateValueAndValidity();
  }

  hideAllControlsForPayment(form: FCCFormGroup){
    this.commonService.toggleControls(form, this.paymentDetailsSection, false);
    this.markAllControlsUndirty(form);
    this.commonService.toggleControls(form, this.multiPaymentAllBtns, false);
    this.commonService.toggleControls(form, [FccTradeFieldConstants.EC_MULTIPAYMENT_ADD_NEW], true);
    this.commonService.toggleRequired(false, form, this.requiredMultiPaymentControls);
    this.commonService.removeValidators(form, this.requiredMultiPaymentControls);
    this.currentUpdateIndex = null;
    this.userInEditMode = false;
  }

  checkAndClearAmendLabel(form: FCCFormGroup) {
    const tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
    if (tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      this.commonService.removeAmendIcon(form.get(FccTradeFieldConstants.EC_TENOR_TYPE), form.controls);
        
     }
  }

  onClickAddNewPayment(form: FCCFormGroup){
    this.commonService.toggleControls(form, [FccTradeFieldConstants.EC_MULTIPAYMENT_ADD_NEW], false);
    this.commonService.toggleControls(form, this.multiPaymentNextButtons, true);
    this.userInEditMode = true;
  }

  validateFormForMultiPayment(form: FCCFormGroup){
    let isValid = true;
    form.updateValueAndValidity();
    for (const controlName of this.ecMultiPaymentFieldVaildation) {
      if (form.controls[controlName] && form.controls[controlName].invalid) {
        form.controls[controlName].markAsTouched();
        isValid = false;
      }
    }
    return isValid;
  }

  updateTableCurrency(form: FCCFormGroup){
    if (this.isMultiPayment(form)) {
      const data: any[] = form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA];
      const orgData: any[] = form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.PERSIST_DATA];
      const curCode = form.get(FccGlobalConstant.CURRENCY).value.currencyCode;
      data.forEach((row, index) => {
        row[FccTradeFieldConstants.EC_MULTIPAYMENT_CUR_CODE] = curCode;
        orgData[index][FccTradeFieldConstants.EC_MULTIPAYMENT_CUR_CODE] = curCode;
        let paymentAmt = row[FccTradeFieldConstants.EC_MULTIPAYMENT_AMOUNT];
        if (paymentAmt) {
          paymentAmt = this.currencyConverterPipe.transform(paymentAmt.toString(), curCode);
          row[FccTradeFieldConstants.EC_MULTIPAYMENT_AMOUNT] = paymentAmt;
          orgData[index][FccTradeFieldConstants.EC_MULTIPAYMENT_AMOUNT] = paymentAmt;
        }
      });
      form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA] = data;
      form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.PERSIST_DATA] = orgData;
    }
  }

  updateTotalPaymentAmount(form: FCCFormGroup){
    if (this.isMultiPayment(form)){
      let isHavingErrors = false;
      const data: [] = form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA];
      this.totalAmt = 0;
      data?.forEach((row) => {
        const replacedCurrAmt = this.commonService.replaceCurrency(row[FccTradeFieldConstants.EC_MULTIPAYMENT_AMOUNT]);
        if (replacedCurrAmt) {
          this.totalAmt += parseFloat(replacedCurrAmt);
        } else {
          isHavingErrors = true;
        }
      });
      const curCode = form.get(FccGlobalConstant.CURRENCY).value.currencyCode ?
         form.get(FccGlobalConstant.CURRENCY).value.currencyCode : form.get(FccGlobalConstant.CURRENCY).value;
      const curCodeDisplay = typeof curCode === "object" ? curCode.value : curCode;
      if(!this.isTemplate()) {
        this.validateMultiPaymentAmt(form);
        this.validateMultiPaymentMandatory(form, isHavingErrors);
      }
      const totalAmtWithCurrency = this.currencyConverterPipe.transform(this.totalAmt.toString(), curCodeDisplay);
      form.get(FccTradeFieldConstants.EC_MULTIPAYMENT_TOTAL_AMOUNT).setValue(
        this.translateService.instant('ecPaymentTotalAmtLabel') + " : " +
        curCodeDisplay + " " + totalAmtWithCurrency
      );
    }
  }

  validateMultiPaymentMandatory(form: FCCFormGroup, isHavingErrors: boolean) {
    if (isHavingErrors) {
      form.addFCCValidators(FccTradeFieldConstants.EC_PAYMENT_TENORS,
        Validators.compose([multiPaymentMandatoryError]), 0);
      form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS).setErrors({
        multiPaymentMandatoryError: true
      });

      form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS).markAllAsTouched();
    } else{
      form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS).clearValidators();
      form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS).setErrors(null);
    }
  }

  validateMultiPaymentAmt(form: FCCFormGroup){
    let fieldID = FccGlobalConstant.AMOUNT_FIELD;
    const tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
    if (tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      fieldID = 'newECAmt';
    }
    const replacedCurrAmt = this.commonService.replaceCurrency(form.get(fieldID).value);
    const ecAmt = parseFloat(replacedCurrAmt);

    if (form.get(fieldID).valid && ecAmt && (ecAmt !== this.totalAmt) ){
      form.addFCCValidators(fieldID,
        Validators.compose([ecAmtSameAsTotalMultiPaymentAmt]), 0);
      form.get(fieldID).setErrors({
        ecAmtSameAsTotalMultiPaymentAmt: true
      });

      form.get(fieldID).markAllAsTouched();
    } else if (ecAmt && this.totalAmt && ecAmt === this.totalAmt){
      form.get(fieldID).clearValidators();
      form.get(fieldID).setErrors(null);
    }
  }

  onChangeOfCurrencyConfirm(form: FCCFormGroup){
    const paymentTenors = form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS);
    const formArr = paymentTenors[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA];
    // Showing changeover popup only in case of multipayment is enabled & table has some data
    if (this.isMultiPayment(form) && formArr.length > 0) {
      const locaKeyValue = this.translateService.instant('confirmationMsgForMultiPayment' + FccGlobalConstant.CURRENCY);
      const dir = localStorage.getItem('langDir');
      const dialogRef = this.dialogService.open(ConfirmationDialogComponent, {
        header: `${this.translateService.instant('deleteMsgForMultiPayment' + FccGlobalConstant.CURRENCY)}`,
        width: '35em',
        styleClass: 'fileUploadClass',
        style: { direction: dir },
        data: { locaKey: locaKeyValue }
      });
      return new Promise((resolve) => {
        dialogRef.onClose.subscribe((result: any) => {
          if (result.toLowerCase() === 'yes') {
            this.previousValues[FccGlobalConstant.CURRENCY] = form.get(FccGlobalConstant.CURRENCY).value;
            resolve(true);
          } else {
            if (this.previousValues[FccGlobalConstant.CURRENCY]) {
              form.get(FccGlobalConstant.CURRENCY).setValue(this.previousValues[FccGlobalConstant.CURRENCY]);
            } else {
              this.previousValues[FccGlobalConstant.CURRENCY] = form.get(FccGlobalConstant.CURRENCY).value;
            }
            resolve(false);
          }
        });
        dialogRef.onDestroy.subscribe(() => {
          if (this.previousValues[FccGlobalConstant.CURRENCY]) {
            form.get(FccGlobalConstant.CURRENCY).setValue(this.previousValues[FccGlobalConstant.CURRENCY]);
          } else {
            this.previousValues[FccGlobalConstant.CURRENCY] = form.get(FccGlobalConstant.CURRENCY).value;
          }
          resolve(false);
        });
      });
    } else {
      return new Promise((resolve) => {
        this.previousValues[FccGlobalConstant.CURRENCY] = form.get(FccGlobalConstant.CURRENCY).value;
        resolve(true);
      });
    }
  }

  onChangeOfMultiPaymentDependents(form: FCCFormGroup, controlName) {
    const paymentTenors = form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS);
    const formArr = paymentTenors[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA];
    const ecTogglePreviousVal = this.previousValues[FccTradeFieldConstants.EC_MULTIPAYMENT];
    if (!ecTogglePreviousVal && controlName === FccTradeFieldConstants.EC_MULTIPAYMENT){
      this.resetMultiPaymentTable(form);
      this.previousValues[controlName] = form.get(controlName).value;
      return new Promise((resolve) => {
        resolve(true);
      });
    }
    // Showing changeover popup only in case of multipayment is enabled & table has some data
    if ((controlName === FccTradeFieldConstants.EC_MULTIPAYMENT && form.get(FccTradeFieldConstants.EC_MULTIPAYMENT).value == 'N' 
      && ecTogglePreviousVal === 'Y' && formArr && formArr.length > 0) || 
      (this.isMultiPayment(form) && ecTogglePreviousVal === 'Y' && formArr && formArr.length > 0)) {
      const locaKeyValue = this.translateService.instant('confirmationMsgForMultiPayment' + controlName);
      const dir = localStorage.getItem('langDir');
      const dialogRef = this.dialogService.open(ConfirmationDialogComponent, {
        header: `${this.translateService.instant('deleteMsgForMultiPayment' + controlName)}`,
        width: '35em',
        styleClass: 'fileUploadClass',
        style: { direction: dir },
        data: { locaKey: locaKeyValue }
      });
      return new Promise((resolve) => {
        dialogRef.onClose.subscribe((result: any) => {
          if (result.toLowerCase() === 'yes') {
            this.resetMultiPaymentTable(form);
            this.renderPaymentTable(form);
            this.commonService.toggleControls(form, this.mutliPaymentEditButtons, false);
            this.commonService.toggleControls(form, this.multiPaymentFirstButtons, true);
            this.commonService.toggleControls(form, [FccTradeFieldConstants.EC_MULTIPAYMENT_ADD_NEW], false);
            this.previousValues[controlName] = form.get(controlName).value;
            resolve(true);
          } else {
            if (this.previousValues[controlName]){
              form.get(controlName).setValue(this.previousValues[controlName]);
            } else {
              this.previousValues[controlName] = form.get(controlName).value;
            }

            resolve(false);
          }
        });
        dialogRef.onDestroy.subscribe(()=>{
          if (this.previousValues[controlName]) {
            form.get(controlName).setValue(this.previousValues[controlName]);
          } else {
            this.previousValues[controlName] = form.get(controlName).value;
          }

          resolve(false);
        });
      });
    }else{
      return new Promise((resolve) => {
        this.previousValues[controlName] = form.get(controlName).value;
        resolve(true);
      });
    }
  }

  savePreviousValue(form: FCCFormGroup, controlName){
    this.previousValues[controlName] = form.get(controlName).value;
  }

  changeMultiPaymentCurCode(form: FCCFormGroup){
    const currencyCodeValue = form.get(FccGlobalConstant.CURRENCY).value.currencyCode ?
                       form.get(FccGlobalConstant.CURRENCY).value.currencyCode : form.get(FccGlobalConstant.CURRENCY).value;
    form.get(FccTradeFieldConstants.EC_MULTIPAYMENT_CUR_CODE).setValue(currencyCodeValue);
  }

  onDestroy(){
    this.previousValues = {};
    this.currentUpdateIndex = null;
    this.totalAmt = null;
  }

  checkMultiplePayment(form: FCCFormGroup){
    this.previousValues[FccTradeFieldConstants.EC_MULTIPAYMENT] = form.get(FccTradeFieldConstants.EC_MULTIPAYMENT).value;
    const payments = form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.DATA];
    if (this.isMultiPayment(form) &&
      payments && payments.length > 0){
      this.currentUpdateIndex = null;
      this.changeMultiPaymentCurCode(form);
      this.renderPaymentTable(form);
      //To save the previous values of multiple payment changeover dependent fields in case of draft.
      this.savePreviousValue(form, FccGlobalConstant.CURRENCY);
      this.savePreviousValue(form, FccTradeFieldConstants.EC_TERM_CODE);

      if (!this.isAnyControlDirty(form)) {
        this.hideAllControlsForPayment(form);
        this.userInEditMode = false;
      }else{
        if (payments && payments.length > 0){
          this.commonService.toggleControls(form, this.multiPaymentNextButtons, true);
        } else {
          this.commonService.toggleControls(form, this.multiPaymentFirstButtons, true);
        }
        this.commonService.toggleControls(form, this.multiPaymentField, true);
        this.commonService.setMandatoryFields(form, this.multiPaymentField, this.isTemplate() ? false : true);
      }
    } 
    // In case of Template, if the user has not added any payments, on edit mode,
    // the form will be open with fields rendered respectively to termcode. So rendering save button.
    else if (this.isMultiPayment(form) &&
      (!payments || ( payments && payments.length === 0))){
      this.commonService.toggleControls(form, this.multiPaymentFirstButtons, true);
      this.commonService.toggleControls(form, this.multiPaymentField, true);
      this.userInEditMode = true;
    } else if (!this.isMultiPayment(form)){
      this.commonService.toggleControls(form, [FccTradeFieldConstants.EC_TENOR_TYPE,
      FccTradeFieldConstants.EC_PAYMENT_REFERENCE, FccTradeFieldConstants.EC_DRAFT_TEXT], true);
      this.commonService.toggleControls(form, [FccTradeFieldConstants.EC_MULTIPAYMENT_TOTAL_AMOUNT, 
        ...this.multiPaymentAllBtns, FccTradeFieldConstants.EC_MULTIPAYMENT_ADD_NEW ], false);
      form.get(FccTradeFieldConstants.EC_PAYMENT_TENORS)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = false;
    }
  }

  addAmendLableForPayment(form: FCCFormGroup, type?: string) {
    const tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
    if (tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      this.paymentDetailsSection.forEach(controlName => {
        if (form.get(controlName) && (!this.FieldsNotApplicableForAmendComparison.includes(controlName)) ) {
          const fieldControl = form.get(controlName);
          if (type === 'NEW') {
            fieldControl[FccGlobalConstant.PARAMS] = Object.assign(fieldControl[FccGlobalConstant.PARAMS],
              { previousValue: '', previousCompareValue: '' });
          }
          this.commonService.addAmendLabelIcon(fieldControl, form.controls);                                         
          fieldControl.updateValueAndValidity();
        }
      });
      }
    }


  isAnyControlDirty(form: FCCFormGroup) {
    const controls = this.ecMultiPaymentFieldVaildation;
    const hiddenFieldIndex = controls.indexOf(FccTradeFieldConstants.EC_TENOR_TYPE);
    if (hiddenFieldIndex > -1) {
      controls.splice(hiddenFieldIndex, 1);
    }
    for (const controlName of this.ecMultiPaymentFieldVaildation) {
      if (form.get(controlName).dirty && form.get(controlName).touched ) {
        return true;
      }
    }
    return false;
  }

  markAllControlsUndirty(form: FCCFormGroup) {
    const controls = this.ecMultiPaymentFieldVaildation;
    for (const controlName of controls) {
      const control = form.get(controlName);
      if (control) {
        control.markAsPristine();
        control.markAsUntouched();
      }
    }
  }

  isMultiPayment(form: FCCFormGroup) {
    return form.get(FccTradeFieldConstants.EC_MULTIPAYMENT) && form.get(FccTradeFieldConstants.EC_MULTIPAYMENT).value === 'Y';
  }
}
