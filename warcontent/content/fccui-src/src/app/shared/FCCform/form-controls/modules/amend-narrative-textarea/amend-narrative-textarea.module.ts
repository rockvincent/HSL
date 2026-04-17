import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatLegacyFormFieldModule as MatFormFieldModule } from '@angular/material/legacy-form-field';
import { FccLcModule } from "./../../../../../corporate/trade/lc/fcc-lc.module";
import { MatIconModule } from '@angular/material/icon';
import { MatLegacyInputModule as MatInputModule } from '@angular/material/legacy-input';
import { TranslateModule } from '@ngx-translate/core';
import { HighlightEditorModule } from '../../helper-components/highlight-editor/highlight-editor.module';

import { AmendNarrativeTextareaComponent } from './amend-narrative-textarea.component';
import { MatLegacyTooltipModule as MatTooltipModule } from '@angular/material/legacy-tooltip';

@NgModule({
    declarations: [AmendNarrativeTextareaModule.rootComponent],
    imports: [
        CommonModule,
        TranslateModule,
        FccLcModule,
        MatInputModule,
        MatFormFieldModule,
        MatIconModule,
        MatTooltipModule,
        ReactiveFormsModule,
        FormsModule,
        HighlightEditorModule,
    ],
    exports: [AmendNarrativeTextareaModule.rootComponent]
})
export class AmendNarrativeTextareaModule {
  static rootComponent = AmendNarrativeTextareaComponent;

}
