import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CustomColumnComponent } from './custom-column.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { TranslateModule } from '@ngx-translate/core';
import { MatTableModule } from '@angular/material/table';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';


@NgModule({
    declarations: [CustomColumnModule.rootComponent],
    imports: [
      CommonModule,
      TranslateModule,
      ReactiveFormsModule,
      OverlayPanelModule,
      FormsModule,
      MatFormFieldModule,
      MatInputModule,
      DragDropModule,
      MatButtonModule,
      MatCheckboxModule,
      MatIconModule,
      MatTableModule,
      MatSelectModule
    ],
    exports: [CustomColumnModule.rootComponent]
})
export class CustomColumnModule {
  static rootComponent = CustomColumnComponent;
}
