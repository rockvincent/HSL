import { Injectable } from '@angular/core';
import { CanDeactivate, ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { Observable, Subject } from 'rxjs';
import { HideShowDeleteWidgetsService } from './../../../app/common/services/hide-show-delete-widgets.service';
import { TranslateService } from '@ngx-translate/core';
import { MatLegacyDialog as MatDialog } from '@angular/material/legacy-dialog';
import { Overlay } from '@angular/cdk/overlay';
import { FCCFormControl } from './../../../app/base/model/fcc-control.model';
import { TabPanelService } from './../../../app/common/services/tab-panel.service';
import { ProductStateService } from './../../../app/corporate/trade/lc/common/services/product-state.service';
import { CommonService } from './../../../app/common/services/common.service';
export interface CanComponentDeactivate {
  confirm(): boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ConfirmationGuard implements CanDeactivate<CanComponentDeactivate> {
  private subject = new Subject<any>();
  mode: string;
  option: string;
  tabSectionControlMap: Map<string, Map<string, FCCFormControl>>;
  sectionNames: string[];
  public steps: any[] = [];
  displayConfirmationDialog: boolean;
  constructor(
    // eslint-disable-next-line @typescript-eslint/no-parameter-properties
    protected hideShowDeleteWidgetsService: HideShowDeleteWidgetsService, private location: Location,
    protected translateService: TranslateService, protected dialog: MatDialog,
    protected overlay: Overlay, protected route: ActivatedRoute, protected tabPanelService: TabPanelService,
    protected stateService: ProductStateService, protected dialogRefKey: MatDialog, protected commonService: CommonService
    ) {}
  canDeactivate(
    component: CanComponentDeactivate,
    currentRoute: ActivatedRouteSnapshot,
    currentState: RouterStateSnapshot,
    nextState?: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    const returnValue = this.commonService.handleConfirmationDialog(nextState.url, this.overlay, this.route, 
        this.dialog, this.location, this.subject);
      return returnValue;
   }
 }
