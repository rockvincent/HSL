import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatLegacyAutocompleteModule as MatAutocompleteModule } from '@angular/material/legacy-autocomplete';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatLegacyCardModule as MatCardModule } from '@angular/material/legacy-card';
import { MatLegacyCheckboxModule as MatCheckboxModule } from '@angular/material/legacy-checkbox';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatLegacyDialogModule as MatDialogModule } from '@angular/material/legacy-dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatLegacyFormFieldModule as MatFormFieldModule } from '@angular/material/legacy-form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatLegacyInputModule as MatInputModule } from '@angular/material/legacy-input';
import { MatLegacyRadioModule as MatRadioModule } from '@angular/material/legacy-radio';
import { MatLegacySelectModule as MatSelectModule } from '@angular/material/legacy-select';
import { MatLegacySlideToggleModule as MatSlideToggleModule } from '@angular/material/legacy-slide-toggle';
import { MatLegacyTabsModule as MatTabsModule } from '@angular/material/legacy-tabs';
import { MatLegacyTooltipModule as MatTooltipModule } from '@angular/material/legacy-tooltip';
import { TranslateModule } from '@ngx-translate/core';
import { RecaptchaModule } from 'ng-recaptcha';
import { ButtonModule, CalendarModule, CardModule, CheckboxModule, ConfirmationService, DialogModule, DropdownModule, FileUploadModule, InputSwitchModule, InputTextareaModule, InputTextModule, KeyFilterModule, MessageModule, MessagesModule, MultiSelectModule, OrganizationChartModule, OverlayPanelModule, ProgressBarModule, ProgressSpinnerModule, RadioButtonModule, SelectButtonModule, StepsModule, TableModule, TabViewModule } from 'primeng';
import { AccordionModule } from 'primeng/accordion';
import { FccLcModule } from '../../../trade/lc/fcc-lc.module';
import { FccLcRoutes } from '../../../trade/lc/fcc-lc.routes';
import { CustomCommasInCurrenciesPipe } from '../../../trade/lc/initiation/pipes/custom-commas-in-currencies.pipe';
import { UtilityService } from '../../../trade/lc/initiation/services/utility.service';
import { FormResolverModule } from '../../../../shared/FCCform/form/form-resolver/form-resolver.module';
import { FccBkRoutes } from './fcc-bk.routes';
import { BkDynamicComponent } from './model/bk-dynamic/bk-dynamic.component';
import { BkGeneralDetailsComponent } from './initiation/bk-general-details/bk-general-details.component';
import { BkProductComponent } from './initiation/bk-product/bk-product.component';
import { BkTransactionsSummaryComponent } from './initiation/bk-transactions-summary/bk-transactions-summary.component';
import { BuGeneralDetailsComponent } from './initiation/bu-general-details/bu-general-details.component';
import { BuAttachmentDetailsComponent } from './initiation/bu-attachment-details/bu-attachment-details.component';
import { BuFileUploadDialogComponent } from './initiation/bu-file-upload-dialog/bu-file-upload-dialog.component';

@NgModule({
  declarations: [
    BkProductComponent,
    BkDynamicComponent,
    BkGeneralDetailsComponent,
    BkTransactionsSummaryComponent,
    BuGeneralDetailsComponent,
    BuAttachmentDetailsComponent,
    BuFileUploadDialogComponent
  ],
  entryComponents: [
    BkProductComponent,
    BkGeneralDetailsComponent
  ],
  imports: [
    CommonModule,
    FccBkRoutes,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatRadioModule,
    MatCheckboxModule,
    MatButtonToggleModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    FccLcModule,
    FccLcRoutes,
    MatExpansionModule,
    MatTooltipModule,
    ReactiveFormsModule,
    FormsModule,
    MessagesModule,
    MessageModule,
    CalendarModule,
    RecaptchaModule,
    RadioButtonModule,
    ButtonModule,
    CheckboxModule,
    DropdownModule,
    MultiSelectModule,
    KeyFilterModule,
    InputTextModule,
    TabViewModule,
    InputTextareaModule,
    SelectButtonModule,
    ProgressBarModule,
    OrganizationChartModule,
    StepsModule,
    InputSwitchModule,
    CardModule,
    FileUploadModule,
    TableModule,
    OverlayPanelModule,
    MatCardModule,
    MatTabsModule,
    TranslateModule,
    DialogModule,
    ProgressSpinnerModule,
    MatDialogModule,
    MatAutocompleteModule,
    FormResolverModule,
    AccordionModule
  ],
  providers: [UtilityService, CustomCommasInCurrenciesPipe, ConfirmationService],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class FccBkModule { }
