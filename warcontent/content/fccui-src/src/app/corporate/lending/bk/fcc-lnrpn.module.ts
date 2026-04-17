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
import { ButtonModule, CalendarModule, CardModule, CheckboxModule, DialogModule, DropdownModule, FileUploadModule, InputSwitchModule, InputTextareaModule, InputTextModule, KeyFilterModule, MessageModule, MessagesModule, MultiSelectModule, OrganizationChartModule, OverlayPanelModule, ProgressBarModule, ProgressSpinnerModule, RadioButtonModule, SelectButtonModule, StepsModule, TableModule, TabViewModule } from 'primeng';
import { AccordionModule } from 'primeng/accordion';

import { FccLcModule } from '../../trade/lc/fcc-lc.module';
import { FccLcRoutes } from '../../trade/lc/fcc-lc.routes';
import { FormResolverModule } from './../../../shared/FCCform/form/form-resolver/form-resolver.module';
import { FccLnrpnRoutes } from './fcc-lnrpn.routes';
import { FccBlfpRoutes } from './blfp/fcc-blfp.routes';
import { CreateNewLoanDialogComponent } from './initiation/create-new-loan-dialog/create-new-loan-dialog.component';
import { LnrpnFileUploadDetailsComponent } from './initiation/lnrpn-file-upload-details/lnrpn-file-upload-details.component';
import { LnrpnFileUploadDialogComponent } from './initiation/lnrpn-file-upload-dialog/lnrpn-file-upload-dialog.component';
import { LnrpnGeneralDetailsComponent } from './initiation/lnrpn-general-details/lnrpn-general-details.component';
import { LnrpnInterestPaymentComponent } from './initiation/lnrpn-interest-payment/lnrpn-interest-payment.component';
import { LnrpnProductComponent } from './initiation/lnrpn-product/lnrpn-product.component';
import { InterestDetailsPopupComponent } from './initiation/interest-details-popup/interest-details-popup.component';
import { RepaymentSchedulePopupComponent } from './initiation/repayment-schedule-popup/repayment-schedule-popup.component';

@NgModule({
    declarations: [
        LnrpnProductComponent,
        LnrpnGeneralDetailsComponent,
        LnrpnInterestPaymentComponent,
        LnrpnFileUploadDetailsComponent,
        LnrpnFileUploadDialogComponent,
        CreateNewLoanDialogComponent,
        InterestDetailsPopupComponent,
        RepaymentSchedulePopupComponent
    ],
    imports: [
        CommonModule,
        FccLnrpnRoutes,
        FccBlfpRoutes,
        CommonModule,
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
    providers: [],
    schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class FccLnrpnModule { }
