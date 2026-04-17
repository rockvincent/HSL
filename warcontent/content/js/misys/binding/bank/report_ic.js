if(!dojo._hasResource["misys.binding.bank.report_ic"]){ //_hasResource checks added by build. Do not use _hasResource directly in your code.
dojo._hasResource["misys.binding.bank.report_ic"] = true;
dojo.provide("misys.binding.bank.report_ic");

dojo.require("misys.form.common");
dojo.require("misys.validation.common");
dojo.require("misys.form.file");
dojo.require("dijit.form.Form");
dojo.require("dijit.form.Button");
dojo.require("dijit.form.TextBox");
dojo.require("misys.widget.Dialog");
dojo.require("dijit.ProgressBar");
dojo.require("dijit.form.ValidationTextBox");
dojo.require("dijit.form.CheckBox");
dojo.require("dijit.layout.ContentPane");
dojo.require("dijit.layout.TabContainer");
dojo.require("dijit.form.DateTextBox");
dojo.require("misys.form.CurrencyTextBox");
dojo.require("dijit.form.NumberTextBox");
dojo.require("dijit.form.FilteringSelect");
dojo.require("misys.form.addons");
dojo.require("misys.form.SimpleTextarea");
dojo.require("dojo.data.ItemFileReadStore");
dojo.require("misys.widget.Collaboration");
dojo.require("misys.widget.NoCloseDialog");
dojo.require("misys.binding.trade.ls_common");
dojo.require("dojo.data.ItemFileWriteStore");
dojo.require("misys.grid.DataGrid");
dojo.require("misys.layout.FloatingPane");
dojo.require("misys.openaccount.widget.MultiPayments");
dojo.require("misys.openaccount.widget.MultiPayment");


(function(/*Dojo*/d, /*Dijit*/dj, /*Misys*/m) {

	 // ECMA5 Strict Mode
	m._config = m._config || {};
    m._config.icCurCode = m._config.icCurCode || {};
	m._config.drawee = m._config.drawee || {	entity : "",
												name : "",
												addressLine1 : "",
												addressLine2 : "",
												dom : ""
											  };
													  
													  
	// Private functions and variables go here
	function validateContent(widget)
	{
		var errorMessage= null;
		if(dj.byId(widget))
		{
			var widgetContent = dj.byId(widget).get("value");
			if((widgetContent.indexOf("<") != -1) || (widgetContent.indexOf(">") != -1)) 
			{
				errorMessage =  m.getLocalization("invalidContent");
				dj.byId(widget).set("state","Error");
				dj.hideTooltip(dj.byId(widget).domNode);
				dj.showTooltip(errorMessage, dj.byId(widget).domNode, 0);
				var hideTT1 = function() {
					dj.hideTooltip(dj.byId(widget).domNode);
				};
				setTimeout(hideTT1, 1500);
				return false;
			}
			
			if(dj.byId(widget).get("required"))
			{
				if(widgetContent <= 0) 
				{
					errorMessage =  m.getLocalization("valueShouldBeGreaterThanZero");
					dj.byId(widget).set("state","Error");
					dj.hideTooltip(dj.byId(widget).domNode);
					dj.showTooltip(errorMessage, dj.byId(widget).domNode, 0);
					var hideTT2 = function() {
						dj.hideTooltip(dj.byId(widget).domNode);
					};
					setTimeout(hideTT2, 1500);
					return false;
				}
			}
		}
	}
	function validateTotalDoc(widget)
	{
		if(validateDocumentDetails(widget))
		{
			var field = dj.byId("documents_details_total_send");
			var num_of_originals = d.number.parse(dj.byId("documents_details_first_mail_send").get("value"));
			var num_of_copies = d.number.parse(dj.byId("documents_details_second_mail_send").get("value"));
			
			num_of_originals = !isNaN(num_of_originals) ? num_of_originals : 0;
			num_of_copies = !isNaN(num_of_copies) ? num_of_copies : 0;
			
			field.set("value", num_of_originals + num_of_copies);
			field.set("readOnly", true);
			return true;
		}
	}
	function validateDocumentDetails(widget)
	{
		if(dj.byId(widget))
		{
			var widgetContent = dj.byId(widget).get("value");
			var regex = new RegExp("^[0-9]+$");
			if(widgetContent!="" && !regex.test(widgetContent)){
				
				var errorMessage =  m.getLocalization("invalidContent");
				dj.byId(widget).set("state","Error");
				dj.hideTooltip(dj.byId(widget).domNode);
				dj.showTooltip(errorMessage, dj.byId(widget).domNode, 0);
				var hideTT = function() {
					dj.hideTooltip(dj.byId(widget).domNode);
				};
				setTimeout(hideTT, 1500);
				return false;
			}
		return true;
	}
	}
	
	function validateDocumentMandatory()
	{
	  		   var documentAttached = false;
               var documentTableTrLength = d.query('#document-master-table > tbody > tr').length;
               if(documentTableTrLength == 0)
               {
                      return documentAttached;
               }
               for (var i = 0; i<documentTableTrLength; i++){
               if(dojo.query('#document-master-table > tbody > tr')[i].id){
                      documentAttached = true;
                      return documentAttached;
               }
             }
            return documentAttached;
	}
	
	function onTermCodeChange() {
		var termCode = dj.byId("term_code");
		m.toggleFields(
				(termCode.get("value") !== "01"), null, ["tenor_desc"]);
		m.toggleFields(
				(termCode.get("value") === "02"),["maturity_date"]);

		var termCodeValue = termCode.get("value");
		
		if(termCodeValue === "01")
		{
			if(dj.byId("protest_non_accpt").get("checked",true))
			{
			dj.byId("protest_non_accpt").set("checked",false);
			}
			if(dj.byId("accpt_defd_flag").get("checked",true))
			{
			dj.byId("accpt_defd_flag").set("checked",false);
			}
			dj.byId("accpt_adv_send_mode").set("value","");
			dj.byId("accpt_adv_send_mode").set("disabled",true);
		}
		else
		{
			dj.byId("accpt_adv_send_mode").set("disabled",false);
		}
		if(termCodeValue ==="01"){
			
			m.toggleFields(true,null,["tenor_type_1"], false);					
			dj.byId("tenor_type_1").set("checked", true);	
			dj.byId("tenor_type_2").set("disabled", true);
			dj.byId("tenor_type_2").set("checked", false);
			if(dj.byId("tenor_type_3")) {
			dj.byId("tenor_type_3").set("disabled", true);
			dj.byId("tenor_type_3").set("checked", false);
			}
			dj.byId("tenor_desc").set("disabled", true);
			dj.byId("tenor_desc").set("value", "");
			m.toggleRequired("tenor_desc", false);
			m.toggleAllTenorFields();

		}
		else if(termCode.get("value")==="02")
		{
			dj.byId("tenor_type_2").set("disabled", false);
			dj.byId("tenor_type_2").set("checked", true);
			dj.byId("tenor_type_1").set("checked", false);
			if (dj.byId("tenor_type_3")) {	
				dj.byId("tenor_type_3").set("disabled", true);
				dj.byId("tenor_type_3").set("checked", false);
			}
			dj.byId("tenor_type_1").set("disabled", true);
			if(dj.byId("tenor_desc") && !(dj.byId("tenor_type_3"))) {
				dj.byId("tenor_desc").set("disabled", false);
				m.toggleRequired("tenor_desc", true);
				if(dj.byId("tenor_desc").get("value") == undefined || dj.byId("tenor_desc").get("value") == null){
					dj.byId("tenor_desc").set("value", "");
				}
			} else if(dj.byId("tenor_desc") && dj.byId("tenor_type_3")) {
				dj.byId("tenor_desc").set("disabled", true);
				dj.byId("tenor_desc").set("value", "");
				m.toggleRequired("tenor_desc", false);
				if(dj.byId("tenor_desc").get("value") == undefined || dj.byId("tenor_desc").get("value") == null){
					dj.byId("tenor_desc").set("value", "");
				}
			}
			m.clearDataOnclicTenortype2or3();
			m.toggleAllTenorFields();
		}
		else if(termCode.get("value")==="04")
		{
		dj.byId("tenor_type_2").set("disabled", true);
		dj.byId("tenor_type_2").set("checked", false);
		if (dj.byId("tenor_type_3")) {	
			dj.byId("tenor_type_3").set("disabled", false);
			dj.byId("tenor_type_3").set("checked", true);
		}
		dj.byId("tenor_type_1").set("disabled", true);
		dj.byId("tenor_type_1").set("checked", false);
		if(dj.byId("tenor_desc")) {
			dj.byId("tenor_desc").set("disabled", true);
			dj.byId("tenor_desc").set("value", "");
			m.toggleRequired("tenor_desc", false);
			if(dj.byId("tenor_desc").get("value") == undefined || dj.byId("tenor_desc").get("value") == null){
					dj.byId("tenor_desc").set("value", "");
			}
		}
		m.clearDataOnclicTenortype2or3();
		m.toggleAllTenorFields();	
		}
		else if(termCode.get("value")==="03"){
			dj.byId("tenor_type_1").set("disabled", false);
			dj.byId("tenor_type_2").set("disabled", false);
			if (dj.byId("tenor_type_3")) {	
				dj.byId("tenor_type_3").set("disabled", false);
			}
			dj.byId("tenor_type_1").set("checked", true);
			dj.byId("tenor_type_2").set("checked", false);
			if(dj.byId("tenor_desc")) {
				dj.byId("tenor_desc").set("disabled", false);
				m.toggleRequired("tenor_desc", true);
			}
			m.toggleAllTenorFields();
		}
		handleReportingMaturityDate();
	}
	
	function validateSightTenor () {
			var termCode = dj.byId("term_code");
			if(termCode) {
				//sight
				if(termCode.get("value") === "01")
				{ 
					dj.byId("tenor_days_type_sight").set("disabled", false);
					var tenorDaysTypeSight = dj.byId("tenor_days_type_sight");
					m.toggleRequired("tenor_days_type_sight", true);
					if(tenorDaysTypeSight.get("value") === "O") {
						dj.byId("tenor_type_details_sight").set("disabled", false);
						m.toggleRequired("tenor_type_details_sight", true);	
					}else{
						dj.byId("tenor_type_details_sight").set("disabled", true);
					}
					
				}
				//Acceptance && Pour Aval 
				else if(termCode.get("value") === "02" || termCode.get("value") === "04") 
				{
					dj.byId("tenor_days_type_sight").set("disabled", true);
					m.toggleRequired("tenor_days_type_sight", false);
					dj.byId("tenor_type_details_sight").set("disabled", true);
					m.toggleRequired("tenor_type_details_sight", false);
				} 
				//Other
				else if(termCode.get("value") === "03")
				{
					var tenor1Checked = dj.byId("tenor_type_1").get("checked");
					if(tenor1Checked){
						tenorDaysTypeSight = dj.byId("tenor_days_type_sight");
						tenorDaysTypeSight.set("disabled", false);
						m.toggleRequired("tenor_days_type_sight", true);
						if(tenorDaysTypeSight.get("value") === "O"){
							dj.byId("tenor_type_details_sight").set("disabled", false);
							m.toggleRequired("tenor_type_details_sight", true);	
						}else{
							dj.byId("tenor_type_details_sight").set("disabled", true);
						}
					} else {
						dj.byId("tenor_days_type_sight").set("disabled", true);
						m.toggleRequired("tenor_days_type_sight", false);
						dj.byId("tenor_type_details_sight").set("disabled", true);
						m.toggleRequired("tenor_type_details_sight", false);
					}
					
				}
			}
			else {
				dj.byId("tenor_days_type_sight").set("disabled", true);
				m.toggleRequired("tenor_days_type_sight", false);
				dj.byId("tenor_type_details_sight").set("disabled", true);
				m.toggleRequired("tenor_type_details_sight", false);
			}
		}
		
	function transformPayments (xml) {
			var multiPayment = dj.byId("multi_payment");
			if(multiPayment) {
				//Single Payment Check
				if(!multiPayment.get("checked"))
				{ 
					// Define the IDs and their corresponding keys
					const ids = [
					    "payment_tenor_id", "tenor_id", "payment_cur_code", "payment_amt", "draft_text",
					    "tenor_days", "tenor_period", "tenor_from_after", "tenor_days_type", "tenor_type",
					    "tenor_type_details", "tenor_days_type_sight", "tenor_type_details_sight",
					    "maturity_date", "tenor_base_date", "status"
					];
					var xmlArr = Array.prototype.slice.call(xml);
					var xmlRoot = m._config.xmlTagName;
					if (xmlRoot) {
						xmlArr.push("</", xmlRoot, ">");
					}
					var parser = new DOMParser();
            		var xmlDoc = parser.parseFromString(xmlArr.join(""), "text/xml");
					var xmlString = xml.join("");
					var paymentTenorsElement = xmlDoc.getElementsByTagName("payment_tenors")[0];
		            if (paymentTenorsElement) {
		                paymentTenorsElement.parentNode.removeChild(paymentTenorsElement);
		            }
 
					// Conversion to payment tenors array
					var paymentTenorsXml = [];
		            paymentTenorsXml.push("<payment_tenors>");
		            paymentTenorsXml.push("<payment_tenor>");
					ids.forEach(function (id) {
						var element = xmlDoc.getElementsByTagName(id)[0];
						var elementValue = element ? element.innerHTML : "";
						if(elementValue){
							paymentTenorsXml.push("<" + id + ">",elementValue, "</" + id + ">");	
						}else{
							paymentTenorsXml.push("<" + id + "/>");
						}
						if(element){
							xmlString = xmlString.replace(element.outerHTML , "");
						}
					});
					paymentTenorsXml.push("</payment_tenor>");
            		paymentTenorsXml.push("</payment_tenors>");
					xml.length = 0; // Clear the original array
            		xml.push(xmlString + paymentTenorsXml.join(""));
				}
			}
	}
		
	function onMultiPaymentChange(){
		var isChecked = dj.byId("multi_payment") && dj.byId("multi_payment").get("checked");
		if(isChecked) {
					dojo.style('line-items', "display", "block");
					dojo.style('single-payment-container', "display", "none");
					dojo.style('total-amount', "display", "block");
					dj.byId("tenor_type_1").set("checked", false);
					dj.byId("tenor_type_2").set("checked", false);
					dj.byId("tenor_type_3").set("checked", false);
					m.toggleRequired("tenor_days_type_sight", false);
					m.toggleRequired("tenor_type_details_sight", false);
					m.toggleRequired("maturity_date", false);
					m.toggleRequired("tenor_days_type", false);
					m.toggleRequired("tenor_base_date", false);
					m.toggleRequired("tenor_days", false);
					m.toggleRequired("tenor_period", false);
					m.toggleRequired("tenor_from_after", false);
					m.toggleRequired("tenor_type_details", false);
					if(dj.byId("ic_cur_code").get("value")){
						dj.byId('fake_total_cur_code').set("value", dj.byId('ic_cur_code').get('value'));
					}
					if(dj.byId("report_maturity_date"))
					{
						dojo.style('report-maturity-date-div', "display", "none");
					}
					m.computeTotalAmount();
					//dojo.style('payment_details_draft_amount_sum_row',"display", "block");
				}  else {
					dojo.style('line-items', "display", "none");
					//dj.byId("tenor_type_2").set("checked", false);
					//dj.byId("tenor_type_3").set("checked", false);
					dojo.style('single-payment-container', "display", "block");
					dojo.style('total-amount', "display", "none");
					//dojo.style('payment_details_draft_amount_sum_row',"display", "none");
					if(dj.byId("report_maturity_date"))
					{
						dojo.style('report-maturity-date-div', "display", "block");
					}
				}
	}
	function handleFieldsOnChangeOfMultiplePayment(){
		if(!dj.byId("multi_payment").get("checked")){
			m.clearPaymentDetails('multi_payment');
			var term_code = dj.byId("term_code").get("value"); 
			if(term_code === "01"){
				dj.byId("tenor_type_1").set("checked", true);	
			}
			if(term_code === "02"){
				dj.byId("tenor_type_2").set("checked", true);	
			}
			if(term_code === "04"){
				dj.byId("tenor_type_3").set("checked", true);	
			}
			if(term_code === "01" || term_code === "02" || term_code === "04"){
				onTermCodeChange();
			} else {
				dj.byId("tenor_type_1").set("checked", true);
			}
			validateSightTenor();
		}
	}
	
	function handleReportingMaturityDate(){
		var reportMaturity = dj.byId("report_maturity_date");
		var maturity = dj.byId("maturity_date");
		//if(reportMaturity && (dj.byId("term_code").get("value") === "01" || (dj.byId("term_code").get("value")==="03" && dj.byId("tenor_type_1").get("checked")))){
		if (reportMaturity && (dj.byId("term_code").get("value") === "01" || (dj.byId("term_code").get("value") === "03" && dj.byId("tenor_type_1").get("checked"))) && dj.byId("prod_stat_code") && dj.byId("prod_stat_code").get("value") != "08") {	
			reportMaturity.set("disabled", false);
		} else if(reportMaturity){
			reportMaturity.set("disabled", maturity.get("disabled"));
		}
		if(reportMaturity && maturity){
			reportMaturity.set("value", maturity.get("value"));
		}
	}

	// Public functions & variables follow

 d.mixin(m._config, {
			/*
			 * Overriding to add license items in the xml. 
			 */
		
		xmlTransform : function (/*String*/ xml) {
			var tdXMLStart = "<ic_tnx_record>";
			/*
			 * Add license items tags, only in case of LC transaction.
			 * Else pass the input xml, without modification. (Ex : for create beneficiary from popup.)
			 */
			if(xml.indexOf(tdXMLStart) != -1){
				// Setup the root of the XML string
				var xmlRoot = m._config.xmlTagName,
				transformedXml = xmlRoot ? ["<", xmlRoot, ">"] : [],			
						tdXMLEnd   = "</ic_tnx_record>",
						subTDXML	= "",
						selectedIndex = -1;
				subTDXML = xml.substring(tdXMLStart.length,(xml.length-tdXMLEnd.length));
				transformedXml.push(subTDXML);
				if(dj.byId("gridLicense") && dj.byId("gridLicense").store && dj.byId("gridLicense").store !== null && dj.byId("gridLicense").store._arrayOfAllItems.length >0) {
					transformedXml.push("<linked_licenses>");
					dj.byId("gridLicense").store.fetch({
						query: {REFERENCEID: '*'},
						onComplete: dojo.hitch(dj.byId("gridLicense"), function(items, request){
							dojo.forEach(items, function(item){
								transformedXml.push("<license>");
								transformedXml.push("<ls_ref_id>",item.REFERENCEID,"</ls_ref_id>");
								transformedXml.push("<bo_ref_id>",item.BO_REF_ID,"</bo_ref_id>");
								transformedXml.push("<ls_number>",item.LS_NUMBER,"</ls_number>");
								transformedXml.push("<ls_allocated_amt>",item.LS_ALLOCATED_AMT,"</ls_allocated_amt>");
								/*transformedXml.push("<ls_allocated_add_amt>",item.LS_ALLOCATED_ADD_AMT,"</ls_allocated_add_amt>");*/
								transformedXml.push("<ls_amt>",item.LS_AMT,"</ls_amt>");
								transformedXml.push("<ls_os_amt>",item.LS_OS_AMT,"</ls_os_amt>");
								transformedXml.push("<converted_os_amt>",item.CONVERTED_OS_AMT,"</converted_os_amt>");
								transformedXml.push("<allow_overdraw>",item.ALLOW_OVERDRAW,"</allow_overdraw>");
								transformedXml.push("</license>");
							});
						})
					});
					transformedXml.push("</linked_licenses>");
				}
				transformPayments(transformedXml);
				if(xmlRoot) {
					transformedXml.push("</", xmlRoot, ">");
				}
				return transformedXml.join("");
			}else{
				return xml;
			}

		}
	});

d.mixin(m, {

		bind : function() {
			m.setValidation("ic_cur_code", m.validateCurrency);
			m.setValidation("latest_answer_date", m.validateLatestAnswerDate);
			//m.setValidation("tenor_base_date", m.validateBaseDate);
			m.setValidation("drawee_lei", m.validateLEICode);
			m.setValidation("drawer_lei", m.validateLEICode);
			m.setValidation("tenor_desc", m.tenorDescValidation);
			//Validate Hyphen, allowed no of lines validation on the back-office comment
			m.setValidation("bo_comment", m.bofunction);
			m.connect("courier_partner","onChange", m.validatecourierPartnerField);
			m.connect('ic_cur_code', 'onBlur', function(){
				var multiPayment = dj.byId("multi_payment");
				if(multiPayment && multiPayment.get("checked")){
				m.changeMultipaymentCurrency('ic_cur_code');
				}
				var icCurCodeValue = dj.byId('ic_cur_code').get('value');
				if (icCurCodeValue !== null && icCurCodeValue !== '') {
				    dj.byId("multi_payment").set("disabled", false);
				}else {
					dj.byId("multi_payment").set("disabled", true);
					}
			});
			m.connect("multi_payment", "onChange", function() {
				onMultiPaymentChange();
				handleFieldsOnChangeOfMultiplePayment();
			});
		
		   	//Multiplayment Popup
			m.connect("payment_details_tenor_type_1", "onClick", m.toggleAllMultipayTenorFields );
			m.connect("payment_details_tenor_type_2", "onClick", m.toggleAllMultipayTenorFields );
			m.connect("payment_details_tenor_type_3", "onClick", m.toggleAllMultipayTenorFields );
			//m.connect("payment_details_tenor_days_send", "onBlur", m.calcMultipayMaturityDate);
			m.connect("payment_details_tenor_period_send", "onBlur", m.calcMultipayMaturityDate);
			m.connect("payment_details_tenor_from_after_send", "onBlur", m.calcMultipayMaturityDate);
			m.connect("payment_details_tenor_base_date_send", "onBlur", m.calcMultipayMaturityDate);
			m.connect("payment_details_tenor_period_send", "onChange", m.calcMultipayMaturityDate);
			m.connect("payment_details_tenor_from_after_send", "onChange", m.calcMultipayMaturityDate);
			m.connect("payment_details_tenor_base_date_send", "onChange", m.calcMultipayMaturityDate);
			m.connect("payment_details_maturity_date_send", "onBlur", m.handleMaturityDate);
			m.connect("ic_amt", "onBlur", m.checkMultiPayAmount);
			//m.connect("payment_details_maturity_date_send", "onChange", m.handleMaturityDate);

			m.connect("payment_details_tenor_days_type_send", "onChange", function(){
				var value = this.get("value");
				if(value === "O"){
					dj.byId("payment_details_tenor_type_details_send").set("disabled", false);
					m.toggleRequired("payment_details_tenor_type_details_send", true);
				}
				else {
					dj.byId("payment_details_tenor_type_details_send").set("disabled", true);
					dj.byId("payment_details_tenor_type_details_send").set("value", "");
					m.toggleRequired("payment_details_tenor_type_details_send", false);
				}
				
			});
			m.connect("payment_details_tenor_days_send", "onBlur", function(){
				m.calcMultipayMaturityDate();
				m.updateDocumentPourFields();
				
			});
			
			m.connect("payment_details_payment_amt_send", "onBlur", function() {
			    var paymentAmtField = dj.byId("payment_details_payment_amt_send");
			    if (paymentAmtField) {
			        if (!m.validateAmount((dj.byId("payment_details_payment_amt_send")) ? dj.byId("payment_details_payment_amt_send") : 0)) {
			            var widget = dijit.byId("payment_details_payment_amt_send");
			            widget.set("state", "Error");
			            m.dialog.show("ERROR", m.getLocalization("amountcannotzero"));
			            paymentAmtField.set("value", "");
			           // return false;
			        } /*else {
			            var widget = dijit.byId("payment_details_payment_amt_send");
			            widget.set("state", "");
			        }*/
			    }
			});

			m.connect("payment_details_tenor_days_type_sight_send", "onChange", function(){
				var value = this.get("value");
				if(value === "O"){
					dj.byId("payment_details_tenor_type_details_sight_send").set("disabled", false);
					m.toggleRequired("payment_details_tenor_type_details_sight_send", true);
				}else {
					dj.byId("payment_details_tenor_type_details_sight_send").set("disabled", true);
					dj.byId("payment_details_tenor_type_details_sight_send").set("value", "");
					m.toggleRequired("payment_details_tenor_type_details_sight_send", false);
				}
				
			});
			//Multiplayment Popup
		
			m.connect("line-items", "onClick", function(){
			var termCode = dj.byId("term_code");
			dj.byId("payment_details_payment_cur_code_send").set("value",dj.byId("ic_cur_code").get("value"));

			if(termCode) {
				//m.toggleFields(termCode.get('value') !== "01", null, ["accpt_adv_send_mode"]);
				if(termCode.get("value") === "01")
				{
					if(dj.byId("tenor_desc")){
						dj.byId("tenor_desc").set("disabled", true);
						if(dj.byId("tenor_desc").get("value") == undefined || dj.byId("tenor_desc").get("value") == null){
							dj.byId("tenor_desc").set("value", "");
						}
					}
					dj.byId("accpt_adv_send_mode").set("value", "");
					dj.byId("accpt_adv_send_mode").set("disabled", true);
					
					m.toggleFields(true,null,["payment_details_tenor_type_1"]);
					dj.byId("payment_details_tenor_type_1").set("checked", true);
					dj.byId("payment_details_tenor_type_2").set("disabled", true);
					if(dj.byId("payment_details_tenor_type_3")) {
						dj.byId("payment_details_tenor_type_3").set("disabled", true);
					}
					dj.byId("payment_details_tenor_days_send").set("disabled", true);
					if(dj.byId("tenor_desc")) {
						dj.byId("tenor_desc").set("disabled", true);
						if(dj.byId("tenor_desc").get("value") == undefined || dj.byId("tenor_desc").get("value") == null){
							dj.byId("tenor_desc").set("value", "");
						}
					}
					dj.byId("payment_details_tenor_period_send").set("disabled", true);
					dj.byId("payment_details_tenor_from_after_send").set("disabled", true);
					dj.byId("payment_details_tenor_days_type_send").set("disabled", true);
					dj.byId("payment_details_tenor_type_details_send").set("disabled", true);
					dj.byId("payment_details_tenor_type_details_sight_send").set("disabled", true);
					//payment_details_tenor_type_details_sight_send
					m.toggleRequired("payment_details_tenor_base_date_send", false);
					dj.byId("payment_details_tenor_base_date_send").set("disabled", true);
					dj.byId("payment_details_tenor_days_send").set("value", "");
					dj.byId("payment_details_tenor_period_send").set("value", "");
					dj.byId("payment_details_tenor_from_after_send").set("value", "");
					dj.byId("payment_details_tenor_days_type_send").set("value", "");
					dj.byId("payment_details_tenor_base_date_send").set("displayedValue", "");
					dj.byId("payment_details_maturity_date_send").set("displayedValue", "");
					dj.byId("payment_details_maturity_date_send").set("disabled", true);
					m.toggleAllMultipayTenorFields();
				}
				else if(termCode.get("value")==="02"){
					if (dj.byId("payment_details_tenor_type_3")) {
						dj.byId("payment_details_tenor_type_3").set("disabled", true);
						dj.byId("payment_details_tenor_type_3").set("checked", false);
					}
					dj.byId("payment_details_tenor_type_2").set("disabled", false);
					dj.byId("payment_details_tenor_type_1").set("disabled", true);
					dj.byId("payment_details_tenor_type_1").set("checked", false);
					dj.byId("payment_details_tenor_type_2").set("checked", true);
					if(dj.byId("tenor_desc") && !(dj.byId("payment_details_tenor_type_3"))) {
						dj.byId("tenor_desc").set("disabled", false);
					} else if(dj.byId("tenor_desc") && dj.byId("payment_details_tenor_type_3")) {
						dj.byId("tenor_desc").set("disabled", true);
					}
					dj.byId("payment_details_maturity_date_send").set("disabled", false);
					m.toggleRequired("payment_details_maturity_date_send", false);
					if(dj.byId("payment_details_maturity_date_send").get("value"))
					{
					dj.byId("payment_details_tenor_days_send").set("disabled", false);
					dj.byId("payment_details_tenor_period_send").set("disabled", false);
					dj.byId("payment_details_tenor_from_after_send").set("disabled", false);
					dj.byId("payment_details_tenor_days_type_send").set("disabled", false);
					m.toggleAllMultipayTenorFields();
					dj.byId("payment_details_tenor_type_details_send").set("disabled", true);
					//dj.byId("payment_details_tenor_base_date_send").set("disabled", false);
					//m.toggleRequired("payment_details_tenor_base_date_send", false);	
					}
					else if (dj.byId("payment_details_tenor_days_send") && dj.byId("payment_details_tenor_days_send").get("value"))
					{
					dj.byId("payment_details_maturity_date_send").set("displayedValue", "");
					m.toggleRequired("payment_details_maturity_date_send", false);
				    dj.byId("payment_details_maturity_date_send").set("disabled", true);
					}
					else
					{
					dj.byId("payment_details_tenor_days_send").set("disabled", false);
					dj.byId("payment_details_tenor_period_send").set("disabled", false);
					dj.byId("payment_details_tenor_from_after_send").set("disabled", false);
					dj.byId("payment_details_tenor_days_type_send").set("disabled", false);
					m.toggleRequired("payment_details_tenor_days_type_send", true);
					dj.byId("payment_details_tenor_type_details_send").set("disabled", false);
					dj.byId("payment_details_tenor_base_date_send").set("disabled", false);
					m.toggleAllMultipayTenorFields();
					}
					dj.byId("payment_details_tenor_type_details_send").set("disabled", true);
					//dj.byId("payment_details_tenor_type_details_send").set("value", "");
				}
				else if(termCode.get("value")==="04"){
					if (dj.byId("payment_details_tenor_type_3")) {
						dj.byId("payment_details_tenor_type_3").set("disabled", false);
						dj.byId("payment_details_tenor_type_3").set("checked", true);
					}
					dj.byId("payment_details_tenor_type_2").set("disabled", true);
					dj.byId("payment_details_tenor_type_1").set("disabled", true);
					dj.byId("payment_details_tenor_type_1").set("checked", false);
					dj.byId("payment_details_tenor_type_2").set("checked", false);
					if (dj.byId("tenor_desc")) {
						dj.byId("tenor_desc").set("disabled", true);
					}
					dj.byId("payment_details_maturity_date_send").set("disabled", false);
					m.toggleRequired("payment_details_maturity_date_send", false);
					if(dj.byId("payment_details_maturity_date_send").get("value"))
					{
					dj.byId("payment_details_tenor_days_send").set("disabled", false);
					dj.byId("payment_details_tenor_period_send").set("disabled", false);
					dj.byId("payment_details_tenor_from_after_send").set("disabled", false);
					dj.byId("payment_details_tenor_days_type_send").set("disabled", false);
					m.toggleAllMultipayTenorFields();
					dj.byId("payment_details_tenor_type_details_send").set("disabled", true);
					//dj.byId("payment_details_tenor_base_date_send").set("disabled", false);
					//m.toggleRequired("payment_details_tenor_base_date_send", false);	
					}
					else if (dj.byId("payment_details_tenor_days_send") && dj.byId("payment_details_tenor_days_send").get("value"))
					{
					dj.byId("payment_details_maturity_date_send").set("displayedValue", "");
					m.toggleRequired("payment_details_maturity_date_send", false);
				    dj.byId("payment_details_maturity_date_send").set("disabled", true);
					}
					else
					{
					dj.byId("payment_details_tenor_days_send").set("disabled", false);
					dj.byId("payment_details_tenor_period_send").set("disabled", false);
					dj.byId("payment_details_tenor_from_after_send").set("disabled", false);
					dj.byId("payment_details_tenor_days_type_send").set("disabled", false);
					m.toggleRequired("payment_details_tenor_days_type_send", true);
					dj.byId("payment_details_tenor_type_details_send").set("disabled", false);
					dj.byId("payment_details_tenor_base_date_send").set("disabled", false);
					m.toggleAllMultipayTenorFields();
					}
					dj.byId("payment_details_tenor_type_details_send").set("disabled", true);
					//dj.byId("payment_details_tenor_type_details_send").set("value", "");
				}
				else{
					
					dj.byId("payment_details_tenor_type_1").set("disabled", false);
					dj.byId("payment_details_tenor_type_2").set("disabled", false);
					if (dj.byId("payment_details_tenor_type_3")) {
						dj.byId("payment_details_tenor_type_3").set("disabled", false);
					}
					
					if (!dj.byId("payment_details_tenor_type_1").get("value") && 
				    !dj.byId("payment_details_tenor_type_2").get("value") && 
				    !dj.byId("payment_details_tenor_type_3").get("value")) {
				    dj.byId("payment_details_tenor_type_1").set("checked", true);
				}
					
					var tenorType1 = dj.byId("payment_details_tenor_type_1");
				    var tenorType2 = dj.byId("payment_details_tenor_type_2");
				    var tenorType3 = dj.byId("payment_details_tenor_type_3");
				
				    if (tenorType1 && tenorType1.get("value") === "01") {
				        tenorType1.set("checked", true);
				    }
				    if (tenorType2 && tenorType2.get("value") === "02") {
				        tenorType2.set("checked", true);
				    }
				    if (tenorType3 && tenorType3.get("value") === "03") {
				        tenorType3.set("checked", true);
				    }
					if (termCode.get("value") !== "" && dj.byId("tenor_desc")) {
						dj.byId("tenor_desc").set("disabled", false);
						m.toggleRequired("tenor_desc", true);
					}
					if(dj.byId("payment_details_tenor_type_2").get("checked")||(dj.byId("payment_details_tenor_type_3")  && dj.byId("payment_details_tenor_type_3").get("checked")))
					{
						dj.byId("payment_details_tenor_type_details_send").set("disabled", false);
						m.toggleAllMultipayTenorFields();	
					}
					else
					{
						dj.byId("payment_details_tenor_days_send").set("disabled", true);
						dj.byId("payment_details_tenor_period_send").set("disabled", true);
						dj.byId("payment_details_tenor_from_after_send").set("disabled", true);
						dj.byId("payment_details_tenor_days_type_send").set("disabled", true);
						dj.byId("payment_details_tenor_type_details_send").set("disabled", true);
						dj.byId("payment_details_tenor_base_date_send").set("disabled", true);
						dj.byId("payment_details_maturity_date_send").set("disabled", true);
						m.toggleRequired("payment_details_maturity_date_send", false);
						m.toggleRequired("payment_details_tenor_days_send", false);
						m.toggleRequired("payment_details_tenor_period_send", false);
						m.toggleRequired("payment_details_tenor_from_after_send", false);
						m.toggleAllMultipayTenorFields();	
					}
				}
			}
			else {
				dj.byId("payment_details_tenor_type_1").set("disabled", true);
				dj.byId("payment_details_tenor_type_2").set("disabled", true);
				if (dj.byId("payment_details_tenor_type_3")) {
					dj.byId("payment_details_tenor_type_3").set("disabled", true);
				}
				dj.byId("payment_details_maturity_date_send").set("disabled", true);
				dj.byId("payment_details_tenor_days_send").set("disabled", true);
				dj.byId("payment_details_tenor_period_send").set("disabled", true);
				dj.byId("payment_details_tenor_from_after_send").set("disabled", true);
				dj.byId("payment_details_tenor_days_type_send").set("disabled", true);
				dj.byId("payment_details_tenor_type_details_send").set("disabled", true);
				dj.byId("payment_details_tenor_base_date_send").set("disabled", true);
				dj.byId("payment_details_maturity_date_send").set("disabled", true);
				//resetComboBoxToOriginalValues();
			}
			});
			//35138 Changes
			
			//validation to check row count doesn't exceed the maximum rows
			var fields = ["narrative_description_goods","narrative_additional_instructions"];
			d.forEach(fields, function(id){
				var field= dj.byId(id);
				if(typeof field!='undefined'){
                    field.onBlur(field);
				}
			});
			
			// CF See comment in report_lc.js for this validation
			m.connect("prod_stat_code", "onChange", m.validateOutstandingAmount);
			m.connect("prod_stat_code", "onChange", function(){
				var  prodStatCodeValue=dj.byId("prod_stat_code").get("value") ;
				var billReferenceField = dj.byId('imp_bill_ref_id');
				if(billReferenceField && prodStatCodeValue){
				m.toggleProdStatCodeFields();
				m.toggleFields(
					prodStatCodeValue && prodStatCodeValue !== "01" && prodStatCodeValue !== "18", 
					["action_req_code"],
					null, ((dj.byId("tnx_type_code").get("value") !== '01')));
					
					if(prodStatCodeValue==="04" || prodStatCodeValue==="07" || prodStatCodeValue==="12"||
						prodStatCodeValue==="13" || prodStatCodeValue==="05"  || prodStatCodeValue==="14" || prodStatCodeValue==="15"){
				    dj.byId("imp_bill_ref_id").set("disabled", false);
					m.toggleRequired("imp_bill_ref_id", false);
				}
				else{
					dj.byId("imp_bill_ref_id").set("disabled", true);
					m.toggleRequired("imp_bill_ref_id", false);
					dj.byId("imp_bill_ref_id").set("value", m._config.billRefVal);
				}
				}
				
			});		
			m.connect("ic_cur_code", "onChange", function(){
				m.setCurrency(this, ["ic_amt"]);
				m.setCurrency(this, ["ic_outstanding_amt", "ic_liab_amt"]);
			});
			
			m.connect("ic_outstanding_amt", "onBlur", function(){
				if(dj.byId("ic_amt") && (dj.byId("ic_amt").get("value") < dj.byId("ic_outstanding_amt").get("value")))
				{
					var callback = function() {
						var widget = dijit.byId("ic_outstanding_amt");
					 	widget.set("state","Error");
					};
					m.dialog.show("ERROR", m.getLocalization("ICLiabilityAmountCanNotBeGreaterThanICTotalAmount"), '', function(){
							setTimeout(callback, 0);
						});
				}
			});
			
			m.connect("multipayment_total_amount", "onBlur", m.checkMultiPayAmount);
			
			m.connect("term_code", "onFocus", function() {
			    // Update the previous value when the dropdown gains focus
			    m.setPreviousValues();
			});
			
			m.connect("term_code", "onChange", function(){
				m.clearPaymentDetails("term_code");
				onTermCodeChange();
				m.handleStatusForSinglePayment();
			});
			
			m.connect("tenor_days", "onBlur", m.calcMaturityDate);
			m.connect("tenor_period", "onBlur", m.calcMaturityDate);
			m.connect("tenor_from_after", "onBlur", m.calcMaturityDate);
			m.connect("tenor_base_date", "onBlur", m.calcMaturityDate);
			m.connect("tenor_type_1", "onClick",  m.toggleAllTenorFields);
			m.connect("tenor_type_2", "onClick", m.toggleAllTenorFields);
			if (dj.byId("tenor_type_3")) {	
				m.connect("tenor_type_3", "onClick", m.toggleAllTenorFields);
				m.connect("tenor_type_3", "onClick", m.clearDataOnclicTenortype2or3);
			}
			m.connect("tenor_type_2", "onClick", m.clearDataOnclicTenortype2or3);
			m.connect("tenor_days_type_sight", "onChange",function(){
				m.toggleFields((this.get("value") === "O"), null, ["tenor_type_details_sight"]);	
			});
			m.connect("tenor_type_1", "onClick",  handleReportingMaturityDate);
			m.connect("tenor_type_2", "onClick", handleReportingMaturityDate);
			m.connect("tenor_type_1", "onClick",  m.handleStatusForSinglePayment);
			m.connect("tenor_type_2", "onClick", m.handleStatusForSinglePayment);
			if (dj.byId("tenor_type_3")) {	
				m.connect("tenor_type_3", "onClick", handleReportingMaturityDate);
				m.connect("tenor_type_3","onClick", m.handleStatusForSinglePayment);
			}
			m.connect("tenor_days_type", "onChange",function(){
				m.toggleFields((this.get("value") === "O"), null, ["tenor_type_details"]);	
			});
			m.connect("protest_non_accpt", "onClick", m.disableNonAcceptanceFields);
			m.connect("accpt_defd_flag", "onClick", m.disableNonAcceptanceFields);
			m.connect("ic_amt", "onBlur", function(){
				m.setTnxAmt(this.get("value"));
			});
			m.connect("inco_term_year", "onChange", m.getIncoTerm);
			m.connect("inco_term_year", "onChange", function(){
				m.toggleFields(this.get("value"), null, ["inco_term"], false, true);
			});
			m.connect("inco_term", "onChange", function(){
				m.toggleFields(this.get("value"), null, ["inco_place"], false, false);
			});
			m.connect("ic_liab_amt", "onBlur", function(){
				if(dj.byId("ic_amt") && (dj.byId("ic_amt").get("value") < dj.byId("ic_liab_amt").get("value")))
				{
					var callback = function() {
						var widget = dijit.byId("ic_liab_amt");
					 	widget.set("state","Error");
					};
					m.dialog.show("ERROR", m.getLocalization("ICLiabilityAmountCanNotBeGreaterThanICTotalAmount"), '', function(){
							setTimeout(callback, 0);
						});
				}
			});
			m.connect("prod_stat_code", "onChange", m.toggleProdStatCodeFields);
			m.connect("prod_stat_code", "onChange", function(){
				var value = this.get("value");
				/* Allow enable/disable and clear value for transaction type NEW(01), Other event fields data
				 should not be clear 
				*/
				m.toggleFields(value && value !== "" && value !== "01" && value !== "18", null,
									["iss_date", "bo_ref_id"], ((dj.byId("tnx_type_code").get("value") !== '01')));
				if(dj.byId("report_maturity_date")){
					/*if(value === "05" || value === "13" || value === "15"|| value === "14" || value === "04")
					{
						m.toggleRequired("report_maturity_date", true);
					}
					else {
						m.toggleRequired("report_maturity_date", false);
					}*/
					if ((dijit.byId("multi_payment") && !dijit.byId("multi_payment").get("checked") && 
					     (value === "05" || value === "13" || value === "15" || value === "14" || value === "04" || value === "08")) || 
					    (!dijit.byId("multi_payment") && 
					     (value === "05" || value === "13" || value === "15" || value === "14" || value === "04" || value === "08"))) 
					{
					    if (value === "08" && dijit.byId('tenor_type_1') && dijit.byId('tenor_type_1').get("checked")) {
					        dj.byId("maturity_date").set("displayedValue", "");
					        dj.byId("maturity_date").set("disabled", true);
							dj.byId("report_maturity_date").set("displayedValue", "");
					        dj.byId("report_maturity_date").set("disabled", true);
							m.toggleRequired("report_maturity_date", false);
							m.toggleRequired("maturity_date", false);
							
					    } else if(value === "08" && dijit.byId('tenor_type_1') && !dijit.byId('tenor_type_1').get("checked")) {
							m.toggleRequired("report_maturity_date", false);
							m.toggleRequired("maturity_date", false);
							
					    } else {
					        m.toggleRequired("report_maturity_date", true);
							dj.byId("report_maturity_date").set("disabled", false);
					    }
					} else {
					    m.toggleRequired("report_maturity_date", false);
					}
				}	
			});
			m.connect("prod_stat_code","onChange", m.handleStatusForSinglePayment);
			// Making outstanding amount as non editable in case of Not Processed,Cancelled,Purged
			m.connect("prod_stat_code","onChange",function(){
				var prodStatCodeValue = dj.byId("prod_stat_code").get('value'),liabAmt = dj.byId("ic_liab_amt");
				if(liabAmt && (prodStatCodeValue === '01' || prodStatCodeValue === '10' || prodStatCodeValue === '06'))
					{
						liabAmt.set("readOnly", true);
						liabAmt.set("disabled", true);
					}
				else if(liabAmt)
					{
						liabAmt.set("readOnly", false);
						liabAmt.set("disabled", false);
					}
			});

			m.connect(dj.byId("prod_stat_code"), "onChange", function(){this.validate();});			
			
			m.connect("collecting_bank_iso_code", "onBlur", function(){
				m.setSwiftBankDetailsForOnBlurEvent(true, "collecting_bank_iso_code", null, null, "collecting_bank_", true, false, true);
			});
			m.setValidation("collecting_bank_iso_code", m.validateBICFormat);
			m.connect("remitting_bank_iso_code", "onBlur", function(){
				m.setSwiftBankDetailsForOnBlurEvent(true, "remitting_bank_iso_code", null, null, "remitting_bank_", true, false, true);
			});
			m.setValidation("remitting_bank_iso_code", m.validateBICFormat);
			
			m.connect("license_lookup","onClick", function(){
			m.getLicenses("ic");
			});
			
			m.connect("ic_cur_code", "onChange", function(){
				m.clearLicenseGrid(this, m._config.icCurCode,"ic");
			});
			
			m.connect("entity", "onChange", function(){
				m.clearLicenseGrid(this, m._config.drawee,"ic");
			});
			
			m.connect("drawee_name", "onChange", function(){
				m.clearLicenseGrid(this, m._config.drawee,"ic");
			});

			m.connect("documents_details_second_mail_send","onBlur",
					function(){
				validateContent("documents_details_second_mail_send");
					});
			
			m.connect("documents_details_first_mail_send","onBlur",
					function(){
				validateContent("documents_details_first_mail_send");
					});
			
			m.connect("documents_details_total_send","onBlur",
					function(){
				validateContent("documents_details_total_send");
					});
			
			m.connect("documents_details_name_nosend","onBlur",
					function(){
				validateContent("documents_details_name_nosend");
					});
			
			m.connect("documents_details_doc_no_send","onBlur",
					function(){
				validateContent("documents_details_doc_no_send");
					});
			/*check bank common core for this field, particularly added for IC, EC
			bank reporting for exisiting transactions
			Copy value to maturity_date in case of single payment 
			*/
			m.connect("report_maturity_date", "onBlur", function(){
				var res = m.validateReportingMaturityDate();
				if(res){
					var rMaturity = dj.byId("report_maturity_date").get("value");
					dj.byId("maturity_date").set("value", rMaturity);
					if(dj.byId("tenor_type_2").get("checked") || dj.byId("tenor_type_3").get("checked")){
						dj.byId("maturity_date").onBlur();
					}
				}
			});
			//Copy to report_maturity_date 
			m.connect("maturity_date", "onBlur", function(){
				var res = m.validateEnteredGreaterThanCurrentDate();
				if(res && dj.byId("report_maturity_date") ){
					var maturity = dj.byId("maturity_date").get("value");
					dj.byId("report_maturity_date").set("value", maturity);
				}
			});
			m.connect("report_maturity_date", "onFocus", function() {
			    if(dj.byId("maturity_date").get("disabled") && dj.byId("term_code").get("value") != "01" && !dj.byId("tenor_type_1").get("checked")){
					dj.byId("report_maturity_date").set("disabled", true);
				}
			});
			m.connect("maturity_date", "onBlur", function(){
				var termCodeValue = dj.byId("term_code") ? dj.byId("term_code").get("value") : "";
				if((termCodeValue === "02" || termCodeValue === "04" || termCodeValue === "03") && dj.byId("maturity_date"))
				{
				if(dj.byId("maturity_date").get("value"))
				{
				dj.byId("tenor_days").set("value", "");
				if(dj.byId("tenor_desc")) {
					if(dj.byId("tenor_desc").get("value") == undefined || dj.byId("tenor_desc").get("value") == null){
						dj.byId("tenor_desc").set("value", "");
					}
				}
				dj.byId("tenor_period").set("value", "");
				dj.byId("tenor_from_after").set("value", "");
				dj.byId("tenor_days_type").set("value", "");
				dj.byId("tenor_base_date").set("displayedValue", "");
				dj.byId("tenor_days").set("disabled", true);
				dj.byId("tenor_period").set("disabled", true);
				dj.byId("tenor_from_after").set("disabled", true);
				dj.byId("tenor_days_type").set("disabled", true);
				m.toggleRequired("tenor_days_type", false);
				dj.byId("tenor_type_details").set("disabled", true);
				dj.byId("tenor_base_date").set("disabled", true);
				m.toggleRequired("tenor_base_date", false);
				m.toggleRequired(dojo.query("label[for=tenor_period_label]")[0].innerHTML = m.getLocalization("tenorPeriod"), false);	
				}
				else if(!dj.byId("maturity_date").get("value"))
				{
				dj.byId("tenor_days").set("disabled", false);
				dj.byId("tenor_period").set("disabled", false);
				dj.byId("tenor_from_after").set("disabled", false);
				dj.byId("tenor_days_type").set("disabled", false);
				m.toggleRequired("tenor_days_type", true);
				dj.byId("tenor_type_details").set("disabled", false);
				dj.byId("tenor_base_date").set("disabled", false);
				m.toggleAllTenorFields();
				}
				}
				});
			m.connect("tenor_days", "onBlur", function(){
				var termCodeValue = dj.byId("term_code") ? dj.byId("term_code").get("value") : "";
				if((termCodeValue === "02" || termCodeValue === "03" || termCodeValue === "04") && dj.byId("tenor_days"))
				{
				if(dj.byId("tenor_days").get("value") && !dj.byId("maturity_date").get("disabled"))
				{
				dj.byId("maturity_date").set("displayedValue", "");
				dj.byId("maturity_date").set("disabled", true);
				}
				else if(!dj.byId("tenor_days").get("value"))
				{
				dj.byId("maturity_date").set("disabled", false);
				m.toggleAllTenorFields();
				}
				m.copyMaturityDatetoReporting();
				}
				});
			
			m.connect("documents_details_first_mail_send","onBlur",
					function(){
				validateTotalDoc("documents_details_first_mail_send");
					});
			m.connect("documents_details_second_mail_send","onBlur",
					function(){
				validateTotalDoc("documents_details_second_mail_send");
					});
		},

		onFormLoad : function() {
			
			m._config.icCurCode = dj.byId("ic_cur_code") ? dj.byId("ic_cur_code").get("value"):"";
			m._config.isBank = true;
			m._config.drawee.name = dj.byId("drawee_name") ? dj.byId("drawee_name").get("value") : "";
			m._config.drawee.addressLine1 = dj.byId("drawee_address_line_1") ? dj.byId("drawee_address_line_1").get("value") : "";
			m._config.drawee.addressLine2 = dj.byId("drawee_address_line_2") ? dj.byId("drawee_address_line_2").get("value") : "";
			m._config.drawee.dom = dj.byId("drawee_dom") ? dj.byId("drawee_dom").get("value"):"";
			m._config.drawee.entity = dj.byId("entity") ? dj.byId("entity").get("value") : "";
			if(dijit.byId("multi_payment") && dijit.byId("multi_payment").get("checked") && dj.byId('fake_total_cur_code')) {
					dj.byId("tenor_id").set("value", "");
					dj.byId("draft_text").set("value", "");
					dj.byId("tenor_days_type_sight").set("value", "");
					dj.byId("tenor_type_details_sight").set("value", "");
					dj.byId("maturity_date").set("displayedValue", "");
					dj.byId("tenor_days").set("value", "");
					dj.byId("tenor_period").set("value", "");
					dj.byId("tenor_from_after").set("value", "");
					dj.byId("tenor_days_type").set("value", "");
					dj.byId("tenor_type_details").set("value", "");
					dj.byId("tenor_base_date").set("displayedValue", "");
			}else{
				m.clearAllPaymentDetails();
			}
			m.setCurrency(dj.byId("ic_cur_code"), ["tnx_amt", "ic_amt", "ic_liab_amt","ic_outstanding_amt"]);
			if(dj.byId("ic_cur_code")){
				m.setCurrency(dj.byId("ic_cur_code"), ["ic_outstanding_amt","ic_liab_amt"]);
			}
			dojo.style('line-items', "display", "none");
			dojo.style('total-amount', "display", "none");
			
			var icCurCodeValue = dj.byId('ic_cur_code').get('value');
			if (icCurCodeValue !== null && icCurCodeValue !== '') {
			    dj.byId("multi_payment") && dj.byId("multi_payment").set("disabled", false);
			}else {
				dj.byId("multi_payment") && dj.byId("multi_payment").set("disabled", true);
			}
			var  prodStatCodeValue=dj.byId("prod_stat_code").get("value") ;
			var termCode = dj.byId("term_code");
			if(termCode) {
				if(termCode.get("value") === "01" || termCode.get("value") === "03")
				{
					if(termCode.get("value") === "01")
					{
						dj.byId("accpt_adv_send_mode").set("value", "");
						dj.byId("accpt_adv_send_mode").set("disabled", true);
					}
				} 
						
			}
			var termCodeValue = dj.byId("term_code") ?
					dj.byId("term_code").get("value") : "";
					
			var tenorType01 = dj.byId("tenor_type_1"),
				tenorType02 = dj.byId("tenor_type_2"),
				tenorType03 = dj.byId("tenor_type_3"),
				tenorSight = dj.byId("tenor_days_type_sight"),
				tenorSightDetails = dj.byId("tenor_type_details_sight"),
				tenorDays = dj.byId("tenor_days"),
				tenorDesc = dj.byId("tenor_desc"),
				tenorPeriod = dj.byId("tenor_period"),
				tenorFromAfter = dj.byId("tenor_from_after"),
				tenorDaysType = dj.byId("tenor_days_type"),
				tenorTypeDetails = dj.byId("tenor_type_details"),
				tenorBaseDate = dj.byId("tenor_base_date"),
				tenorMaturityDate = dj.byId("maturity_date");
			
			if(termCodeValue){
				
			if(termCodeValue==="01"){
						m.toggleFields(true,null,["tenor_type_1"]);
						tenorType01.set("checked", true);
						tenorType02.set("disabled", true);
						if(dj.byId("tenor_type_3")) {
						tenorType03.set("disabled", true);
						}
						tenorDays.set("disabled", true);
						if(dj.byId("tenor_desc")){
							dj.byId("tenor_desc").set("disabled", true);
							if(dj.byId("tenor_desc").get("value") == undefined || dj.byId("tenor_desc").get("value") == null){
								dj.byId("tenor_desc").set("value", "");
							}
						}
						tenorPeriod.set("disabled", true);
						tenorFromAfter.set("disabled", true);
						tenorDaysType.set("disabled", true);
						tenorTypeDetails.set("disabled", true);
						tenorBaseDate.set("disabled", true);
						tenorDays.set("value", "");
						tenorDesc.set("value", "");
						tenorPeriod.set("value", "");
						tenorFromAfter.set("value", "");
						tenorDaysType.set("value", "");
						tenorBaseDate.set("displayedValue", "");
						if(dj.byId("tnx_type_code").get("value") != "15"){
							tenorMaturityDate.set("displayedValue", "");
						}
						tenorMaturityDate.set("disabled", true);	
					}
					else if(termCodeValue ==="02"){
						if(dj.byId("tenor_type_3")) {
						tenorType03.set("disabled", true);
						tenorType03.set("checked", false);
						}
						tenorType02.set("disabled", false);
						tenorType01.set("disabled", true);
						tenorType01.set("checked", false);
						tenorType02.set("checked", true);
						if(dj.byId("tenor_desc") && !(dj.byId("tenor_type_3"))) {
							dj.byId("tenor_desc").set("disabled", false);
							m.toggleRequired("tenor_desc", false);
							if(dj.byId("tenor_desc").get("value") == undefined || dj.byId("tenor_desc").get("value") == null){
								dj.byId("tenor_desc").set("value", "");
							}
						} else if(dj.byId("tenor_desc") && dj.byId("tenor_type_3")) {
							dj.byId("tenor_desc").set("disabled", true);
							m.toggleRequired("tenor_desc", false);
							if(dj.byId("tenor_desc").get("value") == undefined || dj.byId("tenor_desc").get("value") == null){
								dj.byId("tenor_desc").set("value", "");
							}
						}
						//tenorDesc.set("disabled", true);
						tenorMaturityDate.set("disabled", false);
						m.toggleRequired("maturity_date", true);
						m.toggleAllTenorFields();
						
						if(dj.byId("maturity_date").get("value") && !dj.byId("tenor_days").get("value"))
						{
							dj.byId("tenor_days").set("disabled", true);
							dj.byId("tenor_period").set("disabled", true);
							dj.byId("tenor_from_after").set("disabled", true);
							dj.byId("tenor_days_type").set("disabled", true);
							m.toggleRequired("tenor_days_type", false);
							dj.byId("tenor_type_details").set("disabled", true);
							dj.byId("tenor_base_date").set("disabled", true);
							m.toggleRequired("tenor_base_date", false);
							m.toggleRequired(dojo.query("label[for=tenor_period_label]")[0].innerHTML = m.getLocalization("tenorPeriod"), false);	
						}
						else if (dj.byId("tenor_days") && dj.byId("tenor_days").get("value"))
						{
						//dj.byId("maturity_date").set("displayedValue", "");
						m.toggleRequired("maturity_date", false);
					    dj.byId("maturity_date").set("disabled", true);
						}
						else
						{
							dj.byId("tenor_days").set("disabled", false);
							dj.byId("tenor_period").set("disabled", false);
							dj.byId("tenor_from_after").set("disabled", false);
							dj.byId("tenor_days_type").set("disabled", false);
							m.toggleRequired("tenor_days_type", true);
							dj.byId("tenor_type_details").set("disabled", false);
							dj.byId("tenor_base_date").set("disabled", false);
							m.toggleAllTenorFields();
						}
					}
					else if(termCodeValue ==="04"){
						
						if(dj.byId("tenor_type_3")) {
							tenorType03.set("disabled", false);
							tenorType03.set("checked", true);
							}
						tenorType02.set("disabled", true);
						tenorType01.set("disabled", true);
						tenorType01.set("checked", false);
						tenorType02.set("checked", false);
						
						tenorDesc.set("disabled", true);
						m.toggleAllTenorFields();	
						if(dj.byId("maturity_date").get("value") && !dj.byId("tenor_days").get("value"))
						{
							dj.byId("tenor_days").set("disabled", true);
							dj.byId("tenor_period").set("disabled", true);
							dj.byId("tenor_from_after").set("disabled", true);
							dj.byId("tenor_days_type").set("disabled", true);
							m.toggleRequired("tenor_days_type", false);
							dj.byId("tenor_type_details").set("disabled", true);
							dj.byId("tenor_base_date").set("disabled", true);
							m.toggleRequired("tenor_base_date", false);
							m.toggleRequired(dojo.query("label[for=tenor_period_label]")[0].innerHTML = m.getLocalization("tenorPeriod"), false);	
						}
						else if (dj.byId("tenor_days") && dj.byId("tenor_days").get("value"))
						{
						//dj.byId("maturity_date").set("displayedValue", "");
						m.toggleRequired("maturity_date", false);
					    dj.byId("maturity_date").set("disabled", true);
						}
						else
						{
							dj.byId("tenor_days").set("disabled", false);
							dj.byId("tenor_period").set("disabled", false);
							dj.byId("tenor_from_after").set("disabled", false);
							dj.byId("tenor_days_type").set("disabled", false);
							m.toggleRequired("tenor_days_type", true);
							dj.byId("tenor_type_details").set("disabled", false);
							dj.byId("tenor_base_date").set("disabled", false);
							m.toggleAllTenorFields();
						}
					}
					else {
						tenorType01.set("disabled", false);
						tenorType02.set("disabled", false);
						/* in case of show.DA.tenor.description.text.area enabled
						tenorType03 will not be present. for payment type - other, we don't have to disable it*/ 
						if(dj.byId("tenor_type_3")) {
						tenorType03.set("disabled", false);
						}
						tenorDesc.set("disabled", false);
						m.toggleRequired("tenor_desc", true);
						if(tenorType02.get("checked")||(tenorType03 && tenorType03.get("checked")))
						{
							tenorTypeDetails.set("disabled", false);
							m.toggleAllTenorFields();	
						}
						else
						{
							tenorDays.set("disabled", true);
							tenorPeriod.set("disabled", true);
							tenorFromAfter.set("disabled", true);
							tenorDaysType.set("disabled", true);
							tenorTypeDetails.set("disabled", true);
							tenorBaseDate.set("disabled", true);
							tenorMaturityDate.set("disabled", true);
							m.toggleRequired("maturity_date", false);
							m.toggleRequired("tenor_days", false);
							m.toggleRequired("tenor_period", false);
							m.toggleRequired("tenor_from_after", false);
						}
					}
					var termDaysType = tenorDaysType ?
							tenorDaysType.get("value") : "";
					if (termDaysType === "O") {
						tenorTypeDetails.set("disabled", false);
						m.toggleRequired("tenor_type_details", true);
					}
					else{
						tenorTypeDetails.set("disabled", true);

					}
			}
			else if(tenorType01 || tenorType02 || tenorType03 || tenorDays || tenorDesc || tenorPeriod || tenorFromAfter || tenorDaysType || tenorTypeDetails || tenorBaseDate || tenorMaturityDate)
			{
				tenorType01.set("disabled", true);
				tenorType02.set("disabled", true);
				if(dj.byId("tenor_type_3")) {
					tenorType03.set("disabled", true);
					}
				tenorSight.set("disabled", true);
				tenorSightDetails.set("disabled", true);
				tenorDays.set("disabled", true);
				tenorDesc.set("disabled", true);
				tenorPeriod.set("disabled", true);
				tenorFromAfter.set("disabled", true);
				tenorDaysType.set("disabled", true);
				tenorTypeDetails.set("disabled", true);
				tenorBaseDate.set("disabled", true);
				tenorMaturityDate.set("disabled", true);	
			}
			if (dj.byId("latest_answer_date")){
				m.toggleProdStatCodeFields();
			}
			validateSightTenor();
			m.getSwiftBankDetails(true, "collecting_bank_iso_code", null, null, "collecting_bank_", false, false, true);
			m.getSwiftBankDetails(true, "remitting_bank_iso_code", null, null, "remitting_bank_", false, false, true);
			var prodStatCode = dj.byId("prod_stat_code"),liabAmt = dj.byId("ic_liab_amt") ;
			//maturity date mandatory
			if(prodStatCode.get("value") === "05" || prodStatCode.get("value") === "13" || prodStatCode.get("value") === "15"|| prodStatCode.get("value") === "14" || prodStatCode.get("value") === "04"){
				m.toggleRequired("maturity_date", true);
			}
			if(liabAmt && prodStatCode && (prodStatCode.get('value') === '01' || prodStatCode.get('value') === '10' || prodStatCode.get('value') === '06'))
				{
					liabAmt.set("readOnly", true);
					liabAmt.set("disabled", true);

				}
			else if(liabAmt)
				{
					liabAmt.set("readOnly", false);
					liabAmt.set("disabled", false);
				}
			m.populateGridOnLoad("ic");
			if(dj.byId("documents_details_total_send")){
				dj.byId("documents_details_total_send").set("readOnly", true);
			}
			if (dj.byId("tnx_type_code") && (dj.byId("tnx_type_code").get("value") === '15' || (dj.byId("tnx_type_code").get("value") === '13')) && (m._config.enable_to_edit_customer_details_bank_side == "false"))
			{
				dojo.style('transactionDetails', "display", "none");
			} else
			{
				if (m._config.enable_to_edit_customer_details_bank_side == "false" && dojo.byId("release_dttm_view_row"))
				{
					dojo.style('transactionDetails', "display", "none");
				}
			}
			if(dj.byId("inco_term_year"))
			{
				m.getIncoYear();
				 dijit.byId("inco_term_year").set("value",dj.byId("org_term_year").get("value"));
			}
			if(dj.byId("inco_term"))
			{
				if(dj.byId("inco_term_year") && dj.byId("inco_term_year").get("value")!="")
				{
					m.getIncoTerm();
				}
				 dijit.byId("inco_term").set("value",dj.byId("org_inco_term").get("value"));
			}
			var incoTerm = dj.byId("inco_term") ? dj.byId("inco_term").get("value") : "";
			if(incoTerm) {
				m.toggleFields(incoTerm, null, ["inco_place"], false, true);
			}
			else{
				m.toggleFields(incoTerm, null, ["inco_place"], false, false);
			}
			if(dj.byId("tenor_days").get("value"))
			{
			 	dj.byId("maturity_date").set("disabled", true);
			 	m.toggleRequired("maturity_date", false);
			 	if(dojo.query("label[for=maturity_date]")[0].innerHTML.indexOf("*")=== -1){
					dojo.query("label[for=maturity_date]")[0].innerHTML = "<span class='required-field-symbol'></span>"+dojo.query("label[for=maturity_date]")[0].innerHTML;
				}
			 	if(dojo.query("label[for=tenor_period_label]")[0].innerHTML.indexOf("*")=== -1){
					dojo.query("label[for=tenor_period_label]")[0].innerHTML = "<span class='required-field-symbol'>*</span>"+dojo.query("label[for=tenor_period_label]")[0].innerHTML;
				}
			 	m.toggleRequired("tenor_days", true);
			 	m.toggleRequired("tenor_days_type", true);
			}
			if(dj.byId("maturity_date").get("value") && !dj.byId("tenor_days").get("value"))
			{
				dj.byId("maturity_date").onBlur();
			}
			m.copyMaturityDatetoReporting();
			onMultiPaymentChange();
			if(dj.byId("term_code") && dj.byId("term_code").get("value")){
				m._config.paymentType = dj.byId("term_code").get("value");
			}
			m.disableMultipleFieldsCheckIfReporting();
			handleReportingMaturityDate();
		}, 
		
		beforeSubmitValidations : function() {
			if(m._config.snaEnabled){
	            if(dj.byId("drawee_address_line_1")){
	            	dj.byId("drawee_address_line_1").setValue("");
	            }
	            if(dj.byId("drawee_address_line_2")){
	            	dj.byId("drawee_address_line_2").setValue("");
	            }
	            if(dj.byId("drawee_dom")) {
	            	dj.byId("drawee_dom").setValue("");
	            }
	            if(dj.byId("drawee_address_line_4")){
	            	dj.byId("drawee_address_line_4").setValue("");
	            }
	            
	            if(dj.byId("drawer_address_line_1")){
	            	dj.byId("drawer_address_line_1").setValue("");
	            }
	            if(dj.byId("drawer_address_line_2")){
	            	dj.byId("drawer_address_line_2").setValue("");
	            }
	            if(dj.byId("drawer_dom")){
	            	dj.byId("drawer_dom").setValue("");
	            }
	            if(dj.byId("drawer_address_line_4")){
	            	dj.byId("drawer_address_line_4").setValue("");
	            }
            }
			//General validation: validate against Import collection amount which should be greater than zero
			if(dj.byId("ic_amt"))
			{
				if(!m.validateAmount((dj.byId("ic_amt"))?dj.byId("ic_amt"):0))
				{
					m._config.onSubmitErrorMsg =  m.getLocalization("amountcannotzero");
					dj.byId("ic_amt").set("value", "");
					return false;
				}
			}
			
			if (dijit.byId("multi_payment") && dijit.byId("multi_payment").checked) {
			    var icAmtField = dj.byId("ic_amt");
			    var totalAmtField = dj.byId("multipayment_total_amount");
			
			    if (icAmtField && totalAmtField) {
			        if (!m.validateAmount((dj.byId("ic_amt")) ? dj.byId("ic_amt") : 0) || 
			            !m.validateAmount((dj.byId("multipayment_total_amount")) ? dj.byId("multipayment_total_amount") : 0) || 
			            icAmtField.get("value") !== totalAmtField.get("value")) {
			            m._config.onSubmitErrorMsg = m.getLocalization("multiPaymentTotalAmtError");
			            icAmtField.set("value", "");
			            return false;
			        }
			    }
			}
			
			if(dj.byId("tnx_amt") && (dj.byId("tnx_type_code") && 
					dj.byId("tnx_type_code").getValue()!="03" &&
					dj.byId("tnx_type_code").getValue()!="14" &&
					!(dj.byId("tnx_type_code").getValue()=="15" &&
					 (dj.byId("prod_stat_code").get('value')=="03" ||
					  dj.byId("prod_stat_code").get('value')=="06" ||
					  dj.byId("prod_stat_code").get('value')=="08" ||
					  dj.byId("prod_stat_code").get('value')=="81"))))
			{
				if(!m.validateAmount((dj.byId("tnx_amt"))?dj.byId("tnx_amt"):0))
				{
					m._config.onSubmitErrorMsg =  m.getLocalization("amountcannotzero");
					dj.byId("tnx_amt").set("value", "");
					return false;
				}
			}
			if(dj.byId("ic_amt") && dj.byId("ic_liab_amt") && (dj.byId("ic_amt").get("value") < dj.byId("ic_liab_amt").get("value")))
			{
				m._config.onSubmitErrorMsg = m.getLocalization("ICLiabilityAmountCanNotBeGreaterThanICTotalAmount");
				dj.byId("ic_liab_amt").set("value", "");
				console.debug("Invalid Outstanding Amount.");
				return false;
			}
			if(dj.byId("ic_amt") && dj.byId("ic_outstanding_amt") && (dj.byId("ic_amt").get("value") < dj.byId("ic_outstanding_amt").get("value")))
			{
				m._config.onSubmitErrorMsg = m.getLocalization("ICLiabilityAmountCanNotBeGreaterThanICTotalAmount");
				dj.byId("ic_outstanding_amt").set("value", "");
				console.debug("Invalid Outstanding Amount.");
				return false;
			}
			//Validate the length of bank name and all the address fields length not to exceed 1024
			if(!(m.validateLength(["drawer","drawee","remitting_bank","collecting_bank"])))
    		{
    			return false;
    		}
			if(!validateDocumentMandatory())
			{
				m._config.onSubmitErrorMsg = m.getLocalization("documentattachedMustError");
				return false;
			}

			return (m.validateLSAmtSumAgainstTnxAmt("ic"));
		}

	});

})(dojo, dijit, misys);//Including the client specific implementation
       dojo.require('misys.client.binding.bank.report_ic_client');

}
