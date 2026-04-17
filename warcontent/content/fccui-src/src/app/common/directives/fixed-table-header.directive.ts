import { Directive, ElementRef, OnInit, HostListener, OnDestroy, Input } from '@angular/core';
import { Subscription } from 'rxjs';
import { TableService } from '../../base/services/table.service';
import { FccGlobalConstant } from '../core/fcc-global-constants';
import { AfterViewInit } from '@angular/core';
import { CommonService } from '../services/common.service';
@Directive({
  selector: '[fixTableHeader]'
})
export class FixTableHeaderDirective implements OnInit, OnDestroy, AfterViewInit{
  private fixedTable: HTMLElement;
  private tableBody: HTMLElement;
  private renderTable$: Subscription;
  private tableHeaderWrapper: HTMLElement;
  private headerClass = '';
  @Input() isListingScreen:string;
  private readonly defaultHeaderTag = 'fcc-common-header';
  headerTag: any;
  constructor(protected elementRef: ElementRef, protected tableService: TableService,
    protected commonService: CommonService) {
  }

  ngOnInit(): void {
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.headerTag = response.headerSelectorTag || this.defaultHeaderTag;
       }
    });
    this.renderTable$ = this.tableService.tableRendered.subscribe((val) => {
        if(val && (this.isListingScreen === '/productListing' || this.isListingScreen === '/statusListing')) {
          this.init();
          this.tableBody = document.querySelector('.ui-table-scrollable-body');
          this.tableHeaderWrapper = document.querySelector('.ui-table-scrollable-header-box');
          if(this.tableBody) {
            this.tableBody.addEventListener('scroll', () => {
              this.onBodyScroll();
            });
          }
        }
    });
    this.getConfiguredHeaderClass();
    this.commonService.resizeOnSearch.subscribe((val) => {
      if(val) {
        this.scrollFixed();
      }
    });
  }

  @HostListener('window:resize')
  onResize(): void {
    this.resizeFixed();
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.scrollFixed();
  }

  ngAfterViewInit() {
    setTimeout(() => {
      this.scrollFixed();
      this.resizeFixed();
    }, 2000);
    this.getConfiguredHeaderClass();
  }

  onBodyScroll() {
    if(this.tableHeaderWrapper) {
      this.tableHeaderWrapper.style.marginLeft = '0px';
      this.fixedTable.scrollLeft = this.tableBody.scrollLeft;
    }
  }

  private init(): void {
    this.fixedTable = document.querySelector(FccGlobalConstant.TABLE_HEADER_CLASS);
    if(this.fixedTable && this.elementRef.nativeElement.querySelector(FccGlobalConstant.TABLE_HEADER_CLASS)) {
      this.elementRef.nativeElement.querySelector(FccGlobalConstant.TABLE_HEADER_CLASS).style['overflow-x'] = 'auto';
    }
    this.resizeFixed();
    this.scrollFixed();
  }

  private resizeFixed(): void {
    if (this.fixedTable) {
      if (this.elementRef.nativeElement.offsetWidth === undefined || this.elementRef.nativeElement.offsetWidth === 0) {
        this.fixedTable.style.width = 'auto';
      } else {
        this.fixedTable.style.width = this.elementRef.nativeElement.offsetWidth + 'px';
      }
    }
  }

  private scrollFixed(): void {
    const margin = this.isListingScreen === '/statusListing' ? 115 : 0;
    const offsetY: number = window.pageYOffset || document.documentElement.scrollTop;
    const tableOffsetTop: number = this.elementRef.nativeElement.offsetTop - margin;
    const headerOffset = this.elementRef.nativeElement.querySelector(FccGlobalConstant.TABLE_HEADER_CLASS) ?
        this.elementRef.nativeElement.querySelector(FccGlobalConstant.TABLE_HEADER_CLASS).offsetHeight : 0;
    const tableOffsetBottom: number = tableOffsetTop + this.elementRef.nativeElement.offsetHeight - headerOffset;

    if(this.fixedTable) {
      if (this.elementRef.nativeElement.offsetWidth === undefined || this.elementRef.nativeElement.offsetWidth === 0) {
        this.fixedTable.style.width = 'auto';
      } else {
        this.fixedTable.style.width = this.elementRef.nativeElement.offsetWidth + 'px';
      }
      if (offsetY < tableOffsetTop || offsetY > tableOffsetBottom) {
          this.fixedTable.style.position = 'static';
          this.fixedTable.style['z-index'] = '0';
      } else if (offsetY >= tableOffsetTop && offsetY <= tableOffsetBottom) {
          this.fixedTable.style.position = 'fixed';
          this.fixedTable.style['z-index'] = '1000';
          const pTable: HTMLElement = document.querySelector(this.headerClass+' > .ng-header');
          this.fixedTable.style.top = pTable.offsetHeight + 'px';
      }
      if(this.elementRef.nativeElement.querySelector(FccGlobalConstant.TABLE_HEADER_CLASS)){
        this.displayHeaderScroll();
      }
    }
  }

  displayHeaderScroll() {
    const rowList = document.querySelectorAll('.listing-table-body');
    if(rowList && rowList.length > 5) {
      this.elementRef.nativeElement.querySelector(FccGlobalConstant.TABLE_HEADER_CLASS).style['overflow-x'] = 'auto';
    } else {
      this.elementRef.nativeElement.querySelector(FccGlobalConstant.TABLE_HEADER_CLASS).style['overflow-x'] = 'none';
    }
  }

  getConfiguredHeaderClass() {
    if(this.commonService.isEmptyValue(this.headerClass)){
      this.commonService.getConfiguredValues('HEADER_CLASS')
    .subscribe(resp => {
      if (resp.response && resp.response === 'REST_API_SUCCESS') {
        if(resp.HEADER_CLASS){
          this.headerClass = resp.HEADER_CLASS;
        } else {
          this.headerClass = 'fcc-common-header';
        }
      }
    });
    }
  }

  ngOnDestroy(): void {
      this.renderTable$.unsubscribe();
  }
}
