import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDividerModule } from '@angular/material/divider';
import { TranslateModule } from '@ngx-translate/core';
import { MultiLanguageAlertViewPreviewComponent } from './multi-language-alert-view-preview.component';



@NgModule({
  declarations: [FCCMultiLanguageAlertViewPreviewModule.rootComponent],
  imports: [
    CommonModule,
        TranslateModule,
        FormsModule,
        MatDividerModule
  ],
  exports: [FCCMultiLanguageAlertViewPreviewModule.rootComponent]
})
export class FCCMultiLanguageAlertViewPreviewModule { 
  static rootComponent = MultiLanguageAlertViewPreviewComponent;
}
