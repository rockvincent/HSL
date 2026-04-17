import { FcmPaymentBatchModule } from './payments/single/batch/fcm-payment-batch.module';
import { FcmPaymentInstrumentModule } from './payments/single/instrument/fcm-payment-instrument.module';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatLegacyTabsModule as MatTabsModule } from '@angular/material/legacy-tabs';
import { AngularEditorModule } from '@kolkov/angular-editor';
import { CardModule } from 'primeng/card';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { TabViewModule } from 'primeng/tabview';
import { TooltipModule } from 'primeng/tooltip';
import { FccCommonModule } from '../../common/fcc-common.module';
import { FormResolverModule } from '../../shared/FCCform/form/form-resolver/form-resolver.module';
import { FccCashRoutes } from './fcc-cash.routes';
import { FccSeCqbkrModule } from './se/cheque services/cheque book request/fcc-se-cqbkr.module';
import { FccSeCocqsModule } from './se/cheque services/stop cheque request/fcc-se-cocqs.module';
import { FccTdCstdModule } from './td/initiation/fcc-td-cstd.module';
import { PaymentsBulkMaintenanceModule } from './payments/bulk/payments-bulk-maintenance.module';
import { FccTptModule } from './fund transfer/ft/tpt/fcc-tpt.module';
import { FccBkModule } from './bk/bulkServices/fcc-bk.module';
import { IntProductComponent } from './fund transfer/ft/internal/int-product/int-product.component';
import { FccIntModule } from './fund transfer/ft/internal/fcc-int.module';
import { DomProductComponent } from './fund transfer/ft/domestic/dom-product/dom-product.component';
import { FccDomModule } from './fund transfer/ft/domestic/fcc-dom.module';
import { AttachmentDetailsComponent } from './common/attachment-details-component/attachment-details-component.component';
import { FileUploadDialogComponent } from './common/file-upload-dialog/file-upload-dialog.component';
import { AttachmentComponent } from './common/attachment/attachment.component';
import { FccUploadTemplateModule } from './upload_template/fcc-upload-template.module';
import { BillpProductComponent } from './fund transfer/ft/billPayment/billp-product/billp-product.component';
import { FccBillpModule } from './fund transfer/ft/billPayment/fcc-billp.module';
import { FccMT103Module } from './fund transfer/ft/MT103/fcc-mt103.module';
import { Mt103ProductComponent } from './fund transfer/ft/MT103/mt103-product/mt103-product.component';

@NgModule({
  declarations: [
       IntProductComponent,
       DomProductComponent,
       Mt103ProductComponent,
       AttachmentDetailsComponent,
       FileUploadDialogComponent,
       AttachmentComponent,
       BillpProductComponent
  ],
  imports: [
    CommonModule,
    FccCashRoutes,
    ProgressSpinnerModule,
    MatSidenavModule,
    MatIconModule,
    FccCommonModule,
    CardModule,
    TabViewModule,
    TooltipModule,
    MatExpansionModule,
    FormResolverModule,
    MatTabsModule,
    AngularEditorModule,
    FccSeCocqsModule,
    FccSeCqbkrModule,
    FccTdCstdModule,
    FcmPaymentInstrumentModule,
    FcmPaymentBatchModule,
    PaymentsBulkMaintenanceModule,
    FccTptModule,
    FccIntModule,
    FccBkModule,
    FccDomModule,
    FccUploadTemplateModule,
    FccBillpModule,
    FccMT103Module
  ]
})
export class FccCashModule { }
