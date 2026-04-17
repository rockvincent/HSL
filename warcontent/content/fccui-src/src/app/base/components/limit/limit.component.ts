import {FlatTreeControl} from '@angular/cdk/tree';
import {Component, Input, OnInit} from '@angular/core';
import {MatTreeFlatDataSource, MatTreeFlattener} from '@angular/material/tree';
import { ActivatedRoute } from '@angular/router';
import { CommonService } from '../../../common/services/common.service';
import { TranslateService } from '@ngx-translate/core'
import { CurrencyConverterPipe } from '../../../corporate/trade/lc/initiation/pipes/currency-converter.pipe';
import { FccGlobalConstantService } from '../../../common/core/fcc-global-constant.service';


interface Limit {
  LimitName: string;
  LimitNo: string;
  LimitStatus:string;
  ParentLimitNo: string;
  ProductCode: string;
  LimitCurrency: string;
  AvailableLimitCurrency: string;
  UtilisationCurrency: string;
  Utilisation: any;
  EarmarkedLimitCurrency: string;
  LimitAmount: any;
  EarmarkedLimit: number;
  ExpiryDate: string;
  AvailableLimitTransactionCurrency: string;
  TenorFrequency: number;
  AvailableLimit: any;
  IslamicFlag: string;
  OmnibusName: string;
  TenorPeriod: number;
  children?: Limit[];
}

interface ExampleFlatNode {
  expandable: boolean;
  LimitName: string;
  LimitNo: string;
  LimitStatus:string;
  ParentLimitNo: string;
  ProductCode: string;
  LimitCurrency: string;
  AvailableLimitCurrency: string;
  UtilisationCurrency: string;
  Utilisation: number;
  EarmarkedLimitCurrency: string;
  LimitAmount: number;
  EarmarkedLimit: number;
  ExpiryDate: string;
  AvailableLimitTransactionCurrency: string;
  TenorFrequency: number;
  AvailableLimit: number;
  IslamicFlag: string;
  OmnibusName: string;
  TenorPeriod: number;
  number: string;
  level: number;
}

@Component({
  selector: 'app-limit',
  templateUrl: './limit.component.html',
  styleUrls: ['./limit.component.scss']
})
export class LimitComponent implements OnInit {
  option: string;
  parsedResponse: any;
  TREE_DATA: Limit[] =[];
  displayedColumns: string[];
  isEntityDataLoaded = false;
  options = 'options';
  selectedOption: any = null;
  actualEntityArray: any[];
  showEntityVal = true;
  
  private transformer = (node: Limit, level: number) => {
    return {
      expandable: !!node.children && node.children.length > 0,
      LimitName: node.LimitName,
      LimitNo: node.LimitNo,
      LimitStatus: node.LimitStatus,
      LimitAmount: node.LimitAmount,
      ParentLimitNo: node.ParentLimitNo,
      LimitCurrency: node.LimitCurrency,
      AvailableLimitCurrency: node.AvailableLimitCurrency,
      UtilisationCurrency: node.UtilisationCurrency,
      EarmarkedLimit: node.EarmarkedLimit,
      ExpiryDate: node.ExpiryDate,
      ProductCode: node.ProductCode,
      TenorFrequency: node.TenorFrequency,
      AvailableLimit:node.AvailableLimit,
      Utilisation: node.Utilisation,
      TenorPeriod: node.TenorPeriod,
      IslamicFlag: node.IslamicFlag,
      EarmarkedLimitCurrency: node.EarmarkedLimitCurrency,
      AvailableLimitTransactionCurrency: node.AvailableLimitTransactionCurrency,
      OmnibusName: node.OmnibusName,
      level: level,
    };
  }

  treeControl = new FlatTreeControl<ExampleFlatNode>(
    (node) => node.level,
    (node) => node.expandable
  );

  treeFlattener = new MatTreeFlattener(
    this.transformer,
    (node) => node.level,
    (node) => node.expandable,
    (node) => node.children
  );
  
     
  dataSource = new MatTreeFlatDataSource(this.treeControl, this.treeFlattener);
  constructor(protected commonService: CommonService, protected activatedRoute: ActivatedRoute,
               protected translate: TranslateService,
               protected currencyConverterPipe: CurrencyConverterPipe,
               protected fccGlobalConstantService: FccGlobalConstantService) {
               }

  hasChild = (_: number, node: ExampleFlatNode) => node.expandable;
  ngOnInit(): void {
    this.showEntity();
    this.commonService.loadDefaultConfiguration().subscribe(response => {
      if (response) {
        this.displayedColumns = response.showLimitColumns;
       }
    });   
  }
  
  async getLimitEnquiryDetails(selectedEntity) {
    await this.commonService.getLimitDetails(selectedEntity).subscribe(response => {      
      this.TREE_DATA = this.transformData(response?.OFA?.Limit ?? []);
      this.dataSource.data = this.TREE_DATA; 
    });
  }

   // filter recursively on a text string using property object value
   filterRecursive(filterText: string, array: any[], properties: string[]) {
    let filteredData;

    //make a copy of the data so we don't mutate the original
    function copy(o: any) {
      return Object.assign({}, o);
    }
    if (filterText) {
      // need the string to match the property value
      filterText = filterText.toLowerCase();
      // copy obj so we don't mutate it and filter
      filteredData = array.map(copy).filter(function x(y) {
        for (let property of properties) {
        if (y[property].toString().toLowerCase().includes(filterText)) {
          return true;
        }
      }
        // if children match
        if (y.children) {
          return (y.children = y.children.map(copy).filter(x)).length;
        }
      });
      // no string, return whole array
    } else {
      filteredData = array;
    }

    return filteredData;
  }
  // pass mat input string to recursive function and return data
  filterTree(filterText: string) {
    this.dataSource.data = this.filterRecursive(filterText, this.TREE_DATA, this.displayedColumns);
  }

  // filter string from mat input filter
  applyFilter(filterText: string) {
    this.filterTree(filterText);
    // show / hide based on state of filter string
    if (filterText) {
      this.treeControl.expandAll();
    } else {
      this.treeControl.collapseAll();
    }
  }
  transformData(input: any[]): Limit[] {
    const limitMap = new Map<string, Limit>();  
    // Create a map of LimitNo to Limit object
    input.forEach(item => {
      limitMap.set(item.LimitNo, {
        LimitName: item.LimitName,
        LimitNo: item.LimitNo,
        LimitStatus: item.LimitStatus,
        LimitAmount: this.formatAmount(item.LimitAmount, item.LimitCurrency),
        ParentLimitNo: item.ParentLimitNo,
        LimitCurrency: item.LimitCurrency,
        AvailableLimitCurrency: item.AvailableLimitCurrency,
        UtilisationCurrency: item.UtilisationCurrency,
        EarmarkedLimit: item.EarmarkedLimit,
        ExpiryDate: item.ExpiryDate,
        TenorPeriod: item.TenorPeriod,
        AvailableLimit: this.formatAmount(item.AvailableLimit, item.AvailableLimitCurrency),
        TenorFrequency: item.TenorFrequency,
        OmnibusName: item.OmnibusName,
        Utilisation: this.formatAmount(item.Utilisation, item.UtilisationCurrency),
        IslamicFlag: item.IslamicFlag,
        EarmarkedLimitCurrency: item.EarmarkedLimitCurrency,
        AvailableLimitTransactionCurrency: item.AvailableLimitTransactionCurrency,
        ProductCode: item.ProductCode
      });   
    });    
  
    // Build the tree structure using recursion
    const result: Limit[] = [];
    input.forEach(item => {
      const limit = limitMap.get(item.LimitNo);  
      if (limit) {
        const parentLimit = limitMap.get(item.ParentLimitNo);
        if (parentLimit) {
          parentLimit.children = parentLimit.children || [];
          limit.LimitAmount = ('('+limit.LimitAmount+')');
          limit.Utilisation = ('('+limit.Utilisation+')');
          limit.AvailableLimit = ('('+limit.AvailableLimit+')');
          parentLimit.children.push(limit);
        } else {
          result.push(limit);
        }
      }
    });
  
    return result;
  }

  formatAmount(amount: any, currency: any) {
    let val = this.commonService.removeAmountFormatting(amount);
    let valueupdated = this.commonService.currencyReplaceForLimit(val);
    valueupdated = this.currencyConverterPipe.transformation(valueupdated.toString(), currency);
    if (valueupdated == '') {
        return '0';
    } else {
    return valueupdated;
    }
  }

  showEntity() {
    const entityDataArray = [];
      this.commonService.getFormValues(
        this.fccGlobalConstantService.getStaticDataLimit(), this.fccGlobalConstantService.userEntities)
        .subscribe(result => {
          result.body.items.forEach(value => {
            const entity: { label: string; value: any } = {
              label: value.shortName,
              value: value.shortName
            };
            entityDataArray.push(entity);
            this.selectedOption = entityDataArray[0].value;
            
            
          });
          
          entityDataArray.sort((a, b) => {
            const x = a.label.toLowerCase();
            const y = b.label.toLowerCase();
            if (x < y) {
              return -1;
            }
            if (x > y) {
              return 1;
            }
            return 0;
          });
          this.actualEntityArray = entityDataArray;        
            if(this.actualEntityArray.length >= 1) {
              this.showEntityVal = true;
              this.getLimitEnquiryDetails(this.selectedOption);
            } else if(this.actualEntityArray.length == 0) {
              this.showEntityVal = false;
              this.getLimitEnquiryDetails(this.selectedOption);              
            }
        },
        () => {
          this.isEntityDataLoaded = false;
        }); 
  
         
  }
  changeHappened(selectedEntity) {   
    this.getLimitEnquiryDetails(selectedEntity);
  }
}