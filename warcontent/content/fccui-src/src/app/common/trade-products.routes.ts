import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FccLcRoutes } from '../corporate/trade/lc/fcc-lc.routes';
import { FccElRoutes } from '../corporate/trade/el/fcc-el.routes';
import { AuthGuard } from './guards/auth.guard';
import { ConfirmationGuard } from '../guards/confirmation/confirmation.guard';
import { ProductFascadeComponent } from './components/product-fascade/product-fascade.component';

const routes: Routes = [
  {
    path: 'productScreen', component: ProductFascadeComponent,
    canActivate: [AuthGuard],
    canDeactivate: [ConfirmationGuard]
  }
];

@NgModule({
  imports: [ FccLcRoutes, FccElRoutes, RouterModule.forRoot(routes, {})],
  exports: [RouterModule]
})

export class TradeProductsRoutes { }


