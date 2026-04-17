dojo.provide("misys.openaccount.widget.MultiPayments");
dojo.experimental("misys.openaccount.widget.MultiPayments"); 

dojo.require("misys.grid.GridMultipleItems");
dojo.require("misys.openaccount.widget.MultiPayment");

dojo.declare("misys.openaccount.widget.MultiPayments",
		[ misys.grid.GridMultipleItems ],
		// class properties:
		{
		data: { identifier: 'store_id', label: 'store_id', items: [] },
		
		templatePath: null,
		templateString: (function() {
        var templateElement = dojo.byId("payments-template");
        return templateElement ? templateElement.innerHTML : "";
    	})(),
		dialogId: 'payment-dialog-template',
		dialogAddItemTitle: misys.getLocalization('payment-dialog'),
		xmlTagName: 'payment_tenors',
		xmlSubTagName: 'payment_tenor',
		
		gridColumns: ['tenor_days_type', 'maturity_date', 'tenor_type', 'tenor_period', 'payment_tenor_id', 'tenor_from_after',
					  'tenor_type_details', 'tenor_base_date', 'draft_text', 'tenor_days_type_sight', 'tenor_days', 'payment_amt',
					  'payment_cur_code', 'tenor_type_details_sight', 'tenor_id', 'status','status_label', 'tenor', 'draft_against','total_amt'],
        
		propertiesMap: {
			tenor_days_type: {_fieldName: "payment_details_tenor_days_type_send"},
			maturity_date: {_fieldName: "payment_details_maturity_date_send"},
			tenor_type: {_fieldName: "payment_details_tenor_type_send"},
			tenor_period: {_fieldName: "payment_details_tenor_period_send"},
			payment_tenor_id: {_fieldName: ""},
			tenor_from_after: {_fieldName: "payment_details_tenor_from_after_send"},
			tenor_type_details: {_fieldName: "payment_details_tenor_type_details_send"},
			tenor_base_date: {_fieldName: "payment_details_tenor_base_date_send"},
			draft_text: {_fieldName: "payment_details_draft_text_send"},
			tenor_days_type_sight: {_fieldName: "payment_details_tenor_days_type_sight_send"},
			tenor_days: {_fieldName: "payment_details_tenor_days_send"},
			payment_amt: {_fieldName: "payment_details_payment_amt_send"},
			payment_cur_code: {_fieldName: "payment_details_payment_cur_code_send"},
			tenor_type_details_sight: {_fieldName: "payment_details_tenor_type_details_sight_send"},
			tenor_id: {_fieldName: "payment_details_tenor_id_send"},
			status: {_fieldName: "payment_details_status_send"},
			status_label: {_fieldName: "payment_details_status_send_grid"},
			tenor:{_fieldName: "payment_details_tenor_grid"},
			draft_against:{_fieldName: "payment_details_draft_against_grid"},
			total_amt:{_fieldName: "payment_details_total_amount"},
			ref_id: {_fieldName: "ref_id"}
		},
        
		layout: [
				{ name: 'Payment Reference', field: 'tenor_id', width: '10%' },
				{ name: 'Draft Against', field: 'draft_against', width: '10%' },
				{ name: 'Currency', field: 'payment_cur_code', width: '10%' },
				{ name: 'Draft Amount', field: 'payment_amt', width: '10%' },
				{ name: 'Tenor', field: 'tenor', width: '10%' },
				{ name: 'Base Date', field: 'tenor_base_date', width: '10%' },
				{ name: 'Maturity Date', field: 'maturity_date', width: '10%' },
				{ name: 'Draft Text', field: 'draft_text', width: '10%' },
				{ name: 'Status', field: 'status_label', width: '10%' },
				{ name: ' ', field: 'actions', formatter: misys.grid.formatReportActions, width: '10%' }
				],
        
		mandatoryFields: [ /*"payment_amt", "status"*/ ],

		startup: function(){
			console.debug("[MultiPayments] startup start");
			
			// Prepare data store
			this.dataList = [];
			if(this.hasChildren())
			{
				dojo.forEach(this.getChildren(), function(child){
					// Mark the child as started.
					// This will prevent Dojo from parsing the child
					// as we don't want to make it appear on the form now.
					if (child.createItem)
					{
						var item = child.createItem();
						  if (!(item.amend_status && item.amend_status === "04")) {
	                    	this.dataList.push(item);
	               		  }
					}
				}, this);
			}
			
			this.inherited(arguments);
						
			console.debug("[MultiPayments] startup end");
		},
    	
		openDialogFromExistingItem: function(items, request)
		{
			console.debug("[MultiPayments] openDialogFromExistingItem start");
			//On edit of transaction, status not loading properly for multiple payment
			//Since status with different code value have same localization as Awaiting payment causing issue.
			if (dijit.byId("payment_details_status_send")){
				var status = dijit.byId("payment_details_status_send").get("value");
				if(status != ''){
					dijit.byId("payment_details_status_send").set("displayedValue", "");
				}
				misys.resetComboBoxToOriginalValues();
			}
			this.inherited(arguments);

			console.debug("[MultiPayments] openDialogFromExistingItem end");
		},
		
		resetDialog: function(items, request)
		{
			console.debug("[MultiPayments] resetDialog start");
			
			this.inherited(arguments);
			//not very good line items not always connected to total_cur_code field
			/*if (dijit.byId('total_cur_code')){
				var poCurCode = dijit.byId('total_cur_code').get('value');
				// Update existing line items
				dijit.byId('line_item_total_cur_code').set('value', poCurCode);
				dijit.byId('line_item_price_cur_code').set('value', poCurCode);
				dijit.byId('line_item_total_net_cur_code').set('value', poCurCode);
			}*/
			console.debug("[MultiPayments] resetDialog end");
		},

		createDataGrid: function() {
		    this.inherited(arguments);
		    var grid = this.grid;
		    misys.connect(grid, "onSet", misys.computeTotalAmount);
		    misys.connect(grid, "onNew", misys.computeTotalAmount);
		    misys.connect(grid, "onDelete", function() {
		        misys.dialog.connect(dijit.byId("okButton"), "onMouseUp", function() {
				//dijit.byId("payment_details_payment_amt_send").set('value', "");
		            setTimeout(dojo.hitch(misys, "computeTotalAmount"), 1000);
		        }, "alertDialog");
		    });
		},
		addItem: function(event)
		{
			console.debug("[MultiPayments] addItem start");
			
			this.inherited(arguments);
			// toggle shipment details
			//misys.toggleShipmentDetails();
			// toggle multi modal transport details
			//misys.toggleMultimodalTransportDetails();
			console.debug("[MultiPayments] addItem end");
		},
		updateData: function(event)
		{
			console.debug("[MultiPayments] updateData start");
			
			this.inherited(arguments);
			misys.computeTotalAmount();
			misys.checkMultiPayAmount();
			console.debug("[MultiPayments] updateData end");
			misys.markFormDirty();
		},
		performValidation: function() {
		    console.debug("[MultiPayments] validate start");
		    if (this.validateDialog(true)) {
		        this.inherited(arguments);
		    }
		
		    var pTenorType = '';
		    var pTenorTypeText = '';
		    var pTenorSightCombination = '';
		
		    if (dijit.byId("payment_details_tenor_type_1").checked) {
		        pTenorType = '01';
		        pTenorTypeText = misys.getCheckedRadioButtonLabel();
		        if (dijit.byId("payment_details_tenor_days_type_sight_send").get("value") === 'O') {
		            pTenorSightCombination = dijit.byId("payment_details_tenor_type_details_sight_send").get("value");
		        } else {
		            pTenorSightCombination = dijit.byId("payment_details_tenor_days_type_sight_send").get("displayedValue");
		        }
		    } else if (dijit.byId("payment_details_tenor_type_2").checked || dijit.byId("payment_details_tenor_type_3").checked) {
		        if (dijit.byId("payment_details_tenor_type_2").checked) {
		            pTenorType = '02';
		            pTenorTypeText = misys.getCheckedRadioButtonLabel();
		        } else {
		            pTenorType = '03';
		            pTenorTypeText = misys.getCheckedRadioButtonLabel();
		        }
		
		        var payment_details_tenor_days_send = dijit.byId("payment_details_tenor_days_send").get("displayedValue");
		        var payment_details_tenor_period_send = dijit.byId("payment_details_tenor_period_send").get("displayedValue");
		        var payment_details_tenor_from_after_send = dijit.byId("payment_details_tenor_from_after_send").get("displayedValue");
		        var payment_details_tenor_days_type_send = dijit.byId("payment_details_tenor_days_type_send").get("displayedValue");
		        var payment_details_tenor_type_details_send = dijit.byId("payment_details_tenor_type_details_send").get("value");

		
		        if (dijit.byId("payment_details_tenor_days_type_send").get("value") === 'O') {
		            pTenorSightCombination = payment_details_tenor_days_send + " " + payment_details_tenor_period_send + " " + payment_details_tenor_from_after_send + " " + payment_details_tenor_type_details_send;
		        } else {
		            pTenorSightCombination = payment_details_tenor_days_send + " " + payment_details_tenor_period_send + " " + payment_details_tenor_from_after_send + " " + payment_details_tenor_days_type_send;
		        }
		    }
			var amt = dijit.byId("payment_details_payment_amt_send").get("value");
			var statusValue = dijit.byId("payment_details_status_send").get("displayedValue");
		    dijit.byId('payment_details_tenor_grid').set('value', pTenorSightCombination);
			dijit.byId('payment_details_total_amount').set('value', amt);
			dijit.byId('payment_details_status_send_grid').set('value', statusValue);
		    dijit.byId('payment_details_draft_against_grid').set('value', pTenorTypeText);
		
			misys.computeTotalAmount();
		    console.debug("[MultiPayments] validate end");
		}
	}
);