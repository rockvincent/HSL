dojo.provide("misys.openaccount.widget.MultiPayment");
dojo.experimental("misys.openacount.widget.MultiPayment"); 

dojo.require("dijit._Contained");
dojo.require("dijit._Container");
dojo.require("dijit._Widget");
dojo.require("misys.layout.SimpleItem");

/**
 * This class defines the widget to store the line item detail for the transactions.
 */
dojo.declare("misys.openaccount.widget.MultiPayment",
	[ dijit._Widget, dijit._Contained, dijit._Container, misys.layout.SimpleItem ],
	// class properties:
	{
		tenor_days_type: "",
		maturity_date: "",
		tenor_type: "",
		tenor_period: "",
		payment_tenor_id: "",
		tenor_from_after: "",
		tenor_type_details: "",
		tenor_base_date: "",
		draft_text: "",
		tenor_days_type_sight: "",
		tenor_days: "",
		payment_amt: "",
		payment_cur_code: "",
		tenor_type_details_sight: "",
		tenor_id: "",
		status: "",
		status_label: "",
		tenor: "",
		draft_against: "",
		amend_status: "",
		
		constructor: function()
		{
			console.debug("[MultiPayment] constructor");
		},

		buildRendering: function()
		{
			console.debug("[MultiPayment] buildRendering start");
			this.inherited(arguments);
			var children = this.getChildren();
			dojo.forEach(children, function(child){
				dojo.attr(child.domNode, 'style', {display: 'none'});
			});
			console.debug("[MultiPayment] buildRendering end");
		},
		
		startup: function()
		{
			console.debug("[MultiPayment] startup start");
			/*var children = this.getChildren();
			dojo.forEach(children, function(child){
				dojo.attr(child.domNode, 'style', {display: 'none'});
				//this.removeChild(child);
			});*/
			this.inherited(arguments);
			console.debug("[MultiPayment] startup end");
		},
		
		createItem: function()
		{
			var item = {
				tenor_days_type: this.get('tenor_days_type'),
				maturity_date: this.get('maturity_date'),
				tenor_type: this.get('tenor_type'),
				tenor_period: this.get('tenor_period'),
				payment_tenor_id: this.get('payment_tenor_id'),
				tenor_from_after: this.get('tenor_from_after'),
				tenor_type_details: this.get('tenor_type_details'),
				tenor_base_date: this.get('tenor_base_date'),
				draft_text: this.get('draft_text'),
				tenor_days_type_sight: this.get('tenor_days_type_sight'),
				tenor_days: this.get('tenor_days'),
				payment_amt: this.get('payment_amt'),
				payment_cur_code: this.get('payment_cur_code'),
				tenor_type_details_sight: this.get('tenor_type_details_sight'),
				tenor_id: this.get('tenor_id'),
				status: this.get('status'),
				status_label: this.get('status_label'),
				tenor: this.get('tenor'),
				draft_against: this.get('draft_against'),
				amend_status: this.get('amend_status')
			};
			if(this.hasChildren && this.hasChildren())
    		{
				
				dojo.forEach(this.getChildren(), function(child){
					if (child.createItem)
					{
						//item.push(child.createItem());
						var items = child.createItem();
						if (items != null)
						{
							dojo.mixin(item, items);
						}
					}
				}, this);
    		}
    		return item;
		}
	}
);