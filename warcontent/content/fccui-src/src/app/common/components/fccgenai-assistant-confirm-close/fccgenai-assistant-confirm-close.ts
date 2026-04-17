import { AfterContentChecked, AfterViewInit, Component, Inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MatLegacyDialog as MatDialog, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA, MatLegacyDialogRef as MatDialogRef } from '@angular/material/legacy-dialog';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'fccgenai-assistant-confirm-close',
  templateUrl: './fccgenai-assistant-confirm-close.component.html',
  styleUrls: ['./fccgenai-assistant-confirm-close.scss']
})
export class FCCGenAIAssistantConfirmCloseComponent{
  closeaiconfirm = this.translateService.instant('closeaiconfirm');
  yesCancel = this.translateService.instant('yesCancel');
  noCancel = this.translateService.instant('noCancel');
   constructor(protected translateService:TranslateService, protected MatDialogRef:MatDialogRef<FCCGenAIAssistantConfirmCloseComponent>){}
   closeDialog(btn:string){
     this.MatDialogRef.close({ key: btn });
   }
}
