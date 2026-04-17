import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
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
import { AlertDetailsComponent } from '../alert-details/alert-details.component';
import { FormControlService } from '../../../../../corporate/trade/lc/initiation/services/form-control.service';
import { CurrencyConverterPipe } from '../../../../../corporate/trade/lc/initiation/pipes/currency-converter.pipe';
import { LeftSectionService } from '../../../../../corporate/common/services/leftSection.service';
import { AlertDetailsService } from '../../services/alert-details.service';
import { AlertTemplateDataService }from '../../services/alert-template-data.service';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';


@Component({
  selector: 'app-alert-selected-template-details',
  templateUrl: './alert-selected-template-details.component.html',
  styleUrls: ['./alert-selected-template-details.component.scss']
})
export class AlertSelectedTemplateDetailsComponent extends AlertDetailsComponent implements OnInit{

  @Input() template: any;
  languageDetailsArray: any[];
  imageToShow: any;

  constructor(
  protected commonService: CommonService, protected sessionValidation: SessionValidateService,
    protected translateService: TranslateService, protected router: Router, protected leftSectionService: LeftSectionService,
    public dialogRef: DynamicDialogRef, public confirmationService: ConfirmationService, public fileList: FilelistService,
    public uploadFile: CommonService, protected formModelService: FormModelService,
    protected formControlService: FormControlService, protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe,
    protected fccGlobalConstantService: FccGlobalConstantService, protected eventEmitterService: EventEmitterService,
    protected stateService: ProductStateService, protected searchLayoutService: SearchLayoutService,
    protected utilityService: UtilityService, protected resolverService: ResolverService,
    protected currencyConverterPipe: CurrencyConverterPipe, protected alertDetailsService: AlertDetailsService,
    protected dataService: AlertTemplateDataService, protected sanitizer: DomSanitizer) {
super(eventEmitterService, stateService, commonService, translateService, confirmationService, customCommasInCurrenciesPipe,
searchLayoutService, utilityService, resolverService, fileList, dialogRef, currencyConverterPipe, alertDetailsService);
}

ngOnChanges() {
  if (this.template && this.template.languageDetails) {
    this.languageDetailsArray = Object.entries(this.template.languageDetails);
    for (const lang of this.languageDetailsArray) {
      for (const type of Object.values(lang[1]) as any[]) {
        if (type.logo) {
          this.getImageFromService(type.logo);
        }
      }
    }
  }
}

  getImageFromService(attachmentId: any) {
    if(attachmentId){
      this.commonService.downloadSystemFeatureAttachments(attachmentId).subscribe(
        response => {
          let fileType;
          if (response.type) {
            fileType = response.type;
          } else {
            fileType = 'application/octet-stream';
          }
          this.imageToShow = response.url;
      });
    }
  }

  getSafeHtml(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }


  // ngOnChanges() {
  //   if (this.template && this.template.languageDetails) {
  //     this.languageDetailsArray = Object.entries(this.template.languageDetails);
  //     for (let lang of this.languageDetailsArray) {
  //       for (let type of Object.values(lang[1]) as any[]) {
  //         if (type.logo) {
  //           this.getImageFromService(type.logo, lang[0]);
  //         }
  //       }
  //     }
  //   }
  // }
  
  // getImageFromService(attachmentId: any, langKey: string) {
  //   if(attachmentId){
  //     this.commonService.downloadAttachments(attachmentId).subscribe(
  //       response => {
  //         let fileType;
  //         if (response.type) {
  //           fileType = response.type;
  //         } else {
  //           fileType = 'application/octet-stream';
  //         }
  //         this.imageToShow[langKey] = response.url;
  //     });
  //   }
  // }
}
