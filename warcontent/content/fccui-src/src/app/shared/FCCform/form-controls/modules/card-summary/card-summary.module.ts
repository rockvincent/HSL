import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AccordionModule } from 'primeng/accordion';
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
import { CardSummaryComponent } from './card-summary.component';
import { ExpansionPanelEditFormTableModule } from '../expansion-panel-edit-form-table/expansion-panel-edit-form-table.module';
import { FccLcModule } from './../../../../../corporate/trade/lc/fcc-lc.module';
import { UiDynamicModule } from './../../../../../corporate/trade/ui/model/ui-dynamic/ui-dynamic.module';


@NgModule({
    declarations: [CardSummaryModule.rootComponent],
    imports: [
        CommonModule,
        TranslateModule,
        ReactiveFormsModule,
        AccordionModule,
        TableModule,
        MatExpansionModule,
        FccLcModule,UiDynamicModule,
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
        ExpansionPanelEditFormTableModule
    ],
    exports: [CardSummaryModule.rootComponent]
})
export class CardSummaryModule {
  static rootComponent = CardSummaryComponent;
}
