import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AccordionComponent } from './accordion.component';
import { MatExpansionModule } from '@angular/material/expansion';
import { TableModule } from 'primeng/table';
import { MatLegacyCardModule as MatCardModule } from '@angular/material/legacy-card';
import { DropdownModule } from 'primeng/dropdown';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { MatLegacyTooltipModule as MatTooltipModule } from '@angular/material/legacy-tooltip';
import { MatIconModule } from '@angular/material/icon';
import { MatLegacyMenuModule as MatMenuModule } from '@angular/material/legacy-menu';
import { FccCommonModule } from './../../../../../common/fcc-common.module';
import { MessageModule } from 'primeng';
import { FCCPurchaseOrderViewPreviewModule } from '../purchase-order-view-preview/purchase-order-view-preview.module';
import { FCCMultiLanguageAlertViewPreviewModule } from '../multi-language-alert-view-preview/multi-language-alert-view-preview.module';
import { FormTableModule } from '../form-table/form-table.module';
import { MatInputTableModule } from '../mat-input-table/mat-input-table.module';

@NgModule({
  declarations: [AccordionModule.rootComponent],
  imports: [
    CommonModule,
    TranslateModule,
    ReactiveFormsModule,
    MatExpansionModule,
    TableModule,
    MatCardModule,
    DropdownModule,
    MatTooltipModule,
    MessageModule,
    FormsModule,
    MatIconModule,
    MatMenuModule,
    FccCommonModule,
    FCCPurchaseOrderViewPreviewModule,
    FCCMultiLanguageAlertViewPreviewModule,
    FormTableModule,
    MatInputTableModule
  ],
  entryComponents: [AccordionModule.rootComponent],
  exports: [AccordionModule.rootComponent],
})
export class AccordionModule {
  static rootComponent = AccordionComponent;

}
