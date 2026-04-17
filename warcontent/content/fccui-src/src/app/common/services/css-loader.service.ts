import { DOCUMENT } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ElementRef, Inject, Injectable, Renderer2 } from '@angular/core';
import { CommonService } from './common.service';

@Injectable({
  providedIn: 'root'
})
export class CssLoaderService {

  private clientStylesID: string = 'clientStyles';
 

  constructor(@Inject(DOCUMENT) public document: any, protected http: HttpClient, protected commonService: CommonService
  ) { }

  setCss(renderer2: Renderer2, elmRef: ElementRef) {
    this.removeExistingClientStyle(renderer2, this.clientStylesID);
    const style = renderer2.createElement('style');
    const cssFilePath = this.commonService.getContextPath() + '/content/FCCUI/assets/';
    //'/../../content/FCCUI/assets/client.css'
    this.http.get(cssFilePath + 'client.css', { responseType: 'text' })
     .subscribe(cssContent => {
      const text = renderer2.createText(cssContent);
      renderer2.setProperty(style, 'id', this.clientStylesID);
      renderer2.appendChild(style, text);
      renderer2.appendChild(this.document.head, style);
     });
  }

  removeExistingClientStyle(renderer2: Renderer2, clientStylesID: string) {
    const clientStyleIDHTMlElem = this.document.getElementById(clientStylesID);
    if (clientStyleIDHTMlElem) {
      renderer2.removeChild(this.document.head, clientStyleIDHTMlElem);
    }
  }
}
