import { Mt103TerminateGeneralDetailsComponent } from '../../corporate/cash/fund transfer/ft/MT103/mt103-terminate-general-details/mt103-terminate-general-details.component';
import { BkTransactionsSummaryComponent } from './../../corporate/cash/bk/bulkServices/initiation/bk-transactions-summary/bk-transactions-summary.component';
import { BkGeneralDetailsComponent } from '../../corporate/cash/bk/bulkServices/initiation/bk-general-details/bk-general-details.component';
import { TptGeneralDetailsComponent } from '../../corporate/cash/fund transfer/ft/tpt/tpt-general-details/tpt-general-details.component';
import { TerminateGeneralDetailsComponent } from '../../corporate/cash/fund transfer/ft/tpt/terminate-general-details/terminate-general-details.component';
import { BuGeneralDetailsComponent } from '../../corporate/cash/bk/bulkServices/initiation/bu-general-details/bu-general-details.component';
import { BuAttachmentDetailsComponent } from '../../corporate/cash/bk/bulkServices/initiation/bu-attachment-details/bu-attachment-details.component';
import { IntGeneralDetailsComponent } from '../../corporate/cash/fund transfer/ft/internal/int-general-details/int-general-details.component';
import { DomGeneralDetailComponent } from '../../corporate/cash/fund transfer/ft/domestic/dom-general-detail/dom-general-detail.component';
import { UTGeneralDetailsComponent } from '../../corporate/cash/upload_template/ut/ut-general-details.component';
import { BillPaymentGeneralDetailsComponent } from '../../corporate/cash/fund transfer/ft/billPayment/billp-general-detail/billp-general-detail.component';
import { Mt103GeneralDetailsComponent } from '../../corporate/cash/fund transfer/ft/MT103/mt103-general-details/mt103-general-details.component';

export class FtCashMapping {
  static ftCashWidgetMappings = {
    tptGeneralDetails : TptGeneralDetailsComponent,
    intGeneralDetails: IntGeneralDetailsComponent,
    domGeneralDetails: DomGeneralDetailComponent,
    bkGeneralDetails: BkGeneralDetailsComponent,
    transactionsSummary: BkTransactionsSummaryComponent,
    ftgeneralDetails: TerminateGeneralDetailsComponent,
    buGeneralDetails: BuGeneralDetailsComponent,
    buAttachmentDetails: BuAttachmentDetailsComponent,
    utGeneralDetails : UTGeneralDetailsComponent,
    billpGeneralDetails: BillPaymentGeneralDetailsComponent,
    mt103GeneralDetails : Mt103GeneralDetailsComponent,
    ftmt103generalDetails: Mt103TerminateGeneralDetailsComponent
  };
}
