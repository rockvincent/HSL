import { FccTptRoutes } from '../corporate/cash/fund transfer/ft/tpt/fcc-tpt.routes';
import { FcmPaymentBatchRoutes } from './../corporate/cash/payments/single/batch/fcm-payment-batch.routes';
import { FccSeCocqsRoutes } from './../corporate/cash/se/cheque services/stop cheque request/fcc-se-cocqs.routes';
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ConfirmationGuard } from '../guards/confirmation/confirmation.guard';
import { AuthGuard } from './guards/auth.guard';
import { FccTdCstdRoutes } from '../corporate/cash/td/initiation/fcc-td-cstd.routes';
import { FccSeCqbkrRoutes } from '../corporate/cash/se/cheque services/cheque book request/fcc-se-cqbkr.routes';
import { FccFtCashRoutes } from '../corporate/cash/ft/cash-fund-transfer/fcc-ft-cash.routes';
import { CommonProductComponent } from './components/common-product/common-product.component';
import { FcmPaymentInstrumentRoutes } from '../corporate/cash/payments/single/instrument/fcm-payment-instrument.routes';
import { AutosaveGuard } from '../guards/confirmation/autosave.guard';
import { FccBkRoutes } from '../corporate/cash/bk/bulkServices/fcc-bk.routes';
import { ProductFascadeComponent } from './components/product-fascade/product-fascade.component';
import { FccIntRoutes } from '../corporate/cash/fund transfer/ft/internal/fcc-int.routes';
import { FccDomRoutes } from '../corporate/cash/fund transfer/ft/domestic/fcc-dom.routes';
import { FccUploadTemplateRoutes } from '../corporate/cash/upload_template/fcc-upload-template.routes';
import { AdminComponent } from './components/admin-component/admin.component';
import { FccBillpRoutes } from '../corporate/cash/fund transfer/ft/billPayment/fcc-billp.routes';
import { FccMT103Routes } from '../corporate/cash/fund transfer/ft/MT103/fcc-mt103.routes';


const routes: Routes = [
  {
    path: 'productScreen',
    loadChildren: () => import('./fcc-common.module').then(m => m.FccCommonModule), 
    component: ProductFascadeComponent,
    canActivate: [AuthGuard],
    canDeactivate:  [ConfirmationGuard]
  },
  {
    path: 'commonProductScreen', component: CommonProductComponent,
    loadChildren: () => import('./fcc-common.module').then(m => m.FccCommonModule),
    canActivate: [AuthGuard],
    canDeactivate: [ConfirmationGuard, AutosaveGuard]
  },
  {
    path: 'adminScreen', component: AdminComponent,
    canActivate: [AuthGuard],
    canDeactivate:  [ConfirmationGuard]
  }
];

@NgModule({
  imports: [FccSeCocqsRoutes, FccTdCstdRoutes, FccSeCqbkrRoutes, FccFtCashRoutes, FcmPaymentInstrumentRoutes,
    FcmPaymentBatchRoutes, FccTptRoutes,FccMT103Routes, FccBkRoutes, FccIntRoutes, FccDomRoutes,FccUploadTemplateRoutes,
    FccBillpRoutes,RouterModule.forRoot(routes, {})],
  exports: [RouterModule]
})

export class CashProductsRoutes { }
