import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import * as annyang from 'annyang';
import { Observable } from 'rxjs/internal/Observable';
import { FccGlobalConstant } from '../core/fcc-global-constants';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { FccGlobalConstantService } from '../core/fcc-global-constant.service';

@Injectable({
providedIn:'root'
})
export class FccgenaiAssisstantService {
  constructor(protected translateService: TranslateService, 
    protected fccGlobalConstantService: FccGlobalConstantService,
    protected http: HttpClient
  ){}
  protected previousFocuedElement: HTMLElement | null = null;
  
  storePreviousFocusedElement(element: HTMLElement){
    this.previousFocuedElement = element;
  }
  getPreviousElement(): HTMLElement | null {
    return this.previousFocuedElement;
  }

  getLableToformQtn(productCode=''){
    const fieldContext = this.getPreviousElement();
    const fieldLevelQtn=[];
    let inputType = fieldContext?.getAttribute("id");
    switch (fieldContext?.tagName){
         case "INPUT":
         case "BUTTON":
         case "TEXTAREA":
              if(inputType && inputType !== null){
                if(inputType.includes('-input')){
                  inputType = inputType.replace('-input', '');
                }
                if(inputType.includes('-button')){
                  inputType = inputType.replace('-button', '');
                }
                const field = this.translateService.instant(inputType);
                if(field){
                  fieldLevelQtn.push(`What is ${field} in ${productCode}?`);
                }
              }
              return fieldLevelQtn;
              break;
         case "DIV":
              break;
    }


    if (fieldContext?.tagName === 'INPUT') {
      const inputType = fieldContext?.getAttribute("id");
   } 
   else{
    const elementText = fieldContext?.textContent;
    // console.log(elementText);
   }
  }

  public stopRecognition(): Promise<string> {
    return new Promise((resolve, reject) => {
      if (annyang) {
        annyang.abort();
      }
    });
  }

  public startRecognition(): Promise<string> {
    return new Promise((resolve, reject) => {
      if (annyang) {
        //const userLang = navigator.languages;
        // annyang.setLanguage(selectedLanguage);
        annyang.start({ autoRestart: false, continuous: false });

        annyang.addCallback('result', (phrases: string[]) => {
          annyang.abort();
          resolve(phrases[0]);
        });

        annyang.addCallback('soundstart', function() {
          annyang.start();
        });
        

        annyang.addCallback('error', (error: any) => {
          reject(error);
        });
      } else {
        reject('Speech Recognition is not supported');
      }
    });
  }

  /**
   * Deletes conversation history from the user session
   */
  
  deleteConversationHistory(): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const reqURl = `${this.fccGlobalConstantService.deleteConversationHistory}`;
   // return this.http.get<any>(reqURl, { headers });
   return this.http.post<any>(reqURl, null, { headers });
  }

  /**
   * Gets conversation history from the user session
   */
  
  fetchConversationHistory(): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const reqURl = `${this.fccGlobalConstantService.getConversationHistory}`;
    return this.http.get<any>(reqURl, { headers });
  }

}