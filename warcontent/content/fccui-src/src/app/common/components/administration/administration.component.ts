import { AfterViewChecked, Component, OnDestroy, OnInit } from '@angular/core';
import { ProductComponent } from '../product-component/product.component';

@Component({
  selector: 'app-administration',
  templateUrl: './administration.component.html',
  styleUrls: ['./administration.component.scss']
})
export class AdministrationComponent extends ProductComponent implements OnInit, OnDestroy, AfterViewChecked {



  ngOnInit() {
    super.ngOnInit();
    // Hide portlet section header (if-any)
    const portletSectionHeaderCss = document.querySelector('.portlet-section-header');
    if(portletSectionHeaderCss){
      (portletSectionHeaderCss as HTMLElement).style.display = 'none';
    }
  }

  
}
