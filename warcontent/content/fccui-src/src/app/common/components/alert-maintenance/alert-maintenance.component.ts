import { Component, OnInit, ViewChild } from '@angular/core';
import { MatDrawer } from '@angular/material/sidenav';
import { HideShowDeleteWidgetsService } from '../../../common/services/hide-show-delete-widgets.service';
import { SetEntityComponent } from '../set-entity/set-entity.component';
import { SetEntitySidenavComponent } from '../set-entity-sidenav/set-entity-sidenav.component';
import { CommonService } from '../../services/common.service';
import { ProductMappingService } from '../../services/productMapping.service';
import { BehaviorSubject, Subject } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { FccGlobalConstant } from '../../core/fcc-global-constants';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-alert-maintenance',
  templateUrl: './alert-maintenance.component.html',
  styleUrls: ['./alert-maintenance.component.scss']
})
export class AlertMaintenanceComponent implements OnInit {
  dir = 'rtl';
  @ViewChild('drawer') protected drawer: MatDrawer;
  @ViewChild('refDrawer') protected refDrawer: MatDrawer;
  entityNavPosition = 'end';
  save = this.translateService.instant('save');
  public spinnerShow = new BehaviorSubject(false);
  public saveUrlStatus = new BehaviorSubject(this.save);
  isSaveAllowed = true;
  issavecompleted = new Subject();
  referenceId: string;
  productCode: any;
  subProductCode: any;
  tnxType: string;
  applDate: any;
  prod_code: string;
  sub_prod_code: string;
  prod_stat_code: string;
  type: string;

  public cols: any[];
    public colors: any[];
    public brands: any[];
    public columnOptions: any[];
    private colsTempor: any[] = [];
  entity: any;

  constructor(protected hideShowDeleteWidgetsService: HideShowDeleteWidgetsService,
    protected commonService: CommonService,
    protected productMappingService: ProductMappingService,
    protected translateService: TranslateService,
    protected router: Router
    ) { }

  ngOnInit(): void {
    // eslint-disable-next-line no-console
    console.log('inside ngOnInit');
  }




navigateToForm(){
  this.router.navigate(['administration'], {
    queryParams: {
      productCode: FccGlobalConstant.PRODUCT_AL,
      tnxTypeCode: '01',
      mode: 'INITIATE',
      option: 'ALERT'
    }
  });
}

navigateToTemplate(){
  this.router.navigate(['productListing'], {
    queryParams: {
      productCode: FccGlobalConstant.PRODUCT_AL,
      tnxTypeCode: '01',
      option: 'TEMPLATE'
    }
  });
}
  onCloseMatDrawer() {
    this.drawer.close();
    this.refDrawer.close();
    this.hideShowDeleteWidgetsService.customiseSubject.next(false);
    document.body.style.overflow = 'scroll';
  }


}
