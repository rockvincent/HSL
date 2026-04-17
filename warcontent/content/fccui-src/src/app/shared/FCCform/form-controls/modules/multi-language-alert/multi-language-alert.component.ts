import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FCCFormGroup, FCCMVFormControl } from './../../../../../base/model/fcc-control.model';
import { FormControlService } from '../../../../../../app/corporate/trade/lc/initiation/services/form-control.service';
import { CommonService } from '../../../../../common/services/common.service';
import { IDataEmittterModel, IUpdateFccBase } from '../../form-control-resolver/form-control-resolver.model';
import { FCCBase } from './../../../../../base/model/fcc-base';
@Component({
  selector: 'app-multi-language-alert',
  templateUrl: './multi-language-alert.component.html',
  styleUrls: ['./multi-language-alert.component.scss']
})
export class MultiLanguageAlertComponent extends FCCBase
  implements OnInit, IUpdateFccBase, OnDestroy {
  control: FCCMVFormControl;
  @Input()
  set setControl(control: FCCMVFormControl) {
    this.control = control;
  }
  @Input() form!: FCCFormGroup;
  @Input() mode!: string;
  @Input() hostComponentData!: any | null;
  @Output() controlDataEmitter: EventEmitter<IDataEmittterModel> =
    new EventEmitter<IDataEmittterModel>();
  languageForm: FCCFormGroup;
  alertForm: FCCFormGroup;
  alertLanguages: any[];
  alertLanguageControls: any[] = [];
  alertControls: any[] = [];
  langAlertControls: Map<any, any[]> = new Map<any, any[]>();
  languageLabel = 'languageLabel';
  alertChannelEmailSubjectLength: any = '';
  alertChannelEmailBodyLength: any = '';
  alertChannelSMSBodyLength: any = '';
  innerHTMLSubjectOfEmail: any;
  controlDetails: any;
  defaultControlDetails: any[] = [];
  formValues: Map<string, string> = new Map<string, string>();
  constructor(protected commonService: CommonService,
    protected formControlService: FormControlService,) {
    super();
  }

  ngOnInit(): void {
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.alertChannelEmailSubjectLength = response.alertChannelEmailSubjectLength;
        this.alertChannelEmailBodyLength = response.alertChannelEmailBodyLength;
        this.alertChannelSMSBodyLength = response.alertChannelSMSBodyLength;
      }
    });
    this.languageForm = new FCCFormGroup({});
    const controlDetails = [];
    this.control.params?.controlDetails.forEach(controlDetail => {
      Object.keys(controlDetail).forEach(function(key) {
        if (controlDetail[key].type === 'alert-editor') {
          controlDetails.push(controlDetail[key]);
        }
      });
    });
    this.defaultControlDetails = controlDetails;
    this.getControls(controlDetails);
    this.alertForm = this.languageForm;
    this.commonService.addMultiLanguageAlert.subscribe(
      (response) => {
        if (response && response[0] !== null) {
          this.clearControls(this.alertForm);
          this.alertLanguages = response[0];
          if (response[1]) {
            this.formValues = response[1];
          }
          this.addControls();
          this.initializeFormGroup();
        }
        this.checkFormError(this.alertForm);
      }
    );
  this.commonService.alertControlsData.subscribe(response => {
    if(response!==null){
      this.patchFieldParameters(this.alertForm.get(response[0]), { compareValue: response[1] });
      this.checkFormError(this.alertForm);
    }
  });
  this.commonService.validateAlertEditorcontrols.subscribe ( response => {
    if(response){
      this.checkFormError(this.alertForm);
    }
  });
  }

  clearControls(form: FCCFormGroup){
    Object.keys(form.controls).forEach(key => form.removeControl(key));
  }

  checkFormError(form: FCCFormGroup){
    let emailError = false;
    let smsError = false;
    let hasEmailControl = false;
    let hasSMSControl = false;
    for (const field in form.controls) {
      const control = form.get(field);
        if(control['key'].includes('subjectOfEmail') || control['key'].includes('bodyOfEmail')){
          if(this.checkControlError(control)){
              emailError = true;
          }
          hasEmailControl=true;
        }
        if(control['key'].includes('bodyOfSMS')){
          if(this.checkControlError(control)){
            smsError = true;
          }
          hasSMSControl = true;
        }
    }
    if(hasEmailControl){
      this.commonService.emailAlertcontrolError.next(emailError);
    }
    if(hasSMSControl){
      this.commonService.smsAlertcontrolError.next(smsError);
    }
  }

  checkControlError(control:any){
    const value = control.params.compareValue !== undefined ? control.params.compareValue : control.value;
    return control.errors || this.isEmptyValue(value);
  }

  initializeFormGroup() {
    if (this.alertLanguageControls && this.alertLanguageControls.length > 0) {
      this.alertLanguageControls.forEach(controlDetails => {
        controlDetails.controls.forEach(controlDetail => {
          if (this.formValues.size > 0) {
            controlDetail.value = this.formValues.get(controlDetail.key) !== null ?
              this.formValues.get(controlDetail.key) : controlDetail.value;
          }
          this.languageForm.addControl(controlDetail.key, controlDetail);
          this.alertForm.addControl(controlDetail.key, controlDetail);
        });
      });
    }
  }

  getControls(controlDetails) {
    this.alertControls = [];
    if (controlDetails && controlDetails.length > 0) {
      controlDetails.forEach(controlDetail => {
        const formControl: any = this.formControlService.getControl(controlDetail);
        if (formControl?.key === 'subjectOfEmail') {
          formControl['params']['maxlength'] = this.alertChannelEmailSubjectLength;
          formControl['params']['required'] = true;
        }
        if (formControl.key === 'bodyOfEmail') {
          formControl['params']['maxlength'] = this.alertChannelEmailBodyLength;
          formControl['params']['required'] = true;
        }
        if (formControl.key === 'bodyOfSMS') {
          formControl['params']['maxlength'] = this.alertChannelSMSBodyLength;
          formControl['params']['required'] = true;
        }
        this.alertControls.push(formControl);
      });
      this.langAlertControls.set('default', this.alertControls);
    }
  }


  addControls() {
    if (this.alertLanguages && this.alertLanguages.length > 0) {
      this.alertLanguages.forEach(language => {
        const data = {
          code: language.code,
          language: language.name,
          controls: this.setLangCodeToControls(language)
        };
        const isExist = this.alertLanguageControls.find(x => x.language === language.name);
        if (!isExist) {
          this.alertLanguageControls.push(data);
        }
      });
    }
    this.balanceControls();
  }

  setLangCodeToControls(language) {
    const controls = [];
    const alertLangControls = this.langAlertControls.get('default');
    if (alertLangControls && alertLangControls.length > 0) {
      alertLangControls.forEach(alertControl => {
        const control: any = alertControl;
        control.key = language.code + control.key;
        controls.push(control);
      });
      this.langAlertControls.set(language.code, controls);
    }
    this.getControls(this.defaultControlDetails);
    return this.langAlertControls.get(language.code);
  }

  balanceControls() {
    const controlDetails = [];
    if (this.alertLanguages && this.alertLanguages.length > 0) {
      this.alertLanguages.forEach(language => {
        const filterData = this.alertLanguageControls.filter(item => item.language === language.name);
        const isExist = controlDetails.find(x => x.language === language.name);
        if (!isExist && filterData && filterData.length > 0) {
          controlDetails.push(filterData[0]);
        }
      });
    }
    this.alertLanguageControls = controlDetails;
  }

  ngOnDestroy(): void {
    if(this.commonService.isEmptyValue(this.alertLanguageControls)){
      this.commonService.addMultiLanguageAlert.next(null);
    }
  }

}
