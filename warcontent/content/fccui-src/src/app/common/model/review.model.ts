export const bankAttachmentCols = [
    { field: 'fileType', width: '6%'},
    { field: 'boReleaseDttm', width: '10%'},
    { field: 'event', width: '12%'},
    { field: 'eventStatus', width: '12%'},
    { field: 'title', width: '25%'},
    { field: 'fileName', width: '27%'},
    { field: 'action', width: '8%'},
  ];
export const attachmentColsForLn = [
  { field: 'fileType', width: '7%'},
  { field: 'boReleaseDttm', width: '8%'},
  { field: 'event', width: '20%'},
  { field: 'title', width: '30%'},
  { field: 'fileName', width: '27%'},
  { field: 'action', width: '8%'},
];
export const feeAndChargesCols =  [
    { field: 'boReleaseDttm', width: '13%'},
    { field: 'event', width: '8%'},
    { field: 'eventStatus', width: '9%'},
    { field: 'ChargeType', width: '8%'},
    { field: 'Description', width: '17%'},
    { field: 'tnx_cur_code', width: '9%'},
    { field: 'amount', width: '10%'},
    { field: 'chargeStatus', width: '12%'},
    { field: 'SettlementDate', width: '14%'}
  ];

  export const docHeader = [
    { header: 'type', field: 'code'},
    { header: 'first_mail', field: 'first_mail'},
    { header: 'numOfPhotocopies', field: 'second_mail'}
    ];
    
export const documentsCols = [
  { field: 'event', width: '10%'},
  { field: 'eventStatus', width: '10%'},
  { field: 'typeName', width: '10%'},
  { field: 'docsNumber', width: '10%'},
  { field: 'docsDate', width: '10%'},
  { field: 'numberOfOriginals', width: '10%'},
  { field: 'numberOfPhotocopies', width: '10%'},
  { field: 'total', width: '10%'},
  { field: 'linkTo', width: '20%'}
];

export const documentsColsforELRL = [
  { field: 'event'},
  { field: 'documentType'},
  { field: 'documentName', width: '10%'},
  { field: 'numOfOriginals'},
  { field: 'numOfPhotocopies'}
];

export const documentsColsWithoutName = [
  { field: 'event', width: '10%'},
  { field: 'eventStatus', width: '10%'},
  { field: 'typeName', width: '10%'},
  { field: 'docsNumber', width: '10%'},
  { field: 'docsDate', width: '10%'},
  { field: 'numberOfOriginals', width: '10%'},
  { field: 'numberOfPhotocopies', width: '10%'},
  { field: 'total', width: '10%'},
  { field: 'linkTo', width: '20%'}
];

export const attachmentCols = [
  { field: 'fileType', width: '6%'},
  { field: 'boReleaseDttm', width: '10%'},
  { field: 'event', width: '12%'},
  { field: 'eventStatus', width: '12%'},
  { field: 'title', width: '20%'},
  { field: 'fileName', width: '20%'},
  { field: 'attachmentStatus', width: '12%'},
  { field: 'action', width: '8%'},
];

export interface PrincipalAccount {};
export const feesAndChargesHeader =  [
  { header: 'ChargeType', width: '15%'},
  { header: 'Description', width: '30%'},
  { header: 'tnx_cur_code', width: '10%'},
  { header: 'amount', width: '15%'},
  { header: 'tnx_stat_code', width: '15%'},
  { header: 'SettlementDate', width: '15%'}
];

export const documentsHeader = [
  { header: 'typeName', width: '14%'},
  { header: 'DocNo', width: '15%'},
  { header: 'DocDate', width: '13%'},
  { header: 'firstMail', width: '16%'},
  { header: 'secondMail', width: '19%'},
  { header: 'total', width: '8%'},
  {header: 'mapAttach', width: '15%'}
];

export const childReferencesHeader = [
  { header: 'ChildRefId'}
];

export const FormTableHeader =  [
  { header: 'ChargeType'},
  { header: 'Description'},
  { header: 'tnx_cur_code'},
  { header: 'amount'},
  { header: 'tnx_stat_code'},
  { header: 'SettlementDate'}
];

export const variationsHeader =  [
  { header: 'variationFirstDate'},
  { header: 'operation'},
  { header: 'variationPct'},
  { header: 'variationAmtAndCurCode'}

];

export class ChargesDetailsRequest {
  public refId: string;
  public tnxId: string;
  public productCode: string;
  public masterOrTnx: string;

}

export const attachmentColsForSeLncds = [
  { field: 'fileType', width: '7%'},
  { field: 'date', width: '8%'},
  { field: 'docName', width: '20%'},
  { field: 'fileName', width: '30%'},
  { field: 'action', width: '5%'},
];

export const purchaseOrderCols = [
  { header: 'poNum'},
  { header: 'poDate'},
  { header: 'noOfItems'},
  { header: 'currency'},
  { header: 'netAmount'},
  { header: 'purchaseOrderTaxes'},
  { header: 'grossAmount'}
];

export const purchaseOrderLineItemCols = [
  {
    header: 'PurchaseOrderDescription'
  },
  {
    header: 'PurchaseOrderQuantityCode'
  },
  {
    header: 'PurchaseOrderQuantityWithValAndTolerance'
  },
  {
    header: 'PurchaseOrderPriceUnitWithValAndTolerance'
  },
  {
    header: 'PurchaseOrderAmount'
  }
];
//@TODO:: Below json s to be moved to separate json file and fetched on page load.

export const customerAttsField = {
  type: "form-table",
  subType: "mat",
  name: "customerAttachments",
  layoutClass: "p-col-12",
  showLabelView: true,
  data: [],
  columns: ["fileType", "boReleaseDttm", "event", "eventStatus", "title", "fileName", "attachmentStatus"],
  columnWidth: {
  'fileType': '6%',
  'boReleaseDttm': '10%',
  'event': '12%',
  'eventStatus': '12%',
  'title': '20%',
  'fileName': '20%',
  'attachmentStatus': '12%',
  'action': '8%'
  },
  actions: ["View", "Download"],
  hasActions: true,
  options: [],
  clubbedFieldsList : [
    {
      "clubbedHeaderText": "event",
      "clubbedFields": ["tnxTypeCode", "subTnxTypeCode"]
    }
  ],
};
export const bankAttsField = {
  type: "form-table",
  subType: "mat",
  name: "bankAttachments",
  layoutClass: "p-col-12",
  showLabelView: true,
  data: [],
  columns: ["fileType", "boReleaseDttm", "event", "eventStatus", "title", "fileName"],
  columnWidth: { 'fileType': '6%',
    'boReleaseDttm': '10%',
    'event': '12%',
    'eventStatus': '12%',
    'title': '25%',
    'fileName': '27%',
    'action': '8%',
   },
  actions: ["View", "Download"],
  hasActions: true,
  options: [],
  clubbedFieldsList : [
    {
      "clubbedHeaderText": "event",
      "clubbedFields": ["tnxTypeCode", "subTnxTypeCode"]
    }
  ],
};
export const feesAndChargesField = {
  type: "form-table",
  subType: "mat",
  name: "customerAttachments",
  layoutClass: "p-col-12",
  showLabelView: true,
  data: [],
  columns: ["boReleaseDttm", "event", "eventStatus", "feesChargeType", "Description", "cur", "amount", 
    "chargeStatus", "SettlementDate"],
  columnWidth: { 'boReleaseDttm' : '13%',
     'event' : '8%',
     'eventStatus': '9%',
    'feesChargeType': '8%',
    'Description': '17%',
    'cur': '9%',
    'amount': '10%',
    'chargeStatus': '12%',
    'SettlementDate': '14%'
  },
  hasActions: false,
  options: [],
  clubbedFieldsList : [
    {
      "clubbedHeaderText": "event",
      "clubbedFields": ["tnxTypeCode", "subTnxTypeCode"]
    }
  ],
};
export const feesAndChargesMapping =  {
  "boReleaseDttm": {name : "boReleaseDttm", codeId: "", sortField: true},
  "event": {name : "event", isClubbedField: true},
  "eventStatus": {name : "prodStatCode", codeId: "N005"},
  "feesChargeType": {name : "chargeType", codeId: "N006"},
  "Description": {name : "description", codeId: ""},
  "cur": {name : "ccy", codeId: ""},
  "amount": {name : "amount", codeId: ""},
  "chargeStatus": {name : "status", codeId: "N057"},
  "SettlementDate": {name: "settlementDate", codeId: ""},
  "tnxTypeCode": {name: "tnxTypeCode", isHidden: true, codeId: "N002"},
  "subTnxTypeCode": {name: "subTnxTypeCode", isHidden: true, codeId: "N003"}
};
export const documentsField = {
  type: "form-table",
  subType: "mat",
  name: "documents",
  layoutClass: "p-col-12",
  showLabelView: true,
  data: [],
  columns: ["event","eventStatus","typeName","docsNumber","docsDate","numberOfOriginals","numberOfPhotocopies","total","linkTo"],
  columnWidth: {
  'event': '10%',
  'eventStatus': '10%',
  'typeName': '10%',
  'docsNumber': '10%',
  'docsDate': '10%',
  'numberOfOriginals': '10%',
  'numberOfPhotocopies': '10%',
  'total': '10%',
  'linkTo': '20%' },
  hasActions: false,
  options: [],
  clubbedFieldsList : [],
};



export const accordionField =  {
			name: "bulkLoansList",
			parentStyleClass: "p-col-12 p-md-12 p-lg-12 p-sm-12 bkLNListParentStyle",
			type: "accordion",
			layoutClass: "p-col-12 p-md-12 p-lg-12 p-sm-12 bkLNListLayoutClass",
			labelStyle: "bkLNListLabelStyle",
			valueStyle: "bkLNListValueStyle",
			parentAccordionTitleStyle: "mainHeader",
			nestedAccordionTitleStyle: "mainSubHeader",
			descriptionStyle: "mainSubHeader marginRightStyle"
		};



