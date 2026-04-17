import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatLegacyButtonModule as MatButtonModule } from '@angular/material/legacy-button';
import { MatLegacyFormFieldModule as MatFormFieldModule } from '@angular/material/legacy-form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatLegacyInputModule as MatInputModule } from '@angular/material/legacy-input';
import { TranslateModule } from '@ngx-translate/core';
import { HyperlinkModule } from '../../helper-components/hyperlink/hyperlink.module';
import { InputCounterComponent } from './input-counter.component';

@NgModule({
    declarations: [InputCounterModule.rootComponent],
    imports: [
        CommonModule,
        TranslateModule,
        ReactiveFormsModule,
        MatButtonModule,
        MatInputModule,
        MatFormFieldModule,
        MatIconModule,
        HyperlinkModule
    ],
    exports: [InputCounterModule.rootComponent]
})
export class InputCounterModule {
  static rootComponent = InputCounterComponent;
}
