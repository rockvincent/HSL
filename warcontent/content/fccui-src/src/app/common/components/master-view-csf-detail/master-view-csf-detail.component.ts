import {
  Component,
  OnInit,
  Input,
  HostListener,
  OnDestroy
} from '@angular/core';
import { FccGlobalConstant } from '../../core/fcc-global-constants';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { TranslateService } from '@ngx-translate/core';
import { CommonService } from '../../services/common.service';
import { MasterViewCsfDetailParams } from '../../model/params-model';

/**
 * component takes in input @see MasterViewCsfDetailParams
 * calls admincomponent and initializes master state with input.
 */
@Component({
  selector: 'fcc-master-view-csf-detail',
  templateUrl: './master-view-csf-detail.component.html',
  styleUrls: ['./master-view-csf-detail.component.scss']
})
export class MasterViewCsfDetailComponent implements OnInit, OnDestroy {
  @Input() masterViewCsfParams: MasterViewCsfDetailParams;
  productParams: any; // input for admin component
  header: string;
  enableHeader: boolean; // if should header be displayed

  constructor(protected dynamicDialogConfig: DynamicDialogConfig,
              protected ref: DynamicDialogRef,
              protected translateService: TranslateService,
              protected commonService: CommonService) {}

  ngOnInit(): void {
    // if component used for dialog, set input from dialog config
    if (this.dynamicDialogConfig) {
      this.masterViewCsfParams = {
        productCode: this.dynamicDialogConfig.data.productCode,
        refId: this.dynamicDialogConfig.data.refId,
        tnxId: this.dynamicDialogConfig.data.tnxId,
        enableHeader: this.dynamicDialogConfig.data.enableHeader,
        accordionViewRequired: this.dynamicDialogConfig.data.accordionViewRequired,
        parent: this.dynamicDialogConfig.data.parent,
        viewMaster: this.dynamicDialogConfig.data.viewMaster,
        masterViewEnabled: this.dynamicDialogConfig.data.terminateMaster && this.dynamicDialogConfig.data.fromPopUp
      };
    }

    this.productParams = {
      productCode: this.masterViewCsfParams.productCode,
      mode: FccGlobalConstant.VIEW_MODE,
      refId: this.masterViewCsfParams.refId,
      tnxId: this.masterViewCsfParams.tnxId,
      componentType: FccGlobalConstant.SUMMARY_DETAILS,
      accordionViewRequired: this.masterViewCsfParams.accordionViewRequired,
      parent: this.masterViewCsfParams.parent,
      reInit: false,
      viewMaster: this.masterViewCsfParams.viewMaster,
      isMasterView: true,
      masterViewEnabled: this.masterViewCsfParams.masterViewEnabled,
      isLoadMasterPopup: false
    };
    this.commonService.currentStateRefId = this.masterViewCsfParams.refId;
    this.enableHeader = this.masterViewCsfParams.enableHeader;
    const productHeader = this.translateService.instant(
      this.masterViewCsfParams.productCode
    );
    if(localStorage.getItem('language') === FccGlobalConstant.LANGUAGE_AR){
      this.header = this.translateService.instant('Details').concat(' ', productHeader);
    }
    else{
      this.header = productHeader.concat(' ', this.translateService.instant('Details'));
    }
    this.commonService.isViewPopup = true;
    this.commonService.viewPopupFlag = true;
    this.commonService.parent = this.masterViewCsfParams.parent;
  }

  @HostListener('document:keydown.escape') onKeydownHandler() {
    this.onDialogClose();
  }

  onDialogClose() {
    this.ref.close();
  }

  ngOnDestroy() {
    const parent = document.getElementsByTagName('body')[0];
    const dialog = document.getElementsByTagName('p-dynamicdialog')[0];
    if(dialog) {
      parent.removeChild(dialog);
    }
    this.commonService.isViewPopup = false;
    this.commonService.parent = false;
    this.commonService.viewPopupFlag = false;
    this.commonService.currentStateRefId = undefined;
  }
}
