import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TooltipInfoDirective } from './tooltip-info.directive';
import { MatTooltipModule } from '@angular/material/tooltip';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';



@NgModule({
  declarations: [
    TooltipInfoDirective
  ],
  imports: [
    CommonModule,
    BrowserAnimationsModule,
    MatTooltipModule
  ],
  exports: [TooltipInfoDirective]
})
export class TooltipInfoModule { }
