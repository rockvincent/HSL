import { Component, Inject, Input, OnInit, Output, Injector } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { BehaviorSubject } from 'rxjs';
// import { MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA, MatLegacyDialogRef as MatDialogRef } from '@angular/material/legacy-dialog';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { FccGlobalConstantService } from '../../../../core/fcc-global-constant.service';
import { FccGlobalConstant } from '../../../../core/fcc-global-constants';
import { ResolverService } from '../../../../services/resolver.service';
import { SearchLayoutService } from '../../../../services/search-layout.service';
import { ProductStateService } from '../../../../../corporate/trade/lc/common/services/product-state.service';
import { CustomCommasInCurrenciesPipe } from '../../../../../corporate/trade/lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { FilelistService } from '../../../../../corporate/trade/lc/initiation/services/filelist.service';
import { UtilityService } from '../../../../../corporate/trade/lc/initiation/services/utility.service';
import { CommonService } from '../../../../services/common.service';
import { SessionValidateService } from '../../../../services/session-validate-service';
import { EventEmitterService } from '../../../../services/event-emitter-service';
import { FormModelService } from '../../../../services/form-model.service';
import { HOST_COMPONENT } from '../../../../../shared/FCCform/form/form-resolver/form-resolver.directive';
import { HttpErrorResponse } from '@angular/common/http';
import { AlertDetailsComponent } from '../alert-details/alert-details.component';
import { FormControlService } from '../../../../../corporate/trade/lc/initiation/services/form-control.service';
import { CurrencyConverterPipe } from '../../../../../corporate/trade/lc/initiation/pipes/currency-converter.pipe';
import { LeftSectionService } from '../../../../../corporate/common/services/leftSection.service';
import { AlertDetailsService } from '../../services/alert-details.service';
import { AlertTemplateDataService }from '../../services/alert-template-data.service';

@Component({
  selector: 'app-alert-select-template-dialog',
  templateUrl: './alert-select-template-dialog.component.html',
  styleUrls: ['./alert-select-template-dialog.component.scss'],
  providers: [
    { provide: HOST_COMPONENT, useExisting: AlertSelectTemplateDialogComponent }
    // { provide: MAT_DIALOG_DATA, useValue: {} } // Add this line
  ]
})
export class AlertSelectTemplateDialogComponent extends AlertDetailsComponent implements OnInit{

  constructor(
    // protected injector: Injector,
    // @Inject(MAT_DIALOG_DATA) public data: any,
    // protected matDialogRef: MatDialogRef<AlertSelectTemplateDialogComponent>,
  protected commonService: CommonService, protected sessionValidation: SessionValidateService,
    protected translateService: TranslateService, protected router: Router, protected leftSectionService: LeftSectionService,
    public dialogRef: DynamicDialogRef, public confirmationService: ConfirmationService, public fileList: FilelistService,
    public uploadFile: CommonService, protected formModelService: FormModelService,
    protected formControlService: FormControlService, protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe,
    protected fccGlobalConstantService: FccGlobalConstantService, protected eventEmitterService: EventEmitterService,
    protected stateService: ProductStateService, protected searchLayoutService: SearchLayoutService,
    protected utilityService: UtilityService, protected resolverService: ResolverService,
    protected currencyConverterPipe: CurrencyConverterPipe, protected alertDetailsService: AlertDetailsService,
    protected dataService: AlertTemplateDataService) {
super(eventEmitterService, stateService, commonService, translateService, confirmationService, customCommasInCurrenciesPipe,
searchLayoutService, utilityService, resolverService, fileList, dialogRef, currencyConverterPipe, alertDetailsService);
// this.data = data;
// this.data = this.injector.get(MAT_DIALOG_DATA, null);
}
templates: any[] = [];
templateSelected = new BehaviorSubject<any>(null);
selectedTemplate: any;
searchTerm: string = '';
data: any;
dir: string = localStorage.getItem('langDir');

ngOnInit() {
  this.dataService.currentData.subscribe(data => {
    this.data = data;
  });
  this.commonService.getAlertTemplateList(this.data.typeOfAlert, this.data.productCodes, 
    this.data.channels, this.data.createAlertLanguages, this.data.entities).subscribe((data: any) => {
    this.templates = data;
    if (this.templates.length > 0) {
      this.selectTemplate(this.templates[0]);
    }
  }, (error) => {
    // eslint-disable-next-line no-console
    console.log(error);
  });
}

selectTemplate(template: any): void {
  this.selectedTemplate = template;
  this.templateSelected.next(template);
}

filterTemplates(): any[] {
  if (!this.searchTerm) {
    return this.templates;
  }
  const lowerCaseSearchTerm = this.searchTerm.toLowerCase();
  return this.templates.filter(template => template.templateName.toLowerCase().includes(lowerCaseSearchTerm));
}

onCancelClick(): void {
  this.dialogRef.close();
}

onApplyClick(): void {
  this.dialogRef.close(this.selectedTemplate);
}
}
