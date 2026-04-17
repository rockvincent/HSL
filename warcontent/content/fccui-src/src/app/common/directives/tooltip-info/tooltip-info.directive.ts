import { Directive, ElementRef, Input, OnChanges, Renderer2, SimpleChanges } from '@angular/core';
import { MatTooltip } from '@angular/material/tooltip';
import { FCCFormControl } from '../../../base/model/fcc-control.model';
import { TranslateService } from '@ngx-translate/core';

@Directive({
  selector: '[fccTooltipInfo]',
  providers: [MatTooltip]
})
export class TooltipInfoDirective implements OnChanges {

  @Input('fccTooltipInfo') control: FCCFormControl;
  toottipIcon;
  constructor(protected el: ElementRef, protected renderer: Renderer2, 
    protected translate: TranslateService, protected tooltip: MatTooltip) {
    if (this.control){
      this.addToottipIcon();
    }
    
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes.control) {
      this.addToottipIcon();
    }
  }

  

  addToottipIcon() {
    this.renderer.addClass(this.el.nativeElement, 'material-icons');
    this.renderer.addClass(this.el.nativeElement, 'pl-2');
    this.renderer.setStyle(this.el.nativeElement, 'background', 'transparent');
    this.renderer.setStyle(this.el.nativeElement, 'font-weight', 'bold');
    this.renderer.setStyle(this.el.nativeElement, 'color', 'rgba(0, 0, 0, 0.5)');
    this.renderer.setProperty(this.el.nativeElement, 'innerText', 'info');
    this.renderer.listen(this.el.nativeElement, 'mouseover', () => this.showTooltip());
    this.renderer.listen(this.el.nativeElement, 'mouseout', () => this.hideTooltip());
  }

  showTooltip() {
    this.tooltip.message = this.translate.instant(this.control.params.toottiplabel);
    this.tooltip.position = this.control.params.toottipPosition;
    this.tooltip.tooltipClass = this.control.params.toottiplabel;
    
    this.tooltip.show();
  }

  hideTooltip() {
    this.tooltip.hide();
  }

}
