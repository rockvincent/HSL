import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CsfBeneficiaryProductComponent } from './csf-beneficiary-product/csf-beneficiary-product.component';
import { CsfBeneficiaryGeneralDetailsComponent } from './csf-beneficiary-general-details/csf-beneficiary-general-details.component';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatNativeDateModule } from '@angular/material/core';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialogModule } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AngularEditorModule } from '@kolkov/angular-editor';
import { TranslateModule } from '@ngx-translate/core';
import { RecaptchaModule } from 'ng-recaptcha';
import { MessagesModule, MessageModule, CalendarModule, RadioButtonModule, ButtonModule, CheckboxModule, DropdownModule, MultiSelectModule, KeyFilterModule, InputTextModule, TabViewModule, InputTextareaModule, SelectButtonModule, ProgressBarModule, OrganizationChartModule, StepsModule, InputSwitchModule, CardModule, FileUploadModule, TableModule, OverlayPanelModule, DialogModule, ProgressSpinnerModule, AccordionModule } from 'primeng';
import { FccLcModule } from '../../trade/lc/fcc-lc.module';
import { FccLcRoutes } from '../../trade/lc/fcc-lc.routes';
import { CsfBeneficiaryMaintenanceRoutes } from './csf-beneficiary-maintenance.routes';
import { CsfBeneficiaryUploadGeneralDetailsComponent } from './csf-beneficiary-upload-general-details/csf-beneficiary-upload-general-details.component';
import { FormResolverModule } from '../../../shared/FCCform/form/form-resolver/form-resolver.module';
import { CsfBeneficiaryUploadDialogComponent } from './csf-beneficiary-upload-dialog/csf-beneficiary-upload-dialog.component';



@NgModule({
  declarations: [
    CsfBeneficiaryProductComponent,
    CsfBeneficiaryGeneralDetailsComponent,
    CsfBeneficiaryUploadGeneralDetailsComponent,
    CsfBeneficiaryUploadDialogComponent
  ],
  imports: [
    CommonModule,
    CsfBeneficiaryMaintenanceRoutes,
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
        AccordionModule,
        FormResolverModule,
        AngularEditorModule
  ],
  providers: [],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class CsfBeneficiaryMaintenanceModule { }
