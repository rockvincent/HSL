import { Component, OnDestroy, OnInit } from '@angular/core';
import { ElProductComponent } from '../../el-product/el-product.component';
import { ProductStateService } from '../../../lc/common/services/product-state.service';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, DynamicDialogRef } from 'primeng';
import { CustomCommasInCurrenciesPipe } from '../../../lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { UtilityService } from '../../../lc/initiation/services/utility.service';
import { FilelistService } from '../../../lc/initiation/services/filelist.service';
import { CurrencyConverterPipe } from '../../../lc/initiation/pipes/currency-converter.pipe';
import { ElProductService } from '../../services/el-product.service';
import { EventEmitterService } from '../../../../../common/services/event-emitter-service';
import { CommonService } from '../../../../../common/services/common.service';
import { SearchLayoutService } from '../../../../../common/services/search-layout.service';
import { ResolverService } from '../../../../../common/services/resolver.service';
import { FccGlobalConstant } from '../../../../../common/core/fcc-global-constants';
import { FCCFormGroup } from '../../../../../base/model/fcc-control.model';
import { LeftSectionService } from '../../../../common/services/leftSection.service';
import { HOST_COMPONENT } from './../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { LcConstant } from '../../../lc/common/model/constant';
import { FccConstants } from '../../../../../common/core/fcc-constants';

@Component({
  selector: 'app-rl-instructions',
  templateUrl: './../../../../../base/model/form.render.html',
  styleUrls: ['./el-rl-instructions.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: ElRlInstructionsComponent }]
})
export class ElRlInstructionsComponent extends ElProductComponent implements OnInit, OnDestroy {

  form: FCCFormGroup;
  module = `${this.translateService.instant(FccGlobalConstant.RL_INSTRUCTIONS)}`;
  mode;
  productCode;
  lcConstant = new LcConstant();
  paramDataList: any[] = [];
  maxLength = this.lcConstant.maximumlength;
  maxRowCount = this.lcConstant.maxRowCount;
  addInstMaxRowCount = 0;
  addInstMaxColumnCount = 0;
  addInstMaxAllowedChars = 0;
  paymentInstMaxRowCount = 0;
  paymentInstMaxColumnCount = 0;
  paymentInstMaxAllowedChars = 0;
  enteredCharCount = 'enteredCharCount';

  constructor(protected eventEmitterService: EventEmitterService, protected productStateService: ProductStateService,
              protected commonService: CommonService, protected translateService: TranslateService,
              protected confirmationService: ConfirmationService, protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe,
              protected searchLayoutService: SearchLayoutService, protected utilityService: UtilityService,
              protected resolverService: ResolverService, protected fileArray: FilelistService, protected dialogRef: DynamicDialogRef,
              protected currencyConverterPipe: CurrencyConverterPipe, protected elProductService: ElProductService,
              protected leftSectionService: LeftSectionService) {
    super(eventEmitterService, productStateService, commonService, translateService, confirmationService,
      customCommasInCurrenciesPipe, searchLayoutService, utilityService, resolverService, fileArray,
      dialogRef, currencyConverterPipe, elProductService);
  }

  ngOnInit(): void {
    super.ngOnInit();
    this.productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
    this.mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    this.initializeFormGroup();
    if (this.mode !== FccGlobalConstant.DRAFT_OPTION && this.operation !== FccGlobalConstant.PREVIEW &&
       this.operation !== FccGlobalConstant.LIST_INQUIRY && !this.form.get('paymentInstruction').touched){
      this.form.get('paymentInstruction').patchValue('');
    }
    this.updateNarrativeCount();
    if (this.mode === FccGlobalConstant.DRAFT_OPTION) {
    this.commonService.validateTextAreaCount(this.form,'additionallnstruction');
    this.commonService.validateTextAreaCount(this.form,'paymentInstruction');
    }
  }
  initializeFormGroup() {
    const sectionName = FccGlobalConstant.RL_INSTRUCTIONS;
    this.form = this.stateService.getSectionData(sectionName);
    this.updateAdditionalInstsField();
    this.updatePaymentInstsField();
    }

    updateNarrativeCount() {
      if (this.form.get('additionallnstruction').value) {
        const count = this.commonService.countInputChars(this.form.get('additionallnstruction').value);
        this.form.get('additionallnstruction')[this.params][this.enteredCharCount] = count;
      }
      if (this.form.get('paymentInstruction').value) {
        const count = this.commonService.countInputChars(this.form.get('paymentInstruction').value);
        this.form.get('paymentInstruction')[this.params][this.enteredCharCount] = count;
      }
    }

    updateAdditionalInstsField()
  {
    const defaultParamFieldName = this.lcConstant.addCond;
    this.addInstMaxRowCount = 485;
    this.addInstMaxColumnCount = 65;
    this.addInstMaxAllowedChars = 13200;

    const productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
    if(productCode && (productCode === FccGlobalConstant.PRODUCT_EL)) {

      this.commonService.getParameterConfiguredValues(FccGlobalConstant.PRODUCT_EL,
        FccGlobalConstant.PARAMETER_P940, defaultParamFieldName).subscribe(responseData => {
          if (responseData) {
            this.paramDataList = responseData.paramDataList;
            if (this.paramDataList !== null && this.paramDataList.length > 0) {
              this.paramDataList.forEach(element => {
                if (element.data_2 === defaultParamFieldName) {

                        if(element.data_3 && FccConstants.DEFAULT_CRITERIA !== element.data_3){
                          this.addInstMaxRowCount = element.data_3;
                        }
                        if(element.data_1 && FccConstants.DEFAULT_CRITERIA !== element.data_1){
                          this.addInstMaxColumnCount = element.data_1;
                        }
                        if(element.data_4 && FccConstants.DEFAULT_CRITERIA !== element.data_4){
                          this.addInstMaxAllowedChars = element.data_4;
                        } else {
                          if((element.data_3 && FccConstants.DEFAULT_CRITERIA !== element.data_3) &&
                           (element.data_1 && FccConstants.DEFAULT_CRITERIA !== element.data_1)) {
                            this.addInstMaxAllowedChars = Number(this.addInstMaxRowCount * this.addInstMaxColumnCount);
                           }
                        }
                     }
              });
            }
          }
          this.setParameterDataForAddInst();
        });
    }
  }

  setParameterDataForAddInst() {
    this.patchFieldParameters(this.form.get('additionallnstruction'), { allowedCharCount: this.addInstMaxAllowedChars });
    this.patchFieldParameters(this.form.get('additionallnstruction'), { rows: this.addInstMaxRowCount });
    this.patchFieldParameters(this.form.get('additionallnstruction'), { cols: this.addInstMaxColumnCount });
    this.patchFieldParameters(this.form.get('additionallnstruction'), { maxRowCount: this.addInstMaxRowCount });
    this.form.get('additionallnstruction').updateValueAndValidity();
  }


  updatePaymentInstsField()
  {
    const defaultParamFieldName = this.lcConstant.paymentInst;
    this.paymentInstMaxRowCount = 204;
    this.paymentInstMaxColumnCount = 65;
    this.paymentInstMaxAllowedChars = 13200;

    const productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
    if(productCode && (productCode === FccGlobalConstant.PRODUCT_EL)) {

      this.commonService.getParameterConfiguredValues(FccGlobalConstant.PRODUCT_EL,
        FccGlobalConstant.PARAMETER_P940, defaultParamFieldName).subscribe(responseData => {
          if (responseData) {
            this.paramDataList = responseData.paramDataList;
            if (this.paramDataList !== null && this.paramDataList.length > 0) {
              this.paramDataList.forEach(element => {
                if (element.data_2 === defaultParamFieldName) {

                        if(element.data_3 && FccConstants.DEFAULT_CRITERIA !== element.data_3){
                          this.paymentInstMaxRowCount = element.data_3;
                        }
                        if(element.data_1 && FccConstants.DEFAULT_CRITERIA !== element.data_1){
                          this.paymentInstMaxColumnCount = element.data_1;
                        }
                        if((element.data_3 && FccConstants.DEFAULT_CRITERIA !== element.data_3) &&
                           (element.data_1 && FccConstants.DEFAULT_CRITERIA !== element.data_1)) {
                            this.paymentInstMaxAllowedChars = Number(this.paymentInstMaxRowCount * this.paymentInstMaxColumnCount);
                           }
                         else {
                          if(element.data_4 && FccConstants.DEFAULT_CRITERIA !== element.data_4){
                            this.paymentInstMaxAllowedChars = element.data_4;
                          }
                        }
                     }
              });
            }
          }
          this.setParameterDataForPaymentInst();
        });
    }
  }

  setParameterDataForPaymentInst() {
    this.patchFieldParameters(this.form.get('paymentInstruction'), { allowedCharCount: this.paymentInstMaxAllowedChars });
    this.patchFieldParameters(this.form.get('paymentInstruction'), { rows: this.paymentInstMaxRowCount });
    this.patchFieldParameters(this.form.get('paymentInstruction'), { cols: this.paymentInstMaxColumnCount });
    this.patchFieldParameters(this.form.get('paymentInstruction'), { maxRowCount: this.paymentInstMaxRowCount });
    this.form.get('paymentInstruction').updateValueAndValidity();
  }
    ngOnDestroy() {
      this.stateService.setStateSection(FccGlobalConstant.RL_INSTRUCTIONS, this.form);
    }
}
