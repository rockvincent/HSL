import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EditTableComponent } from './edit-table.component';
import { TableModule } from 'primeng/table';
import { MatLegacyFormFieldModule as MatFormFieldModule } from '@angular/material/legacy-form-field';
import { MatLegacyInputModule as MatInputModule } from '@angular/material/legacy-input';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { DropdownModule } from 'primeng/dropdown';
import { TranslateModule } from '@ngx-translate/core';
import { InputTextModule } from 'primeng/inputtext';
import { MatLegacyCheckboxModule as MatCheckboxModule } from '@angular/material/legacy-checkbox';
import { MatLegacyTooltipModule as MatTooltipModule } from '@angular/material/legacy-tooltip';
import { MessageModule } from 'primeng';
import { MessagesModule } from 'primeng';
import { FccCommonModule } from './../../../../../common/fcc-common.module';

@NgModule({
    declarations: [EditTableModule.rootComponent],
    imports: [
        CommonModule, TranslateModule,
        ReactiveFormsModule,
        TableModule,
        MatTooltipModule,
        MatFormFieldModule,
        MatInputModule,
        MatDatepickerModule,
        DropdownModule,
        FormsModule,
        InputTextModule,
        MatCheckboxModule,
        MessageModule,
        MessagesModule,
        FccCommonModule
    ],
    exports: [EditTableModule.rootComponent]
})
export class EditTableModule {
  static rootComponent = EditTableComponent;

}
