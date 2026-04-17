import { MatLegacySelectModule as MatSelectModule } from '@angular/material/legacy-select';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatLegacyTooltipModule as MatTooltipModule } from '@angular/material/legacy-tooltip';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatLegacyTabsModule as MatTabsModule } from '@angular/material/legacy-tabs';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThreeDotsButtonComponent } from './three-dots-button.component';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { MatLegacyButtonModule as MatButtonModule } from '@angular/material/legacy-button';
import { MatLegacyFormFieldModule as MatFormFieldModule } from '@angular/material/legacy-form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatLegacyInputModule as MatInputModule } from '@angular/material/legacy-input';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { CarouselModule } from 'primeng/carousel';
import { MatLegacyCardModule as MatCardModule } from '@angular/material/legacy-card';
import { FccCommonModule } from './../../../../../common/fcc-common.module';
import { MatLegacyMenuModule as MatMenuModule } from '@angular/material/legacy-menu';

@NgModule({
    declarations: [
        ThreeDotsButtonModule.rootComponent
    ],
    exports: [ThreeDotsButtonModule.rootComponent],
    imports: [
        CommonModule,
        TranslateModule,
        ReactiveFormsModule,
        OverlayPanelModule,
        MatButtonModule,
        MatInputModule,
        MatFormFieldModule,
        MatIconModule,
        MatTabsModule,
        MatButtonToggleModule,
        MatTooltipModule,
        MatToolbarModule,
        MatSelectModule,
        MatCardModule,
        CarouselModule,
        FccCommonModule,
        MatMenuModule
    ]
})
export class ThreeDotsButtonModule {
  static rootComponent = ThreeDotsButtonComponent;
}
