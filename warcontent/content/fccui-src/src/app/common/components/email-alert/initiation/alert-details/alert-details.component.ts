import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild, ElementRef } from '@angular/core';
import { MatDrawer } from '@angular/material/sidenav';
import { HideShowDeleteWidgetsService } from '../../../../services/hide-show-delete-widgets.service';
import { SetEntityComponent } from '../../../set-entity/set-entity.component';
import { SetEntitySidenavComponent } from '../../../set-entity-sidenav/set-entity-sidenav.component';
import { CommonService } from '../../../../services/common.service';
import { ProductMappingService } from '../../../../services/productMapping.service';
import { BehaviorSubject, Subject } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { FccGlobalConstant } from '../../../../core/fcc-global-constants';
import { ActivatedRoute, Router } from '@angular/router';
import { FCCFormControl, FCCFormGroup } from '../../../../../base/model/fcc-control.model';
import { FccGlobalConstantService } from '../../../../core/fcc-global-constant.service';
import { ProductStateService } from '../../../../../corporate/trade/lc/common/services/product-state.service';
import { LcConstant } from '../../../../../corporate/trade/lc/common/model/constant';
import { TransactionComponent } from '../../../../../corporate/trade/common/component/transaction/transaction.component';
import { ConfirmationService, DynamicDialogRef } from 'primeng';
import { EventEmitterService } from '../../../../services/event-emitter-service';
import { ResolverService } from '../../../../services/resolver.service';
import { SearchLayoutService } from '../../../../services/search-layout.service';
import { CustomCommasInCurrenciesPipe } from '../../../../../corporate/trade/lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { UtilityService } from '../../../../../corporate/trade/lc/initiation/services/utility.service';
import { AlertDetailsService } from '../../services/alert-details.service';
import { FilelistService } from '../../../../../corporate/trade/lc/initiation/services/filelist.service';
import { CurrencyConverterPipe } from '../../../../../corporate/trade/lc/initiation/pipes/currency-converter.pipe';

@Component({
  selector: 'app-alert-details',
  templateUrl: './alert-details.component.html',
  styleUrls: ['./alert-details.component.scss']
})

export class AlertDetailsComponent extends TransactionComponent implements OnInit {
  form = this[FccGlobalConstant.FORM];
  constructor(protected eventEmitterService: EventEmitterService,
              protected productStateService: ProductStateService,
              protected commonService: CommonService,
              protected translateService: TranslateService,
              protected confirmationService: ConfirmationService,
              protected customCommasInCurrenciesPipe: CustomCommasInCurrenciesPipe,
              protected searchLayoutService: SearchLayoutService,
              protected utilityService: UtilityService,
              protected resolverService: ResolverService,
              protected fileArray: FilelistService,
              protected dialogRef: DynamicDialogRef,
              protected currencyConverterPipe: CurrencyConverterPipe,
              protected alertDetailsService: AlertDetailsService) {
    super(translateService, confirmationService, customCommasInCurrenciesPipe, searchLayoutService,
      commonService, utilityService, resolverService, productStateService, fileArray, dialogRef, currencyConverterPipe);
   }

  ngOnInit(): void {
    if (this.eventEmitterService.subsVar === undefined) {
      this.eventEmitterService.subsVar = this.eventEmitterService.
      getSubmitEvent().subscribe(() => {
        this.beforeSubmitValidation();
      });
    }
  }

  beforeSaveValidation(): boolean {
    return this.alertDetailsService.beforeSaveValidation();
  }

  beforeSubmitValidation(): boolean {
    return this.alertDetailsService.beforeSubmitValidation();
  }

}
