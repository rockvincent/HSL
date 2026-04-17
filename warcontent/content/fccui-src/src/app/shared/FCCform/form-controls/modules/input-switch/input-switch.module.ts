import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InputSwitchComponent } from './input-switch.component';
import { MatLegacySlideToggleModule as MatSlideToggleModule } from '@angular/material/legacy-slide-toggle';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { TooltipInfoModule } from '../../../../../common/directives/tooltip-info/tooltip-info.module';

@NgModule({
  declarations: [InputSwitchModule.rootComponent],
    imports: [
        CommonModule,
        TranslateModule,
        ReactiveFormsModule,
        MatSlideToggleModule,
        TooltipInfoModule
    ],
    exports: [InputSwitchModule.rootComponent]
})
export class InputSwitchModule {
  static rootComponent = InputSwitchComponent;
}
