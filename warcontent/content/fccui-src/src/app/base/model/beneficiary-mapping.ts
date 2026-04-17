import { CsfBeneficiaryGeneralDetailsComponent } from '../../corporate/system-features/csf-beneficiary-maintenance/csf-beneficiary-general-details/csf-beneficiary-general-details.component';
import { BeneficiaryGeneralDetailComponent } from '../../corporate/system-features/beneficiary-maintenance/beneficiary-general-detail/beneficiary-general-detail.component';
import { FCMBeneficiaryGeneralDetailsComponent } from '../../corporate/system-features/fcm-beneficiary-maintenance/fcm-beneficiary-general-details/fcm-beneficiary-general-details.component';
import { CsfBeneficiaryUploadGeneralDetailsComponent } from '../../corporate/system-features/csf-beneficiary-maintenance/csf-beneficiary-upload-general-details/csf-beneficiary-upload-general-details.component';

export class BeneficiaryMapping {
  static beneficiaryWidgetMappings = {
    beneficiaryGeneralDetail : BeneficiaryGeneralDetailComponent,
    fcmBeneficiaryGeneralDetails : FCMBeneficiaryGeneralDetailsComponent,
    CSFBeneficiaryGeneralDetail : CsfBeneficiaryGeneralDetailsComponent,
    CSFBeneficiaryUploadGeneralDetail: CsfBeneficiaryUploadGeneralDetailsComponent
  };
}
