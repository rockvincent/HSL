/**
 * input for @see MasterViewDetailComponent
 */
export interface MasterViewDetailParams {
  productCode: string;
  refId: string;
  tnxId?: string;
  mode?: string;
  enableHeader: boolean;
  accordionViewRequired: boolean;
  option?: string;
  parent?: boolean;
  viewMaster?: boolean;
  subTnxTypeCode?: string;
  masterViewEnabled?: boolean
}

/**
 * input for @see MasterViewCsfDetailComponent
 */
export interface MasterViewCsfDetailParams {
  productCode: string;
  refId: string;
  tnxId?: string;
  mode?: string;
  enableHeader: boolean;
  accordionViewRequired: boolean;
  option?: string;
  parent?: boolean;
  viewMaster?: boolean;
  subTnxTypeCode?: string;
  masterViewEnabled?: boolean
}

/**
 * params referring to current state loaded in product component
 * update as and when needed.
 */
export interface CurrentProductParams {
  refId: string;
  tnxId: string;
  productCode: string;
}

export interface ProductParams {
  type: string;
  productCode?: string;
  subProductCode?: string;
  tnxTypeCode?: string;
  subTnxTypeCode?: string;
  option?: string;
  operation?: string;
  mode?: string;
  category?: string;
  otherId?:string
}

export interface ProductFormHeaderParams {
  type?: string;
  productCode?: string;
  subProductCode?: string;
  tnxTypeCode?: string;
  subTnxTypeCode?: string;
  option?: string;
  operation?: string;
  mode?: string;
  refId?: string;
  tnxId?: string;
  productFormHeaderContext?; // to handle any undefined context
  hyperlinks?;
  productsList?;
  tabsListPresent?;
  productFormChanged?;
  innerProductFormChanged?;
  showDescriptionHeader?;
}

/**
 * Interface params definition for Child Product component
 */
export interface ChildProductDetails{
  bulkRefId? : string;
  bulktnxId? : string;
  childProductContext?: string
  childProductCode? : string;
  childSubProductCode? : string;
  bkSubProductCode?: string;
  componentType?: string;
  stateType?: string;
  childrefId?: string;
  childtnxId?: string;
  mode?: string;
  tnxTypeCode?: string;
  category?: string;
  isNew?: boolean;
  parentComponent?: string;
  action?: string;
  status?: string;
  bulkGeneralDetails?: BulkGeneralDetails
}

/**
 * Interface params definition for Bulk General Details
 */
export interface BulkGeneralDetails{
  entity? : any;
  bank? : any;
  bkTransferFrom?: any;
  applicantActPAB?: any;
  bk_cur_code?: any;
  bkTransferFromActCurrency?: any;
  bkTransferFromActNumber? : any;
  bkTransferDate?: any;

}


