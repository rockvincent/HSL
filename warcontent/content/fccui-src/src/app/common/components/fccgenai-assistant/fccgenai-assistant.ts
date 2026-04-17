import { AfterContentChecked, AfterViewInit, Component, Inject, OnDestroy, OnInit, ViewChild } from '@angular/core';

import { CdkTextareaAutosize } from '@angular/cdk/text-field';
import { take } from 'rxjs/operators';
import { CommonService } from '../../services/common.service';
import { CdkDrag, CdkDragEnd, CdkDragStart, CdkDropList } from '@angular/cdk/drag-drop';
import { Subscription } from 'rxjs';

import { TranslateService } from '@ngx-translate/core';
import { MatLegacyDialog as MatDialog, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA, MatLegacyDialogRef as MatDialogRef } from '@angular/material/legacy-dialog';
import { FccgenaiAssisstantService } from '../../services/fccgenai-assistant.service';
import { FCCGenAIAssistantConfirmCloseComponent } from '../fccgenai-assistant-confirm-close/fccgenai-assistant-confirm-close';

@Component({
  selector: 'fccgenai-assistant',
  templateUrl: './fccgenai-assistant.component.html',
  styleUrls: ['./fccgenai-assistant.scss']
})
export class FCCGenAIAssistantComponent implements OnInit, AfterViewInit, OnDestroy{
  @ViewChild('autosize') autosize: CdkTextareaAutosize;
  contextPath:string;
  questionText:string;
  prevQuestion:string;
  isLoading=false;
  subscription: Subscription;
  chats=[];
  isError=false;
  isInitDialog = true;
  requestPayload:any;
  conversationHistory=[];
  assistantReply:string;
  lastAnswer:string;
  currentIndex=0;
  contextQuestions=[];
  you = this.translateService.instant('you');
  chatAssistant = this.translateService.instant('chatAssistant');
  welcomMsg = this.translateService.instant('welcomMsg');
  disclaimer = this.translateService.instant('disclaimer');
  disclaimerMsg = this.translateService.instant('disclaimerMsgFccAi');
  APIResponseError = this.translateService.instant('APIResponseError');
  chatPlaceHolder = this.translateService.instant('chatPlaceHolder');
  isByVoice = false;
  isVoiceCaptured= true;
  protected speechSynthesis: SpeechSynthesis = window.speechSynthesis;
  constructor(
    protected commonService:CommonService,
    protected translateService: TranslateService,
    protected fccgenaiAssisstantService: FccgenaiAssisstantService,
    protected dialog: MatDialog,
    protected matDialogRef:MatDialogRef<FCCGenAIAssistantComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
   ){
  }
  ngOnInit(){
    const [tmp, queryString] = this.data.context.split('?');
    if(queryString){
        const paramsArray = queryString.split('&');
        const urlParameters: Record<string, string> = {};
        for (const param of paramsArray) {
          const [key, value] = param.split('=');
          urlParameters[key] = value;
        }
       if(urlParameters['productCode']){
        this.contextQuestions.push(`What is ${urlParameters['productCode']}?`);
        this.contextQuestions.push(`How do I create ${urlParameters['productCode']}?`);
       }
       const fieldLevelQtn = this.fccgenaiAssisstantService.getLableToformQtn(urlParameters['productCode']);
       if(fieldLevelQtn && fieldLevelQtn.length > 0){
        this.contextQuestions.push(fieldLevelQtn[0]);
       }
    }

    this.commonService.minimizedFccAi.next(false);
    this.contextPath = this.commonService.getContextPath();
  //   this.fccgenaiAssisstantService.fetchConversationHistory().subscribe((result) => {
  //     //console.debug
  //     this.isInitDialog=false;
  //     //this.chats = JSON.parse(result);
  //     this.chats = JSON.parse(JSON.stringify(result.messageList));
  //     this.lastAnswer = this.chats[this.chats.length-1].answer;
  //     this.scrollwithHeight();
  //   },
  //   (error) => {
  //     console.error("Error fetching conversation history:", error);
  // });
     if(sessionStorage.getItem('chatHistory')){
       this.isInitDialog=false;
       this.chats = JSON.parse(sessionStorage.getItem('chatHistory'));
       this.lastAnswer = this.chats[this.chats.length-1].answer;
       this.scrollwithHeight();
     }
  }

  ngAfterViewInit(): void {
    this.scrollwithHeight();
  }

  ngOnDestroy(): void {
    this.stopRespond();
    this.unsubscribe();
  }
  unsubscribe(){
    if(this.subscription){
      this.subscription.unsubscribe();
    }
  }

  public convertTextToVoice(msg:string) {
    const utterance = new SpeechSynthesisUtterance(msg);
    // utterance.lang = lang;
    utterance.addEventListener("end", (event) => {
      this.stopRespond();
    });
    this.speechSynthesis.speak(utterance);
  }

  stopRespond(){
    this.speechSynthesis.cancel();
  }

  public stopRecording() {
    this.fccgenaiAssisstantService.stopRecognition()
    .then((text: string) => {
      this.questionText = text;
      this.isVoiceCaptured = true;
    })
    .catch((error: any) => {
      console.error(error);
      this.isVoiceCaptured = true;
      this.isByVoice=false;
    });
  }
  
  public startRecording() {
    this.isByVoice=true;
    this.isVoiceCaptured = false;
    this.fccgenaiAssisstantService.startRecognition()
      .then((text: string) => {
        this.questionText = text;
        this.isVoiceCaptured = true;
        this.getAiResponse();
      })
      .catch((error: any) => {
        console.error(error);
        this.isVoiceCaptured = true;
        this.isByVoice=false;
      });
  }

  closeDialog(){
    this.openConfirmDialog();
  }

  openConfirmDialog(): void {
    const dialog = this.dialog.open(FCCGenAIAssistantConfirmCloseComponent, {
      position: { right: '10em', top: '20em' },
    });

    dialog.afterClosed().subscribe(result => {
      if(result.key === 'ok'){
        this.chats=[];
        //sessionStorage.removeItem('chatHistory');
        this.startNewChat();
        this.matDialogRef.close();
      }
    });
  }

  /**
   * Start a new  chat Session
   */
  startNewChat(): void {
    this.fccgenaiAssisstantService.deleteConversationHistory().subscribe((result) => {
      //console.debug
      if(result === true){
        this.chats=[];
        sessionStorage.removeItem('chatHistory');
      }
    },
    (error) => {
      console.error("Error deleting conversation history:", error);
  });
  }

  /**
   * Fetches conversation history from the User Session
   */
  getConversationHistory(): void {
    this.fccgenaiAssisstantService.fetchConversationHistory().subscribe((result) => {
      //console.debug
      if(result === true){
        this.chats=[];
        sessionStorage.removeItem('chatHistory');
      }
    },
    (error) => {
      console.error("Error fetching conversation history:", error);
  });
  }


  //cdkDragEnded
  // onDragEnded(event: CdkDragEnd): void {
    // Get the current drag position
    // const currentPosition = event.source.getFreeDragPosition();
    // if(currentPosition.x>=600){
    //   this.closeDialog();
    // }
    // else{
    //   event.source.setFreeDragPosition({ x: 0, y: 0 });
    // }
  // }

  maximizeDialog(){
    this.matDialogRef.close();
    this.commonService.minimizedFccAi.next(true);
  }
  trackMessage(index, message){
    return index;
  }

  setConversationHistory(qtn:string, reply:string){
      this.conversationHistory.unshift({
        "userMessage": {
          "content": qtn
        },
        "assistantReply": {
          "content": reply
        }
      });
     sessionStorage.setItem('chatHistory', JSON.stringify(this.chats));
  }

  getFromQueries(question:string){
    this.questionText = question;
    this.getAiResponse();
  }
  getAiResponse(){
    this.isInitDialog = false;
    this.isError = false;
    if(this.questionText && this.questionText.trim().length>0){
      this.requestPayload= {
        // "converstaionHistory": [],
        "userQuestion": {
          "content": ""
        }
      };
      this.isLoading = true;

      // this.requestPayload.converstaionHistory = this.conversationHistory;
      this.requestPayload.userQuestion.content = this.prevQuestion = this.questionText;
      this.unsubscribe();
      this.subscription = this.commonService.fccAskAiAssisstant(this.requestPayload)
      .subscribe((response)=>{
        this.assistantReply = "";
        this.isLoading = false;
        if(response?.body && response?.body?.results && response?.body?.results[0]?.output?.content){
          this.assistantReply = response?.body?.results[0]?.output?.content;
          this.chats.push({
            question:this.questionText,
            answer:this.assistantReply
          });
          this.setConversationHistory(this.questionText, this.assistantReply);
          this.typeWriter(this.assistantReply);
          if(this.isByVoice){
            this.isByVoice = false;
            this.convertTextToVoice(this.assistantReply);
          }
         
          this.questionText = "";
        }
        else{
          this.isError = true;
          this.isByVoice = false;
          this.questionText = "";
          this.scrollwithHeight();
        }

      }, (error)=>{
        this.isError = true;
        this.isByVoice = false;
        this.questionText = "";
        this.isLoading = false;
        this.scrollwithHeight();
      });
    }
  }

  typeWriter(msg:string) {
    this.commonService.animateTypeWriter(msg).subscribe((text)=>{
      this.lastAnswer = text;
      this.scrollwithHeight();
    });
  }

  scrollwithHeight(){
    const myDiv = document.getElementById('genai-assisstant-container');
    myDiv.scrollBy(0,myDiv.scrollHeight);
  }


}
