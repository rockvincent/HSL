import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { BannerComponent } from './banner.component';

@NgModule({
    declarations: [BannerModule.rootComponent],
    imports: [
        CommonModule,
        TranslateModule
    ],
    exports: [BannerModule.rootComponent]
})
export class BannerModule {
  static rootComponent = BannerComponent;
}
