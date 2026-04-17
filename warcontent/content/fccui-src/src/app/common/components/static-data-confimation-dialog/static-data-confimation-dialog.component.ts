import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { FCCBase } from '../../..//base/model/fcc-base';
import { FCCFormGroup } from '../../..//base/model/fcc-control.model';
import { RoundedButtonControl, TextControl } from './../../../base/model/form-controls.model';
import { HOST_COMPONENT } from '../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { StaticDataService } from '../../../corporate/staticData/common/services/static-data.service';

@Component({
  selector: 'app-static-data-confimation-dialog',
  templateUrl: './static-data-confimation-dialog.component.html',
  styleUrls: ['./static-data-confimation-dialog.component.scss'],
  providers: [{ provide: HOST_COMPONENT, useExisting: StaticDataConfimationDialogComponent }]
})
export class StaticDataConfimationDialogComponent extends FCCBase implements OnInit, OnDestroy {

  form: FCCFormGroup;
  option: any;
  operation: any;
  module = "";
  confirmationLabelPrefix = 'STATIC_DATA_CONFIRMATION_LABEL_';
  constructor(protected translateService: TranslateService, protected activatedRoute: ActivatedRoute,
    protected staticDataService: StaticDataService, protected dynamicDialogRef: DynamicDialogRef) {
   super();
  }

  ngOnInit(): void {
    this.getQueryParameters();
    this.initializeFormGroup();
    this.staticDataService.closeDialogBox$.subscribe(flag => {
      if(flag) {
        this.dynamicDialogRef.close();
      }
    });  
  }
  
  initializeFormGroup() {
    const confirmationMessageLabel = this.getConfrimationMessageLabel();
    const ConfMessageParamObj = this.getConfMessageParamObj(confirmationMessageLabel);
    this.form = new FCCFormGroup({
      staticDataConfirmationMsg: new TextControl('staticDataConfirmationMsg', this.translateService, ConfMessageParamObj),
      cancelButton: new RoundedButtonControl('cancelButton', this.translateService, {
        label: `${this.translateService.instant('cancel')}`,
        layoutClass: 'p-col-10',
        styleClass: ['tertiaryButton'],
        rendered: true,
        key: 'cancel'
      }),
      yesButton: new RoundedButtonControl('yesButton', this.translateService, {
        label: `${this.translateService.instant('yes')}`,
        layoutClass:  'p-col-2',
        styleClass: ['ConfirmButton'],
        rendered: true,
        key: 'Yes'
      }),
    });
  }
  getConfMessageParamObj(confirmationMessageLabel: string): any {
    return {
      label: `${this.translateService.instant(confirmationMessageLabel)}`,
      layoutClass: 'p-col-12',
      styleClass: ['staticDataConfirmationMsg'],
      rendered: true
             };
  }

  getQueryParameters() {
    this.activatedRoute.queryParams.subscribe(params => {
      this.option = params.option;
      this.operation = params.operation;
    });  
  }

  getConfrimationMessageLabel(): string {
    let confirmationLabelKey = this.confirmationLabelPrefix;
    if(this.option) {
      confirmationLabelKey = this.confirmationLabelPrefix + this.option;
      if(this.operation)
      {
        confirmationLabelKey = confirmationLabelKey + "_" + this.operation;
      }
    }
    return confirmationLabelKey;
  }

  onClickYesButton() {
    this.staticDataService.submitForm();
  }

  onClickCancelButton() {
    this.dynamicDialogRef.destroy();

  }

  ngOnDestroy(): void {
    this.staticDataService.closeDialogBox$.next(false);
    
  }

}
