<?xml version="1.0" encoding="UTF-8"?>
<!--
##########################################################
XSLT templates that are common to all system pages (profile,user, bank, company etc).

Copyright (c) 2000-2008 Misys (http://www.misys.com),
All Rights Reserved. 

version:   1.0
date:      12/03/08
author:    Cormac Flynn
email:     cormac.flynn@misys.com
##########################################################
-->
<xsl:stylesheet 
    version="1.0" 
    xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
    xmlns:localization="xalan://com.misys.portal.common.localization.Localization"
    xmlns:security="xalan://com.misys.portal.security.GTPSecurity"
    xmlns:securityCheck="xalan://com.misys.portal.common.security.GTPSecurityCheck"
    xmlns:defaultresource="xalan://com.misys.portal.common.resources.DefaultResourceProvider"
    xmlns:utils="xalan://com.misys.portal.common.tools.Utils"
    exclude-result-prefixes="localization security securityCheck utils">
    
   
 <xsl:strip-space elements="*"/>

 <!-- Empty global params -->
 <xsl:param name="lowercase-product-code"/>
 <xsl:param name="realform-action"/>
 <xsl:param name="product-code"/>
 <xsl:param name="rundata"/>
 <xsl:param name="mode"/>
 <xsl:param name="hideMasterViewLink" />
 <xsl:param name="dojo-mode"><xsl:value-of select="securityCheck:getDojoMode()" /></xsl:param>
 <xsl:param name="companyCaseSensitive">false</xsl:param>
 <xsl:param name="redirect"/>
 <xsl:param name="queryString"/>
 <xsl:param name="nextscreen"/>
 <xsl:param name="isCounterparty">false</xsl:param>
 
<xsl:template name="main-details">
	<xsl:param name="addressMandatory">Y</xsl:param>
	<xsl:param name="addressFieldExtended">false</xsl:param>
  <xsl:call-template name="fieldset-wrapper">
   <xsl:with-param name="legend">XSL_HEADER_MAIN_DETAILS</xsl:with-param>
   <xsl:with-param name="button-type">
   		<xsl:if test="$hideMasterViewLink!='true'">mc-master-details</xsl:if>
   </xsl:with-param>
   <xsl:with-param name="override-displaymode">edit</xsl:with-param>
   <xsl:with-param name="content">
   
		<!-- Abbreviated Name --> 
		<xsl:choose>
		<xsl:when test="company_id[.='']">
	    	<xsl:call-template name="input-field">
	     		<xsl:with-param name="label">XSL_JURISDICTION_ABREVIATED_NAME</xsl:with-param>
	      		<xsl:with-param name="name">abbv_name</xsl:with-param>
	      		<xsl:with-param name="regular-expression"><xsl:value-of select="defaultresource:getResource('COMPANYNAME_VALIDATION_REGEX')"/></xsl:with-param>
	      		<!-- "required" indicates that this attribute is a mandatory one -->
	      		<xsl:with-param name="required">Y</xsl:with-param>
	      		<xsl:with-param name="uppercase">
		      		<xsl:choose>
						<xsl:when test="$companyCaseSensitive = 'true'">N</xsl:when>
						<xsl:otherwise>Y</xsl:otherwise>
					</xsl:choose>
	      		</xsl:with-param>
	     	</xsl:call-template>
	    </xsl:when>
	    <xsl:otherwise>
    	   <xsl:call-template name="input-field">
			    <xsl:with-param name="label">XSL_JURISDICTION_ABREVIATED_NAME</xsl:with-param>
			    <xsl:with-param name="id">abbv_name_view</xsl:with-param>
	      		<xsl:with-param name="value" select="abbv_name" />
			    <xsl:with-param name="override-displaymode">view</xsl:with-param>
		   </xsl:call-template>	    	
	    	<xsl:call-template name="hidden-field">
	    		<xsl:with-param name="name">abbv_name</xsl:with-param>
	    	</xsl:call-template>
	    </xsl:otherwise>
		</xsl:choose>
     <xsl:if test="$displaymode = 'edit'">
				<button dojoType="dijit.form.Button" type="button" id="fetchCustomerInformation">
					<xsl:value-of select="localization:getGTPString($language, 'HNB_XSL_FETCH_CUSTOMER_INFORMATION')"/>
				</button>
				</xsl:if>
 		<!-- Name -->    
	   	<xsl:call-template name="input-field">
     		<xsl:with-param name="label">XSL_JURISDICTION_NAME_COMPANY_MC</xsl:with-param>
      		<xsl:with-param name="name">name</xsl:with-param>
      		<xsl:with-param name="maxsize"><xsl:value-of select="defaultresource:getResource('MAXIMUM_ALLOWED_COMP_NAME')"/></xsl:with-param>
      		<xsl:with-param name="required">Y</xsl:with-param>
     	</xsl:call-template>
     	
     	<xsl:call-template name="counterparty-details"/>
     	<!-- Swift Address / Postal f Tabs -->
     	<xsl:call-template name="address-details">
     		<xsl:with-param name="addressMandatory"><xsl:value-of select="$addressMandatory"/></xsl:with-param>
     		<xsl:with-param name="addressFieldExtended"><xsl:value-of select="$addressFieldExtended"/></xsl:with-param>
     	</xsl:call-template>
    
	    <!-- Contract Reference -->
    	<xsl:choose>
    		<!-- if bank -->
    		<xsl:when test="type[.='01']">
    			<xsl:call-template name="input-field">
		      		<xsl:with-param name="label">XSL_JURISDICTION_ADDITIONAL_REFERENCE</xsl:with-param>
		      		<xsl:with-param name="name">reference</xsl:with-param>
		      		<xsl:with-param name="size">34</xsl:with-param>
		      		<xsl:with-param name="maxsize">34</xsl:with-param>
     			</xsl:call-template>
     		</xsl:when>
     		<xsl:otherwise>
     			<xsl:call-template name="input-field">
		      		<xsl:with-param name="label">XSL_JURISDICTION_CONTRACT_REFERENCE</xsl:with-param>
		      		<xsl:with-param name="name">reference</xsl:with-param>
		      		<xsl:with-param name="size">34</xsl:with-param>
		      		<xsl:with-param name="maxsize">34</xsl:with-param>
     			</xsl:call-template>
     		</xsl:otherwise>
    	</xsl:choose>
    	<!-- SGI -->
    	<xsl:if test="defaultresource:getResource('DISPLAY_SGI') = 'true'">
    		<xsl:call-template name="input-field">
	      		<xsl:with-param name="label">XSL_JURISDICTION_SGI</xsl:with-param>
	      		<xsl:with-param name="name">sgi</xsl:with-param>
	      		<xsl:with-param name="size">34</xsl:with-param>
	      		<xsl:with-param name="maxsize">34</xsl:with-param>
   			</xsl:call-template>
    	</xsl:if>
    	<!-- BBAN -->
    	<xsl:if test="defaultresource:getResource('DISPLAY_BBAN') = 'true'">
    		<xsl:call-template name="input-field">
	      		<xsl:with-param name="label">XSL_JURISDICTION_BBAN</xsl:with-param>
	      		<xsl:with-param name="name">bban</xsl:with-param>
	      		<xsl:with-param name="size">34</xsl:with-param>
	      		<xsl:with-param name="maxsize">34</xsl:with-param>
   			</xsl:call-template>
    	</xsl:if>

<!-- Treasury Branch Reference -->
		<xsl:if test="type[.='01' or .='02']">
		<xsl:choose>
			<xsl:when test="$displaymode='edit'">
				<xsl:if test="count(treasury_branch_references/branch_reference)>0">
					<xsl:call-template name="select-field">
				      <xsl:with-param name="label">XSL_TREASURY_BRANCH_REFERENCE</xsl:with-param>
				      <xsl:with-param name="name">treasury_branch_reference</xsl:with-param>
				      <xsl:with-param name="value"><xsl:value-of select="treasury_branch_reference"/></xsl:with-param>
				      <xsl:with-param name="options">
				      <xsl:call-template name="treasury_branch_reference_options"/>
				      </xsl:with-param>
				    </xsl:call-template>
			    </xsl:if>	
			</xsl:when>
			<xsl:otherwise>
			<xsl:variable name="treasury_branch_reference"><xsl:value-of select="treasury_branch_reference"></xsl:value-of></xsl:variable>
			  <xsl:variable name="productCode"><xsl:value-of select="product_code"/></xsl:variable>
			  <xsl:variable name="subProductCode"><xsl:value-of select="sub_product_code"/></xsl:variable>
			  <xsl:variable name="parameterId">C027</xsl:variable>
			  <xsl:if test="$treasury_branch_reference !=''">
			  <xsl:call-template name="input-field">
			      <xsl:with-param name="label">XSL_TREASURY_BRANCH_REFERENCE</xsl:with-param>
			      <xsl:with-param name="name">treasury_branch_reference</xsl:with-param>
			      <xsl:with-param name="value">
		      		<xsl:value-of select="treasury_branch_reference"/> - <xsl:value-of select="localization:getCodeData($language,'*',$productCode,$parameterId,$treasury_branch_reference)"/>
				  </xsl:with-param>
		 	  </xsl:call-template>
		 	  </xsl:if>
			</xsl:otherwise>
		</xsl:choose>
	 </xsl:if>
	 
	<!-- Liquidity Financial Institution -->
	<xsl:if test="defaultresource:getResource('LIQUIDITY_BACK_OFFICE_KTP') = 'false' and type[.='01' or .='02']">
	<xsl:choose>
		<xsl:when test="$displaymode='edit'">
			<xsl:if test="count(liquidity_branch_reference/fi_reference)>=0">
				<xsl:call-template name="select-field">
					<xsl:with-param name="label">XSL_LIQUIDITY_FINANCIAL_INSTITUTION</xsl:with-param>
					<xsl:with-param name="name">liquidity_branch_reference</xsl:with-param>
					<xsl:with-param name="value"><xsl:value-of select="liquidity_branch_reference"/></xsl:with-param>
					<xsl:with-param name="options">
						<xsl:call-template name="liquidity_branch_reference_options"/>
					</xsl:with-param>
				</xsl:call-template>
	           <script>  
			    	dojo.ready(function(){
			    		misys._config = misys._config || {};
			    		dojo.mixin(misys._config, {
		    				liquidityBranchReferences : [
		    				<xsl:if test="count(liquidity_branch_reference/fi_reference)>0">
								<xsl:for-each select="liquidity_branch_reference/fi_reference">
								{ 
									fi_code: "<xsl:value-of select="fi_code"/>",
									in_use: "<xsl:value-of select="in_use"/>"
								},
								</xsl:for-each>
							</xsl:if>
							]		
			    		});
					});
				</script>
			</xsl:if>
		</xsl:when>
		<xsl:otherwise>
		<xsl:variable name="liquidity_branch_reference"><xsl:value-of select="liquidity_branch_reference"/></xsl:variable>
		  <xsl:if test="$liquidity_branch_reference !=''">
			  <xsl:call-template name="input-field">
			      <xsl:with-param name="label">XSL_LIQUIDITY_FINANCIAL_INSTITUTION</xsl:with-param>
			      <xsl:with-param name="name">liquidity_branch_reference</xsl:with-param>
			      <xsl:with-param name="value">
		      		<xsl:value-of select="liquidity_branch_reference"/>-<xsl:value-of select="utils:retrieveParameter('P327', $liquidity_branch_reference)"/>
				  </xsl:with-param>
		 	  </xsl:call-template>
	 	  </xsl:if>
		</xsl:otherwise>
	</xsl:choose>
	
	</xsl:if>
	</xsl:with-param>
  </xsl:call-template>
 </xsl:template>
 
  

</xsl:stylesheet>
