import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, DynamicDialogRef } from 'primeng';
import { AmendCommonService } from './../../../../common/services/amend-common.service';

import { FccGlobalConstantService } from '../../../../../common/core/fcc-global-constant.service';
import { FccGlobalConstant } from '../../../../../common/core/fcc-global-constants';
import { FormModelService } from '../../../../../common/services/form-model.service';
import { ResolverService } from '../../../../../common/services/resolver.service';
import { SearchLayoutService } from '../../../../../common/services/search-layout.service';
import { TransactionDetailService } from '../../../../../common/services/transactionDetail.service';
import { FormControlService } from '../../../../../corporate/trade/lc/initiation/services/form-control.service';
import { ProductStateService } from '../../../lc/common/services/product-state.service';
import { SaveDraftService } from '../../../lc/common/services/save-draft.service';
import { CurrencyConverterPipe } from '../../../lc/initiation/pipes/currency-converter.pipe';
import { CustomCommasInCurrenciesPipe } from '../../../lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { FilelistService } from '../../../lc/initiation/services/filelist.service';
import { PrevNextService } from '../../../lc/initiation/services/prev-next.service';
import { UtilityService } from '../../../lc/initiation/services/utility.service';
import { FCCFormGroup } from './../../../../../base/model/fcc-control.model';
import { CodeDataService } from './../../../../../common/services/code-data.service';
import { CommonService } from './../../../../../common/services/common.service';
import { EventEmitterService } from './../../../../../common/services/event-emitter-service';
import { PhrasesService } from './../../../../../common/services/phrases.service';
import { LeftSectionService } from './../../../../common/services/leftSection.service';
import { EcProductComponent } from './../ec-product/ec-product.component';
import { EcProductService } from '../../services/ec-product.service';
import { HOST_COMPONENT } from './../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { CodeData } from '../../../../../common/model/codeData';
import { LcConstant } from '../../../lc/common/model/constant';
import { FccConstants } from '../../../../../common/core/fcc-constants';

@Component({
  selector: 'app-ec-collection-instructions',
  templateUrl: './ec-collection-instructions.component.html',
  styleUrls: ['./ec-collection-instructions.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: EcCollectionInstructionsComponent }]
})
export class EcCollectionInstructionsComponent extends EcProductComponent implements OnInit {

  @Output() messageToEmit = new EventEmitter<string>();

  form: FCCFormGroup;
  module = `${this.translateService.instant('ecCollectionInstructionsDetails')}`;
  contextPath: any;
  tnxTypeCode: any;
  ecTermCode: any;
  params = 'params';
  readonly = 'readonly';
  advPaymtByValues: any;
  advAcptDueDateValues: any;
  advRefusalByValues: any;
  codeIDAdvPaymtBy: any;
  codeIDAdvAcptDueDate: any;
  codeIDAdvRefusalBy: any;
  phrasesResponse: any;
  ecOtherInst = 'ecOtherInst';
  ecNeedReferTo = 'ecNeedReferTo';
  enteredCharCount = 'enteredCharCount';
  mode: any;
  codeData = new CodeData();
  waiveChargesValue: any;
  ecOutStdCurOptions = 'ecOutStdCurOptions';
  waiveCharges= 'waiveCharges';
  lcConstant = new LcConstant();
  paramDataList: any[] = [];
  paramDetailsList: any[] = [];
  maxLength = this.lcConstant.maximumlength;
  maxRowCount = this.lcConstant.maxRowCount;
  paramFieldMaxAllowedChars = 0;
  paramFieldMaxRowCount = 0;
  paramFieldMaxColumnCount = 0;
  needReferToMaxAllowedChars;
  needReferToMaxRowCount;
  needReferToMaxColumnCount;
  constructor(protected commonService: CommonService, protected leftSectionService: LeftSectionService,
              protected router: Router, protected translateService: TranslateService,
              protected prevNextService: PrevNextService, protected searchLayoutService: SearchLayoutService,
              protected utilityService: UtilityService, protected saveDraftService: SaveDraftService,
              protected formModelService: FormModelService, protected formControlService: FormControlService,
              protected stateService: ProductStateService, protected route: ActivatedRoute,
              protected eventEmitterService: EventEmitterService, protected transactionDetailService: TransactionDetailService,
              protected codeDataService: CodeDataService,
              protected fccGlobalConstantService: FccGlobalConstantService, protected phrasesService: PhrasesService,
              protected fileList: FilelistService, protected dialogRef: DynamicDialogRef, protected resolverService: ResolverService,
              protected confirmationService: ConfirmationService, protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe,
              protected currencyConverterPipe: CurrencyConverterPipe,
              protected amendCommonService: AmendCommonService, protected ecProductService: EcProductService) {
    super(eventEmitterService, stateService, commonService, translateService, confirmationService, customCommasInCurrenciesPipe,
      searchLayoutService, utilityService, resolverService, fileList, dialogRef, currencyConverterPipe, ecProductService);
  }

  ngOnInit(): void {
    super.ngOnInit();
    this.mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    this.contextPath = this.fccGlobalConstantService.contextPath;
    this.tnxTypeCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.TNX_TYPE_CODE);
    this.initializeFormGroup();
    this.checkECTenorSight();
    this.updateNarrativeCount();
    this.initializeTerms();
    this.checkECTenor();
    if (this.mode === FccGlobalConstant.DRAFT_OPTION && this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      const productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
      this.amendCommonService.compareTransactionAndMasterForAmend(productCode);
    }
    if (this.mode === FccGlobalConstant.DRAFT_OPTION) {
    this.commonService.validateTextAreaCount(this.form,'ecOtherInst');
    this.commonService.validateTextAreaCount(this.form,'ecNeedReferTo');
    }
  }

  updateNeedReferToField()
  {
    const defaultParamFieldName = this.lcConstant.needReferTo;
    const defaultParamModeOfTransmission = FccConstants.DEFAULT_CRITERIA;
    this.needReferToMaxRowCount = 4;
    this.needReferToMaxColumnCount = 35;
    this.needReferToMaxAllowedChars = 140;

    const productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
    if(productCode && (productCode === 'EC')) {

      this.commonService.getParameterConfiguredValues(FccGlobalConstant.PRODUCT_EC,
        FccGlobalConstant.PARAMETER_P940, defaultParamFieldName, defaultParamModeOfTransmission).subscribe(responseData => {
          if (responseData) {
            this.paramDetailsList = responseData.paramDataList;
            if (this.paramDetailsList !== null && this.paramDetailsList.length > 0) {
              this.paramDetailsList.forEach(element => {
                if (element.data_2 === defaultParamFieldName && element.key_3 === defaultParamModeOfTransmission) {

                        if(element.data_3 && FccConstants.DEFAULT_CRITERIA !== element.data_3){
                          this.needReferToMaxRowCount = element.data_3;
                        }
                        if(element.data_1 && FccConstants.DEFAULT_CRITERIA !== element.data_1){
                          this.needReferToMaxColumnCount = element.data_1;
                        }
                        if((element.data_3 && FccConstants.DEFAULT_CRITERIA !== element.data_3) &&
                           (element.data_1 && FccConstants.DEFAULT_CRITERIA !== element.data_1)) {
                            this.needReferToMaxAllowedChars = Number(this.needReferToMaxRowCount * this.needReferToMaxColumnCount);
                        } else {
                          if(element.data_4 && FccConstants.DEFAULT_CRITERIA !== element.data_4){
                            this.needReferToMaxAllowedChars = element.data_4;
                          }
                        }
                     }
              });
            }
          }
          this.setParameterDataForNeedReferTo();
        });
    }
  }

  setParameterDataForNeedReferTo() {
    // const maxAllowedLength = (Number(this.needReferToMaxAllowedChars) + Number(this.needReferToMaxRowCount - 1));
    // this.patchFieldParameters(this.form.get('ecNeedReferTo'),
    // { maxlength: maxAllowedLength });
    this.patchFieldParameters(this.form.get('ecNeedReferTo'), { fieldSize: this.needReferToMaxColumnCount });
    this.patchFieldParameters(this.form.get('ecNeedReferTo'), { allowedCharCount: this.needReferToMaxAllowedChars });
    this.patchFieldParameters(this.form.get('ecNeedReferTo'), { rows: this.needReferToMaxRowCount });
    this.patchFieldParameters(this.form.get('ecNeedReferTo'), { cols: this.needReferToMaxColumnCount });
    this.patchFieldParameters(this.form.get('ecNeedReferTo'), { maxRowCount: this.needReferToMaxRowCount });
    this.form.get('ecNeedReferTo').updateValueAndValidity();
  }


  updateOtherInstructionField()
  {
    const defaultParamFieldName = this.lcConstant.otherInst;
    const defaultParamModeOfTransmission = FccConstants.DEFAULT_CRITERIA;
    this.paramFieldMaxRowCount = 100;
    this.paramFieldMaxColumnCount = 65;
    this.paramFieldMaxAllowedChars = 450;

    const productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
    if(productCode && (productCode === 'EC')) {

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
    // this.patchFieldParameters(this.form.get('ecOtherInst'),
    // { maxlength: maxAllowedLength });
    this.patchFieldParameters(this.form.get('ecOtherInst'), { fieldSize: this.paramFieldMaxColumnCount });
    this.patchFieldParameters(this.form.get('ecOtherInst'), { allowedCharCount: this.paramFieldMaxAllowedChars });
    this.patchFieldParameters(this.form.get('ecOtherInst'), { rows: this.paramFieldMaxRowCount });
    this.patchFieldParameters(this.form.get('ecOtherInst'), { cols: this.paramFieldMaxColumnCount });
    this.patchFieldParameters(this.form.get('ecOtherInst'), { maxRowCount: this.paramFieldMaxRowCount });
    this.form.get('ecOtherInst').updateValueAndValidity();
  }

  updateNarrativeCount() {
    if (this.form.get('ecNeedReferTo').value) {
      const count = this.commonService.counterOfPopulatedData(this.form.get('ecNeedReferTo').value);
      this.form.get('ecNeedReferTo')[this.params][this.enteredCharCount] = count;
    }
    if (this.form.get('ecOtherInst').value) {
      const count = this.commonService.counterOfPopulatedData(this.form.get('ecOtherInst').value);
      this.form.get('ecOtherInst')[this.params][this.enteredCharCount] = count;
    }
  }
    
  /**
   * Initialise the form from state servic
   */
  initializeFormGroup() {
    const sectionName = FccGlobalConstant.EC_COLLECTION_INSTRUCTIONS_DETAILS;
    this.form = this.stateService.getSectionData(sectionName);
    if (this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      this.amendFormFields();
    }
    if(this.form.get(this.ecOutStdCurOptions).value !== '04'){
      this.waiveChargesValue = this.form.get(this.waiveCharges).value;
    }
    this.onClickEcOutStdCurOptions();
    if (this.tnxTypeCode === FccGlobalConstant.N002_NEW || this.tnxTypeCode === FccGlobalConstant.N002_AMEND) {
      this.updateOtherInstructionField();
      this.updateNeedReferToField();
    }
  }

  amendFormFields() {
    this.amendCommonService.setValueFromMasterToPrevious(FccGlobalConstant.EC_COLLECTION_INSTRUCTIONS_DETAILS);
  }

  checkECTenor() {
    this.ecTermCode = this.stateService.getSectionData(FccGlobalConstant.EC_PAYMENT_DETAILS).get(FccGlobalConstant.EC_TERM_CODE).value;
    const advAcptDueDateControl = this.form.get(FccGlobalConstant.ADV_ACPT_DUE_DATE);

      if (this.ecTermCode && this.ecTermCode === FccGlobalConstant.EC_TERM_CODE_SIGHT && 
          advAcptDueDateControl && !advAcptDueDateControl.value) {
          advAcptDueDateControl.setValue('');
          advAcptDueDateControl.disable();
      } else {
        advAcptDueDateControl.enable();
      }
  }

  onClickAdvPaymtBy() {
    const eventDataArray = [];
    this.codeIDAdvPaymtBy = this.form.get(FccGlobalConstant.ADV_PAYMT_BY)[FccGlobalConstant.PARAMS][FccGlobalConstant.CODE_ID];
    this.codeData.codeId = this.codeIDAdvPaymtBy;
    this.codeData.productCode = FccGlobalConstant.PRODUCT_EC;
    this.codeData.subProductCode = FccGlobalConstant.SUBPRODUCT_DEFAULT;
    this.codeData.language = localStorage.getItem('language') !== null ? localStorage.getItem('language') : '';

    this.commonService.getCodeDataDetails(this.codeData).subscribe(response => {
      response.body.items.forEach(responseValue => {
        const eventData: { label: string; value: any } = {
          label: responseValue.longDesc,
          value: responseValue.value
        };
        eventDataArray.push(eventData);
      });
      this.patchFieldParameters(this.form.get(FccGlobalConstant.ADV_PAYMT_BY), { options: eventDataArray });
    });

  }

  onClickAdvAcptDueDate() {
    this.codeIDAdvAcptDueDate = this.form.get(FccGlobalConstant.ADV_ACPT_DUE_DATE)[FccGlobalConstant.PARAMS][FccGlobalConstant.CODE_ID];
    this.advAcptDueDateValues = this.codeDataService.getCodeData(this.codeIDAdvPaymtBy, FccGlobalConstant.PRODUCT_EC,
      FccGlobalConstant.SUBPRODUCT_DEFAULT, this.form, FccGlobalConstant.ADV_ACPT_DUE_DATE);
    this.patchFieldParameters(this.form.get(FccGlobalConstant.ADV_ACPT_DUE_DATE), { options: this.advAcptDueDateValues });
  }

  onClickAdvRefusalBy() {
    this.codeIDAdvRefusalBy = this.form.get(FccGlobalConstant.ADV_REFUSAL_BY)[FccGlobalConstant.PARAMS][FccGlobalConstant.CODE_ID];
    this.advRefusalByValues = this.codeDataService.getCodeData(this.codeIDAdvPaymtBy, FccGlobalConstant.PRODUCT_EC,
      FccGlobalConstant.SUBPRODUCT_DEFAULT, this.form, FccGlobalConstant.ADV_REFUSAL_BY);
    this.patchFieldParameters(this.form.get(FccGlobalConstant.ADV_REFUSAL_BY), { options: this.advRefusalByValues });
  }

  initializeTerms() {
    this.codeIDAdvPaymtBy = this.form.get(FccGlobalConstant.ADV_PAYMT_BY)[FccGlobalConstant.PARAMS][FccGlobalConstant.CODE_ID];
    this.advPaymtByValues = this.codeDataService.getCodeData(this.codeIDAdvPaymtBy, FccGlobalConstant.PRODUCT_EC,
      FccGlobalConstant.SUBPRODUCT_DEFAULT, this.form, FccGlobalConstant.ADV_PAYMT_BY);
    this.patchFieldParameters(this.form.get(FccGlobalConstant.ADV_PAYMT_BY), { options: this.advPaymtByValues });

    this.codeIDAdvAcptDueDate = this.form.get(FccGlobalConstant.ADV_ACPT_DUE_DATE)[FccGlobalConstant.PARAMS][FccGlobalConstant.CODE_ID];
    this.advAcptDueDateValues = this.codeDataService.getCodeData(this.codeIDAdvPaymtBy, FccGlobalConstant.PRODUCT_EC,
      FccGlobalConstant.SUBPRODUCT_DEFAULT, this.form, FccGlobalConstant.ADV_ACPT_DUE_DATE);
    this.patchFieldParameters(this.form.get(FccGlobalConstant.ADV_ACPT_DUE_DATE), { options: this.advAcptDueDateValues });

    this.codeIDAdvRefusalBy = this.form.get(FccGlobalConstant.ADV_REFUSAL_BY)[FccGlobalConstant.PARAMS][FccGlobalConstant.CODE_ID];
    this.advRefusalByValues = this.codeDataService.getCodeData(this.codeIDAdvPaymtBy, FccGlobalConstant.PRODUCT_EC,
      FccGlobalConstant.SUBPRODUCT_DEFAULT, this.form, FccGlobalConstant.ADV_REFUSAL_BY);
    this.patchFieldParameters(this.form.get(FccGlobalConstant.ADV_REFUSAL_BY), { options: this.advRefusalByValues });
  }

  onClickPhraseIcon(event: any, key: any) {
    this.phrasesService.getPhrasesDetails(this.form, FccGlobalConstant.PRODUCT_EC, key);
  }

  onClickEcOutStdCurOptions(){
    if(this.form.get(this.ecOutStdCurOptions).value === '04'){
      this.form.get(this.waiveCharges).setValue(FccGlobalConstant.CODE_N);
      this.form.get(this.waiveCharges)[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = true;
    }else{
      this.form.get(this.waiveCharges).setValue(this.waiveChargesValue);
      this.form.get(this.waiveCharges)[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = false;
    }
    this.form.get(this.waiveCharges).updateValueAndValidity();

  }

  checkECTenorSight() {
    this.ecTermCode = this.stateService.getSectionData(FccGlobalConstant.EC_PAYMENT_DETAILS).get(FccGlobalConstant.EC_TERM_CODE).value;
    if (this.ecTermCode && this.ecTermCode === FccGlobalConstant.EC_TERM_CODE_SIGHT) {
      this.form.get(FccGlobalConstant.NON_ACPT_PROTEST).
      setValue(this.form.get(FccGlobalConstant.NON_ACPT_PROTEST)[this.params][FccGlobalConstant.DEFAULT_VALUE]);
      this.form.get(FccGlobalConstant.NON_ACPT_PROTEST)[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = true;
      this.form.get(FccGlobalConstant.ACPT_BY_ARRVL_GOODS).
      setValue(this.form.get(FccGlobalConstant.ACPT_BY_ARRVL_GOODS)[this.params][FccGlobalConstant.DEFAULT_VALUE]);
      this.form.get(FccGlobalConstant.ACPT_BY_ARRVL_GOODS)[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = true;
    }
    else{
      this.form.get(FccGlobalConstant.NON_ACPT_PROTEST)[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = false;
      this.form.get(FccGlobalConstant.ACPT_BY_ARRVL_GOODS)[FccGlobalConstant.PARAMS][FccGlobalConstant.DISABLED] = false;
    }
  }

  onClickWaiveCharges(event){
    this.waiveChargesValue = this.form.get(this.waiveCharges).value;
  }

  ngOnDestroy() {
    this.stateService.setStateSection(FccGlobalConstant.EC_COLLECTION_INSTRUCTIONS_DETAILS, this.form);
  }
}
