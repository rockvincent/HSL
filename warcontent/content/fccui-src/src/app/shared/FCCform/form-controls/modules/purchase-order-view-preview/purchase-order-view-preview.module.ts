import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { TranslateModule } from '@ngx-translate/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatLegacyTableModule as MatTableModule } from '@angular/material/legacy-table';
import { MatLegacyListModule as MatListModule } from '@angular/material/legacy-list';
import { MatLegacyCheckboxModule as MatCheckboxModule } from '@angular/material/legacy-checkbox';
import { MatLegacyPaginatorModule as MatPaginatorModule } from '@angular/material/legacy-paginator';
import { MatLegacySelectModule as MatSelectModule } from '@angular/material/legacy-select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatLegacyFormFieldModule as MatFormFieldModule } from '@angular/material/legacy-form-field';
import { MatLegacyInputModule as MatInputModule } from '@angular/material/legacy-input';
import { MatLegacyCardModule as MatCardModule } from '@angular/material/legacy-card';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatLegacyTooltipModule as MatTooltipModule } from '@angular/material/legacy-tooltip';
import { PurchaseOrderViewPreviewComponent } from './purchase-order-view-preview.component';



@NgModule({
  declarations: [FCCPurchaseOrderViewPreviewModule.rootComponent],
  imports: [
    CommonModule,
        TranslateModule,
        ReactiveFormsModule,
        TableModule,
        MatExpansionModule,
        MatTableModule, 
        MatListModule, 
        MatCheckboxModule, 
        MatPaginatorModule, 
        MatSelectModule, 
        MatDatepickerModule,
        MatFormFieldModule,
        MatInputModule,
        MatCardModule,
        FormsModule,
        MatIconModule,
        MatDividerModule,
        MatTooltipModule,
        MatCardModule,
  ],
  exports: [FCCPurchaseOrderViewPreviewModule.rootComponent]
})
export class FCCPurchaseOrderViewPreviewModule { 
  static rootComponent = PurchaseOrderViewPreviewComponent;
}
