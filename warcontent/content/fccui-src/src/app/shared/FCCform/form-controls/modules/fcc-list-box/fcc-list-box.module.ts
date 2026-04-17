import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FccListBoxComponent } from './fcc-list-box.component';
import { MatLegacyInputModule as MatInputModule } from '@angular/material/legacy-input';
import { MatLegacyFormFieldModule as MatFormFieldModule } from '@angular/material/legacy-form-field';
import { MatLegacyTableModule as MatTableModule } from '@angular/material/legacy-table';
import { MatLegacyPaginatorModule as MatPaginatorModule } from '@angular/material/legacy-paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatLegacySelectModule as MatSelectModule } from '@angular/material/legacy-select';
import { MatLegacyListModule as MatListModule } from '@angular/material/legacy-list';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { ListboxModule } from 'primeng/listbox';
import { MatLegacyButtonModule as MatButtonModule } from '@angular/material/legacy-button';
import { TranslateModule } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { NumberPaginatorDirective } from './numberPaginator.directive';


@NgModule({
  declarations: [FccListBoxModule.rootComponent,NumberPaginatorDirective],
  imports: [
      CommonModule, 
      TranslateModule,
      // MatTooltipModule,
      MatFormFieldModule,
      MatInputModule,
      MatTableModule, 
      MatPaginatorModule,
      MatIconModule,
      MatListModule,
      MatSelectModule,
      MatButtonModule,
      OverlayPanelModule,
      ListboxModule,
      FormsModule
  ],
  exports: [FccListBoxModule.rootComponent]
})
export class FccListBoxModule {
static rootComponent = FccListBoxComponent;

}
