import { TradeProductsRoutes } from './trade-products.routes';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { CommonFeaturesRoutes } from './common-features.routes';
import { LendingProductsRoutes } from './lending-products.routes';
import { CashProductsRoutes } from './cash-products.routes';
import { StaticDatasRoutes } from './static-data.routes';

const routes: Routes = [

];

@NgModule({
  imports: [
    TradeProductsRoutes,
    LendingProductsRoutes,
    CashProductsRoutes,
    StaticDatasRoutes,
    CommonFeaturesRoutes,
    RouterModule.forRoot(routes, { }),
  ],
  exports: [RouterModule]
})

export class FccCommonRoutes { }
