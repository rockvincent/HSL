import { Component, OnInit, Injector } from '@angular/core';
import { FccGlobalConstant } from '../../../../../../common/core/fcc-global-constants';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CommonService } from '../../../../../../common/services/common.service';
import { ActivatedRoute, Router } from '@angular/router';
import { FundTransferDto } from '../../model/FundTransferDto';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-fund-transfer-popup-details',
  templateUrl: './fund-transfer-popup-details.component.html',
  styleUrls: ['./fund-transfer-popup-details.component.scss']
})
export class FundTransferPopupDetailsComponent implements OnInit {

  public dir: string;
  public dialogRef = null;
  public dialogData: any;
  public productCode: any;
  public transferOptList: FundTransferDto[] = [];
  public contextPath: any;
  public option: any;
  public category: any;
  public dataSource: any;
  public dataId: any;
  public icons_path: any = FccGlobalConstant.ICONS_PATH;
  public icons_path_suffix: any = FccGlobalConstant.ICONS_PATH_SUFFIX;


  constructor(protected injector: Injector, protected commonService: CommonService, protected activatedRoute: ActivatedRoute,
    public translate: TranslateService, protected router: Router) {
    this.dir = localStorage.getItem(FccGlobalConstant.LANG_DIR);
    this.dialogRef = this.injector.get(MatDialogRef, null);
    this.dialogData = this.injector.get(MAT_DIALOG_DATA, null);
    this.dialogRef.disableClose = true;
    this.transferOptList = this.dialogData?.transferList;
    this.option = this.dialogData?.option;
    this.category = this.dialogData?.category;
    this.dataSource = this.dialogData?.dataSource;
    this.dataId = this.dialogData?.dataId;
  }

  ngOnInit(): void {
    this.contextPath = this.commonService.getContextPath();
    this.activatedRoute.queryParams.subscribe(params => {
      if (!this.commonService.isnonEMptyString(this.productCode)) {
        this.commonService.putQueryParameters(FccGlobalConstant.PRODUCT, params[FccGlobalConstant.PRODUCT]);
        this.productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
      }
    });
    const dialogRef = this.dialogRef;
    const disableBtn = this.commonService.disableButton;
    window.onkeydown = function( event ) {
      if ( event.keyCode == 27 ) {
          dialogRef.close(true);
          disableBtn.next(false);
      }
  };
  }

  close(event: KeyboardEvent): void {
    this.dialogRef.close(true);
    this.commonService.disableButton.next(false);
  }

  /**
   * On click specific card the card details will be passed and user will be 
   * navigated to particular page accordingly
   * @param request 
   */
  transferAction(request): void {
    if(this.commonService.isnonEMptyString(this.option) && this.option === FccGlobalConstant.TEMPLATE){
      this.router.navigate([FccGlobalConstant.PRODUCT_SCREEN], {
        queryParams: {
          productCode: request.productCode,
          subProductCode: request.subProductCode,
          option: FccGlobalConstant.TEMPLATE,
          tnxTypeCode: FccGlobalConstant.TNX_TYPE_CODE_01,
          category: this.category
        }
      });
    }
      else if(this.commonService.isSystemFeaturesScreen(this.category)) {
        this.router.navigate([FccGlobalConstant.ADMIN_SCREEN], {
          queryParams: {
            productCode: request.productCode,
            otherId: request.transferType,
            mode: FccGlobalConstant.INITIATE,
            tnxTypeCode: FccGlobalConstant.TNX_TYPE_CODE_01,
            category: this.category,
            option: this.option,
            subProductCode: request.subProductCe,
          }
        });
      

    } else {
      this.router.navigate([FccGlobalConstant.PRODUCT_SCREEN], {
        queryParams: {
          productCode: request.productCode,
          subProductCode: request.subProductCode,
          mode: FccGlobalConstant.INITIATE,
          tnxTypeCode: FccGlobalConstant.TNX_TYPE_CODE_01,
          category: this.category
        }
      });
    }
    
    this.dialogRef.close(true);
    this.commonService.disableButton.next(false);
  }
  
}
