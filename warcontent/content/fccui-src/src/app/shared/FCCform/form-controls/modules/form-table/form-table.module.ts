import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormTableComponent } from './form-table.component';
import { TableModule } from 'primeng/table';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';

@NgModule({
    declarations: [FormTableModule.rootComponent],
    imports: [
        CommonModule,
        TranslateModule,
        ReactiveFormsModule,
        TableModule,
        OverlayPanelModule,
        MatTableModule,
        MatPaginatorModule
    ],
    exports: [FormTableModule.rootComponent]
})
export class FormTableModule {
  static rootComponent = FormTableComponent;
}
