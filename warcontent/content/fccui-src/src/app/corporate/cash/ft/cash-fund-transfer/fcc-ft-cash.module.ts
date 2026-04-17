import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FtCashProductComponent } from './components/ft-cash-product/ft-cash-product.component';
import { FtCashGeneralDetailsComponent } from './components/ft-cash-general-details/ft-cash-general-details.component';
import { FormResolverModule } from '../../../../shared/FCCform/form/form-resolver/form-resolver.module';
import { FundTransferPopupDetailsComponent } from './components/fund-transfer-popup-details/fund-transfer-popup-details.component';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatCardModule } from '@angular/material/card';

@NgModule({
  declarations: [FtCashGeneralDetailsComponent, FtCashProductComponent, FundTransferPopupDetailsComponent],
  imports: [
    CommonModule,
    FormResolverModule,
    MatIconModule,
    TranslateModule,
    MatDialogModule,
    MatCardModule
  ]
})
export class FccFtCashModule { }
