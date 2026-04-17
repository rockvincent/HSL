import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, DynamicDialogRef } from 'primeng';

import { FCCFormGroup } from '../../../../../base/model/fcc-control.model';
import { FccGlobalConstantService } from '../../../../../common/core/fcc-global-constant.service';
import { FccGlobalConstant } from '../../../../../common/core/fcc-global-constants';
import { CommonService } from '../../../../../common/services/common.service';
import { DropDownAPIService } from '../../../../../common/services/dropdownAPI.service';
import { EventEmitterService } from '../../../../../common/services/event-emitter-service';
import { MultiBankService } from '../../../../../common/services/multi-bank.service';
import { ResolverService } from '../../../../../common/services/resolver.service';
import { SearchLayoutService } from '../../../../../common/services/search-layout.service';
import { ProductStateService } from '../../../../../corporate/trade/lc/common/services/product-state.service';
import { CustomCommasInCurrenciesPipe } from '../../../../../corporate/trade/lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { FilelistService } from '../../../../../corporate/trade/lc/initiation/services/filelist.service';
import { FormControlService } from '../../../../../corporate/trade/lc/initiation/services/form-control.service';
import { UtilityService } from '../../../../../corporate/trade/lc/initiation/services/utility.service';
import { CorporateCommonService } from './../../../../../corporate/common/services/common.service';
import { FccTaskService } from '../../../../../common/services/fcc-task.service';
import { CurrencyConverterPipe } from '../../../../../corporate/trade/lc/initiation/pipes/currency-converter.pipe';
import { HOST_COMPONENT } from '../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { TabPanelService } from '../../../../../common/services/tab-panel.service';
import { Subscription } from 'rxjs';
import { AlertDetailsComponent } from '../alert-details/alert-details.component';
import { AlertDetailsService } from '../../services/alert-details.service';

@Component({
  selector: 'app-email',
  templateUrl: './email.component.html',
  styleUrls: ['./email.component.scss']
})
export class EmailComponent extends AlertDetailsComponent implements OnInit,OnDestroy {

  @Input() parentForm: FCCFormGroup;
  @Input() data;
  @Input() controlName;
  form: FCCFormGroup;

  constructor(protected stateService: ProductStateService, protected emitterService: EventEmitterService,
    protected formControlService: FormControlService, protected corporateCommonService: CorporateCommonService,
    protected fccGlobalConstantService: FccGlobalConstantService, protected utilityService: UtilityService,
    protected commonService: CommonService, protected multiBankService: MultiBankService,
    protected dropDownAPIservice: DropDownAPIService, protected confirmationService: ConfirmationService,
    protected translateService: TranslateService, protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe,
    protected searchLayoutService: SearchLayoutService, protected resolverService: ResolverService,
    protected fileList: FilelistService, protected dialogRef: DynamicDialogRef, protected taskService: FccTaskService,
    protected currencyConverterPipe: CurrencyConverterPipe, protected alertDetailsService: AlertDetailsService,
    protected tabPanelService: TabPanelService) {
      super(emitterService, stateService, commonService, translateService, confirmationService, customCommasInCurrenciesPipe,
        searchLayoutService, utilityService, resolverService, fileList, dialogRef, currencyConverterPipe, alertDetailsService);
     }
  ngOnDestroy(): void {
    this.parentForm.controls[this.controlName] = this.form;
  }

  ngOnInit(): void {
    this.mode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);
    const obj = this.parentForm.controls[this.controlName];
    if (obj !== null) {
      this.form = obj as FCCFormGroup;
    }
    
    this.commonService.emailAlertcontrolError.subscribe(errors => {
        this.form.get("multiLanguageEmail")[this.params]['required'] = errors;
        if(errors){
          this.form.get("multiLanguageEmail").setErrors({ required: true });
        } else{
          this.form.get("multiLanguageEmail").setErrors(null);
        }
        this.emitterService.onEmailFormStatusChange.next(errors);
    });
  }

  ngAfterViewInit(): void {
    this.showImage();
  }

  showImage(){
    if(this.form.get('fileUploadSuccess').value && this.form.get('fileUploadSuccess').value.includes('<img ')){
      this.form.get('fileUploadSuccess')[this.params][FccGlobalConstant.RENDERED] = true;
      this.form.get('deleteLogoButton')[this.params][FccGlobalConstant.RENDERED] = true;
      const fileUploadSuccessDiv= document.getElementsByClassName('fileUploadSuccess');
      if(fileUploadSuccessDiv[0]){
        fileUploadSuccessDiv[0].innerHTML= this.form.get('fileUploadSuccess').value;
      }else if(this.mode === FccGlobalConstant.DRAFT_OPTION ){
        this.form.get('fileUploadSuccess')[this.params]['label'] = this.form.get('fileUploadSuccess').value;
      }
    }
    else{
      this.form.get('fileUploadSuccess')[this.params][FccGlobalConstant.RENDERED] = false;
      this.form.get('deleteLogoButton')[this.params][FccGlobalConstant.RENDERED] = false;
      this.form.get('imageUploadError')[this.params][FccGlobalConstant.RENDERED] = false;
      this.form.get('imageUploadError').clearValidators();
    }
    this.form.updateValueAndValidity();
  }


}
