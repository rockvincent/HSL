import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { TranslateModule } from '@ngx-translate/core';
import { AlertEditorModule } from '../alert-editor/alert-editor.module';
import { MultiLanguageAlertComponent } from './multi-language-alert.component';

@NgModule({
    declarations: [MultiLanguageAlertModule.rootComponent],
    imports: [
      CommonModule,
      FormsModule,
      TranslateModule,
      ReactiveFormsModule,
      MatFormFieldModule,
      AlertEditorModule,
      MatDividerModule
    ],
    exports: [MultiLanguageAlertModule.rootComponent]
})
export class MultiLanguageAlertModule {
  static rootComponent = MultiLanguageAlertComponent;
}
