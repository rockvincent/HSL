import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatInputTableComponent } from './mat-input-table.component';
import { TranslateModule } from '@ngx-translate/core';
import { ReactiveFormsModule } from '@angular/forms';



@NgModule({
  declarations: [MatInputTableModule.rootComponent],
  imports: [
    CommonModule,
    TranslateModule,
    ReactiveFormsModule,
    MatTableModule, MatPaginatorModule
  ],
  exports: [MatInputTableModule.rootComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class MatInputTableModule { 
  static rootComponent = MatInputTableComponent;
}
