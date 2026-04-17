import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AlertEditorComponent } from './alert-editor.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { AngularEditorModule } from '@kolkov/angular-editor';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { InputDropdownModule } from "../input-dropdown/input-dropdown.module";
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { OverlayPanelModule } from 'primeng/overlaypanel';


@NgModule({
    declarations: [AlertEditorModule.rootComponent],
    imports: [
        CommonModule,
        TranslateModule,
        ReactiveFormsModule,
        AngularEditorModule,
        FormsModule,
        MatIconModule,
        MatSelectModule,
        MatFormFieldModule,
        MatTooltipModule,
        InputDropdownModule,
        MatAutocompleteModule,
        OverlayPanelModule
    ],
    exports: [AlertEditorModule.rootComponent]
})
export class AlertEditorModule {
  static rootComponent = AlertEditorComponent;

 }
