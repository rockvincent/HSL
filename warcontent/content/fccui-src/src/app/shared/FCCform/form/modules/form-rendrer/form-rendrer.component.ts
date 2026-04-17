import { CommonService } from './../../../../../common/services/common.service';
import { TranslateService } from '@ngx-translate/core';
import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { Subscription } from 'rxjs';
import { FCCBase } from '../../../../../base/model/fcc-base';
import { FCCFormGroup } from '../../../../../base/model/fcc-control.model';
import { FccGlobalConstant } from '../../../../../common/core/fcc-global-constants';
import {
  IDataEmittterModel,
  IFCCRegistrationConfig,
} from '../../../form-controls/form-control-resolver/form-control-resolver.model';
import { FormControlResolverService } from '../../../form-controls/form-control-resolver/form-control-resolver.service';


@Component({
  selector: 'app-form-rendrer',
  templateUrl: './form-rendrer.component.html',
  styleUrls: ['./form-rendrer.component.scss'],
})
export class FormRendrerComponent extends FCCBase implements OnInit, OnDestroy {
  @Input() formGroup!: FCCFormGroup;
  @Input() module!: string;
  @Input() mode!: string;
  @Input() hostComponentData!: any | null;
  @Output() controlComponentListEmitter: EventEmitter<Map<string, any>> =
    new EventEmitter<Map<string, any>>();

  controlComponentMap = new Map<string, any>();
  subscriptions: Subscription[] = [];
  totalControls = 0;
  dir = localStorage.getItem('langDir');
  lang = localStorage.getItem(FccGlobalConstant.LANGUAGE);

  isRequiredNote: boolean = false;
  isEnable :boolean =false;
  requiredNoteDisable :string[] = ['fileUploadTitle','reAuthKey'];
  errorHeader = `${this.translate.instant('errorTitle')}`;
  registeredControls: Map<string, IFCCRegistrationConfig> | null = null;
  regex: any;
  constructor(protected formControlResolver: FormControlResolverService, protected translate: TranslateService,
    protected commonService: CommonService) {
    super();
  }

  ngOnInit(): void {
    if (!this.formControlResolver.isIntialised) {
      this.formControlResolver.initialize();
    }
    this.addAccessibilityControl();
    this.registeredControls = this.formControlResolver.getAllRegisteredForms();
    this.isEnable = this.commonService.isRequiredNoteEnable;
    this.formGroup.productControls.forEach((control) => {
      const key = FormControlResolverService.getFormType(control?.type);
      if (
        this.registeredControls.has(key) &&
        control.params.rendered &&
        control.type !== FccGlobalConstant.SPACER
      ) {
        this.totalControls++;
      }
      if(control && control.params.required && !this.requiredNoteDisable.includes(control.key))
      {
        this.isRequiredNote = true;
      }
    });
  }

  addAccessibilityControl(): void {
    const titleList = Array.from(document.getElementsByClassName('ui-dialog-title'));
    titleList.forEach(element => {
      element.setAttribute('tabindex', '0');
      element.setAttribute('role','dialog');
   });
    const closeIconList = Array.from(document.getElementsByClassName('ui-dialog-titlebar-close')); 
    closeIconList.forEach(element => {
      element.setAttribute('tabindex', '0');
    });
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => {
      subscription.unsubscribe();
    });
  }

  fetchRegex(control) {
    this.regex = (control.errors.pattern.requiredPattern !== '' || control.errors.pattern.requiredPattern !== null) ?
    control.errors.pattern.requiredPattern : '';
    if (this.regex !== '') {
      this.regex = this.regex.slice(2); // Remove first 2 characters in Regex i.e ^[
      this.regex = this.regex.slice(0, this.regex.length - 3); // Remove last 2 characters in Regex i.e ]*$
      this.regex = this.regex.split('\\n').join('').split('\\r').join('').split('\\s').join('');
    }
    const swiftRegex = (this.regex !== '') ? this.regex : 'a-z A-Z 0-9 . , - ( ) / = \' + : ? ! " % & * < > ; { @ # _';
    return swiftRegex;
  }

  isPattern(control) {
    const type = control.errors;
    if (type?.pattern !== undefined && type?.pattern !== null) {
      return true;
    } else {
      return false;
    }
  }

  getControlForTextarea(control): boolean {
    return (control === 'narrative-textarea');
  } 

  getControlForHighLightTextEditor(control): boolean {
    if(control === 'highlight-texteditor'){
      return true;
    }
    return false;
  }
  
  getControlForTable(control): boolean {
    return (control === 'expansion-panel-table');
  }
  renderClass(control){
    if(control) {
      const controlType = control.type;
      if (this.getControlForTable(controlType)){
        return 'form-field-table-message';
      } else if (this.getControlForTextarea(controlType)){
        return 'form-field-text-area-message';
      } else if(FccGlobalConstant.FORM_TABLE === controlType && control.params && control.params.applicableForErrorMessage){
        return 'form-field-form-table-error-message';
      } else {
        return 'form-field-error-message';
      }
    }
    else {
      return 'form-field-error-message';
    }
  }

  handleControlComponentsData(event: IDataEmittterModel) {
    if (
      event.control &&
      event.control.type !== FccGlobalConstant.SPACER &&
      event.control.key
    ) {
      this.controlComponentMap.set(event.control.key, event.data);
    } else if (event.control.type === FccGlobalConstant.SPACER) {
      this.totalControls--;
    } else {
      this.controlComponentMap.set('controlKey', event.data);
    }
    if (this.totalControls === this.controlComponentMap.size) {
      this.controlComponentListEmitter.emit(this.controlComponentMap);
    }
  }
}
