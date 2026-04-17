import { Component, Input, OnInit, SimpleChanges } from '@angular/core';

@Component({
  selector: 'fcc-metroline-secondary-card',
  templateUrl: './metroline-secondary-card.component.html',
  styleUrls: ['./metroline-secondary-card.component.scss']
})
export class MetrolineSecondaryCardComponent implements OnInit {

  @Input() selectedEvent: any;
  @Input() clickedNodeIndex: any;
  disableBackButton: boolean = true;
  disableForwardButton: boolean = false;
  showSteps: any[] = [];
  allSteps: any[] = [];
  langDir: string = localStorage.getItem('langDir');
  constructor() { }

  ngOnInit(): void {
    this.generateSteps();
  }
  getRightWidth(){
    return 100+'%';
  }

  getCurrentNode(){
    // if (this.clickedNodeIndex === 1){
    //   return 4;
    // }else if (this.clickedNodeIndex === 2){
    //   return 3;
    // }else if (this.clickedNodeIndex === 3){
    //   return 2;
    // }else if (this.clickedNodeIndex === 4){
    //   return 1;
    // } else {
      return 6;
    // }
  }
  generateSteps(){
    if (this.selectedEvent){
      // console.log('allSteps',this.selectedEvent.steps);
      this.showSteps = [];
      // console.log('clicked node index: ',this.clickedNodeIndex);
      this.allSteps = this.selectedEvent.steps;
      // this.currentIndex = this.allSteps.length > 5 ? this.allSteps.length-5 : 0;
      const nodeLength = this.getCurrentNode();
      if (this.getCurrentNode() === 1) {
        this.showSteps.push(this.allSteps[0]);
      } else {
        for (let i = 0; i < nodeLength-1; i++) {
          if (this.allSteps[i]){
            this.showSteps.push(this.allSteps[i]);
          }
        }
      }
    }
  }
  getCardWidth(){
    if (this.clickedNodeIndex === 1){
      return 25+'%';
    } else if (this.clickedNodeIndex === 2){
      return 33+'%';
    }else if (this.clickedNodeIndex === 3){
      return 37+'%';
    }else if (this.clickedNodeIndex === 4){
      return 53+'%';
    }else{
      return 18+'%';
    }
  }

  // goForward() {
  //   const forwardIndex = this.getCurrentNode() - 2;
  //   if (this.showSteps[forwardIndex] && this.allSteps[this.showSteps[forwardIndex].index]) {
  //     this.showSteps.shift();
  //     if (this.allSteps && this.allSteps[this.showSteps[forwardIndex-1].index]) {
  //       this.showSteps.push(this.allSteps[this.showSteps[forwardIndex-1].index]);
  //     }
  //   }
  //   if (this.showSteps[3] && this.allSteps[this.showSteps[3].index - 4]) {
  //     this.disableBackButton = false;
  //   }
  //   if (this.showSteps[2] && !this.allSteps[this.showSteps[2].index + 1]) {
  //     this.disableForwardButton = true;
  //   }
  // }

  // goBack() {
  //   if (this.showSteps[3] && this.allSteps[this.showSteps[3].index - 4]) {
  //     this.showSteps.pop();
  //     if (this.allSteps && this.allSteps[this.showSteps[0].index]) {
  //       this.showSteps.unshift(this.allSteps[this.showSteps[0].index-2]);
  //     }
  //   } 
  //   if (this.showSteps[3] && (this.showSteps[3].index - 4 === 0)) {
  //     this.disableBackButton = true;
  //   }
  //   if (this.showSteps[3] && this.allSteps[this.showSteps[3].index]) {
  //     this.disableForwardButton = false;
  //   }
  // }

  goForward() {
    if (this.showSteps[3] && this.allSteps[this.showSteps[3].index + 1]) {
      this.showSteps.shift();
      if (this.allSteps && this.allSteps[this.showSteps[3].index]) {
        this.showSteps.push(this.allSteps[this.showSteps[3].index]);
      }
    }
  }
  goBack() {
    if(this.showSteps && this.showSteps.length > 4){
      if (this.showSteps[this.showSteps.length-1] && this.allSteps[this.showSteps[this.showSteps.length-1].index-1]) {
        this.showSteps.pop();
        if (this.allSteps && this.allSteps[this.showSteps[0].index]) {
          this.showSteps.unshift(this.allSteps[this.showSteps[0].index-2]);
        }
      }
    } else {
      if (this.showSteps[this.showSteps.length-1] && this.allSteps[this.showSteps[this.showSteps.length-1].index-1]) {
        if (this.allSteps && this.allSteps[this.showSteps[0].index]) {
          this.showSteps.unshift(this.allSteps[this.showSteps[0].index-2]);
        }
      }
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes && changes.selectedEvent && changes.selectedEvent.currentValue) {
    this.selectedEvent = changes.selectedEvent.currentValue;
    this.generateSteps();
    }
  }  
}
