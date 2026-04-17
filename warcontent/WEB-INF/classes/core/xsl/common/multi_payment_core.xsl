<?xml version="1.0" encoding="UTF-8"?>
<!--
##########################################################
Generic templates for attaching files, documents, charges etc. to transactions, followed
by specific implementations for each attachment type. 

Global variables referenced in these templates
 $main-form-name

Copyright (c) 2000-2008 Misys (http://www.misys.com),
All Rights Reserved. 

version:   1.0
date:      12/03/08
author:    Cormac Flynn
email:     cormac.flynn@misys.com
##########################################################
-->
<!DOCTYPE xsl:stylesheet [
  <!ENTITY nbsp "&#160;">
]>
<xsl:stylesheet 
    version="1.0" 
    xmlns:xsl="http://www.w3.org/1999/XSL/Transform" 
    xmlns:localization="xalan://com.misys.portal.common.localization.Localization"
    xmlns:xd="http://www.pnp-software.com/XSLTdoc"
    xmlns:utils="xalan://com.misys.portal.common.tools.Utils"
	xmlns:defaultresource="xalan://com.misys.portal.common.resources.DefaultResourceProvider"
    exclude-result-prefixes="localization utils defaultresource">

	<xsl:param name="section_po_line_items">Y</xsl:param>

   <xsl:template name="draft-status">
   <xsl:choose>
    <xsl:when test="$displaymode='edit'">
     <!-- <option value=""/> -->
     <xsl:call-template name="code-data-options">
	 	<xsl:with-param name="paramId">C104</xsl:with-param>
	 </xsl:call-template>
    </xsl:when>
    <xsl:otherwise>
    	<!-- <xsl:value-of select="localization:getDecode($language,  'C104', payment_details_status_send)"/> -->
    	<xsl:value-of select="localization:getCodeData($language, '*' , $product-code, '*','C104', payment_details_status_send)" />
    	
    </xsl:otherwise>
   </xsl:choose>
  </xsl:template>
  	<xsl:template name="payments-declaration">
		<!-- Dialog Start -->
		<xsl:call-template name="payment-dialog-declaration" /> 
		<!-- Dialog End -->
		<div id="payments-template" style="display:none">
			<div class="clear multigrid">
				<div dojoAttachPoint="noItemLabelNode" class="empty-list-notice">
					<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_MULITPAYMENT_NO_RECORD')" />
				</div>
				<div dojoAttachPoint="itemsNode">
					<div dojoAttachPoint="containerNode" />
				</div>
				<button type="button" dojoType="dijit.form.Button" dojoAttachEvent="onClick: addItem"
					dojoAttachPoint="addButtonNode">
					<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_MULITPAYMENT_ADD_PAYMENT')" />
				</button>
			</div>
		</div>
	</xsl:template>
	<xd:doc>
		<xd:short>Build line items</xd:short>
		<xd:detail>
		Prepared the header for adding,and editing or viewing line items also provides header of the line item list.It also adds the attributes that will be put in Line item results set.
 		</xd:detail>
		<xd:param name="name">Name of the Field for form subbmission</xd:param>
	</xd:doc>
	<xsl:template name="build-payments-dojo-items"> <!-- To copy for IC analyze -->
		<xsl:param name="items" />
		<xsl:param name="override-displaymode" select="$displaymode"/> <!-- displaymode can be overriden to show field values in an edit form -->
		<xsl:variable name="productCode"><xsl:value-of select="product_code"/></xsl:variable>
		<div dojoType="misys.openaccount.widget.MultiPayments" dialogId="payment-dialog-template" id="line-items">
			<xsl:attribute name="overrideDisplaymode"><xsl:value-of select="$override-displaymode"/></xsl:attribute>
			<xsl:attribute name="dialogAddItemTitle"><xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_MULITPAYMENT_ADD_PAYMENT_DETAILS')" /></xsl:attribute>
			<xsl:attribute name="dialogUpdateItemTitle"><xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_MULITPAYMENT_ADD_PAYMENT_DETAILS')" /></xsl:attribute>
			<xsl:attribute name="dialogViewItemTitle"><xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_MULITPAYMENT_ADD_PAYMENT_DETAILS')" /></xsl:attribute>
			<xsl:attribute name="headers">
			<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_MULITPAYMENT_TABLE_PAYMENT_REFERENCE')" />,
			<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_MULITPAYMENT_TABLE_DRAFT_AGAINST')" />,
			<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_MULITPAYMENT_TABLE_CURRENCY')" />,
			<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_MULITPAYMENT_TABLE_DRAFT_AMOUNT')" />,
			<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_MULITPAYMENT_TABLE_TENOR')" />,
			<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_MULITPAYMENT_TABLE_BASE_DATE')" />,
			<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_MULITPAYMENT_TABLE_MATURITY_DATE')" />,
			<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_MULITPAYMENT_TABLE_DRAFT_TEXT')" />,
			<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_MULITPAYMENT_TABLE_STATUS')" />
			</xsl:attribute>
			<xsl:for-each select="$items">
				<xsl:variable name="paymentTenor" select="." />
				<div dojoType="misys.openaccount.widget.MultiPayment">
					<xsl:attribute name="payment_tenor_id">
			   	    	<xsl:value-of select="$paymentTenor/payment_tenor_id"/>
					</xsl:attribute>
					<xsl:attribute name="tenor_id">
					    <xsl:value-of select="$paymentTenor/tenor_id"/>
					</xsl:attribute>
					<xsl:attribute name="payment_cur_code">
					    <xsl:value-of select="$paymentTenor/payment_cur_code"/>
					</xsl:attribute>
					<xsl:attribute name="payment_amt">
					    <xsl:value-of select="$paymentTenor/payment_amt"/>
					</xsl:attribute>
					<xsl:attribute name="draft_text">
					    <xsl:value-of select="$paymentTenor/draft_text"/>
					</xsl:attribute>
					<xsl:attribute name="tenor_days">
					    <xsl:value-of select="$paymentTenor/tenor_days"/>
					</xsl:attribute>
					<xsl:attribute name="tenor_period">
					    <xsl:value-of select="$paymentTenor/tenor_period"/>
					</xsl:attribute>
					<xsl:attribute name="tenor_from_after">
					    <xsl:value-of select="$paymentTenor/tenor_from_after"/>
					</xsl:attribute>
					<xsl:attribute name="tenor_days_type">
					    <xsl:value-of select="$paymentTenor/tenor_days_type"/>
					</xsl:attribute>
					<xsl:attribute name="tenor_type">
					    <xsl:value-of select="$paymentTenor/tenor_type"/>
					</xsl:attribute>
					<xsl:attribute name="draft_against">
						<xsl:if test="$paymentTenor/tenor_type != ''">
						<xsl:value-of select="localization:getDecode($language, 'C095', $paymentTenor/tenor_type)" />
						</xsl:if>
					</xsl:attribute>
					<xsl:attribute name="tenor_type_details">
					    <xsl:value-of select="$paymentTenor/tenor_type_details"/>
					</xsl:attribute>
					<xsl:attribute name="tenor_days_type_sight">
					    <xsl:value-of select="$paymentTenor/tenor_days_type_sight"/>
					</xsl:attribute>
					<xsl:attribute name="tenor">
						 <xsl:choose>
						      <xsl:when test="$paymentTenor/tenor_type[.='01']">
						           <xsl:choose>
						      			<xsl:when test="$paymentTenor/tenor_days_type_sight[.='O']">
						      			    <xsl:value-of select="$paymentTenor/tenor_type_details_sight"/>
						       			</xsl:when>
						      			<xsl:otherwise>
						                     <xsl:value-of select="localization:getCodeData($language, '*' , $product-code, '*','C068', $paymentTenor/tenor_days_type_sight)" />
						      			</xsl:otherwise>
						    		</xsl:choose>
						      </xsl:when>
						      <xsl:otherwise>
									<xsl:choose>
									  <xsl:when test="$paymentTenor/tenor_days_type[.='O']">
									    <xsl:value-of select="concat($paymentTenor/tenor_days, ' ', localization:getCodeData($language, '*' , $product-code, '*','C067', $paymentTenor/tenor_period),  ' ',
									     localization:getCodeData($language, '*' , $product-code, '*','C052', $paymentTenor/tenor_from_after), ' ', $paymentTenor/tenor_type_details)"/>
									  </xsl:when>
									  <xsl:otherwise>
									    <xsl:value-of select="concat($paymentTenor/tenor_days, ' ', localization:getCodeData($language, '*' , $product-code, '*','C067', $paymentTenor/tenor_period), ' ',
									     localization:getCodeData($language, '*' , $product-code, '*','C052', $paymentTenor/tenor_from_after), ' ',
									      localization:getCodeData($language, '*' , $product-code, '*','C053', $paymentTenor/tenor_days_type))"/>
									  </xsl:otherwise>
									</xsl:choose>
						      </xsl:otherwise>
						    </xsl:choose>	
					</xsl:attribute>
					<xsl:attribute name="tenor_type_details_sight">
					    <xsl:value-of select="$paymentTenor/tenor_type_details_sight"/>
					</xsl:attribute>
					<xsl:attribute name="maturity_date">
					    <xsl:value-of select="$paymentTenor/maturity_date"/>
					</xsl:attribute>
					<xsl:attribute name="tenor_base_date">
					    <xsl:value-of select="$paymentTenor/tenor_base_date"/>
					</xsl:attribute>
					<xsl:attribute name="status">
					    <xsl:value-of select="$paymentTenor/status"/>
					</xsl:attribute>
					<xsl:attribute name="status_label">
						<xsl:if test="$paymentTenor/status != ''">
							<xsl:value-of select="localization:getCodeData($language, '*' , $product-code, '*','C104', $paymentTenor/status)" />
						</xsl:if>
					</xsl:attribute>
					<xsl:attribute name="amend_status">
					    <xsl:value-of select="$paymentTenor/amend_status"/>
					</xsl:attribute>
					<xsl:attribute name="tnx_id">
					    <xsl:value-of select="$paymentTenor/tnx_id"/>
					</xsl:attribute>
					<xsl:attribute name="brch_code">
					    <xsl:value-of select="$paymentTenor/brch_code"/>
					</xsl:attribute>
					<xsl:attribute name="company_id">
					    <xsl:value-of select="$paymentTenor/company_id"/>
					</xsl:attribute>
					<xsl:attribute name="ref_id">
					    <xsl:value-of select="$paymentTenor/ref_id"/>
					</xsl:attribute>
				</div>
			</xsl:for-each>
		</div>

	</xsl:template>
	<xsl:template name="multipayment-grid-details">
		<xsl:call-template name="fieldset-wrapper">
			<xsl:with-param name="content">       
				<xsl:call-template name="fieldset-wrapper">
					<xsl:with-param name="legend-type">indented-header</xsl:with-param>
					<xsl:with-param name="content">
						<xsl:call-template name="build-payments-dojo-items"><!-- To copy for IC analyze -->
							<xsl:with-param name="items" select="payment_tenors/payment_tenor" /> 
						</xsl:call-template>
					<div id="total-amount">
							<xsl:if test="$displaymode = 'edit'">
								<xsl:call-template name="currency-field">
									<xsl:with-param name="label">XSL_GENERALDETAILS_MULITPAYMENT_TOTAL_AMOUNT</xsl:with-param>
									 <xsl:with-param name="product-code">total</xsl:with-param>
									<xsl:with-param name="override-currency-name">fake_total_cur_code</xsl:with-param>
									<xsl:with-param name="override-amt-name">multipayment_total_amount</xsl:with-param>
									<xsl:with-param name="currency-readonly">Y</xsl:with-param>
									<xsl:with-param name="amt-readonly">Y</xsl:with-param>
									<xsl:with-param name="show-button">N</xsl:with-param>
								</xsl:call-template>
								</xsl:if>
								<xsl:if test="$displaymode = 'view'">
								<xsl:call-template name="currency-field">
									<xsl:with-param name="label">XSL_GENERALDETAILS_MULITPAYMENT_TOTAL_AMOUNT</xsl:with-param>
									<xsl:with-param name="override-currency-name">total_cur_code</xsl:with-param>
									<xsl:with-param name="override-amt-name">total_amt</xsl:with-param>
									<xsl:with-param name="currency-readonly">Y</xsl:with-param>
									<xsl:with-param name="amt-readonly">Y</xsl:with-param>
									<xsl:with-param name="show-button">N</xsl:with-param>
								</xsl:call-template>
								</xsl:if>
						</div>
						<!-- This div is required to force the content to appear -->
						<div style="height:1px">&nbsp;</div>						
					</xsl:with-param>
				</xsl:call-template>
			<!-- </xsl:if> -->
		</xsl:with-param>
	</xsl:call-template>
</xsl:template>
		<!-- ********** -->
	<!-- Line Items -->
	<!-- ********** -->
	<!-- Template for the declaration of line items -->
	 <xd:doc>
		<xd:short>Displayes the line item dialog field</xd:short>
		<xd:detail>
 		Line item form is displayed containing Product which include product identifiers and amount etc.Calls different template for displaying different section such as 'build-product-identifiers-dojo-items' ,'quantity-unit-measure-codes' etc
		</xd:detail>
	</xd:doc> 
	<xsl:template name="payment-dialog-declaration">
		<div id="payment-dialog-template" style="display:none" class="widgetContainer">
			<xsl:attribute name="title">Confirmation</xsl:attribute>

				<div id="payment-dialog-template-content">
					<div>
						<!-- Draft Against -->
						 <xsl:variable name="radio-value" select="payment_details_tenor_type_send"/>
					     <xsl:call-template name="multioption-inline-wrapper">
						      <xsl:with-param name="group-label">XSL_DRAFT_AGAINST</xsl:with-param>
						      <xsl:with-param name="content">
							        <xsl:call-template name="multichoice-field">
					   			      <xsl:with-param name="group-label">XSL_DRAFT_AGAINST</xsl:with-param>
									  <xsl:with-param name="label">XSL_PAYMENTDETAILS_TENOR_SIGHT</xsl:with-param>
								      <xsl:with-param name="name">payment_details_tenor_type_send</xsl:with-param>
								      <xsl:with-param name="id">payment_details_tenor_type_1</xsl:with-param>
								      <xsl:with-param name="value">01</xsl:with-param>
								      <xsl:with-param name="checked"><xsl:if test="$radio-value = '01'">Y</xsl:if></xsl:with-param>
								      <xsl:with-param name="type">radiobutton</xsl:with-param>
								      <xsl:with-param name="inline">Y</xsl:with-param>
								      <xsl:with-param name="disabled">N</xsl:with-param>
								     </xsl:call-template>
								     <xsl:call-template name="multichoice-field">
					   			      <xsl:with-param name="group-label">XSL_DRAFT_AGAINST</xsl:with-param>
									  <xsl:with-param name="label">XSL_GENERALDETAILS_TENOR_ACEP</xsl:with-param>
								      <xsl:with-param name="name">payment_details_tenor_type_send</xsl:with-param>
								      <xsl:with-param name="id">payment_details_tenor_type_2</xsl:with-param>
								      <xsl:with-param name="value">02</xsl:with-param>
								      <xsl:with-param name="checked"><xsl:if test="$radio-value = '02'">Y</xsl:if></xsl:with-param>
								      <xsl:with-param name="type">radiobutton</xsl:with-param>
								      <xsl:with-param name="inline">Y</xsl:with-param>
								      <xsl:with-param name="disabled">N</xsl:with-param>
								     </xsl:call-template>
								     <xsl:if test="defaultresource:getResource('TENOR_DESCRIPTION_TEXT_AREA_ENABLED') = 'false'">
									     <xsl:call-template name="multichoice-field">
						   			      <xsl:with-param name="group-label">XSL_DRAFT_AGAINST</xsl:with-param>
										  <xsl:with-param name="label">XSL_GENERALDETAILS_TENOR_AVAL</xsl:with-param>
									      <xsl:with-param name="name">payment_details_tenor_type_send</xsl:with-param>
									      <xsl:with-param name="id">payment_details_tenor_type_3</xsl:with-param>
									      <xsl:with-param name="value">03</xsl:with-param>
									      <xsl:with-param name="checked"><xsl:if test="$radio-value = '03'">Y</xsl:if></xsl:with-param>
									      <xsl:with-param name="type">radiobutton</xsl:with-param>
									      <xsl:with-param name="inline">Y</xsl:with-param>
									      <xsl:with-param name="disabled">N</xsl:with-param>
									     </xsl:call-template>
								     </xsl:if>
						    	</xsl:with-param>
					    </xsl:call-template>		  	  	 
						<!-- ./Draft Against -->
						<!-- Payment Reference -->
						 <xsl:call-template name="input-field">
					        <xsl:with-param name="label">XSL_GENERALDETAILS_MULITPAYMENT_PAYMENT_REFERENCE</xsl:with-param>
					        <xsl:with-param name="id">payment_details_tenor_id_send</xsl:with-param>
					        <xsl:with-param name="size">34</xsl:with-param>
					        <xsl:with-param name="maxsize">34</xsl:with-param>
					       </xsl:call-template>
						<!--  Payment Reference -->
						<!--  Draft Text -->
						 <xsl:call-template name="input-field">
					        <xsl:with-param name="label">XSL_GENERALDETAILS_MULITPAYMENT_DRAFT_TEXT</xsl:with-param>
					        <xsl:with-param name="id">payment_details_draft_text_send</xsl:with-param>
					        <xsl:with-param name="size">35</xsl:with-param>
					        <xsl:with-param name="maxsize">35</xsl:with-param>
					       </xsl:call-template>
						<!-- ./Draft Text -->
						<!-- Draft Amount -->
							  <xsl:call-template name="row-wrapper">
						        <xsl:with-param name="label">XSL_GENERALDETAILS_MULITPAYMENT_DRAFT_AMOUNT</xsl:with-param>
						        <xsl:with-param name="id">payment_details_draft_amount</xsl:with-param>
						        <xsl:with-param name="required">Y</xsl:with-param>
						        <xsl:with-param name="content">
						          <div trim="true" uppercase="true" dojoType="dijit.form.ValidationTextBox" regExp="^[a-zA-Z]*$">
						          <xsl:attribute name="class">xx-small<xsl:text> </xsl:text></xsl:attribute>
						          <!-- Valud Shoudle be pass by caller method -->
								  <xsl:attribute name="name">payment_details_payment_cur_code_send</xsl:attribute>
				                  <xsl:attribute name="id">payment_details_payment_cur_code_send</xsl:attribute>
				                  <xsl:attribute name="disabled">true</xsl:attribute>
								  <xsl:attribute name="maxLength">3</xsl:attribute>
						         	<xsl:attribute name="value"><xsl:value-of select="ic_cur_code"/></xsl:attribute>
						         	<xsl:attribute name="displayedValue"><xsl:value-of select="ic_cur_code"/></xsl:attribute>
						          </div>
						         <div trim="true" dojoType="misys.form.CurrencyTextBox">
						         <xsl:attribute name="class">small<xsl:text></xsl:text></xsl:attribute>
								 <xsl:attribute name="name">payment_details_payment_amt_send</xsl:attribute>
								 <xsl:attribute name="id">payment_details_payment_amt_send</xsl:attribute>
									<xsl:attribute name="value"></xsl:attribute>					
						         	<xsl:attribute name="displayedValue"></xsl:attribute>
						         </div>
						        </xsl:with-param>
				       </xsl:call-template>
						<!-- ./Draft Amount -->
						<!-- Tenor Dropdown -->
						<xsl:call-template name="select-field">
				         <xsl:with-param name="label">XSL_GENERALDETAILS_MULITPAYMENT_TENOR</xsl:with-param>
				         <xsl:with-param name="id">payment_details_tenor_days_type_sight_send</xsl:with-param>
				         <xsl:with-param name="options">
						 <xsl:call-template name="tenor-days-types-options"/>
				         </xsl:with-param> 
				        </xsl:call-template>
				         <xsl:call-template name="input-field">
				         <!-- <xsl:with-param name="label">XSL_GENERALDETAILS_MULITPAYMENT_TENOR_DETAILS</xsl:with-param> -->
					        <xsl:with-param name="id">payment_details_tenor_type_details_sight_send</xsl:with-param>
					        <xsl:with-param name="size">222</xsl:with-param>
					        <xsl:with-param name="maxsize">222</xsl:with-param>
					     </xsl:call-template>
						<!-- Tenor Dropdown -->
						<!-- Maturity Date -->
						  <xsl:call-template name="input-field">
						    <xsl:with-param name="label">XSL_PAYMENTDETAILS_TENOR_MATURITY</xsl:with-param>
						    <xsl:with-param name="name">payment_details_maturity_date_send</xsl:with-param>
						    <xsl:with-param name="size">10</xsl:with-param>
						    <xsl:with-param name="maxsize">10</xsl:with-param>
						    <xsl:with-param name="fieldsize">small</xsl:with-param>
						    <xsl:with-param name="type">date</xsl:with-param>
						    <xsl:with-param name="readonly">N</xsl:with-param>
						   </xsl:call-template>
						<!-- ./ Maturity Date -->
						<!-- Tenor Period -->
						<xsl:call-template name="multioption-inline-wrapper">
					      <xsl:with-param name="group-label">XSL_GENERALDETAILS_MULITPAYMENT_TENOR_PERIOD</xsl:with-param>
					      <xsl:with-param name="group-id">payment_details_tenor_period_label</xsl:with-param>
					      <xsl:with-param name="show-required-prefix">N</xsl:with-param>
					      <xsl:with-param name="content">
					
					        <div class="x-small" maxLength="3" id="payment_details_tenor_days_send" name="payment_details_tenor_days_send" dojoType="dijit.form.NumberTextBox" trim="true" value="">
					         <!-- <xsl:attribute name="required">N</xsl:attribute> -->
					         <xsl:attribute name="constraints">{places:'0',min:0, max:999}</xsl:attribute>
					        </div>
					        <select autocomplete="true" dojoType="dijit.form.FilteringSelect" name="payment_details_tenor_period_send" id="payment_details_tenor_period_send" class="small">
						     <xsl:attribute name="required">N</xsl:attribute>
					         <option value="D">
					          <xsl:value-of select="localization:getGTPString($language, 'XSL_TENORDETAILS_TENOR_DAYS')"/>
					         </option>
					         <option value="W">
					          <xsl:value-of select="localization:getGTPString($language, 'XSL_TENORDETAILS_TENOR_WEEKS')"/>
					         </option>
					         <option value="M">
					          <xsl:value-of select="localization:getGTPString($language, 'XSL_TENORDETAILS_TENOR_MONTHS')"/>
					         </option>
					         <option value="Y">
					          <xsl:value-of select="localization:getGTPString($language, 'XSL_TENORDETAILS_TENOR_YEARS')"/>
					         </option>
					        </select>
					        <select autocomplete="true" dojoType="dijit.form.FilteringSelect" name="payment_details_tenor_from_after_send" id="payment_details_tenor_from_after_send" class="medium">
						     <xsl:call-template name="tenor-period-details-options"/>
					        </select><br/>
					        
					        </xsl:with-param>
					      </xsl:call-template>
						<!-- ./Tenor Period -->
						<!-- Tenor Start -->
						     <xsl:call-template name="select-field">
							   <xsl:with-param name="label">XSL_TENOR_START</xsl:with-param>
							   <xsl:with-param name="name">payment_details_tenor_days_type_send</xsl:with-param>
							   <xsl:with-param name="fieldsize">large</xsl:with-param>
							   <xsl:with-param name="options">
							   <xsl:call-template name="tenor-days-types-options"/>
							   </xsl:with-param>
					  		</xsl:call-template>
					  		<xsl:call-template name="input-field">
					  		<!-- <xsl:with-param name="label">XSL_GENERALDETAILS_MULITPAYMENT_TENOR_START_DETAILS</xsl:with-param> -->
						      <xsl:with-param name="name">payment_details_tenor_type_details_send</xsl:with-param>
						      <xsl:with-param name="size">222</xsl:with-param>
						      <xsl:with-param name="maxsize">222</xsl:with-param>
					  		</xsl:call-template>
						<!-- ./Tenor Start -->
						<xsl:call-template name="input-field">
						    <xsl:with-param name="label">XSL_BASE_DATE</xsl:with-param>
						    <xsl:with-param name="name">payment_details_tenor_base_date_send</xsl:with-param>
						    <xsl:with-param name="required">N</xsl:with-param>
						    <xsl:with-param name="size">10</xsl:with-param>
						    <xsl:with-param name="maxsize">10</xsl:with-param>
						    <xsl:with-param name="fieldsize">small</xsl:with-param>
						    <xsl:with-param name="type">date</xsl:with-param>
					   	</xsl:call-template>  
					  	<xsl:call-template name="hidden-field">
						  <xsl:with-param name="name">payment_details_tenor_grid</xsl:with-param>
						  <xsl:with-param name="value"></xsl:with-param>
						</xsl:call-template>
						<xsl:call-template name="hidden-field">
						  <xsl:with-param name="name">payment_details_draft_against_grid</xsl:with-param>
						  <xsl:with-param name="value"></xsl:with-param>
						</xsl:call-template>
						<xsl:call-template name="hidden-field">
						  <xsl:with-param name="name">payment_details_total_amount</xsl:with-param>
						  <xsl:with-param name="value"></xsl:with-param>
						</xsl:call-template>
						<xsl:call-template name="hidden-field">
						  <xsl:with-param name="name">payment_details_status_send_grid</xsl:with-param>
						  <xsl:with-param name="value"></xsl:with-param>
						</xsl:call-template>
							<xsl:call-template name="select-field">
							   <xsl:with-param name="label">XSL_GENERALDETAILS_MULITPAYMENT_DRAFT_STATUS</xsl:with-param>
							   <xsl:with-param name="name">payment_details_status_send</xsl:with-param>
							   <xsl:with-param name="fieldsize">large</xsl:with-param>
							   <xsl:with-param name="options">
							   <xsl:call-template name="draft-status"/>
							   </xsl:with-param>
					  		</xsl:call-template>
						<!-- ./Draft Status -->
						<xsl:call-template name="fieldset-wrapper">
							<xsl:with-param name="legend">XSL_HEADER_LINE_ITEMS_PRODUCT</xsl:with-param>
							<xsl:with-param name="parse-widgets">N</xsl:with-param>
							<xsl:with-param name="toc-item">N</xsl:with-param>
							<xsl:with-param name="content">
							</xsl:with-param>
						</xsl:call-template>

						<!-- Amount section -->
						<xsl:call-template name="fieldset-wrapper">
							<xsl:with-param name="legend">XSL_HEADER_AMOUNT_DETAILS</xsl:with-param>
							<xsl:with-param name="toc-item">N</xsl:with-param>
							<xsl:with-param name="content">															
							</xsl:with-param>
						</xsl:call-template>
						<div class="dijitDialogPaneActionBar">
								<xsl:call-template name="label-wrapper">
									<xsl:with-param name="content">
										<xsl:if test="$displaymode = 'edit'">
											<button dojoType="dijit.form.Button">
												<xsl:attribute name="onClick">dijit.byId('payment-dialog-template').gridMultipleItemsWidget.performValidation(); return false;</xsl:attribute>
												<xsl:value-of
													select="localization:getGTPString($language, 'XSL_ACTION_SAVE')" />
											</button>
										</xsl:if>										
										<button type="button" dojoType="dijit.form.Button">
											<xsl:attribute name="onmouseup">dijit.byId('payment-dialog-template').hide();</xsl:attribute>
											<xsl:value-of
												select="localization:getGTPString($language, 'XSL_SYSTEMFEATURES_CANCEL')" />
										</button>
									</xsl:with-param>
								</xsl:call-template>
						</div>
					</div>
				</div>
		</div>
	</xsl:template>	
  </xsl:stylesheet>