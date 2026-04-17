import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonService } from './../../../../../../common/services/common.service';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { ProductStateService } from '../../../common/services/product-state.service';
import { FCCBase } from '../../../../../../base/model/fcc-base';
import { FccGlobalConstant } from '../../../../../../../app/common/core/fcc-global-constants';

@Component({
  selector: 'app-view-upload-template-fields-dialog',
  templateUrl: './view-upload-template-fields-dialog.component.html',
  styleUrls: ['./view-upload-template-fields-dialog.component.scss']
})
export class ViewUploadTemplateFieldsDialogComponent extends FCCBase implements OnInit {

  transactionFields = [];
  headerFields = [];
  dir;
  headerColumns = ['bkHeaderDetails'];
  transactioncolumns = ['bkTransactionDetails'];
  listOfFieldsNote;
  constructor(protected commonService: CommonService, protected translateService: TranslateService,
    public dialogRef: DynamicDialogRef, protected router: Router, protected dynamicDialogConfig: DynamicDialogConfig,
    protected activatedRoute: ActivatedRoute, protected stateService: ProductStateService) {
    super();
  }

  ngOnInit() {
    this.listOfFieldsNote = FccGlobalConstant.LIST_OF_FIELDS_NOTE;
    if(this.dynamicDialogConfig && this.dynamicDialogConfig.data)
    {
      this.setTransactionData();
      this.setHeaderData();
    }
  }

  setTransactionData(){
    if(this.dynamicDialogConfig.data['field_details'] && 
    this.dynamicDialogConfig.data['field_details']['transactionFields']){
      this.transactionFields = this.dynamicDialogConfig.data['field_details']['transactionFields'];
      this.transactionFields = this.transactionFields?.filter(x => x.selected == true);
    }
  }

  setHeaderData(){
    if(this.dynamicDialogConfig.data['field_details'] && 
    this.dynamicDialogConfig.data['field_details']['headerFields']){
      this.headerFields = this.dynamicDialogConfig.data['field_details']['headerFields'];
      this.headerFields = this.headerFields?.filter(x => x.selected == true);
    }
  }
 
  
}
