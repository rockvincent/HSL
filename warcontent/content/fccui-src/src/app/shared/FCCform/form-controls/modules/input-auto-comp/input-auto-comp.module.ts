import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InputAutoCompComponent } from './input-auto-comp.component';
import { MatLegacyFormFieldModule as MatFormFieldModule } from '@angular/material/legacy-form-field';
import { ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatLegacyAutocompleteModule as MatAutocompleteModule } from '@angular/material/legacy-autocomplete';
import { TranslateModule } from '@ngx-translate/core';
import { MatLegacyInputModule as MatInputModule } from '@angular/material/legacy-input';
import { OverlayPanelModule } from 'primeng/overlaypanel';

@NgModule({
    declarations: [InputAutoCompModule.rootComponent],
    imports: [
        CommonModule,
        TranslateModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatIconModule,
        MatAutocompleteModule,
        OverlayPanelModule,
    ],
    exports: [InputAutoCompModule.rootComponent]
})
export class InputAutoCompModule {
  static rootComponent = InputAutoCompComponent;

}
