import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
@Component({
  selector: 'app-mat-confirmationdialog',
  templateUrl: './mat-confirmationdialog.component.html',
  styleUrls: ['./mat-confirmationdialog.component.scss']
})
export class MatConfirmationdialogComponent {
  constructor(@Inject(MAT_DIALOG_DATA) public data: { title: string, message: string , buttons: [], direction: any, styleClass: string},
  // eslint-disable-next-line @typescript-eslint/no-parameter-properties
  private dialogRef: MatDialogRef<MatConfirmationdialogComponent>){}
  dir :any;
  isRtl: boolean;

  ngOnInit(){
    this.dir = localStorage.getItem('langDir');
    if (this.dir === 'rtl'){
      this.isRtl = true;
    }
  }

  onClick(button)
  {
    switch(button){
      case "Close":
        this.onClickclose();
        break;
      case "Return":
        this.onClickReturn();
    }
  }

  onClickclose(){
    this.dialogRef.close("close");
  }

  onClickReturn(){
    this.dialogRef.close("return");
  }
  
  onCancel(){
    this.dialogRef.close("cancel");
  }

}
