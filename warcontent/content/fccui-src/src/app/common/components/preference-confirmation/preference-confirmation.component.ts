import { Component, HostListener, Inject, OnInit } from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import { FccGlobalConstant } from '../../core/fcc-global-constants';
import { UntypedFormControl } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';

@Component({
  selector: 'app-preference-confirmation',
  templateUrl: './preference-confirmation.component.html',
  styleUrls: ['./preference-confirmation.component.scss']
})
export class PreferenceConfirmationComponent implements OnInit {

  filterPreferenceForm: UntypedFormGroup;
  errorState = false;
  buttonDisabled = false;
  preferenceValidationMinLen;
  preferenceValidationMaxLen;
  preferenceValidationRegex;
  filterPreferenceTitle;
  dir: string = localStorage.getItem('langDir');
  errorMessage: string = '';


  constructor( protected formBuilder: UntypedFormBuilder, 
    @Inject(MAT_DIALOG_DATA) private data: any,//eslint-disable-line @typescript-eslint/no-parameter-properties
    protected dynamicDialogRef: MatDialogRef<PreferenceConfirmationComponent>, 
    protected translateService: TranslateService ) {
                 this.preferenceValidationMinLen = this.data.preferenceValidationMinLen;
                 this.preferenceValidationMaxLen = this.data.preferenceValidationMaxLen;
                 this.preferenceValidationRegex = this.data.preferenceValidationRegex;
                 this.filterPreferenceTitle = 'preferenceTitle';
               }

ngOnInit(): void {
  this.dashboardSaveForm();
  this.filterPreferenceForm = new UntypedFormGroup({
    filterPreferenceName: new UntypedFormControl(),
    PreferenceCheckBox: new UntypedFormControl()
 });
 this.addAccessibilityControl();
}

addAccessibilityControl(): void {
  const titleBarCloseList = Array.from(document.getElementsByClassName('ui-dialog-titlebar-close'));
  titleBarCloseList.forEach(element => {
    element[FccGlobalConstant.ARIA_LABEL] = this.translateService.instant('close');
    element[FccGlobalConstant.TITLE] = this.translateService.instant('close');
  });
  const titleList = Array.from(document.getElementsByClassName('ui-dialog-title'));
  titleList.forEach(element => {
    element.setAttribute('tabindex', '0');
  }); 
}

onCancel() {
  this.dynamicDialogRef.close();
  this.skipLink('accordionHeaderId');
}

@HostListener('document:keydown.escape', ['$event']) onKeydownHandler(event:
  KeyboardEvent) {
    if (event){
      this.onCancel();
    }
  }

skipLink(targetId: string) {
  const target = document.getElementById(targetId);
  if (target) {
    target.setAttribute('tabindex', '-1');
    target.focus();
    target.setAttribute('tabindex', '0');
  }
}

setDirections(purpose: string, value: string): string {
  switch (purpose) {
    case 'className':
      return this.dir === 'rtl' ? 'ui-rtl' : 'none';
    case 'direction':
      return this.dir === 'rtl' ? 'left' : 'right';
    case 'paginatorDirection':
      return this.dir === 'rtl' ? (value === 'left' ? 'paginatorright' : 'paginatorleft') :
      (value === 'left' ? 'paginatorleft' : 'paginatorright');
    case 'colDirection':
      return this.dir === 'rtl' ? (value === 'left' ? 'right' : 'left') : value;
  }
}

dashboardSaveForm() {
  this.filterPreferenceForm = this.formBuilder.group({
    filterPreferenceName: [''],
    PreferenceCheckBox : false,
    errorMessage: ''
  });
}
onFocusInput() {
  this.errorState = false;
  this.errorMessage = '';
}

onCloseDialog() {
  this.filterPreferenceForm.get('filterPreferenceName').clearValidators();
  this.errorState = false;
  this.buttonDisabled = false;
  this.errorMessage = '';
}
onShowDialog() {
  this.filterPreferenceForm.get('filterPreferenceName').setValidators([
    Validators.pattern(this.preferenceValidationRegex), Validators.required,
    Validators.minLength(this.preferenceValidationMinLen),
    Validators.maxLength(this.preferenceValidationMaxLen)]);
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
onKeyUpInput(event) {
  this.filterPreferenceForm.valueChanges.subscribe(() => {
      const value = this.filterPreferenceForm.get('filterPreferenceName').value;
      if (value.length >= FccGlobalConstant.LENGTH_3) {
      }
  });
}

  submitDashboardName() {
    let defaultPreferenceValue;
    const savedName = this.filterPreferenceForm.get('filterPreferenceName').value;
    if (!savedName) {
      this.errorState = true;
      this.errorMessage = this.translateService.instant('emptyPreferenceErrorMsg');
      return;
    }
    if (this.filterPreferenceForm && this.filterPreferenceForm.get('PreferenceCheckBox')) {
      const defaultPreference = this.filterPreferenceForm.get('PreferenceCheckBox').value;
      defaultPreferenceValue = (defaultPreference === true) ? FccGlobalConstant.CODE_Y : FccGlobalConstant.CODE_N;
    }
    const data = { savedName, defaultPreferenceValue };
    this.dynamicDialogRef.close(data);
  }

}
