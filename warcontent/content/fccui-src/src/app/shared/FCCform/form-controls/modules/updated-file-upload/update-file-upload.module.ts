import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UpdatedFileUploadComponent } from './updated-file-upload.component';
import { FileUploadModule } from 'primeng/fileupload';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
@NgModule({
  declarations: [FCCUpdatedFileUploadModule.rootComponent],
  imports: [
    CommonModule,
    TranslateModule,
    ReactiveFormsModule,
    FileUploadModule,
  ],
  entryComponents: [FCCUpdatedFileUploadModule.rootComponent],
  exports: [FCCUpdatedFileUploadModule.rootComponent]
})
export class FCCUpdatedFileUploadModule {
  static rootComponent = UpdatedFileUploadComponent;
}