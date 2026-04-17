import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatLegacyFormFieldModule as MatFormFieldModule } from '@angular/material/legacy-form-field';
import { MatLegacyInputModule as MatInputModule } from '@angular/material/legacy-input';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { TranslateModule } from '@ngx-translate/core';
import { CalendarModule } from 'primeng/calendar';
import { InputDateRangeComponent } from './input-date-range.component';
import { TooltipModule } from 'primeng';
import { MatIconModule } from '@angular/material/icon';

@NgModule({
  declarations: [InputDateRangeModule.rootComponent],
  imports: [
    CommonModule,
    TranslateModule,
    ReactiveFormsModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatFormFieldModule,
    MatInputModule,
    OverlayPanelModule,
    CalendarModule,
    TooltipModule,
    MatIconModule
  ],
  entryComponents: [InputDateRangeModule.rootComponent],
  exports: [InputDateRangeModule.rootComponent],
})
export class InputDateRangeModule {
  static rootComponent = InputDateRangeComponent;
}
