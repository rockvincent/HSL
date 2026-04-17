<?xml version="1.0"?>
<!DOCTYPE xsl:stylesheet [
	<!ENTITY nbsp "&#160;">
]>
<xsl:stylesheet
	version="1.0"
	xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
	xmlns:localization="xalan://com.misys.portal.common.localization.Localization"
	xmlns:securityCheck="xalan://com.misys.portal.common.security.GTPSecurityCheck"
	xmlns:security="xalan://com.misys.portal.security.GTPSecurity"
	xmlns:converttools="xalan://com.misys.portal.common.tools.ConvertTools"
	xmlns:business_codes="xalan://com.misys.portal.common.resources.BusinessCodesResourceProvider"
	xmlns:defaultresource="xalan://com.misys.portal.common.resources.DefaultResourceProvider"
	xmlns:utils="xalan://com.misys.portal.common.tools.Utils"
	exclude-result-prefixes="localization securityCheck security converttools business_codes defaultresource utils">

<!--
   Copyright (c) 2000-2004 NEOMAlogic (http://www.neomalogic.com),
   All Rights Reserved. 
-->

	<!-- Import custom columns -->
	<xsl:import href="report_addons.xsl"/>

	<!-- Global Imports -->
	<xsl:include href="../common/trade_common.xsl" />
	<xsl:include href="../common/e2ee_common.xsl" />

	<!-- Stylesheet parameters -->
	<xsl:param name="language"/>
	<xsl:param name="rundata"/>
	<xsl:param name="languages"/>
	<xsl:param name="all_banks_flag"/>
	<xsl:param name="isTemplate"/>
	<xsl:param name="isBankTemplate"/>
	<xsl:param name="nextscreen"/>
	<xsl:param name="availableProducts"/>
	<xsl:param name="reportId"/>
	<xsl:param name="templateMaintenance"/>
	<xsl:param name="main-form-name">fakeform0</xsl:param>
	<xsl:param name="displaymode">edit</xsl:param> <!-- set to edit for form, view to view data. -->
    <xsl:param name="collaborationmode">none</xsl:param> <!-- set to none, counterparty or bank, depending on whether we are in a collab summary screen  -->
	<xsl:param name="realform-action">
		<xsl:if test="security:isBank($rundata)">
			<xsl:value-of select="$contextPath"/><xsl:value-of select="$servletPath"/>/screen/BankSystemFeaturesScreen</xsl:if>
		<xsl:if test="security:isCustomer($rundata)">
			<xsl:value-of select="$contextPath"/><xsl:value-of select="$servletPath"/>/screen/CustomerSystemFeaturesScreen</xsl:if>
	</xsl:param>
	<xsl:param name="product-code"/> 
	<xsl:param name="mode"/> 
	<xsl:param name="operation">REPORT_SAVE</xsl:param>
	<xsl:param name="option">BANK_TEMPLATE</xsl:param>
	<xsl:param name="token"/>
	<xsl:variable name="swift2019Enabled" select="defaultresource:isSwift2019Enabled()"/>
	<xsl:variable name="swift2023Enabled" select="defaultresource:isSwift2023Enabled()"/>
    <xsl:variable name="structredAddressEnabled"><xsl:value-of select="defaultresource:getResource('ENABLE_STRUCTURED_ADDRESS')"></xsl:value-of></xsl:variable>
	
	<xsl:output method="html" version="4.01" indent="no" encoding="UTF-8" omit-xml-declaration="yes" />
	
	<xsl:key name="column" match="//listdef/column" use="@name"/>
               
	<xsl:template match="/">
		<xsl:apply-templates select="report"/>
	</xsl:template>

	
	<!-- ************************************************************************* -->
	<!--                          PRODUCTS - START                                 -->
	<!-- ************************************************************************* -->
	<xsl:template name="build-products-dojo-items">
		<xsl:param name="items"/>
		<xsl:param name="initialProcessing">true</xsl:param>
		
		<xsl:choose>
			<xsl:when test="$initialProcessing = 'true'">
				<div dojoType="misys.report.widget.Products" dialogId="product-dialog-template" gridId="products-grid" id="products">
					<xsl:attribute name="headers">
						<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_PRODUCTS')"/>
					</xsl:attribute>
					<xsl:attribute name="dialogAddItemTitle"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ADD_PRODUCT')"/></xsl:attribute>
					<xsl:attribute name="dialogUpdateItemTitle"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UPDATE_PRODUCT')"/></xsl:attribute>
					<xsl:call-template name="build-products-dojo-items">
						<xsl:with-param name="items" select="$items"/>
						<xsl:with-param name="initialProcessing">false</xsl:with-param>
					</xsl:call-template>
				</div>
			</xsl:when>
			<xsl:otherwise>
				<xsl:variable name="product"><xsl:value-of select="substring-before($items, ',')"/></xsl:variable>
				<xsl:if test="string-length($product) > 0">
					<div dojoType="misys.report.widget.Product">
						<xsl:attribute name="product"><xsl:value-of select="$product"/></xsl:attribute>
					</div>
					<xsl:variable name="products"><xsl:value-of select="substring-after($items, ',')"/></xsl:variable>
					<xsl:choose>
						<!-- Still a product to process -->
						<xsl:when test="string-length($products) > 0">
							<xsl:call-template name="build-products-dojo-items">
								<xsl:with-param name="items" select="$products"/>
								<xsl:with-param name="initialProcessing">false</xsl:with-param>
							</xsl:call-template>
						</xsl:when>
						<!-- Otherwise stop the process -->
						<xsl:otherwise/>
					</xsl:choose>
				</xsl:if>
			</xsl:otherwise>
		</xsl:choose>
		
	</xsl:template>

	<xsl:template name="single-product-codes">
	
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'LC')">
			<option value="LC"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LC')"/></option>
			<option value="LCTnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LC_TNX')"/></option>
			<option value="LCTemplate"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LC_TEMPLATE')"/></option>
		</xsl:if>
		
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'LS')">
			<option value="LS"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LS')"/></option>
			<option value="LSTnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LS_TNX')"/></option>
			<option value="LSTemplate"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LS_TEMPLATE')"/></option>
		</xsl:if>
		
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'RI')">
			<option value="RI"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_RI')"/></option>
			<option value="RITnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_RI_TNX')"/></option>
			<option value="RITemplate"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_RI_TEMPLATE')"/></option>
		</xsl:if>
		
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'SE')">
			<option value="SE"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SE')"/></option>
			<option value="SETnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SE_TNX')"/></option>
			<!-- <option value="SETemplate"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SE_TEMPLATE')"/></option>-->
		</xsl:if>
		
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'LI')">
			<option value="LI"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LI')"/></option>
			<option value="LITnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LI_TNX')"/></option>
		</xsl:if>
		
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'EL')">
			<option value="EL"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EL')"/></option>
			<option value="ELTnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EL_TNX')"/></option>
		</xsl:if>
		
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'SI')">
			<option value="SI"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SI')"/></option>
			<option value="SITnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SI_TNX')"/></option>
		</xsl:if>
		
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'SR')">
			<option value="SR"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SR')"/></option>
			<option value="SRTnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SR_TNX')"/></option>
		</xsl:if>
				
		<xsl:choose>	
		<xsl:when test="$swift2019Enabled">
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'BG')">
				<option value="BG"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IU')"/></option>
				<option value="BGTnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IU_TNX')"/></option>
				<option value="BGTemplate"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IU_TEMPLATE')"/></option>
			</xsl:if>
		</xsl:when>
		<xsl:otherwise>
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'BG')">
				<option value="BG"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BG')"/></option>
				<option value="BGTnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BG_TNX')"/></option>
				<option value="BGTemplate"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BG_TEMPLATE')"/></option>
			</xsl:if>
		</xsl:otherwise>
		</xsl:choose>
			
		<xsl:choose>
			<xsl:when test="$swift2019Enabled">
				<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'BR')">
					<option value="BR"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_RU')"/></option>
					<option value="BRTnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_RU_TNX')"/></option>
			    </xsl:if>
			</xsl:when>
			<xsl:otherwise>
					<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'BR')">
						<option value="BR"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BR')"/></option>
						<option value="BRTnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BR_TNX')"/></option>
					</xsl:if>
			</xsl:otherwise>
		</xsl:choose>
		
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'BK')">
			<option value="BK"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BK')"/></option>
			<option value="BKTnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BK_TNX')"/></option>
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'SG')">
			<option value="SG"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SG')"/></option>
			<option value="SGTnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SG_TNX')"/></option>
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'EC')">
			<option value="EC"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EC')"/></option>
			<option value="ECTnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EC_TNX')"/></option>
			<option value="ECTemplate"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EC_TEMPLATE')"/></option>
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'IC')">
			<option value="IC"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IC')"/></option>
			<option value="ICTnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IC_TNX')"/></option>
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'TF')">
			<option value="TF"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_TF')"/></option>
			<option value="TFTnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_TF_TNX')"/></option>
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'FA')">
			<option value="FA"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FA')"/></option>
			<option value="FATnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FA_TNX')"/></option>
		</xsl:if>		
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'FT')">
			<option value="FT"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FT')"/></option>
			<option value="FTTnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FT_TNX')"/></option>
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'IR')">
			<option value="IR"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IR')"/></option>
			<option value="IRTnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IR_TNX')"/></option>
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'PO')">
			<option value="PO"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_PO')"/></option>
			<option value="POTnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_PO_TNX')"/></option>
			<option value="POTemplate"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_PO_TEMPLATE')"/></option>
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'IO')">
			<option value="IO"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IO')"/></option>
			<option value="IOTnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IO_TNX')"/></option>
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'EA')">
			<option value="EA"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EA')"/></option>
			<option value="EATnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EA_TNX')"/></option>
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'IN')">
			<option value="IN"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IN')"/></option>
			<option value="INTnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IN_TNX')"/></option>			
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'IP')">
			<option value="IP"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IP')"/></option>
			<option value="IPTnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IP_TNX')"/></option>			
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'FX') and security:isCustomer($rundata)">
			<option value="FX"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FX')"/></option>
			<option value="FXTnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FX_TNX')"/></option>
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'LN')">
			<option value="LN"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LN')"/></option>
			<option value="LNTnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LN_TNX')"/></option>
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'TD')">
			<option value="TD"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_TD')"/></option>
			<option value="TDTnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_TD_TNX')"/></option>
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'CN')">
 		     <option value="CN"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CN')"/></option>
 	         <option value="CNTnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CN_TNX')"/></option>
             <option value="CNTemplate"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CN_TEMPLATE')"/></option>
 	    </xsl:if>
 		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'CR')">
 	          <option value="CR"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CR')"/></option>
 		      <option value="CRTnx"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CR_TNX')"/></option>
 	          <option value="CRTemplate"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CR_TEMPLATE')"/></option>
 		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'FX') or securityCheck:hasCompanyProductPermission($rundata,'TD') or securityCheck:hasCompanyProductPermission($rundata,'LA')">
			<option value="AccountStatementLine"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ACCOUNT_STATEMENT_LINE')"/></option>
		</xsl:if>
		
		<xsl:if test="securityCheck:hasCompanyPermission($rundata,'audit_access')">
			<option value="Audit"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_AUDIT')"/></option>
		</xsl:if>	
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'FX') or securityCheck:hasCompanyProductPermission($rundata,'TD') or securityCheck:hasCompanyProductPermission($rundata,'LA')">
			<option value="AccountStatement"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ACCOUNT_STATEMENT')"/></option>
		</xsl:if>	
	</xsl:template>
	
	<xsl:template name="system-feture-codes">
		<xsl:if test="securityCheck:hasPermission($rundata,'company_role_access')">
			<option value="CompanyRolePermission"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COMPANY_ENTITY_USER_ROLE')"/></option>
		</xsl:if>		
		<xsl:if test="securityCheck:hasPermission($rundata,'sy_bank_facility_access')">
			<option value="FacilityLimitMaintenance"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FACILITY_LIMIT_MAINTENANCE')"/></option>
		</xsl:if>
		<xsl:if test="securityCheck:hasPermission($rundata,'sy_cust_facility_access')">
			<option value="FacilityLimitMaintenance"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FACILITY_LIMIT_MAINTENANCE')"/></option>
		</xsl:if>	
		<xsl:if test="securityCheck:hasPermission($rundata,'access_user_mc')">
			<option value="UserProfile"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_USER')"/></option>
		</xsl:if>	
		<xsl:if test="securityCheck:hasPermission($rundata,'access_customer_mc')">
			<option value="CompanyProfile"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COMPANY_ENTITY')"/></option>
		</xsl:if>
		</xsl:template>	
			
	<xsl:template name="product-codes">
		
		availableProductCodes = [];
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'LC')">
			availableProductCodes.push( {product: "LC", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LC')"/>"} );
			availableProductCodes.push( {product: "LCTnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LC_TNX')"/>"} );
			availableProductCodes.push( {product: "LCTemplate", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LC_TEMPLATE')"/>"} );
		</xsl:if>
		
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'LS')">
			availableProductCodes.push( {product: "LS", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LS')"/>"} );
			availableProductCodes.push( {product: "LSTnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LS_TNX')"/>"} );
			availableProductCodes.push( {product: "LSTemplate", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LS_TEMPLATE')"/>"} );
		</xsl:if>
		
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'RI')">
			availableProductCodes.push( {product: "RI", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_RI')"/>"} );
			availableProductCodes.push( {product: "RITnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_RI_TNX')"/>"} );
			availableProductCodes.push( {product: "RITemplate", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_RI_TEMPLATE')"/>"} );
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'SE')">
			availableProductCodes.push( {product: "SE", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SE')"/>"} );
			availableProductCodes.push( {product: "SETnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SE_TNX')"/>"} );
			<!-- availableProductCodes.push( {product: "SETemplate", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SE_TEMPLATE')"/>"} ); -->
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'LI')">
			availableProductCodes.push( {product: "LI", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LI')"/>"} );
			availableProductCodes.push( {product: "LITnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LI_TNX')"/>"} );
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'EL')">
			availableProductCodes.push( {product: "EL", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EL')"/>"} );
			availableProductCodes.push( {product: "ELTnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EL_TNX')"/>"} );
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'SI')">
			availableProductCodes.push( {product: "SI", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SI')"/>"} );
			availableProductCodes.push( {product: "SITnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SI_TNX')"/>"} );
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'SR')">
			availableProductCodes.push( {product: "SR", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SR')"/>"} );
			availableProductCodes.push( {product: "SRTnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SR_TNX')"/>"} );
		</xsl:if>
		<xsl:choose>	
			<xsl:when test="$swift2019Enabled">
				<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'BG')">
					availableProductCodes.push( {product: "BG", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IU')"/>"} );
					availableProductCodes.push( {product: "BGTnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IU_TNX')"/>"} );
					availableProductCodes.push( {product: "BGTemplate", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IU_TEMPLATE')"/>"} );
				</xsl:if>
			</xsl:when>
			<xsl:otherwise>
				<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'BG')">
					availableProductCodes.push( {product: "BG", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BG')"/>"} );
					availableProductCodes.push( {product: "BGTnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BG_TNX')"/>"} );
					availableProductCodes.push( {product: "BGTemplate", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BG_TEMPLATE')"/>"} );
				</xsl:if>
			</xsl:otherwise>
		</xsl:choose>
		
		<xsl:choose>
			<xsl:when test="$swift2019Enabled">
				<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'BR')">
					availableProductCodes.push( {product: "BR", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_RU')"/>"} );
					availableProductCodes.push( {product: "BRTnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_RU_TNX')"/>"} );
				</xsl:if>
			</xsl:when>
			<xsl:otherwise>
				<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'BR')">
					availableProductCodes.push( {product: "BR", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BR')"/>"} );
					availableProductCodes.push( {product: "BRTnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BR_TNX')"/>"} );
				</xsl:if>
			</xsl:otherwise>
		</xsl:choose>
		
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'BK')">
			availableProductCodes.push( {product: "BK", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BK')"/>"} );
			availableProductCodes.push( {product: "BKTnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BK_TNX')"/>"} );
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'SG')">
			availableProductCodes.push( {product: "SG", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SG')"/>"} );
			availableProductCodes.push( {product: "SGTnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SG_TNX')"/>"} );
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'EC')">
			availableProductCodes.push( {product: "EC", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EC')"/>"} );
			availableProductCodes.push( {product: "ECTnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EC_TNX')"/>"} );
			availableProductCodes.push( {product: "ECTemplate", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EC_TEMPLATE')"/>"} );
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'IC')">
			availableProductCodes.push( {product: "IC", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IC')"/>"} );
			availableProductCodes.push( {product: "ICTnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IC_TNX')"/>"} );
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'TF')">
			availableProductCodes.push( {product: "TF", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_TF')"/>"} );
			availableProductCodes.push( {product: "TFTnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_TF_TNX')"/>"} );
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'FA')">
			availableProductCodes.push( {product: "FA", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FA')"/>"} );
			availableProductCodes.push( {product: "FATnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FA_TNX')"/>"} );
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'FT')">
			availableProductCodes.push( {product: "FT", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FT')"/>"} );
			availableProductCodes.push( {product: "FTTnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FT_TNX')"/>"} );
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'IR')">
			availableProductCodes.push( {product: "IR", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IR')"/>"} );
			availableProductCodes.push( {product: "IRTnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IR_TNX')"/>"} );
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'PO')">
			availableProductCodes.push( {product: "PO", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_PO')"/>"} );
			availableProductCodes.push( {product: "POTnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_PO_TNX')"/>"} );
			availableProductCodes.push( {product: "POTemplate", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_PO_TEMPLATE')"/>"} );
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'IO')">
			availableProductCodes.push( {product: "IO", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IO')"/>"} );
			availableProductCodes.push( {product: "IOTnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IO_TNX')"/>"} );
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'EA')">
			availableProductCodes.push( {product: "EA", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EA')"/>"} );
			availableProductCodes.push( {product: "EATnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EA_TNX')"/>"} );
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'IN')">
			availableProductCodes.push( {product: "IN", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IN')"/>"} );
			availableProductCodes.push( {product: "INTnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IN_TNX')"/>"} );			
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'IP')">
			availableProductCodes.push( {product: "IP", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IP')"/>"} );
			availableProductCodes.push( {product: "IPTnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IP_TNX')"/>"} );			
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'CN')">
			availableProductCodes.push( {product: "CN", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CN')"/>"} );
			availableProductCodes.push( {product: "CNTnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CN_TNX')"/>"} );
			availableProductCodes.push( {product: "CNTemplate", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CN_TEMPLATE')"/>"} );
		</xsl:if>
	    <xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'CR')">
			availableProductCodes.push( {product: "CR", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CR')"/>"} );
			availableProductCodes.push( {product: "CRTnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CR_TNX')"/>"} );
			availableProductCodes.push( {product: "CRTemplate", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CR_TEMPLATE')"/>"} );
		</xsl:if>	 	
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'FX') and security:isCustomer($rundata)">
			availableProductCodes.push( {product: "FX", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FX')"/>"} );
			availableProductCodes.push( {product: "FXTnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FX_TNX')"/>"} );
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'LN')">
			availableProductCodes.push( {product: "LN", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LN')"/>"} );
			availableProductCodes.push( {product: "LNTnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LN_TNX')"/>"} );
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'TD')">
			availableProductCodes.push( {product: "TD", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_TD')"/>"} );
			availableProductCodes.push( {product: "TDTnx", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_TD_TNX')"/>"} );
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'FX') or securityCheck:hasCompanyProductPermission($rundata,'TD') or securityCheck:hasCompanyProductPermission($rundata,'LA')">
			availableProductCodes.push( {product: "AccountStatementLine", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ACCOUNT_STATEMENT_LINE')"/>"} );
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyPermission($rundata,'audit_access')">
			availableProductCodes.push( {product: "Audit", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_AUDIT')"/>"} );
		</xsl:if>
		
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'FX') or securityCheck:hasCompanyProductPermission($rundata,'TD') or securityCheck:hasCompanyProductPermission($rundata,'LA')">
			availableProductCodes.push( {product: "AccountStatement", description:"<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ACCOUNT_STATEMENT')"/>"} );
		</xsl:if>
		
	</xsl:template>			

	<!-- ************************************************************************* -->
	<!--                          PRODUCTS - END                                   -->
	<!-- ************************************************************************* -->





	<!-- ************************************************************************* -->
	<!--                          COLUMNS - START                                  -->
	<!-- ************************************************************************* -->
	<xsl:template name="build-columns-dojo-items">
		<xsl:param name="items"/>
		
		<div dojoType="misys.report.widget.Columns" dialogId="column-dialog-template" gridId="columns-grid" id="columns">
			<xsl:attribute name="headers">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_DISPCOL_TABLE_DESC')"/>,
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_DISPCOL_TABLE_COLUMN')"/>
			</xsl:attribute>
			<xsl:attribute name="dialogAddItemTitle"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ADD_COLUMN')"/></xsl:attribute>
			<xsl:attribute name="dialogUpdateItemTitle"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UPDATE_COLUMN')"/></xsl:attribute>
			<xsl:for-each select="$items">
				<xsl:variable name="column" select="."/>
				<div dojoType="misys.report.widget.Column">
					<xsl:for-each select="$languages/languages/language">
						<xsl:variable name="lang" select="."/>
						<xsl:attribute name="{concat('label_', $lang)}"><xsl:value-of select="$column/description[@locale = $lang]"/></xsl:attribute>
					</xsl:for-each>
					<xsl:variable name="widthC">
				<xsl:choose>
				<xsl:when test="contains($column/@width, '%')">
				<xsl:value-of select="substring-before($column/@width, '%')"/>
				</xsl:when>
				<xsl:otherwise>
				<xsl:value-of select="substring-before($column/@width, 'em')"/>
				</xsl:otherwise>
				
				</xsl:choose>
					</xsl:variable>
					<xsl:attribute name="alignment"><xsl:value-of select="$column/@align"/></xsl:attribute>
					<xsl:attribute name="width"><xsl:value-of select="$widthC"/></xsl:attribute>
					<xsl:attribute name="eqv_cur_code"><xsl:value-of select="$column/@cur"/></xsl:attribute>
					<xsl:attribute name="abbreviation"><xsl:value-of select="$column/@abbreviation"/></xsl:attribute>
					<xsl:choose>
						<xsl:when test="$column/@computation != ''">
							<xsl:attribute name="column"><xsl:value-of select="$column/column[1]/@name"/></xsl:attribute>
							<xsl:attribute name="operand"><xsl:value-of select="$column/column[2]/@name"/></xsl:attribute>
							<xsl:attribute name="computed_field_id"><xsl:value-of select="$column/@name"/></xsl:attribute>
							<xsl:attribute name="operation"><xsl:value-of select="$column/@computation"/></xsl:attribute>
						</xsl:when>
						<xsl:otherwise>
							<xsl:attribute name="column"><xsl:value-of select="$column/@name"/></xsl:attribute>
							<xsl:attribute name="operand"/>
							<xsl:attribute name="computed_field_id"/>
							<xsl:attribute name="operation"/>
						</xsl:otherwise>
					</xsl:choose>
				</div>
			</xsl:for-each>
		</div>
		
	</xsl:template>
	

	<!-- ************************************************************************* -->
	<!--                          COLUMNS - END                                    -->
	<!-- ************************************************************************* -->

	<!-- **************************************************************************** -->
	<!--                          PARAMETERS - START                                  -->
	<!-- **************************************************************************** -->
	<xsl:template name="build-parameters-dojo-items">
		<xsl:param name="items"/>

		<div dojoType="misys.report.widget.Parameters" dialogId="parameter-dialog-template" gridId="parameters-grid" id="parameters">
			<xsl:attribute name="headers">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_PARAMETER_TABLE_NAME')"/>,
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_PARAMETER_TABLE_DESC')"/>
			</xsl:attribute>
			<xsl:attribute name="dialogAddItemTitle"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ADD_PARAMETER')"/></xsl:attribute>
			<xsl:attribute name="dialogUpdateItemTitle"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UPDATE_PARAMETER')"/></xsl:attribute>
			<xsl:for-each select="$items">
				<xsl:variable name="parameter" select="."/>
				<div dojoType="misys.report.widget.Parameter">
					<xsl:attribute name="parameter_name"><xsl:value-of select="$parameter/@name"/></xsl:attribute>
					<xsl:attribute name="mandatory">
						<xsl:choose>
							<xsl:when test="$parameter/@mandatory = 'true'">Y</xsl:when>
							<xsl:otherwise>N</xsl:otherwise>
						</xsl:choose>
					</xsl:attribute>
					<xsl:for-each select="$languages/languages/language">
						<xsl:variable name="lang" select="."/>
						<xsl:attribute name="{concat('label_', $lang)}"><xsl:value-of select="$parameter/description[@locale = $lang]"/></xsl:attribute>
					</xsl:for-each>
				</div>
			</xsl:for-each>
		</div>
		
	</xsl:template>
	
	<!-- ************************************************************************** -->
	<!--                          PRODUCTS - END                                    -->
	<!-- ************************************************************************** -->






	<!-- ************************************************************************** -->
	<!--                          CRITERIA - START                                  -->
	<!-- ************************************************************************** -->
	<xsl:template name="build-criteria-data-store">
		<xsl:param name="items"/>
		
		<xsl:for-each select="$items">
			<xsl:variable name="criterium" select="."/>
			<xsl:if test="position() > 1">,</xsl:if>
			{ column: "<xsl:value-of select="$criterium/column/@name"/>",
			  operator: "<xsl:value-of select="$criterium/operator/@type"/>",
			  valueType: "<xsl:value-of select="$criterium/value/@type"/>",
			  value: "<xsl:value-of select="$criterium/value"/>"
			}
		</xsl:for-each>

	</xsl:template>

	<xsl:template name="build-criteria-layout">
		{ name: '<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FILTER_TABLE_COLUMN')"/>', field: 'column', formatter: fncGetColumnDecode, width: '200px' },
		{ name: '<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FILTER_TABLE_OPERATOR')"/>', field: 'operator', width: '200px' },
		{ name: '<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FILTER_TABLE_VALUE')"/>', field: 'value', width: '200px' },
		{ name: '', field: 'name', headerStyles: 'display:none', cellStyles: 'display:none' },
	</xsl:template>
	

	<!-- ************************************************************************** -->
	<!--                          CRITERIA - END                                    -->
	<!-- ************************************************************************** -->

	<!-- Template for the initial set up of arrCandidate, arrCandidateName, candidate and candidateType -->
	<xsl:template match="definition" mode="init">
			
		<!-- <xsl:choose>
			<xsl:when test="count(candidate) = 0">
				var candidate = '';
			</xsl:when>
			<xsl:when test="count(candidate) = 1 and multiProduct = 'N'"> 
				var candidate = '<xsl:value-of select="candidate/@name"/>';
			</xsl:when>
			<xsl:when test="count(candidate) > 1 or multiProduct = 'Y'">
				<xsl:if test="candidate[1][@name = 'LCTnx'] or candidate[1][@name = 'ELTnx'] or candidate[1][@name = 'SITnx'] or candidate[1][@name = 'SRTnx'] or candidate[1][@name = 'SGTnx'] or candidate[1][@name = 'TFTnx'] or candidate[1][@name = 'BGTnx'] or candidate[1][@name = 'ECTnx'] or candidate[1][@name = 'ICTnx'] or candidate[1][@name = 'IRTnx'] or candidate[1][@name = 'FTTnx'] or candidate[1][@name = 'LITnx'] or candidate[1][@name = 'POTnx'] or candidate[1][@name = 'INTnx'] or candidate[1][@name = 'SOTnx'] or candidate[1][@name = 'LTTnx']">
					var candidate = 'AllTnx';
				</xsl:if>
				<xsl:if test="candidate[1][@name = 'LC'] or candidate[1][@name = 'EL'] or candidate[1][@name = 'SI'] or candidate[1][@name = 'SR'] or candidate[1][@name = 'SG'] or candidate[1][@name = 'TF'] or candidate[1][@name = 'BG'] or candidate[1][@name = 'EC'] or candidate[1][@name = 'IC'] or candidate[1][@name = 'IR'] or candidate[1][@name = 'FT'] or candidate[1][@name = 'LI'] or candidate[1][@name = 'PO'] or candidate[1][@name = 'IN'] or candidate[1][@name = 'SO'] or candidate[1][@name = 'LT']">
					var candidate = 'AllMaster';
				</xsl:if>
				<xsl:if test="candidate[1][@name = 'LCTemplate'] or candidate[1][@name = 'SITemplate'] or candidate[1][@name = 'BGTemplate'] or candidate[1][@name = 'ECTemplate'] or candidate[1][@name = 'FTTemplate']">
					var candidate = 'AllTemplate';
				</xsl:if>
			</xsl:when>
		</xsl:choose>-->
		<xsl:call-template name="candidate-initialization"/>
		
	</xsl:template>	
		
	<xsl:template name="candidate-initialization">
	
		// Set candidate type
		var candidateType = 
		<xsl:choose>
			<xsl:when test="count(candidate) != 0">
				<xsl:if test="candidate[1][@name = 'LC'] or candidate[1][@name = 'LS'] or candidate[1][@name = 'RI'] or candidate[1][@name = 'SE'] or candidate[1][@name = 'EL'] or candidate[1][@name = 'SI'] or candidate[1][@name = 'SR'] or candidate[1][@name = 'SG'] or candidate[1][@name = 'TF'] or candidate[1][@name = 'BG'] or candidate[1][@name = 'BR'] or candidate[1][@name = 'BK'] or candidate[1][@name = 'EC'] or candidate[1][@name = 'IC'] or candidate[1][@name = 'IR'] or candidate[1][@name = 'FT'] or candidate[1][@name = 'LI'] or candidate[1][@name = 'TU'] or candidate[1][@name = 'BN'] or candidate[1][@name = 'SO'] or candidate[1][@name = 'PO'] or candidate[1][@name = 'IO'] or candidate[1][@name = 'EA'] or candidate[1][@name = 'IN'] or candidate[1][@name = 'FX'] or candidate[1][@name = 'TD'] or candidate[1][@name = 'LA'] or candidate[1][@name = 'AccountStatementLine']  or candidate[1][@name = 'AccountStatement'] or candidate[1][@name = 'SP'] or candidate[1][@name = 'CN'] or candidate[1][@name = 'CR']">
					1
				</xsl:if>
				<xsl:if test="candidate[1][@name = 'LCTnx'] or candidate[1][@name = 'LSTnx'] or candidate[1][@name = 'RITnx'] or candidate[1][@name = 'SETnx'] or candidate[1][@name = 'ELTnx'] or candidate[1][@name = 'SITnx'] or candidate[1][@name = 'SRTnx'] or candidate[1][@name = 'SGTnx'] or candidate[1][@name = 'TFTnx'] or candidate[1][@name = 'BGTnx'] or candidate[1][@name = 'BRTnx'] or candidate[1][@name = 'BKTnx'] or candidate[1][@name = 'ECTnx'] or candidate[1][@name = 'ICTnx'] or candidate[1][@name = 'IRTnx'] or candidate[1][@name = 'FTTnx'] or candidate[1][@name = 'LITnx'] or candidate[1][@name = 'TUTnx'] or candidate[1][@name = 'SOTnx'] or candidate[1][@name = 'POTnx'] or candidate[1][@name = 'EATnx'] or candidate[1][@name = 'INTnx'] or candidate[1][@name = 'TUTnx'] or candidate[1][@name = 'SOTnx'] or candidate[1][@name = 'POTnx'] or candidate[1][@name = 'IOTnx'] or candidate[1][@name = 'INTnx'] or candidate[1][@name = 'IPTnx'] or candidate[1][@name = 'FXTnx'] or candidate[1][@name = 'TDTnx'] or candidate[1][@name = 'LATnx'] or candidate[1][@name = 'SPTnx'] or candidate[1][@name = 'CNTnx'] or candidate[1][@name = 'CRTnx']">
					2
				</xsl:if>
				<xsl:if test="candidate[1][@name = 'LCTemplate'] or candidate[1][@name = 'LSTemplate'] or candidate[1][@name = 'RITemplate'] or candidate[1][@name = 'SETemplate'] or candidate[1][@name = 'SITemplate'] or candidate[1][@name = 'BGTemplate'] or candidate[1][@name = 'ECTemplate'] or candidate[1][@name = 'FTTemplate'] or candidate[1][@name = 'CNTemplate']  or candidate[1][@name = 'CRTemplate']">
					3
				</xsl:if>
				<xsl:if test="candidate[1][@name = 'Audit']">
					4
				</xsl:if>
				<xsl:if test="candidate[1][@name = 'CompanyRolePermission'] or candidate[1][@name = 'Companyprofile'] or candidate[1][@name = 'UserProfile']">
					5
				</xsl:if>
			</xsl:when>
			<xsl:otherwise>''</xsl:otherwise>
		</xsl:choose>;

		// Set the candidate names array
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'LC')">
			arrCandidateName['LC'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LC')"/>";
			arrCandidate[0] = new Array("LC", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LC')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'LC']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

			arrCandidateName['LCTnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LC_TNX')"/>";
			arrCandidate[1] = new Array("LCTnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LC_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'LCTnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

			<xsl:if test="security:isCustomer($rundata) or $isTemplate='true'">
				arrCandidateName['LCTemplate'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LC_TEMPLATE')"/>";
				arrCandidate[2] = new Array("LCTemplate", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LC_TEMPLATE')"/>", 3, <xsl:choose><xsl:when test="count(candidate[@name = 'LCTemplate']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
			</xsl:if>
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'LS')">
			arrCandidateName['LS'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LS')"/>";
			arrCandidate[3] = new Array("LS", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LS')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'LS']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

			arrCandidateName['LSTnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LS_TNX')"/>";
			arrCandidate[4] = new Array("LSTnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LS_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'LSTnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

			<xsl:if test="security:isCustomer($rundata) or $isTemplate='true'">
				arrCandidateName['LSTemplate'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LS_TEMPLATE')"/>";
				arrCandidate[5] = new Array("LSTemplate", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LS_TEMPLATE')"/>", 3, <xsl:choose><xsl:when test="count(candidate[@name = 'LSTemplate']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
			</xsl:if>
			
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'RI')">
			arrCandidateName['RI'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_RI')"/>";
			arrCandidate[6] = new Array("RI", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_RI')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'RI']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

			arrCandidateName['RITnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_RI_TNX')"/>";
			arrCandidate[7] = new Array("RITnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_RI_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'RITnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

			<xsl:if test="security:isCustomer($rundata) or $isTemplate='true'">
				arrCandidateName['RITemplate'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_RI_TEMPLATE')"/>";
				arrCandidate[8] = new Array("RITemplate", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_RI_TEMPLATE')"/>", 3, <xsl:choose><xsl:when test="count(candidate[@name = 'RITemplate']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
			</xsl:if>
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'SE')">
			arrCandidateName['SE'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SE')"/>";
			arrCandidate[9] = new Array("SE", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SE')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'SE']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

			arrCandidateName['SETnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SE_TNX')"/>";
			arrCandidate[10] = new Array("SETnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SE_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'SETnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

			<xsl:if test="security:isCustomer($rundata) or $isTemplate='true'">
				arrCandidateName['SETemplate'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SE_TEMPLATE')"/>";
				arrCandidate[11] = new Array("SETemplate", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SE_TEMPLATE')"/>", 3, <xsl:choose><xsl:when test="count(candidate[@name = 'SETemplate']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
			</xsl:if>
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'EL')">
			arrCandidateName['EL'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EL')"/>";
			arrCandidate[12] = new Array("EL", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EL')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'EL']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

			arrCandidateName['ELTnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EL_TNX')"/>";
			arrCandidate[13] = new Array("ELTnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EL_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'ELTnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'SI')">
			arrCandidateName['SI'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SI')"/>";
			arrCandidate[14] = new Array("SI", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SI')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'SI']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

			arrCandidateName['SITnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SI_TNX')"/>";
			arrCandidate[15] = new Array("SITnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SI_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'SITnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

			<xsl:if test="security:isCustomer($rundata) or $isTemplate='true'">
				arrCandidateName['SITemplate'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SI_TEMPLATE')"/>";
				arrCandidate[16] = new Array("SITemplate", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SI_TEMPLATE')"/>", 3, <xsl:choose><xsl:when test="count(candidate[@name = 'SITemplate']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
			</xsl:if>
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'SR')">
			arrCandidateName['SR'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SR')"/>";
			arrCandidate[17] = new Array("SR", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SR')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'SR']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

			arrCandidateName['SRTnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SR_TNX')"/>";
			arrCandidate[18] = new Array("SRTnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SR_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'SRTnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'SG')">
			arrCandidateName['SG'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SG')"/>";
			arrCandidate[19] = new Array("SG", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SG')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'SG']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

			arrCandidateName['SGTnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SG_TNX')"/>";
			arrCandidate[20] = new Array("SGTnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SG_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'SGTnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'TF')">
			arrCandidateName['TF'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_TF')"/>";
			arrCandidate[21] = new Array("TF", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_TF')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'TF']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

			arrCandidateName['TFTnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_TF_TNX')"/>";
			arrCandidate[22] = new Array("TFTnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_TF_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'TFTnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
		</xsl:if>
		<xsl:choose>	
			<xsl:when test="$swift2019Enabled">
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'BG')">
				arrCandidateName['BG'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IU')"/>";
				arrCandidate[88] = new Array("BG", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IU')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'BG']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
	
				arrCandidateName['BGTnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IU_TNX')"/>";
				arrCandidate[89] = new Array("BGTnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IU_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'BGTnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
				<xsl:if test="security:isCustomer($rundata) or $isTemplate='true'">
					arrCandidateName['BGTemplate'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IU_TEMPLATE')"/>";
					arrCandidate[90] = new Array("BGTemplate", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IU_TEMPLATE')"/>", 3, <xsl:choose><xsl:when test="count(candidate[@name = 'BGTemplate']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
				</xsl:if>
			</xsl:if>
			</xsl:when>
		<xsl:otherwise>
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'BG')">
				arrCandidateName['BG'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BG')"/>";
				arrCandidate[23] = new Array("BG", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BG')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'BG']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
	
				arrCandidateName['BGTnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BG_TNX')"/>";
				arrCandidate[24] = new Array("BGTnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BG_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'BGTnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
				<xsl:if test="security:isCustomer($rundata) or $isTemplate='true'">
					arrCandidateName['BGTemplate'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BG_TEMPLATE')"/>";
					arrCandidate[25] = new Array("BGTemplate", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BG_TEMPLATE')"/>", 3, <xsl:choose><xsl:when test="count(candidate[@name = 'BGTemplate']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
				</xsl:if>
			</xsl:if>
		</xsl:otherwise>
		</xsl:choose>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'EC')">
			arrCandidateName['EC'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EC')"/>";
			arrCandidate[26] = new Array("EC", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EC')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'EC']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

			arrCandidateName['ECTnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EC_TNX')"/>";
			arrCandidate[27] = new Array("ECTnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EC_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'ECTnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
			<xsl:if test="security:isCustomer($rundata) or $isTemplate='true'">
				arrCandidateName['ECTemplate'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EC_TEMPLATE')"/>";
			arrCandidate[28] = new Array("ECTemplate", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EC_TEMPLATE')"/>", 3, <xsl:choose><xsl:when test="count(candidate[@name = 'ECTemplate']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
			</xsl:if>
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'IC')">
			arrCandidateName['IC'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IC')"/>";
			arrCandidate[29] = new Array("IC", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IC')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'IC']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

			arrCandidateName['ICTnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IC_TNX')"/>";
			arrCandidate[30] = new Array("ICTnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IC_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'ICTnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'FT')">
			arrCandidateName['FT'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FT')"/>";
			arrCandidate[31] = new Array("FT", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FT')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'FT']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

			arrCandidateName['FTTnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FT_TNX')"/>";
			arrCandidate[32] = new Array("FTTnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FT_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'FTTnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
			<xsl:if test="security:isCustomer($rundata) or $isTemplate='true'">
				arrCandidateName['FTTemplate'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FT_TEMPLATE')"/>";
				arrCandidate[33] = new Array("FTTemplate", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FT_TEMPLATE')"/>", 3, <xsl:choose><xsl:when test="count(candidate[@name = 'FTTemplate']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
			</xsl:if>
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'LI')">
			arrCandidateName['LI'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LI')"/>";
			arrCandidate[34] = new Array("LI", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LI')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'LI']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

			arrCandidateName['LITnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LI_TNX')"/>";
			arrCandidate[35] = new Array("LITnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LI_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'LITnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'PO')">
			arrCandidateName['PO'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_PO')"/>";
			arrCandidate[36] = new Array("PO", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_PO')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'PO']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

			arrCandidateName['POTnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_PO_TNX')"/>";
			arrCandidate[37] = new Array("POTnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_PO_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'POTnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
			
			<xsl:if test="security:isCustomer($rundata) or $isTemplate='true'">
				arrCandidateName['POTemplate'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_PO_TEMPLATE')"/>";
				arrCandidate[38] = new Array("POTemplate", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_PO_TEMPLATE')"/>", 3, <xsl:choose><xsl:when test="count(candidate[@name = 'POTemplate']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
			</xsl:if>
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'IN')">
			arrCandidateName['IN'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IN')"/>";
			arrCandidate[39] = new Array("IN", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IN')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'IN']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

			arrCandidateName['INTnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IN_TNX')"/>";
			arrCandidate[40] = new Array("INTnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IN_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'INTnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);			

		</xsl:if>		
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'IP')">
			arrCandidateName['IP'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IP')"/>";
			arrCandidate[42] = new Array("IP", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IP')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'IP']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

			arrCandidateName['IPTnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IP_TNX')"/>";
			arrCandidate[43] = new Array("IPTnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IP_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'IPTnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);		
	
		</xsl:if>						
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'IN')">
			arrCandidateName['SO'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SO')"/>";
			arrCandidate[45] = new Array("SO", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SO')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'SO']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

			arrCandidateName['SOTnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SO_TNX')"/>";
			arrCandidate[46] = new Array("SOTnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SO_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'SOTnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'PO') or  securityCheck:hasCompanyProductPermission($rundata,'IN') or securityCheck:hasCompanyProductPermission($rundata,'SO') or securityCheck:hasCompanyProductPermission($rundata,'IO') or securityCheck:hasCompanyProductPermission($rundata,'EA')">
			arrCandidateName['LT'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LT')"/>";
			arrCandidate[47] = new Array("LT", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LT')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'LT']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

			arrCandidateName['LTTnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LT_TNX')"/>";
			arrCandidate[48] = new Array("LTTnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LT_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'LTTnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
			
			<xsl:if test="security:isCustomer($rundata) or $isTemplate='true'">
				arrCandidateName['LTTemplate'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LT_TEMPLATE')"/>";
				arrCandidate[49] = new Array("LTTemplate", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LT_TEMPLATE')"/>", 3, <xsl:choose><xsl:when test="count(candidate[@name = 'LTTemplate']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
			</xsl:if>
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'TU')">
			arrCandidateName['TU'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_TU')"/>";
			arrCandidate[50] = new Array("TU", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_TU')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'TU']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

			arrCandidateName['TUTnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_TU_TNX')"/>";
			arrCandidate[51] = new Array("TUTnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_TU_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'TUTnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'TU')">
			arrCandidateName['BN'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BN')"/>";
			arrCandidate[52] = new Array("BN", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BN')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'BN']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'IR')">
			arrCandidateName['IR'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IR')"/>";
			arrCandidate[53] = new Array("IR", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IR')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'IR']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

			arrCandidateName['IRTnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IR_TNX')"/>";
			arrCandidate[54] = new Array("IRTnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IR_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'IRTnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'FX')">
			arrCandidateName['FX'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FX')"/>";
			arrCandidate[55] = new Array("FX", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FX')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'FX']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

			arrCandidateName['FXTnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FX_TNX')"/>";
			arrCandidate[56] = new Array("FXTnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FX_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'FXTnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'LN')">
			arrCandidateName['LN'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LN')"/>";
			arrCandidate[57] = new Array("LN", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LN')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'LN']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

			arrCandidateName['LNTnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LN_TNX')"/>";
			arrCandidate[58] = new Array("LNTnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LN_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'LNTnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'TD')">
			arrCandidateName['TD'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_TD')"/>";
			arrCandidate[59] = new Array("TD", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_TD')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'TD']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

			arrCandidateName['TDTnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_TD_TNX')"/>";
			arrCandidate[60] = new Array("TDTnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_TD_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'TDTnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
		</xsl:if>

		<xsl:if test="securityCheck:hasCompanyPermission($rundata,'audit_access')">
			arrCandidateName['Audit'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_AUDIT')"/>";
			arrCandidate[65] = new Array("Audit", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_AUDIT')"/>", 4, <xsl:choose><xsl:when test="count(candidate[@name = 'Audit']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
		</xsl:if>
		
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'FX') or securityCheck:hasCompanyProductPermission($rundata,'TD') or securityCheck:hasCompanyProductPermission($rundata,'LA')">
			arrCandidateName['AccountStatementLine'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ACCOUNT_STATEMENT_LINE')"/>";
			arrCandidate[66] = new Array("AccountStatementLine", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ACCOUNT_STATEMENT_LINE')"/>", 5, <xsl:choose><xsl:when test="count(candidate[@name = 'AccountStatementLine']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'FA')">
			arrCandidateName['FA'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FA')"/>";
			arrCandidate[67] = new Array("FA", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FA')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'FA']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

			arrCandidateName['FATnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FA_TNX')"/>";
			arrCandidate[68] = new Array("FATnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FA_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'FATnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
		</xsl:if>
		<xsl:choose>	
			<xsl:when test="$swift2019Enabled">
				<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'BR')">
						arrCandidateName['BR'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_RU')"/>";
						arrCandidate[91] = new Array("BR", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_RU')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'BR']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

						arrCandidateName['BRTnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_RU_TNX')"/>";
						arrCandidate[92] = new Array("BRTnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_RU_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'BRTnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
				</xsl:if>
			</xsl:when>
			<xsl:otherwise>
				<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'BR')">
						arrCandidateName['BR'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BR')"/>";
						arrCandidate[69] = new Array("BR", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BR')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'BR']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);

						arrCandidateName['BRTnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BR_TNX')"/>";
						arrCandidate[70] = new Array("BRTnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BR_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'BRTnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
				</xsl:if>
			</xsl:otherwise>
		</xsl:choose>	
		<xsl:if test="securityCheck:hasPermission($rundata,'company_role_access')">
			arrCandidateName['CompanyRolePermission'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COMPANY_ENTITY_USER_ROLE')"/>";
			arrCandidate[71] = new Array("CompanyRolePermission", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COMPANY_ENTITY_USER_ROLE')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'CompanyRolePermission']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'IO')">
			arrCandidateName['IO'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IO')"/>";
			arrCandidate[72] = new Array("IO", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IO')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'IO']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
	
			arrCandidateName['IOTnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IO_TNX')"/>";
			arrCandidate[73] = new Array("IOTnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IO_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'IOTnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
		</xsl:if>
		<xsl:if test="securityCheck:hasPermission($rundata,'company_role_access')">
			arrCandidateName['FacilityLimitMaintenance'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FACILITY_LIMIT_MAINTENANCE')"/>";
			arrCandidate[74] = new Array("FacilityLimitMaintenance", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FACILITY_LIMIT_MAINTENANCE')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'FacilityLimitMaintenance']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'EA')">
			arrCandidateName['EA'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EA')"/>";
			arrCandidate[75] = new Array("EA", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EA')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'EA']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
	
			arrCandidateName['EATnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EA_TNX')"/>";
			arrCandidate[76] = new Array("EATnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EA_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'EATnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
		</xsl:if>
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'BK')">
			arrCandidateName['BK'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BK')"/>";
			arrCandidate[77] = new Array("BK", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BK')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'BK']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
	
			arrCandidateName['BKTnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BK_TNX')"/>";
			arrCandidate[78] = new Array("BKTnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BK_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'BKTnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
		</xsl:if>
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'CN')">
			arrCandidateName['CN'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CN')"/>";
			arrCandidate[79] = new Array("CN", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CN')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'CN']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
	
			arrCandidateName['CNTnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CN_TNX')"/>";
			arrCandidate[80] = new Array("CNTnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CN_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'CNTnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
		    <xsl:if test="security:isCustomer($rundata) or $isTemplate='true'">
				arrCandidateName['CNTemplate'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CN_TEMPLATE')"/>";
				arrCandidate[81] = new Array("CNTemplate", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CN_TEMPLATE')"/>", 3, <xsl:choose><xsl:when test="count(candidate[@name = 'CNTemplate']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
			</xsl:if>
		
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'CR')">
			arrCandidateName['CR'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CR')"/>";
			arrCandidate[82] = new Array("CR", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CR')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'CR']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
	
			arrCandidateName['CRTnx'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CR_TNX')"/>";
			arrCandidate[83] = new Array("CRTnx", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CR_TNX')"/>", 2, <xsl:choose><xsl:when test="count(candidate[@name = 'CRTnx']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
		    <xsl:if test="security:isCustomer($rundata) or $isTemplate='true'">
				arrCandidateName['CRTemplate'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CR_TEMPLATE')"/>";
				arrCandidate[84] = new Array("CRTemplate", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CR_TEMPLATE')"/>", 3, <xsl:choose><xsl:when test="count(candidate[@name = 'CRTemplate']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
			</xsl:if>
		
		</xsl:if>
		<xsl:if test="securityCheck:hasPermission($rundata,'sy_cust_facility_access')">
			arrCandidateName['FacilityLimitMaintenance'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FACILITY_LIMIT_MAINTENANCE')"/>";
			arrCandidate[84] = new Array("FacilityLimitMaintenance", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FACILITY_LIMIT_MAINTENANCE')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'FacilityLimitMaintenance']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
		</xsl:if>
		<xsl:if test="securityCheck:hasPermission($rundata,'company_role_access')">
			arrCandidateName['UserProfile'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_USER')"/>";
			arrCandidate[85] = new Array("UserProfile", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_USER')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'UserProfile']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
		</xsl:if>
		<xsl:if test="securityCheck:hasPermission($rundata,'company_role_access')">
			arrCandidateName['CompanyProfile'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COMPANY_ENTITY')"/>";
			arrCandidate[87] = new Array("CompanyProfile", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COMPANY_ENTITY')"/>", 1, <xsl:choose><xsl:when test="count(candidate[@name = 'CompanyProfile']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'FX') or securityCheck:hasCompanyProductPermission($rundata,'TD') or securityCheck:hasCompanyProductPermission($rundata,'LA')">
			arrCandidateName['AccountStatement'] = "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ACCOUNT_STATEMENT')"/>";
			arrCandidate[87] = new Array("AccountStatement", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ACCOUNT_STATEMENT')"/>", 5, <xsl:choose><xsl:when test="count(candidate[@name = 'AccountStatement']) != 0">true</xsl:when><xsl:otherwise>false</xsl:otherwise></xsl:choose>);
		</xsl:if>
			
	</xsl:template>


	<xsl:template name="js-imports">
		<xsl:call-template name="common-js-imports">
			<xsl:with-param name="binding">misys.binding.system.create_report</xsl:with-param>
			<xsl:with-param name="xml-tag-name">report</xsl:with-param>
			<!-- <xsl:with-param name="override-help-access-key">SY_RD</xsl:with-param> -->
			<xsl:with-param name="override-help-access-key">
			 <xsl:choose>
	   	<xsl:when test="security:isBank($rundata)">SY_RD_BANK</xsl:when>
	   	<xsl:when test="security:isCustomer($rundata)">SY_RD_C</xsl:when>
	   </xsl:choose>
	  </xsl:with-param>
		</xsl:call-template>
	</xsl:template>


	<!--TEMPLATE Main-->
	<xsl:template match="report">
	 


		<script><xsl:call-template name="product-arraylist-initialisation"/></script>
		<script>
		   dojo.ready(function(){
		  		misys._config = misys._config || {};
		  		misys._config.shipment_period_standard = <xsl:value-of select="defaultresource:getResource('SHIPMENT_PERIOD_STANDARD')"/>
		  		dojo.mixin(misys._config, {
		  			productResourceMapping : {
	    			<xsl:if test="count(/report/mapping_elements/mapping_element) > 0" >
		        		<xsl:for-each select="/report/mapping_elements/mapping_element/product" >
		        			<xsl:variable name="productCode" select="self::node()/text()" />
	   						<xsl:value-of select="."/>: [
		   						<xsl:for-each select="/report/mapping_elements/mapping_element[product=$productCode]/source" >
		   							{ value:"<xsl:value-of select="value"/>",
				         				name:"<xsl:value-of select="name"/>"},
		   						</xsl:for-each>
	   								]<xsl:if test="not(position()=last())">,</xsl:if>
		         		</xsl:for-each>
	         		</xsl:if>
						}
					});
		   		});
  		</script>
		
		<!-- Define general variables -->	
		<script>

			<!-- Build candidate array, column array, column definition array, set of values array, aggregate fields -->
			
			<!-- Set language -->
			var language = "<xsl:value-of select="$language"/>";
			<!-- Set languages -->
			var languages = [];
 			<xsl:for-each select="$languages/languages/language">
				languages[<xsl:value-of select="position()-1"/>] = '<xsl:value-of select="."/>';
			</xsl:for-each>
			// Set some localized labels used within javascript (hence localized resource stays on the server)
			<!-- TODO uncomment 
			var computedLabel = '<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_DISPCOL_COMPUTED')"/>';-->
			// Set screen
			var screenName = '<xsl:value-of select="$nextscreen"/>';
			// Define array of products available
			<xsl:call-template name="product-codes"/>
			<xsl:apply-templates select="definition" mode="init"/>
		</script>
		
		<!-- Javascript and Dojo imports -->
	 	<xsl:call-template name="js-imports"/>

		<!-- generate the column definitions -->
		<script><xsl:call-template name="Columns_Definitions"/></script>

		<!-- Retrieve the javascript products' columns and candidate for every product authorised for the current user -->
		<xsl:call-template name="Products_Columns_Candidates"/>


		<script>
			<!-- Populate the computed field ids -->
			<xsl:variable name="counter">0</xsl:variable>
			<xsl:for-each select="column[./@computation]">
				arrComputedFieldId[<xsl:value-of select="$counter"/>] = '<xsl:value-of select="@name"/>';
				arrColumn["<xsl:value-of select="@name"/>"] = new Array(arrColumn["<xsl:value-of select="./column[1]/@name"/>"][0], "<xsl:value-of select="@name"/>");
				<xsl:variable name="counter"><xsl:value-of select="number($counter) + 1"/></xsl:variable>
			</xsl:for-each>

			<!-- Include some eventual additional columns -->
			<xsl:call-template name="report_addons">
				<xsl:with-param name="isTemplate"><xsl:value-of select="$isTemplate"/></xsl:with-param>
			</xsl:call-template>

		</script>

        <!-- Preloader    -->
        <xsl:call-template name="loading-message"/>


		<!-- ******** -->
		<!-- Products -->
		<!-- ******** -->
		<!-- Dialog Start -->
		<div id="product-dialog-template" style="display:none" class="widgetContainer">
			<xsl:attribute name="title">Confirmation</xsl:attribute>
				<xsl:call-template name="select-field">
					<xsl:with-param name="label">XSL_REPORT_PRODUCT</xsl:with-param>
					<xsl:with-param name="name">product</xsl:with-param>
					<xsl:with-param name="required">Y</xsl:with-param>
				</xsl:call-template>
				<div class="dijitDialogPaneActionBar">				
					<xsl:call-template name="label-wrapper">
						<xsl:with-param name="content">
							<button dojoType="dijit.form.Button" type="button">
								<xsl:attribute name="id">product-ok</xsl:attribute>
								<xsl:value-of select="localization:getGTPString($language, 'XSL_SYSTEMFEATURES_OK')"/>
							</button>
							<button dojoType="dijit.form.Button" type="button">
								<xsl:attribute name="id">product-cancel</xsl:attribute>
								<xsl:attribute name="onClick">dijit.byId('product-dialog-template').hide();</xsl:attribute>
								<xsl:value-of select="localization:getGTPString($language, 'XSL_SYSTEMFEATURES_CANCEL')"/>
							</button>
						</xsl:with-param>
					</xsl:call-template>
				</div>
		</div>
		<!-- Dialog End -->
		<div id="products-template" style="display:none">
			<div class="clear">
				<div dojoAttachPoint="noItemLabelNode" class="empty-list-notice">
					<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_NO_PRODUCT')"/>
				</div>
				<div dojoAttachPoint="itemsNode">
					<div dojoAttachPoint="containerNode"/>
				</div>
				<p><br/></p>
				<button dojoType="dijit.form.Button" dojoAttachEvent="onClick: addItem" type="button">
					<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ADD_PRODUCT')"/>
				</button>
			</div>
		</div>

		<!-- ******* -->
		<!-- Columns -->
		<!-- ******* -->
		<!-- Dialog Start -->
		<div id="column-dialog-template" style="display:none;" class="widgetContainer">
			<xsl:attribute name="title">Confirmation</xsl:attribute>
				<!-- Column -->
				<xsl:call-template name="select-field">
					<xsl:with-param name="label">XSL_REPORT_DISPCOLDETAILS_COLUMN</xsl:with-param>
					<xsl:with-param name="name">column</xsl:with-param>
					<xsl:with-param name="required">Y</xsl:with-param>
					<xsl:with-param name="type">filter</xsl:with-param>
					<xsl:with-param name="sort-filter-select">Y</xsl:with-param>
				</xsl:call-template>
				<!-- Label in the default language -->
				<xsl:call-template name="input-field">
					<xsl:with-param name="label" select="concat('XSL_REPORT_DISPCOLDETAILS_LABEL_', $language)"/>
					<xsl:with-param name="required">Y</xsl:with-param>
					<xsl:with-param name="name" select="concat('label_', $language)"/>
					<xsl:with-param name="swift-validate">N</xsl:with-param>
					<xsl:with-param name="button-type">report-language</xsl:with-param>
					<xsl:with-param name="regular-expression"><xsl:value-of select="defaultresource:getResource('REPORT_DESIGNER_DISPLAYED_COLUMN_LABEL_REGEX')"/></xsl:with-param>
				</xsl:call-template>
				
				<!-- Labels in other languages -->
				<div id="displayed_column_labels_other_languages" style="display: none">
					<xsl:for-each select="$languages/languages/language">
						<xsl:variable name="selectedLanguage" select="."/>
						<xsl:if test="$selectedLanguage != $language">
							<xsl:call-template name="input-field">
								<xsl:with-param name="label" select="concat('XSL_REPORT_DISPCOLDETAILS_LABEL_', $selectedLanguage)"/>
								<xsl:with-param name="name" select="concat('label_', $selectedLanguage)"/>
								<xsl:with-param name="regular-expression"><xsl:value-of select="defaultresource:getResource('REPORT_DESIGNER_DISPLAYED_COLUMN_LABEL_REGEX')"/></xsl:with-param>
						</xsl:call-template>
						</xsl:if>
					</xsl:for-each>
				</div>
				<!-- Alignment -->
				<xsl:call-template name="select-field">
					<xsl:with-param name="label">XSL_REPORT_DISPCOLDETAILS_ALIGNMENT</xsl:with-param>
					<xsl:with-param name="name">alignment</xsl:with-param>
					<xsl:with-param name="type">filter</xsl:with-param>
					<xsl:with-param name="options">
						<option value=""/>
						<option value="center">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_DISPCOLDETAILS_ALIGNMENT_MIDDLE')"/>
						</option>
						<option value="left">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_DISPCOLDETAILS_ALIGNMENT_LEFT')"/>
						</option>
						<option value="right">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_DISPCOLDETAILS_ALIGNMENT_RIGHT')"/>
						</option>
					</xsl:with-param>
				</xsl:call-template>
				<div id="width-to-computed-field-div">
				<!-- Column width -->
				<xsl:call-template name="input-field">
					<xsl:with-param name="label">XSL_REPORT_DISPCOLDETAILS_WIDTH</xsl:with-param>
					<xsl:with-param name="name">width</xsl:with-param>
					<xsl:with-param name="swift-validate">N</xsl:with-param>
					<xsl:with-param name="size">5</xsl:with-param>
					<xsl:with-param name="maxsize">5</xsl:with-param>
					<xsl:with-param name="type">number</xsl:with-param>
					<xsl:with-param name="override-constraints">{min:0,max:100,pattern: '###'}</xsl:with-param>
				</xsl:call-template>
				<!-- Equivalent currency section -->
				<div id="eqv_currency_section" style="display:block">
					<xsl:call-template name="currency-field">
			         <xsl:with-param name="label">XSL_REPORT_DISPCOLDETAILS_EQV_CURRENCY</xsl:with-param>
			         <xsl:with-param name="product-code">eqv</xsl:with-param>
					 <xsl:with-param name="show-amt">N</xsl:with-param>
			        </xsl:call-template>
		
				</div>
				<!-- Abbreviation -->
				<xsl:call-template name="checkbox-field">
					<xsl:with-param name="label">XSL_REPORT_DISPCOLDETAILS_USE_ABBREVIATION</xsl:with-param>
					<xsl:with-param name="name">abbreviation</xsl:with-param>
				</xsl:call-template>
				<!-- Computed field -->
				<xsl:call-template name="checkbox-field">
					<xsl:with-param name="label">XSL_REPORT_DISPCOLDETAILS_COMPUTED_FIELD</xsl:with-param>
					<xsl:with-param name="name">computed_field</xsl:with-param>
				</xsl:call-template>
				<div id="computation_section">
					<!-- Computed field identifier -->
					<xsl:call-template name="input-field">
						<xsl:with-param name="label">XSL_REPORT_DISPCOLDETAILS_COMPUTED_FIELD_ID</xsl:with-param>
						<xsl:with-param name="name">computed_field_id</xsl:with-param>
						<xsl:with-param name="swift-validate">N</xsl:with-param>
						<xsl:with-param name="size">20</xsl:with-param>
						<xsl:with-param name="maxsize">20</xsl:with-param>
					</xsl:call-template>
					<!-- Operation -->
					<xsl:call-template name="select-field">
						<xsl:with-param name="label">XSL_REPORT_DISPCOLDETAILS_OPERATION</xsl:with-param>
						<xsl:with-param name="name">operation</xsl:with-param>
						<xsl:with-param name="type">filter</xsl:with-param>
					</xsl:call-template>
					<!-- Operand -->
					<xsl:call-template name="select-field">
						<xsl:with-param name="label">XSL_REPORT_DISPCOLDETAILS_OPERAND_FIELD</xsl:with-param>
						<xsl:with-param name="name">operand</xsl:with-param>
						<xsl:with-param name="type">filter</xsl:with-param>
					</xsl:call-template>
				</div>
				</div>
				<div class="dijitDialogPaneActionBar">
					<xsl:call-template name="label-wrapper">
						<xsl:with-param name="content">
							<button dojoType="dijit.form.Button" type="button" id="addColumnOkButton" onClick="misys.submitDialog('column-dialog-template')">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_SYSTEMFEATURES_OK')"/>
							</button>
							<button dojoType="dijit.form.Button" type="button" onClick="dijit.byId('column-dialog-template').hide();">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_SYSTEMFEATURES_CANCEL')"/>
							</button>
						</xsl:with-param>
					</xsl:call-template>
				</div>
		</div>
		<!-- Dialog End -->
		<div id="columns-template" style="display:none">
			<div class="clear">
				<div dojoAttachPoint="noItemLabelNode" class="empty-list-notice">
					<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_NO_DISPLAYED_COLUMNS')"/>
				</div>
				<div dojoAttachPoint="itemsNode">
					<div dojoAttachPoint="containerNode"/>
				</div>
				<p><br/></p>
				<button dojoType="dijit.form.Button" type="button" dojoAttachEvent="onClick: addItem" id="addColumnButton">
					<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ADD_COLUMN')"/>
				</button>
				<p><br/></p>
			</div>
		</div>

		<!-- ********** -->
		<!-- Parameters -->
		<!-- ********** -->
		<!-- Dialog Start -->
		<div id="parameter-dialog-template" style="display:none" class="widgetContainer">
			<xsl:attribute name="title">Confirmation</xsl:attribute>
				<!-- Name -->
				<xsl:call-template name="input-field">
					<xsl:with-param name="label">XSL_REPORT_PARAMETERDETAILS_NAME</xsl:with-param>
					<xsl:with-param name="name">parameter_name</xsl:with-param>
					<xsl:with-param name="required">Y</xsl:with-param>
					<xsl:with-param name="swift-validate">N</xsl:with-param>
					<xsl:with-param name="regular-expression"><xsl:value-of select="defaultresource:getResource('REPORT_DESIGNER_PARAMETERS_PARAMETER_NAME_REGEX')"/></xsl:with-param>
				</xsl:call-template>
				<!-- Label in the default language -->
				<xsl:call-template name="input-field">
					<xsl:with-param name="label" select="concat('XSL_REPORT_DISPCOLDETAILS_LABEL_', $language)"/>
					<xsl:with-param name="required">Y</xsl:with-param>
					<xsl:with-param name="name" select="concat('parameter_label_', $language)"/>
					<xsl:with-param name="swift-validate">N</xsl:with-param>
					<xsl:with-param name="button-type">report-parameter</xsl:with-param>
					<xsl:with-param name="regular-expression"><xsl:value-of select="defaultresource:getResource('REPORT_DESIGNER_DISPLAYED_COLUMN_LABEL_REGEX')"/></xsl:with-param>
				</xsl:call-template>
				
				<!-- Labels in other languages -->
				<div id="parameter_labels_other_languages" style="display: none">
					<xsl:for-each select="$languages/languages/language">
						<xsl:variable name="selectedLanguage" select="."/>
						<xsl:if test="$selectedLanguage != $language">
							<xsl:call-template name="input-field">
								<xsl:with-param name="label" select="concat('XSL_REPORT_DISPCOLDETAILS_LABEL_', $selectedLanguage)"/>
								<xsl:with-param name="name" select="concat('parameter_label_', $selectedLanguage)"/>
								<xsl:with-param name="swift-validate">N</xsl:with-param>
								<xsl:with-param name="regular-expression"><xsl:value-of select="defaultresource:getResource('REPORT_DESIGNER_DISPLAYED_COLUMN_LABEL_REGEX')"/></xsl:with-param>
							</xsl:call-template>
						</xsl:if>
					</xsl:for-each>
				</div>
		
				<xsl:call-template name="multioption-group">
					<xsl:with-param name="group-label"/>
					<xsl:with-param name="content">
						<!-- Mandatory parameter -->
						<xsl:call-template name="checkbox-field">
							<xsl:with-param name="label">XSL_REPORT_PARAMETERDETAILS_MANDATORY</xsl:with-param>
							<xsl:with-param name="name">parameter_mandatory</xsl:with-param>
						</xsl:call-template>
					</xsl:with-param>
				</xsl:call-template>
				
				<div class="dijitDialogPaneActionBar">
					<xsl:call-template name="label-wrapper">
						<xsl:with-param name="content">
							<button dojoType="dijit.form.Button" type="button" onClick="misys.submitDialog('parameter-dialog-template')">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_SYSTEMFEATURES_OK')"/>
							</button>
							<button dojoType="dijit.form.Button" type="button">
								<xsl:attribute name="onClick">dijit.byId('parameter-dialog-template').hide();</xsl:attribute>
								<xsl:value-of select="localization:getGTPString($language, 'XSL_SYSTEMFEATURES_CANCEL')"/>
							</button>
						</xsl:with-param>
					</xsl:call-template>
				</div>
		</div>
		<!-- Dialog End -->
		<div id="parameters-template" style="display:none">
			<div class="clear">
				<div dojoAttachPoint="noItemLabelNode" class="empty-list-notice">
					<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_NO_PARAMETERS')"/>
				</div>
				<div dojoAttachPoint="itemsNode">
					<div dojoAttachPoint="containerNode"/>
				</div>
				<p><br/></p>
				<button dojoType="dijit.form.Button" type="button" dojoAttachEvent="onClick: addItem">
					<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ADD_PARAMETER')"/>
				</button>
			</div>
		</div>

		<!-- ******** -->
		<!-- Criteria -->
		<!-- ******** -->
		<!-- Dialog Start -->
		<div id="criterium-dialog-template" style="display:none" class="widgetContainer">
			<xsl:attribute name="title">Confirmation</xsl:attribute>
		
					<!-- Column -->
					<xsl:call-template name="select-field">
						<xsl:with-param name="label">XSL_REPORT_FILTERDETAILS_COLUMN</xsl:with-param>
						<xsl:with-param name="name">criterium_column</xsl:with-param>
						<xsl:with-param name="required">Y</xsl:with-param>
						<xsl:with-param name="type">filter</xsl:with-param>
					</xsl:call-template>
					<xsl:call-template name="hidden-field">
						<xsl:with-param name="name">criterium_value_set_value</xsl:with-param>
					</xsl:call-template>
					<!-- Column type -->
					<xsl:call-template name="hidden-field">
						<xsl:with-param name="name">criterium_column_type</xsl:with-param>
					</xsl:call-template>						
					<!-- Operator -->
					<xsl:call-template name="select-field">
						<xsl:with-param name="label">XSL_REPORT_FILTERDETAILS_OPERATOR</xsl:with-param>
						<xsl:with-param name="name">criterium_operator</xsl:with-param>
						<xsl:with-param name="required">Y</xsl:with-param>
						<xsl:with-param name="type">filter</xsl:with-param>
					</xsl:call-template>
					<div id="criterium_operand_type_section" style="display:none">
						<xsl:call-template name="multioption-group">
							<xsl:with-param name="group-label"/>
							<xsl:with-param name="content">
								<!-- Parameter/value type -->
								<div id="criterium_operand_type_section_1">
								<xsl:call-template name="radio-field">
									<xsl:with-param name="label">XSL_REPORT_FILTERDETAILS_PARAMETER_CHOICE</xsl:with-param>
									<xsl:with-param name="name">criterium_operand_type</xsl:with-param>
									<xsl:with-param name="id">criterium_value_type_1</xsl:with-param>
									<xsl:with-param name="value">01</xsl:with-param>
								</xsl:call-template>
								</div>
								<div id="criterium_operand_type_section_2">
								<xsl:call-template name="radio-field">
									<xsl:with-param name="label">XSL_REPORT_FILTERDETAILS_VALUE_CHOICE</xsl:with-param>
									<xsl:with-param name="name">criterium_operand_type</xsl:with-param>
									<xsl:with-param name="id">criterium_value_type_2</xsl:with-param>
									<xsl:with-param name="value">02</xsl:with-param>
								</xsl:call-template>
								</div>
								<div id="criterium_operand_type_section_3">
								<xsl:call-template name="radio-field">
									<xsl:with-param name="label">XSL_REPORT_FILTERDETAILS_PREDEFINED_VALUE_CHOICE</xsl:with-param>
									<xsl:with-param name="name">criterium_operand_type</xsl:with-param>
									<xsl:with-param name="id">criterium_value_type_3</xsl:with-param>
									<xsl:with-param name="value">03</xsl:with-param>
								</xsl:call-template>
								</div>
							</xsl:with-param>
						</xsl:call-template>
					</div>
					<!-- Parameter -->
					<div id="criterium_parameter_section" style="display:none">
						<!-- Parameter -->
						<xsl:call-template name="select-field">
							<xsl:with-param name="label">XSL_REPORT_FILTERDETAILS_PARAMETER</xsl:with-param>
							<xsl:with-param name="name">criterium_parameter</xsl:with-param>
							<xsl:with-param name="type">filter</xsl:with-param>
						</xsl:call-template>							
					
		
					<!-- Parameter - Default String value -->
					<div id="criterium_parameter_default_string_section" style="display:none">
						<xsl:call-template name="input-field">
							<xsl:with-param name="label">XSL_REPORT_CRITERIUM_PARAMETER_DEFAULT_VALUE</xsl:with-param>
							<xsl:with-param name="name">criterium_parameter_default_string_value</xsl:with-param>
							<xsl:with-param name="maxsize">35</xsl:with-param>
							<xsl:with-param name="swift-validate">N</xsl:with-param>
						</xsl:call-template>
					</div>
		
					<!-- Parameter - Default Number value -->
					<div id="criterium_parameter_default_number_section" style="display:none">
						<xsl:call-template name="input-field">
							<xsl:with-param name="label">XSL_REPORT_CRITERIUM_PARAMETER_DEFAULT_VALUE</xsl:with-param>
							<xsl:with-param name="name">criterium_parameter_default_number_value</xsl:with-param>
							<xsl:with-param name="maxsize">3</xsl:with-param>
							<xsl:with-param name="swift-validate">N</xsl:with-param>
						</xsl:call-template>
					</div>
		
					<!-- Parameter - Default Amount value -->
					<div id="criterium_parameter_default_amount_section" style="display:none">
						<xsl:call-template name="currency-field">
							<xsl:with-param name="label">XSL_REPORT_CRITERIUM_PARAMETER_DEFAULT_VALUE</xsl:with-param>
							<xsl:with-param name="product-code">criterium_parameter_default_amount</xsl:with-param>
							<xsl:with-param name="override-amt-name">criterium_parameter_default_amount_value</xsl:with-param>
							<xsl:with-param name="required">N</xsl:with-param>
							<xsl:with-param name="show-currency">N</xsl:with-param>
							<xsl:with-param name="show-button">N</xsl:with-param>
						</xsl:call-template>
					</div>
		
					<!-- Parameter - Default Date value -->
					<div id="criterium_parameter_default_date_section" style="display:none">
						<xsl:call-template name="input-field">
							<xsl:with-param name="label">XSL_REPORT_CRITERIUM_PARAMETER_DEFAULT_VALUE</xsl:with-param>
							<xsl:with-param name="name">criterium_parameter_default_date_value</xsl:with-param>
							<xsl:with-param name="size">10</xsl:with-param>
							<xsl:with-param name="maxsize">10</xsl:with-param>
							<xsl:with-param name="fieldsize">small</xsl:with-param>
							<xsl:with-param name="type">date</xsl:with-param>
							<xsl:with-param name="swift-validate">N</xsl:with-param>
						</xsl:call-template>
					</div>
		
					<!-- Parameter - Default Values set value -->
					<div id="criterium_parameter_default_values_set_section" style="display:none">
						<xsl:call-template name="select-field">
							<xsl:with-param name="label">XSL_REPORT_CRITERIUM_PARAMETER_DEFAULT_VALUE</xsl:with-param>
							<xsl:with-param name="name">criterium_parameter_default_values_set</xsl:with-param>
						</xsl:call-template>							
					</div>
					</div>
		
					<!-- String value -->
					<div id="criterium_string_section" style="display:none">
						<xsl:call-template name="input-field">
							<xsl:with-param name="label">XSL_REPORT_FILTERDETAILS_VALUE</xsl:with-param>
							<xsl:with-param name="name">criterium_string_value</xsl:with-param>
							<xsl:with-param name="maxsize">35</xsl:with-param>
							<xsl:with-param name="swift-validate">N</xsl:with-param>
						</xsl:call-template>
					</div>
		
					<!-- Number value -->
					<div id="criterium_number_section" style="display:none">
						<xsl:call-template name="input-field">
							<xsl:with-param name="label">XSL_REPORT_FILTERDETAILS_VALUE</xsl:with-param>
							<xsl:with-param name="name">criterium_number_value</xsl:with-param>
							<xsl:with-param name="maxsize">3</xsl:with-param>
							<xsl:with-param name="swift-validate">N</xsl:with-param>
						</xsl:call-template>
					</div>
		
					<!-- Amount value -->
					<div id="criterium_amount_section" style="display:none">
						<xsl:call-template name="currency-field">
							<xsl:with-param name="label">XSL_REPORT_FILTERDETAILS_AMOUNT</xsl:with-param>
							<xsl:with-param name="override-amt-name">criterium_amount_value</xsl:with-param>
							<xsl:with-param name="product-code">criterium_amount</xsl:with-param>
							<xsl:with-param name="show-button">N</xsl:with-param>
							<xsl:with-param name="show-currency">N</xsl:with-param>
						</xsl:call-template>
					</div>
		
					<!-- Amount value -->
					<div id="account_no_section" style="display:none">
						<xsl:call-template name="select-field">
				   		<xsl:with-param name="label">XSL_REPORT_FILTERDETAILS_ACCOUNT_NO</xsl:with-param>
						<xsl:with-param name="name">criterium_account_no</xsl:with-param>
	     				<xsl:with-param name="size">20</xsl:with-param>
				      	<xsl:with-param name="options">
				    		<xsl:for-each select="account_no">
				     			<option>
					     			<xsl:value-of select="account_no"></xsl:value-of>
				    			</option>
				    		 </xsl:for-each>
				      	</xsl:with-param>
					 </xsl:call-template>
					</div>
					<!-- Date value -->
					<div id="criterium_date_section" style="display:none">
						<xsl:call-template name="input-field">
							<xsl:with-param name="label">XSL_REPORT_FILTERDETAILS_DATE</xsl:with-param>
							<xsl:with-param name="name">criterium_date_value</xsl:with-param>
							<xsl:with-param name="size">10</xsl:with-param>
							<xsl:with-param name="maxsize">10</xsl:with-param>
							<xsl:with-param name="fieldsize">small</xsl:with-param>
							<xsl:with-param name="type">date</xsl:with-param>
							<xsl:with-param name="swift-validate">N</xsl:with-param>
						</xsl:call-template>
					</div>
		
					<!-- Values set value -->
					<div id="criterium_values_set_section" style="display:none">
						<xsl:call-template name="select-field">
							<xsl:with-param name="label">XSL_REPORT_FILTERDETAILS_VALUE</xsl:with-param>
							<xsl:with-param name="name">criterium_values_set</xsl:with-param>
						</xsl:call-template>							
					</div>
		
					<!-- Pre-defined value section (valid for columns of type Date only) -->
					<div id="criterium_pre_defined_value_section" style="display:none">
					 <xsl:call-template name="multioption-group">
		     				  <xsl:with-param name="group-label">XSL_REPORT_FILTERDETAILS_PREDEFINED_VALUE_PLEASE_CHOOSE</xsl:with-param>
		     				  <xsl:with-param name="content">
		     				  <table>
 	 	 	 	              <tr>
		     				  <div id="criterium_parameter_default_date_1_row" class="field radio">
		     				  <td width="200px">
		     				   <label for="criterium_parameter_default_date_type_1">
		     				    <input dojoType="dijit.form.RadioButton" type="radio" name="criterium_parameter_default_date_type" id="criterium_parameter_default_date_type_1" value="01"/>
		     				    <xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CRITERIUM_PARAMETER_DATE_REPORT_EXECUTION_DATE')"/>
		     				   </label>
		     				    </td>
 	 	 	 	                <td>
		     				   <label for="criterium_parameter_default_date_report_exec_date_offset_1">
		     				     <input dojoType="dijit.form.RadioButton" disabled="true" type="radio" name="criterium_parameter_default_date_report_exec_date_offset" id="criterium_parameter_default_date_report_exec_date_offset_1" value="01"/>
		     				     +
		     				   </label>
		     				   </td>
		     				   <td>
		     				   <label for="criterium_parameter_default_date_report_exec_date_offset_2">
		     				     <input dojoType="dijit.form.RadioButton" disabled="true" type="radio" name="criterium_parameter_default_date_report_exec_date_offset" id="criterium_parameter_default_date_report_exec_date_offset_2" value="02"/>
		     				     -
		     				   </label>
		     				   </td>
		     				   <td>
		     				   <label for="criterium_parameter_default_date_report_exec_date_offset_days">
		     				     <div class="x-small" maxLength="3" disabled="true" id="criterium_parameter_default_date_report_exec_date_offset_days" name="criterium_parameter_default_date_report_exec_date_offset_days" dojoType="dijit.form.NumberTextBox" trim="true"/>
						 <xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CRITERIUM_PARAMETER_DEFAULT_VALUE_DAYS')"/>
		     				   </label>
		     				   </td>	
					  		</div>
					  		 </tr>
 	 	 	 	             <tr>
		     				  <div id="criterium_parameter_default_date_2_row" class="field radio">
		     				  <td width="200px">
		     				   <label for="criterium_parameter_default_date_type_2">
		     				    <input dojoType="dijit.form.RadioButton" type="radio" name="criterium_parameter_default_date_type" id="criterium_parameter_default_date_type_2" value="02"/>
						<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CRITERIUM_PARAMETER_DATE_FIRST_DAY_OF_CURRENT_MONTH')"/>
		     				   </label>
		     				    </td>
 	 	 	 	                <td>
		     				   <label for="criterium_parameter_default_date_first_day_of_month_offset_1">
		     				    <input dojoType="dijit.form.RadioButton" disabled="true" type="radio" name="criterium_parameter_default_date_first_day_of_month_offset" id="criterium_parameter_default_date_first_day_of_month_offset_1" value="01"/>
		     				    +
		     				   </label>
		     				   </td>
 	 	 	 	               <td>
		     				   <label for="criterium_parameter_default_date_first_day_of_month_offset_2">
		     				    <input dojoType="dijit.form.RadioButton" disabled="true" type="radio" name="criterium_parameter_default_date_first_day_of_month_offset" id="criterium_parameter_default_date_first_day_of_month_offset_2" value="02"/>
		     				    -
		     				   </label>
		     				    </td>
 	 	 	 	                <td>
		     				   <label for="criterium_parameter_default_date_first_day_of_month_offset_days">
		     				    <div class="x-small" maxLength="3" disabled="true" id="criterium_parameter_default_date_first_day_of_month_offset_days" name="criterium_parameter_default_date_first_day_of_month_offset_days" dojoType="dijit.form.NumberTextBox" trim="true" value=""/>
						<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CRITERIUM_PARAMETER_DEFAULT_VALUE_DAYS')"/>
		     				   </label>	
		     				   </td>   
					  </div>
					   </tr>
 	 	 	 	       <tr>
					  <div id="criterium_parameter_default_date_3_row" class="field radio">
					  <td width="200px">
					   <label for="criterium_parameter_default_date_type_3">
					    <input dojoType="dijit.form.RadioButton" type="radio" name="criterium_parameter_default_date_type" id="criterium_parameter_default_date_type_3" value="03"/>
						<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CRITERIUM_PARAMETER_DATE_LAST_DAY_OF_CURRENT_MONTH')"/>
					   </label>
					    </td>
 	 	 	 	        <td>
					   <label for="criterium_parameter_default_date_last_day_of_month_offset_1">
					    <input dojoType="dijit.form.RadioButton" disabled="true" type="radio" name="criterium_parameter_default_date_last_day_of_month_offset" id="criterium_parameter_default_date_last_day_of_month_offset_1" value="01"/>
					    +
					   </label>
					    </td>
 	 	 	 	        <td>
					   <label for="criterium_parameter_default_date_last_day_of_month_offset_2">
					    <input dojoType="dijit.form.RadioButton" disabled="true" type="radio" name="criterium_parameter_default_date_last_day_of_month_offset" id="criterium_parameter_default_date_last_day_of_month_offset_2" value="02"/>
					    -
					   </label>
					   </td>
 	 	 	 	       <td>
					   <label for="criterium_parameter_default_date_last_day_of_month_offset_days">
					    <div class="x-small" maxLength="3" disabled="true" id="criterium_parameter_default_date_last_day_of_month_offset_days" name="criterium_parameter_default_date_last_day_of_month_offset_days" dojoType="dijit.form.NumberTextBox" trim="true" value=""/>
						<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CRITERIUM_PARAMETER_DEFAULT_VALUE_DAYS')"/>
					   </label>
					   </td>
					  </div>
					   </tr>
 	 	 	 	       <tr>
					  <div id="criterium_parameter_default_date_4_row" class="field radio">
					  <td>
					   <label for="criterium_parameter_default_date_type">
					    <input dojoType="dijit.form.RadioButton" type="radio" name="criterium_parameter_default_date_type" id="criterium_parameter_default_date_type_4" value="04"/>
						<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CRITERIUM_PARAMETER_DATE_TODAY')"/>
					   </label>
					   </td>
					  </div>
					  </tr>
 	 	 	 	      <tr>
					  <div id="criterium_parameter_default_date_5_row" class="field radio">
					  <td>
					   <label for="criterium_parameter_default_date_type">
					    <input dojoType="dijit.form.RadioButton" type="radio" name="criterium_parameter_default_date_type" id="criterium_parameter_default_date_type_5" value="05"/>
						<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CRITERIUM_PARAMETER_DATE_TOMORROW')"/>
					   </label>
					   </td>
					  </div>
					  </tr>
 	 	 	 	      <tr>
					  <div id="criterium_parameter_default_date_6_row" class="field radio">
					  <td>
					   <label for="criterium_parameter_default_date_type">
						 <input dojoType="dijit.form.RadioButton" type="radio" name="criterium_parameter_default_date_type" id="criterium_parameter_default_date_type_6" value="06"/>
						 <xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CRITERIUM_PARAMETER_DATE_YESTERDAY')"/>
					   </label>
					   </td>
					  </div>
					  </tr>
 	 	 	 	    </table>
		     				  </xsl:with-param>
		     				 </xsl:call-template>
					</div>
					<p><br/></p>	<!-- TODO: remove this. Should be CSS -->
					<div class="dijitDialogPaneActionBar">
						<xsl:call-template name="label-wrapper">
							<xsl:with-param name="content">
								<button dojoType="dijit.form.Button" type="button" onClick="misys.submitCriteriumDialog()">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_SYSTEMFEATURES_OK')"/>
								</button>
								<button dojoType="dijit.form.Button" type="button">
									<xsl:attribute name="onClick">dijit.byId('criterium-dialog-template').hide();</xsl:attribute>
									<xsl:value-of select="localization:getGTPString($language, 'XSL_SYSTEMFEATURES_CANCEL')"/>
								</button>
							</xsl:with-param>
						</xsl:call-template>
					</div>
		</div>
		<!-- Dialog End -->
		<div id="criteria-template" style="display:none">
			<div class="clear">
				<div dojoAttachPoint="noItemLabelNode" class="empty-list-notice">
					<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_NO_CRITERIUM')"/>
				</div>
				<div dojoAttachPoint="itemsNode">
					<div dojoAttachPoint="containerNode"/>
				</div>
				<p><br/></p>
				<button dojoType="dijit.form.Button" type="button" dojoAttachEvent="onClick: addItem">
					<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ADD_CRITERIUM')"/>
				</button>
			</div>
		</div>
		
		<!-- ********** -->
		<!-- Aggregates -->
		<!-- ********** -->
		<!-- Dialog Start -->
		<div id="aggregate-dialog-template" style="display:none" class="widgetContainer">
			<xsl:attribute name="title">Confirmation</xsl:attribute>
				<!-- Column -->
				<xsl:call-template name="select-field">
					<xsl:with-param name="label">XSL_REPORT_GROUPINGDETAILS_COLUMN</xsl:with-param>
					<xsl:with-param name="name">aggregate_column</xsl:with-param>
					<xsl:with-param name="required">Y</xsl:with-param>
					<xsl:with-param name="options">
						<option value=""/>
					</xsl:with-param>
				</xsl:call-template>
				<!-- Type -->
				<xsl:call-template name="select-field">
					<xsl:with-param name="label">XSL_REPORT_GROUPINGDETAILS_AGGREGATE</xsl:with-param>
					<xsl:with-param name="name">aggregate_type</xsl:with-param>
					<xsl:with-param name="required">Y</xsl:with-param>
					<xsl:with-param name="options">
						<option value=""/>
					</xsl:with-param>
				</xsl:call-template>
				<!-- Equivalent currency -->
				<div id="aggregate_eqv_currency_section" style="display:none">
				   <xsl:call-template name="row-wrapper">
						<xsl:with-param name="label">XSL_REPORT_AGGREGATE_EQV_CURRENCY</xsl:with-param>
						<xsl:with-param name="id">aggregate_eqv_cur_code</xsl:with-param>
						<xsl:with-param name="content">
							<div trim="true" uppercase="true" dojoType="dijit.form.ValidationTextBox" class="x-small">
								<xsl:attribute name="name">aggregate_eqv_cur_code</xsl:attribute>
								<xsl:attribute name="id">aggregate_eqv_cur_code</xsl:attribute>
								<xsl:attribute name="maxLength">3</xsl:attribute>       
							</div>
							<xsl:call-template name="get-button">
								<xsl:with-param name="button-type">currency</xsl:with-param>
								<xsl:with-param name="id">aggregate_currency</xsl:with-param>
								<xsl:with-param name="override-product-code">aggregate_eqv</xsl:with-param>
							</xsl:call-template>
						</xsl:with-param>
					</xsl:call-template>
				</div>
				<div id="auto_determine_currency_section" style="display:none">
							<xsl:call-template name="checkbox-field">
								<xsl:with-param name="label">XSL_REPORT_AGGREGATE_USE_PRODUCT_CURRENCY</xsl:with-param>
								<xsl:with-param name="name">aggregate_use_product_currency</xsl:with-param>
							</xsl:call-template>
				</div>
		
				<!-- Label in the default language -->
				<xsl:call-template name="input-field">
					<xsl:with-param name="label" select="concat('XSL_REPORT_AGGREGATEDETAILS_LABEL_', $language)"/>
					<xsl:with-param name="required">Y</xsl:with-param>
					<xsl:with-param name="name" select="concat('aggregate_label_', $language)"/>
					<xsl:with-param name="swift-validate">N</xsl:with-param>
				    <xsl:with-param name="button-type">report-aggregate</xsl:with-param>					
				</xsl:call-template>
				
				<!-- Labels in other languages -->
				<div id="aggregate_labels_other_languages" style="display: none">
					<xsl:for-each select="$languages/languages/language">
						<xsl:variable name="selectedLanguage" select="."/>
						<xsl:if test="$selectedLanguage != $language">
							<xsl:call-template name="input-field">
								<xsl:with-param name="label" select="concat('XSL_REPORT_AGGREGATEDETAILS_LABEL_', $selectedLanguage)"/>
								<xsl:with-param name="name" select="concat('aggregate_label_', $selectedLanguage)"/>
							</xsl:call-template>
						</xsl:if>
					</xsl:for-each>
				</div>
				<div class="dijitDialogPaneActionBar">
					<xsl:call-template name="label-wrapper">
						<xsl:with-param name="content">
							<button dojoType="dijit.form.Button" type="button" onClick="misys.submitDialog('aggregate-dialog-template')">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_SYSTEMFEATURES_OK')"/>
							</button>
							<button dojoType="dijit.form.Button" type="button">
								<xsl:attribute name="onClick">dijit.byId('aggregate-dialog-template').hide();</xsl:attribute>
								<xsl:value-of select="localization:getGTPString($language, 'XSL_SYSTEMFEATURES_CANCEL')"/>
							</button>
						</xsl:with-param>
					</xsl:call-template>
				</div>
		</div>
		<!-- Dialog End -->
		<div id="aggregates-template" style="display:none">
			<div class="clear">
				<div dojoAttachPoint="noItemLabelNode" class="empty-list-notice">
					<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_NO_AGGREGATE')"/>
				</div>
				<div dojoAttachPoint="itemsNode">
					<div dojoAttachPoint="containerNode"/>
				</div>
				<p><br/></p>
				<button dojoType="dijit.form.Button" type="button" dojoAttachEvent="onClick: addItem" dojoAttachPoint="addButtonNode">
					<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ADD_AGGREGATE')"/>
				</button>
			</div>
		</div>
		
		<div id="filter-template" style="display:none">
			<div>
				<xsl:call-template name="fieldset-wrapper">
					<xsl:with-param name="legend">XSL_REPORT_FILTER</xsl:with-param>
					<xsl:with-param name="legend-type">indented-header</xsl:with-param>
					<xsl:with-param name="button-type">remove-item</xsl:with-param>
					<xsl:with-param name="content">
						&nbsp;
						<div dojoAttachPoint="criteriaNode"/>
					</xsl:with-param>
				</xsl:call-template>
			</div>
		</div>
		
		<div id="filters-template" style="display:none">
			<div>
				<div dojoAttachPoint="noItemLabelNode" class="empty-list-notice">
					<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_NO_FILTER')"/>
				</div>
				<div dojoAttachPoint="itemsNode">
					<div dojoAttachPoint="containerNode"/>
				</div>
				<p><br/></p>
				<button dojoType="dijit.form.Button" type="button" dojoAttachEvent="onClick: addItem">
					<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ADD_FILTER')"/>
				</button>
			</div>
		</div>

		<!-- ********* -->
		<!-- Entity -->
		<!-- ********* -->
		<!-- Dialog Start -->
		<div id="entity-dialog-template" style="display:none" class="widgetContainer">
				<xsl:attribute name="title">Confirmation</xsl:attribute>
				<!-- Customer entity -->
				 <xsl:call-template name="entity-field">
				 	<xsl:with-param name="name">report_entity</xsl:with-param>
		       		<xsl:with-param name="button-type">entity</xsl:with-param>
		       		<xsl:with-param name="entity-label">XSL_JURISDICTION_ENTITY</xsl:with-param>
		      		<xsl:with-param name="required">Y</xsl:with-param>
		      </xsl:call-template>
				<div class="dijitDialogPaneActionBar">
					<xsl:call-template name="label-wrapper">
						<xsl:with-param name="content">
							<button dojoType="dijit.form.Button" type="button" id="entityOkButton" onClick="misys.submitDialog('entity-dialog-template')">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_SYSTEMFEATURES_OK')"/>
							</button>
							<button dojoType="dijit.form.Button" type="button" id="entityCancelButton">
								<xsl:attribute name="onmouseup">dijit.byId('entity-dialog-template').hide();</xsl:attribute>
								<xsl:value-of select="localization:getGTPString($language, 'XSL_SYSTEMFEATURES_CANCEL')"/>
							</button>
						</xsl:with-param>
					</xsl:call-template>
				</div>
		</div>
		<!-- Dialog End -->
		<div id="entities-template" style="display:none">
			<div class="clear">
				<p dojoAttachPoint="noItemLabelNode" class="empty-list-notice">
					<xsl:value-of select="localization:getGTPString($language, 'XSL_GUARANTEE_NO_ENTITY_SETUP')"/>
				</p>
				<div dojoAttachPoint="itemsNode">
					<div dojoAttachPoint="containerNode"/>
				</div>
				<div dojoType="dijit.form.Button" type="button" id="addEntityButton" dojoAttachEvent="onClick: addItem" dojoAttachPoint="addButtonNode">
					<xsl:value-of select="localization:getGTPString($language, 'XSL_GUARANTEE_ADD_ENTITY')"/>
				</div>
			</div>
		</div>
		<div>
         <xsl:attribute name="id"><xsl:value-of select="$displaymode"/></xsl:attribute>


		<xsl:call-template name="form-wrapper">
			<xsl:with-param name="name" select="$main-form-name"/>
			<xsl:with-param name="validating">Y</xsl:with-param>
			<xsl:with-param name="content">

				<!--  Display common menu.  -->
				<xsl:call-template name="system-menu">
				 <xsl:with-param name="submit-type">
				  <xsl:choose>
				   <xsl:when test="$isTemplate = 'true'">SAVE_REPORT_TEMPLATE</xsl:when>
				   <xsl:when test="$isBankTemplate = 'true'">SAVE_REPORT_TEMPLATE</xsl:when>
				   <xsl:otherwise>SYSTEM_SUBMIT</xsl:otherwise>
				  </xsl:choose>
				 </xsl:with-param>
				</xsl:call-template>
   		      
				<xsl:call-template name="general-details"/>
				<xsl:call-template name="entities"/>
				
				<xsl:call-template name="products"/>
				
				<xsl:call-template name="inputsources"/>	
				
				<xsl:call-template name="columns"/>
				
				
				
				<xsl:call-template name="parameters"/>
				
				<xsl:call-template name="filters"/>
				
				<xsl:call-template name="overall-aggregates"/>
				
				<xsl:call-template name="grouping"/>
				
				<xsl:call-template name="chart"/>

				<xsl:call-template name="system-menu">
					<xsl:with-param name="second-menu">Y</xsl:with-param>
					<xsl:with-param name="submit-type">
				  <xsl:choose>
				    <xsl:when test="$isTemplate = 'true'">SAVE_REPORT_TEMPLATE</xsl:when>
				   <xsl:when test="$isBankTemplate = 'true'">SAVE_REPORT_TEMPLATE</xsl:when>
				   <xsl:otherwise>SYSTEM_SUBMIT</xsl:otherwise>
				  </xsl:choose>
				 </xsl:with-param>
				</xsl:call-template>
			</xsl:with-param>
		</xsl:call-template>
		
	    <!-- The form that's submitted -->
	    <xsl:call-template name="realform"/>


		<!-- 
		<table border="0" width="100%" style="display:none">
			<tr>
				<td align="center">
					<table border="0">
						<tr>
							<td align="left">
								<p>
									<br/>
								</p>
								
								<form name="fakeform0" onsubmit="return false;">
									<table border="0" width="570" cellpadding="0" cellspacing="0">
										<tr>
											<td class="FORMH1" colspan="3">
												<b>
													<xsl:value-of select="localization:getGTPString($language, 'XSL_HEADER_GENERAL_DETAILS')"/>
												</b>
											</td>
										</tr>
									</table>
									<br/>
									<table border="0" width="570" cellpadding="0" cellspacing="0">
										<tr>
											<td width="40">&nbsp;</td>
											<td width="150">
												<font class="FORMMANDATORY">
													<xsl:choose>
														<xsl:when test="($isTemplate = 'true') or ($isBankTemplate = 'true')">
															<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_TEMPLATE_NAME')"/>
														</xsl:when>
														<xsl:otherwise>
															<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_NAME')"/>
														</xsl:otherwise>
													</xsl:choose>
												</font>
											</td>
											<td>
												<input type="text" size="35" maxlength="35" name="report_name" onblur="fncRestoreInputStyle('fakeform0','report_name');">
													<xsl:attribute name="value"><xsl:value-of select="name"/></xsl:attribute>
												</input>
												<input type="hidden" name="report_id">
													<xsl:attribute name="value"><xsl:value-of select="report_id"/></xsl:attribute>
												</input>
											</td>
										</tr>
										<tr>
											<td width="40">&nbsp;</td>
											<td colspan="2">

											</td>
										</tr>
										<tr><td colspan="3">&nbsp;</td></tr>
										<tr><td colspan="3">&nbsp;</td></tr>
										<tr>
											<td width="40">&nbsp;</td>
											<td colspan="2">
												<input type="checkbox" name="executable_enable">
													<xsl:if test="executable_flag[.='Y']">
														<xsl:attribute name="checked"/>
													</xsl:if>
												</input>
												<xsl:choose>
													<xsl:when test="($isTemplate = 'true') or ($isBankTemplate = 'true')">
														<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_TEMPLATE_EXECUTABLE_FLAG')"/>
													</xsl:when>
													<xsl:otherwise>
														<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EXECUTABLE_FLAG')"/>
													</xsl:otherwise>
												</xsl:choose>
											</td>
										</tr>
										<xsl:if test="($isTemplate != 'true') and ($isBankTemplate != 'true') and ($all_banks_flag = 'Y')">
											<tr>
												<td width="40">&nbsp;</td>
												<td colspan="2">
													<input type="checkbox" name="all_banks">
														<xsl:if test="all_banks_flag = 'Y'">
															<xsl:attribute name="checked"/>
														</xsl:if>
													</input>
													<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BANKGROUP_DISPLAY_ALL_BANKS')"/>
												</td>
											</tr>
										</xsl:if>
										</table>
										
										<table>
										<tr><td colspan="3">&nbsp;</td></tr>
										<tr>
											<td width="40">&nbsp;</td>
											<td width="150">
												<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_MAX_NB_LINES')"/>
											</td>
											<td>
												<table border="0" width="100%" cellpadding="0" cellspacing="0">
													<tr>
														<td>
															<input type="text" size="3" maxlength="3" name="max_nb_lines" onblur="fncRestoreInputStyle('fakeform0','max_nb_lines'); fncCheckMaximumNbOfLines(this);">
																<xsl:attribute name="value">
																	<xsl:choose>
																		<xsl:when test="not(@page) or @page[.='']">25</xsl:when>
																		<xsl:otherwise><xsl:value-of select="@page"/></xsl:otherwise>
																	</xsl:choose>
																</xsl:attribute>
															</input>
														</td>
														<td align="right">
														</td>
													</tr>
												</table>
											</td>
										</tr>
									</table>
									<p>
										<br/>
									</p>
									
									<xsl:apply-templates select="definition"/>
									
								</form>
								
								<form name="realform" method="POST">
										<xsl:if test="security:isBank($rundata)">
											<xsl:attribute name="action">/gtp/screen/BankSystemFeaturesScreen</xsl:attribute>
										</xsl:if>
										<xsl:if test="security:isCustomer($rundata)">
											<xsl:attribute name="action">/gtp/screen/CustomerSystemFeaturesScreen</xsl:attribute>
										</xsl:if>
										<xsl:if test="$isBankTemplate ='true'">
											<input type="hidden" name="option" value="BANK_TEMPLATE"/>
										</xsl:if>
										<input type="hidden" name="operation" value="REPORT_SAVE"/>
										<input type="hidden" name="TransactionData"/>
								</form>
									
							</td>
						</tr>
					</table>
				</td>
			</tr>
		</table>-->
		
    </div>		
	</xsl:template>
	
	<!--
	Report Realform.
	-->
	<xsl:template name="realform">
		<xsl:call-template name="form-wrapper">
			<xsl:with-param name="name">realform</xsl:with-param>
			<xsl:with-param name="action" select="$realform-action"/>
			<xsl:with-param name="content">
				<div class="widgetContainer">
				<xsl:call-template name="hidden-field">
					<xsl:with-param name="name">operation</xsl:with-param>
					<xsl:with-param name="id">realform_operation</xsl:with-param>
					<xsl:with-param name="value">
						<xsl:value-of select="$operation"/>
					</xsl:with-param>
				</xsl:call-template>
				<xsl:if test="$isBankTemplate = 'true'">
				 <xsl:call-template name="hidden-field">
					<xsl:with-param name="name">option</xsl:with-param>
					<xsl:with-param name="value">BANK_TEMPLATE</xsl:with-param>
				 </xsl:call-template>
				</xsl:if>
				<xsl:call-template name="hidden-field">
					<xsl:with-param name="name">TransactionData</xsl:with-param>
					<xsl:with-param name="value"/>
				</xsl:call-template>
				<xsl:call-template name="e2ee_transaction"/>
				<xsl:call-template name="hidden-field">
					<xsl:with-param name="name">swiftregexValue</xsl:with-param>
					<xsl:with-param name="value"><xsl:value-of select="defaultresource:getResource('SWIFT_VALIDATION_REGEX')"/></xsl:with-param>
				</xsl:call-template>
				</div>
			</xsl:with-param>
		</xsl:call-template>
	</xsl:template>

	<!--
	General Details Fieldset. 
	-->
	<xsl:template name="general-details">
		<xsl:call-template name="fieldset-wrapper">
			<xsl:with-param name="legend">XSL_HEADER_GENERAL_DETAILS</xsl:with-param>
			<xsl:with-param name="content">
				<xsl:call-template name="report-general-details"/>
			</xsl:with-param>
		</xsl:call-template>
	</xsl:template>

	<xsl:template name="report-general-details">
		<div>
		
		<xsl:variable name="actualReportId">
			<xsl:choose>
				<xsl:when test="string-length(report_id) = 0"><xsl:value-of select="$reportId"/></xsl:when>
				<xsl:otherwise><xsl:value-of select="report_id"/></xsl:otherwise>
			</xsl:choose>
		</xsl:variable>
		
		<!-- Report Id (hidden field) -->
		<xsl:call-template name="hidden-field">
			<xsl:with-param name="name">report_id</xsl:with-param>
			<xsl:with-param name="value"><xsl:value-of select="$actualReportId"/></xsl:with-param>
		</xsl:call-template>
		
		<!-- Security token (hidden field) -->
		<xsl:call-template name="hidden-field">
	       	<xsl:with-param name="name">token</xsl:with-param>
	       	<xsl:with-param name="value"><xsl:value-of select="$token"/></xsl:with-param>
	    </xsl:call-template>
		<xsl:call-template name="hidden-field">
			<xsl:with-param name="name">duplicateColumnsAllowed</xsl:with-param>
			<xsl:with-param name="value"><xsl:value-of select="defaultresource:getResource('REPORT_DUPLICATE_COLUMNS_ALLOWED')"/></xsl:with-param>
			</xsl:call-template>
		<!-- Equivalent currency (hidden field) -->
		<xsl:call-template name="hidden-field">
			<xsl:with-param name="name">equivalent_currency</xsl:with-param>
			<xsl:with-param name="value"><xsl:value-of select="equivalentCurrency"/></xsl:with-param>
		</xsl:call-template>
		<xsl:call-template name="localization-dialog"/>
		
		<xsl:call-template name="hidden-field">
       		<xsl:with-param name="name">isSwift2019Enabled</xsl:with-param>
	      	<xsl:with-param name="value"><xsl:value-of select="defaultresource:isSwift2019Enabled()"/></xsl:with-param>
      	</xsl:call-template>
		
		<!-- Languages (hidden fields) -->
		<xsl:for-each select="$languages/languages/language">
			<xsl:call-template name="hidden-field">
				<xsl:with-param name="name">language_<xsl:value-of select="."/></xsl:with-param>
				<xsl:with-param name="value"><xsl:value-of select="."/></xsl:with-param>
			</xsl:call-template>
		</xsl:for-each>
		
		<!-- Report Name / Report Template Name-->
		<xsl:call-template name="input-field">
			<xsl:with-param name="label">
				<xsl:choose>
					<xsl:when test="($isTemplate = 'true') or ($isBankTemplate = 'true')">XSL_REPORT_TEMPLATE_NAME</xsl:when>
					<xsl:otherwise>XSL_REPORT_NAME</xsl:otherwise>
				</xsl:choose>
			</xsl:with-param>
			<xsl:with-param name="name">report_name</xsl:with-param>
			<xsl:with-param name="required">Y</xsl:with-param>
			<xsl:with-param name="maxsize">35</xsl:with-param>
			<xsl:with-param name="value"><xsl:value-of select="name"/></xsl:with-param>
			<xsl:with-param name="regular-expression"><xsl:value-of select="defaultresource:getResource('REPORT_DESIGNER_REPORT_NAME_REGEX')"/></xsl:with-param>
		</xsl:call-template>
		
		<!-- Report Description / Report Template Description-->
		<xsl:call-template name="input-field">
			<xsl:with-param name="label">
				<xsl:choose>
					<xsl:when test="($isTemplate = 'true') or ($isBankTemplate = 'true')">XSL_REPORT_TEMPLATE_DESCRIPTION</xsl:when>
					<xsl:otherwise>XSL_REPORT_DESCRIPTION</xsl:otherwise>
				</xsl:choose>
			</xsl:with-param>
			<xsl:with-param name="name">report_desc</xsl:with-param>
			<xsl:with-param name="required">Y</xsl:with-param>
			<xsl:with-param name="size">45</xsl:with-param>
			<xsl:with-param name="maxsize">255</xsl:with-param>
			<xsl:with-param name="value"><xsl:value-of select="description"/></xsl:with-param>
			<xsl:with-param name="regular-expression"><xsl:value-of select="defaultresource:getResource('REPORT_DESIGNER_REPORT_DESCRIPTION_REGEX')"/></xsl:with-param>
		</xsl:call-template>
		
		<xsl:call-template name="multioption-group">
			<xsl:with-param name="group-label"/>
			<xsl:with-param name="content">
	
				<!-- Executable Report -->
				<xsl:call-template name="checkbox-field">
					<xsl:with-param name="label">
						<xsl:choose>
							<xsl:when test="($isTemplate = 'true') or ($isBankTemplate = 'true')">XSL_REPORT_TEMPLATE_EXECUTABLE_FLAG</xsl:when>
							<xsl:otherwise>XSL_REPORT_EXECUTABLE_FLAG</xsl:otherwise>
						</xsl:choose>
					</xsl:with-param>
					<xsl:with-param name="name">executable_flag</xsl:with-param>
				</xsl:call-template>

				<!-- Report executable by all banks (for bankgroup users only) -->
				<xsl:if test="($isTemplate != 'true') and ($isBankTemplate != 'true') and ($all_banks_flag = 'Y')">
					<xsl:call-template name="checkbox-field">
						<xsl:with-param name="label">XSL_REPORT_BANKGROUP_DISPLAY_ALL_BANKS</xsl:with-param>
						<xsl:with-param name="name">all_banks_flag</xsl:with-param>
					</xsl:call-template>
				</xsl:if>
		
			</xsl:with-param>
		</xsl:call-template>
		
		
			
		<div id="standard_report_section" style="display:none">
		<xsl:call-template name="input-field">
			<xsl:with-param name="name">standard_report</xsl:with-param>
			<xsl:with-param name="value"><xsl:value-of select="standard_report"/></xsl:with-param>
		</xsl:call-template>
		</div>
		<!-- Number of Lines Per Page -->
		<div id="max-nb-lines-section">
		<xsl:call-template name="input-field">
			<xsl:with-param name="label">XSL_REPORT_MAX_NB_LINES</xsl:with-param>
			<xsl:with-param name="name">max_nb_lines</xsl:with-param>
			<xsl:with-param name="required">N</xsl:with-param>
			<xsl:with-param name="size">2</xsl:with-param>
			<xsl:with-param name="maxsize">3</xsl:with-param>
			<!-- <xsl:with-param name="required">Y</xsl:with-param> -->
			<xsl:with-param name="fieldsize">small</xsl:with-param>
			<xsl:with-param name="value">
				<xsl:choose>
					<xsl:when test="not(definition/listdef/@page) or definition/listdef/@page[.='']">25</xsl:when>
					<xsl:otherwise><xsl:value-of select="definition/listdef/@page"/></xsl:otherwise>
				</xsl:choose>
			</xsl:with-param>
			<xsl:with-param name="type">integer</xsl:with-param>
			<xsl:with-param name="override-constraints">{min:1,pattern: '###'}</xsl:with-param>
		</xsl:call-template>
		</div>
		
			<div id="choose-product">
		<xsl:if test="(securityCheck:hasPermission($rundata,'system_feature_report_bank_access')  and (security:isCustomer($rundata) != 'true')) or (securityCheck:hasPermission($rundata,'system_feature_report_cust_access') and security:isCustomer($rundata)) ">
				<xsl:call-template name="multioption-group">
					<xsl:with-param name="content">
					     <xsl:call-template name="radio-field">
					      <xsl:with-param name="label">XSL_REPORT_OPTION_PRODUCT</xsl:with-param>
					      <xsl:with-param name="name">product_type</xsl:with-param>
					      <xsl:with-param name="id">product_type</xsl:with-param>
					      <xsl:with-param name="value">01</xsl:with-param>
					     </xsl:call-template>
					     <xsl:call-template name="radio-field">
					      <xsl:with-param name="label">XSL_REPORT_OPTION_SYSTEM</xsl:with-param>
					      <xsl:with-param name="name">product_type</xsl:with-param>
					      <xsl:with-param name="id">system_type</xsl:with-param>
					      <xsl:with-param name="value">02</xsl:with-param>
					     </xsl:call-template>
					</xsl:with-param>
				</xsl:call-template>
				</xsl:if>
				  <xsl:call-template name="hidden-field">
       						<xsl:with-param name="name">report_type</xsl:with-param>
       						<xsl:with-param name="value"><xsl:value-of select="report_type"/></xsl:with-param>
      				</xsl:call-template>
					
			  </div>
		</div>
	</xsl:template>
  
  <!-- ************************************************************************** -->
	<!--                          CUSTOMERS - START                                 -->
	<!-- ************************************************************************** -->
	<xsl:template name="build-entities-dojo-items">
		<xsl:param name="items"/>
		<div dojoType="misys.report.widget.Entities" dialogId="entity-dialog-template" gridId="entities-grid" id="entities">
			<xsl:attribute name="headers">
				<xsl:value-of select="localization:getGTPString($language, 'ENTITY')"/>
			</xsl:attribute>
			<xsl:attribute name="dialogAddItemTitle"><xsl:value-of select="localization:getGTPString($language, 'XSL_GUARANTEE_ADD_ENTITY')"/></xsl:attribute>
			<xsl:for-each select="$items">
				<xsl:variable name="entity" select="."/>
				<xsl:variable name="position" select="position()" />
				<div dojoType="misys.report.widget.Entity">
					<xsl:attribute name="Id">entity_<xsl:value-of select="$position"/></xsl:attribute>
					<xsl:attribute name="abbv_name"><xsl:value-of select="$entity/abbv_name"/></xsl:attribute>
				</div>
			</xsl:for-each>
		</div>
	</xsl:template>
	<!--
	Products Fieldset. 
	-->
	<xsl:template name="products">
		<xsl:call-template name="fieldset-wrapper">
			<xsl:with-param name="legend">XSL_REPORT_PRODUCTS</xsl:with-param>
			<xsl:with-param name="content">

				<xsl:call-template name="multioption-group">
					<xsl:with-param name="group-label"/>
					<xsl:with-param name="content">
						<!-- Multi-product -->
						<xsl:call-template name="checkbox-field">
							<xsl:with-param name="label">XSL_REPORT_MULTI_PRODUCT</xsl:with-param>
							<xsl:with-param name="name">multi_product</xsl:with-param>
							<xsl:with-param name="value"><xsl:value-of select="definition/listdef/multiProduct"/></xsl:with-param>
							<!-- <xsl:with-param name="checked"><xsl:value-of select="listdef/multiProduct"/></xsl:with-param>-->
						</xsl:call-template>
					</xsl:with-param>
				</xsl:call-template>					
				<!-- Multi-Product items -->
				<div id="multi_product_section" style="display:none">
					<xsl:variable name="productItems">
							<xsl:for-each select="definition/listdef/candidate"><xsl:value-of select="@name"/>,</xsl:for-each>
					</xsl:variable>
					<xsl:call-template name="build-products-dojo-items">
						<xsl:with-param name="items" select="$productItems"/>
					</xsl:call-template>
				</div>
				<!-- Single Product -->
				<div id="single_product_section" style="display:none">
					<xsl:call-template name="select-field">
						<xsl:with-param name="label">XSL_REPORT_PRODUCT</xsl:with-param>
						<xsl:with-param name="name">single_product</xsl:with-param>
						<xsl:with-param name="required">Y</xsl:with-param>
						<xsl:with-param name="options">
							<xsl:call-template name="single-product-codes"/>
						</xsl:with-param>
						<xsl:with-param name="value">
							<xsl:if test="definition/listdef/multiProduct != 'Y'">
								<xsl:variable name="singleProductCode">
									<xsl:value-of select="substring-before(definition/listdef/candidate/@name, ',')"/>
								</xsl:variable>
								<xsl:choose>
									<xsl:when test="$singleProductCode != ''">
										<xsl:value-of select="$singleProductCode"/>
									</xsl:when>
									<xsl:otherwise>
										<xsl:value-of select="definition/listdef/candidate/@name"/>
									</xsl:otherwise>
								</xsl:choose>
							</xsl:if>
						</xsl:with-param>
					</xsl:call-template>							
				</div>
				
				
				<div id="system_feture_section" style="display:none">
				
					<xsl:call-template name="select-field">
						<xsl:with-param name="label">XSL_REPORT_SYFEATURE</xsl:with-param>
						<xsl:with-param name="name">system_product</xsl:with-param>
						<xsl:with-param name="required">Y</xsl:with-param>
						<xsl:with-param name="options">
							<xsl:call-template name="system-feture-codes"/>
						</xsl:with-param>
						<xsl:with-param name="value">
							<xsl:if test="definition/listdef/multiProduct != 'Y'">
								<xsl:variable name="systemProductCode">
									<xsl:value-of select="substring-before(definition/listdef/product_code, ',')"/>
								</xsl:variable>
								<xsl:choose>
									<xsl:when test="$systemProductCode != ''">
										<xsl:value-of select="$systemProductCode"/>
									</xsl:when>
									<xsl:otherwise>
										<xsl:value-of select="definition/listdef/product_code"/>
									</xsl:otherwise>
								</xsl:choose>
							</xsl:if>
						</xsl:with-param>
					</xsl:call-template>
											
				</div>
			
			</xsl:with-param>
		</xsl:call-template>
	</xsl:template>

	<!--
	Columns Fieldset. 
	-->
	<xsl:template name="columns">
		<div id="columns-section" style="display:none">
		<xsl:call-template name="fieldset-wrapper">
			<xsl:with-param name="legend">XSL_REPORT_DISPLAYED_COLUMNS</xsl:with-param>
			<xsl:with-param name="content">
				<!-- Executable Report -->
				<xsl:call-template name="checkbox-field">
					<xsl:with-param name="label">XSL_REPORT_USE_ABSOLUTE_COLUMN_WIDTH</xsl:with-param>
					<xsl:with-param name="name">use_absolute_width</xsl:with-param>
					<xsl:with-param name="value"><xsl:value-of select="definition/listdef/use_absolute_width"/></xsl:with-param>
				</xsl:call-template>
				<!-- Products grid -->
				<xsl:call-template name="build-columns-dojo-items">
					<xsl:with-param name="items" select="definition/listdef/column[not(@hidden)]"/>
				</xsl:call-template>
				<!-- Order list -->
				<xsl:call-template name="checkbox-field">
					<xsl:with-param name="label">XSL_REPORT_ORDER_LIST_BY_DEFAULT</xsl:with-param>
					<xsl:with-param name="name">order_list_by_default</xsl:with-param>
					<xsl:with-param name="value"><xsl:value-of select="definition/listdef/order_list_by_default"/></xsl:with-param>
				</xsl:call-template>
				<!-- Order list section -->
				<div id="order_details_section" style="display:none">
					<!-- Order column -->
					<xsl:call-template name="select-field">
						<xsl:with-param name="label">XSL_REPORT_ORDER_COLUMN</xsl:with-param>
						<xsl:with-param name="name">order_column</xsl:with-param>
						<xsl:with-param name="options">
							<option value=""/>
						</xsl:with-param>
					</xsl:call-template>
					<!-- Select values are not created until the page is loaded, so we set value in an onLoad -->
					<script>
					 dojo.subscribe('formOnLoadEventsPerformed', function(){
					  if(dijit.byId('order_list_by_default').get('checked')) {
					   dijit.byId('order_column').set('value', '<xsl:value-of select="definition/listdef/@default_order"/>');
					  }
					 });
					</script>
					<!-- Order type -->
					<xsl:call-template name="select-field">
						<xsl:with-param name="label">XSL_REPORT_ORDER_TYPE</xsl:with-param>
						<xsl:with-param name="name">order_type</xsl:with-param>
						<xsl:with-param name="value"><xsl:value-of select="definition/listdef/@default_order_type"/></xsl:with-param>
						<xsl:with-param name="options">
							<option value="a">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ORDER_ASCENDING')"/>
							</option>
							<option value="d">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ORDER_DESCENDING')"/>
							</option>
						</xsl:with-param>
					</xsl:call-template>
				</div>
			</xsl:with-param>
		</xsl:call-template>
		</div>
	</xsl:template>
	
	<xsl:template name="inputsources">
		<div id="input-source-section" style="display:none">
				<xsl:call-template name="fieldset-wrapper">
					<xsl:with-param name="legend">XSL_REPORT_INPUT_SOURCES</xsl:with-param>
					<xsl:with-param name="content">
						<div id="input_source_section">
							<xsl:call-template name="input-field">
								<xsl:with-param name="label">XSL_REPORT_INPUT_SOURCE_TYPE</xsl:with-param>
								<xsl:with-param name="name">input_source_type</xsl:with-param>
							</xsl:call-template>
						</div>
					</xsl:with-param>
				</xsl:call-template>
		</div>
	</xsl:template>
	
	<!--
	Columns Fieldset. 
	-->
	<xsl:template name="entities">
		<div id="entities-section">
		<xsl:if test="security:isCustomer($rundata)">
			<xsl:if test="utils:getUserEntitiesSize($rundata)">
				<xsl:if test="securityCheck:hasPermission($rundata,'report_entity_modify')">
					<xsl:call-template name="fieldset-wrapper">
						<xsl:with-param name="legend">XSL_REPORT_DISPLAYED_ENTITY</xsl:with-param>
						<xsl:with-param name="content">
							<!-- Executable Report -->
							<!-- <xsl:call-template name="checkbox-field">
								<xsl:with-param name="label">XSL_REPORT_USE_ABSOLUTE_COLUMN_WIDTH</xsl:with-param>
								<xsl:with-param name="name">use_absolute_width_1</xsl:with-param>
								<xsl:with-param name="value"><xsl:value-of select="definition/listdef/use_absolute_width"/></xsl:with-param>
							</xsl:call-template> -->
							<div style="display:none;">entitie</div>
							<xsl:call-template name="build-entities-dojo-items">
								<xsl:with-param name="items" select="entities/entity"/>
							</xsl:call-template> 
						</xsl:with-param>
					</xsl:call-template>
				</xsl:if>
			</xsl:if>
		</xsl:if>
				
		</div>
	 </xsl:template>
		


	<!--
	Parameters Fieldset. 
	-->
	<xsl:template name="parameters">
		<div id="parameters-section" style="display:none">
		<xsl:call-template name="fieldset-wrapper">
			<xsl:with-param name="legend">XSL_REPORT_PARAMETERS</xsl:with-param>
			<xsl:with-param name="content">
				&nbsp;
				<xsl:call-template name="build-parameters-dojo-items">
					<xsl:with-param name="items" select="definition/listdef/parameter[@name != 'export_list' and not(@autogenerated)]"/>
				</xsl:call-template>
			</xsl:with-param>
		</xsl:call-template>
		</div>
	</xsl:template>

	
	<!--
	Filters Fieldset. 
	-->
	<xsl:template name="filters">
		<div id="filters-section" style="display:none">
		<xsl:call-template name="fieldset-wrapper">
			<xsl:with-param name="legend">XSL_REPORT_FILTERS</xsl:with-param>
			<xsl:with-param name="content">
				&nbsp;
				<xsl:call-template name="report-filters"/>
			</xsl:with-param>
		</xsl:call-template>
		</div>
	</xsl:template>

	<xsl:template name="report-filters">
		<div dojotype="misys.report.widget.Filters" id="filters">
			<xsl:apply-templates select="definition/listdef/candidate[1]/filter"/>
		</div>
		
	</xsl:template>

	<xsl:template match="filter">
		<div dojotype="misys.report.widget.Filter">
			<div dojotype="misys.report.widget.Criteria" dialogId="criterium-dialog-template">
				<xsl:attribute name="dialogAddItemTitle"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ADD_CRITERIUM')"/></xsl:attribute>
				<xsl:attribute name="dialogUpdateItemTitle"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UPDATE_CRITERIUM')"/></xsl:attribute>
				<xsl:apply-templates select="./criteria"/>
			</div>
		</div>
	</xsl:template>
	
	<xsl:template match="criteria">
		<xsl:variable name="parameterValue"><xsl:value-of select="value"/></xsl:variable>
		<div dojotype="misys.report.widget.Criterium">
			<xsl:attribute name="column"><xsl:value-of select="column/@name"/></xsl:attribute>
			<xsl:attribute name="column_type"><xsl:value-of select="column/@type"/></xsl:attribute>
			<xsl:attribute name="operator"><xsl:value-of select="operator/@type"/></xsl:attribute>
			<xsl:attribute name="value_type"><xsl:value-of select="value/@type"/></xsl:attribute>
			<xsl:attribute name="parameter">
				<xsl:if test="value/@type = 'parameter' and count(//report/definition/listdef/parameter[@name = $parameterValue and @autogenerated='y']) = 0">
					<xsl:value-of select="value"/>
				</xsl:if>
			</xsl:attribute>
			<xsl:attribute name="string_value">
				<xsl:if test="value/@type = 'string'">
					<xsl:value-of select="value"/>
				</xsl:if>
			</xsl:attribute>
			<xsl:attribute name="number_value"/>
			<xsl:variable name="amValue" select="substring-before(value,'@')"/>
     		<xsl:attribute name="amount_value">
			<xsl:if test="column/@type = 'Amount'">
		    	<xsl:value-of select="utils:bigDecimalToAmountString($amValue,'',$language)"/>
			</xsl:if>
			</xsl:attribute>
			<xsl:attribute name="date_value"/>
			<xsl:attribute name="values_set"/>
			
			<!-- Pre-defined values for dates only -->
			<xsl:if test="value/@type = 'parameter' and count(//report/definition/listdef/parameter[@name = $parameterValue and @autogenerated='y']) = 1">
				<xsl:variable name="autogeneratedParameter" select="//report/definition/listdef/parameter[@name = $parameterValue and @autogenerated='y']"/>

				<xsl:choose>
					<xsl:when test="count($autogeneratedParameter/default/execution_date) = 1">
						<xsl:attribute name="default_date_type">01</xsl:attribute>
						<xsl:if test="$autogeneratedParameter/default/execution_date/@day_offset[. != '']">
							<xsl:choose>
								<xsl:when test="starts-with($autogeneratedParameter/default/execution_date/@day_offset, '-')">
									<xsl:attribute name="default_date_report_exec_date_offset">02</xsl:attribute>
								</xsl:when>
								<xsl:otherwise>
									<xsl:attribute name="default_date_report_exec_date_offset">01</xsl:attribute>
								</xsl:otherwise>
							</xsl:choose>
							<xsl:attribute name="default_date_report_exec_date_offset_days">
								<xsl:value-of select="translate($autogeneratedParameter/default/execution_date/@day_offset, '-', '')"/>
							</xsl:attribute>
						</xsl:if>
					</xsl:when>
					<xsl:when test="count($autogeneratedParameter/default/first_day) = 1">
						<xsl:attribute name="default_date_type">02</xsl:attribute>
						<xsl:if test="$autogeneratedParameter/default/first_day/@day_offset[. != '']">
							<xsl:choose>
								<xsl:when test="starts-with($autogeneratedParameter/default/first_day/@day_offset, '-')">
									<xsl:attribute name="default_date_first_day_of_month_offset">02</xsl:attribute>
								</xsl:when>
								<xsl:otherwise>
									<xsl:attribute name="default_date_first_day_of_month_offset">01</xsl:attribute>
								</xsl:otherwise>
							</xsl:choose>
							<xsl:attribute name="default_date_first_day_of_month_offset_days">
								<xsl:value-of select="translate($autogeneratedParameter/default/first_day/@day_offset, '-', '')"/>
							</xsl:attribute>
						</xsl:if>
					</xsl:when>
					<xsl:when test="count($autogeneratedParameter/default/last_day) = 1">
						<xsl:attribute name="default_date_type">03</xsl:attribute>
						<xsl:if test="$autogeneratedParameter/default/last_day/@day_offset[. != '']">	
							<xsl:choose>
								<xsl:when test="starts-with($autogeneratedParameter/default/last_day/@day_offset, '-')">
									<xsl:attribute name="default_date_last_day_of_month_offset">02</xsl:attribute>
								</xsl:when>
								<xsl:otherwise>
									<xsl:attribute name="default_date_last_day_of_month_offset">01</xsl:attribute>
								</xsl:otherwise>
							</xsl:choose>
							<xsl:attribute name="default_date_last_day_of_month_offset_days">
								<xsl:value-of select="translate($autogeneratedParameter/default/last_day/@day_offset, '-', '')"/>
							</xsl:attribute>
						</xsl:if>
					</xsl:when>
					<xsl:when test="count($autogeneratedParameter/default/today) = 1">
						<xsl:attribute name="default_date_type">04</xsl:attribute>
					</xsl:when>
					<xsl:when test="count($autogeneratedParameter/default/tomorrow) = 1">
						<xsl:attribute name="default_date_type">05</xsl:attribute>
					</xsl:when>
					<xsl:when test="count($autogeneratedParameter/default/yesterday) = 1">
						<xsl:attribute name="default_date_type">06</xsl:attribute>
					</xsl:when>
				</xsl:choose>
			</xsl:if>
			<!-- Defaut values in case of use of a parameter -->
			
			<xsl:attribute name="default_string_value">
				<xsl:value-of select="//report/definition/listdef/parameter[@name = $parameterValue]/@default"/>
			</xsl:attribute>
			<xsl:attribute name="default_number_value"/>
		<!-- 	<xsl:attribute name="default_amount_cur_code">
			<xsl:value-of select="//report/definition/listdef/parameter[@name = $parameterValue]/@currency"/>
			</xsl:attribute> -->
			<xsl:attribute name="default_amount_value"/>
			<xsl:attribute name="default_values_set"/>
			<!-- <xsl:attribute name="default_date_type">
				<xsl:value-of select="//report/definition/listdef/parameter[@name = $parameterValue]/default/@type"/>
			</xsl:attribute>
			<xsl:attribute name="default_date_report_exec_date_offset">
				<xsl:if test="//report/definition/listdef/parameter[@name = $parameterValue]/default/@type = '01'">
					<xsl:value-of select="//report/definition/listdef/parameter[@name = $parameterValue]/default/offset/@type"/>
				</xsl:if>
			</xsl:attribute>
			<xsl:attribute name="default_date_report_exec_date_offset_days">
				<xsl:if test="//report/definition/listdef/parameter[@name = $parameterValue]/default/@type = '01'">
					<xsl:value-of select="//report/definition/listdef/parameter[@name = $parameterValue]/default/offset/@nbdays"/>
				</xsl:if>
			</xsl:attribute>
			<xsl:attribute name="default_date_first_day_of_month_offset">
				<xsl:if test="//report/definition/listdef/parameter[@name = $parameterValue]/default/@type = '02'">
					<xsl:value-of select="//report/definition/listdef/parameter[@name = $parameterValue]/default/offset/@type"/>
				</xsl:if>
			</xsl:attribute>
			<xsl:attribute name="default_date_first_day_of_month_offset_days">
				<xsl:if test="//report/definition/listdef/parameter[@name = $parameterValue]/default/@type = '02'">
					<xsl:value-of select="//report/definition/listdef/parameter[@name = $parameterValue]/default/offset/@nbdays"/>
				</xsl:if>
			</xsl:attribute>
			<xsl:attribute name="default_date_last_day_of_month_offset">
				<xsl:if test="//report/definition/listdef/parameter[@name = $parameterValue]/default/@type = '03'">
					<xsl:value-of select="//report/definition/listdef/parameter[@name = $parameterValue]/default/offset/@type"/>
				</xsl:if>
			</xsl:attribute>
			<xsl:attribute name="default_date_last_day_of_month_offset_days">
				<xsl:if test="//report/definition/listdef/parameter[@name = $parameterValue]/default/@type = '03'">
					<xsl:value-of select="//report/definition/listdef/parameter[@name = $parameterValue]/default/offset/@nbdays"/>
				</xsl:if>
			</xsl:attribute>-->
			<xsl:attribute name="default_date_value"/>
		</div>
	</xsl:template>

	<!--
	Aggregates Fieldset. 
	-->
	<xsl:template name="overall-aggregates">
		<div id="overall-aggregates-section" style="display:none">
		<xsl:call-template name="fieldset-wrapper">
			<xsl:with-param name="legend">XSL_REPORT_AGGREGATE</xsl:with-param>
			<xsl:with-param name="content">
				&nbsp;
				<xsl:call-template name="build-overall-aggregates-dojo-items">
					<xsl:with-param name="items" select="definition/listdef/aggregate"/>
				</xsl:call-template>
			</xsl:with-param>
		</xsl:call-template>
		</div>
	</xsl:template>

	<xsl:template name="build-overall-aggregates-dojo-items">
		<xsl:param name="items"/>
		
		<div dojoType="misys.report.widget.Aggregates" dialogId="aggregate-dialog-template" gridId="overall-aggregates-grid" id="overall-aggregates">
			<xsl:attribute name="headers">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_AGGREGATE_TABLE_COLUMN')"/>,
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_AGGREGATE_TABLE_AGGREGATE')"/>
			</xsl:attribute>
			<xsl:attribute name="dialogAddItemTitle"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ADD_AGGREGATE')"/></xsl:attribute>
			<xsl:attribute name="dialogUpdateItemTitle"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UPDATE_AGGREGATE')"/></xsl:attribute>
			<xsl:for-each select="$items">
				<xsl:variable name="aggregate" select="."/>
				<div dojoType="misys.report.widget.Aggregate">
					<xsl:attribute name="column"><xsl:value-of select="$aggregate/column/@name"/></xsl:attribute>
					<xsl:attribute name="type"><xsl:value-of select="$aggregate/@type"/></xsl:attribute>
					<xsl:attribute name="eqv_cur_code"><xsl:value-of select="$aggregate/@cur"/></xsl:attribute>
					<xsl:for-each select="$languages/languages/language">
						<xsl:variable name="lang" select="."/>
						<xsl:attribute name="{concat('label_', $lang)}"><xsl:value-of select="$aggregate/description[@locale = $lang]"/></xsl:attribute>
					</xsl:for-each>
				</div>
			</xsl:for-each>
		</div>
		
	</xsl:template>


	<!--
	Grouping Fieldset. 
	-->
	<xsl:template name="grouping">
		<div id="grouping-section" style="display:none">
		<xsl:call-template name="fieldset-wrapper">
			<xsl:with-param name="legend">XSL_REPORT_GROUPING</xsl:with-param>
			<xsl:with-param name="content">
				<!-- Grouping checkbox -->
				<xsl:call-template name="checkbox-field">
					<xsl:with-param name="label">XSL_REPORT_GROUPING_ENABLE</xsl:with-param>
					<xsl:with-param name="name">grouping_enable</xsl:with-param>
					<xsl:with-param name="checked">
						<xsl:if test="count(definition/listdef/group[not(@graph)]/column) != 0">Y</xsl:if>
					</xsl:with-param>
				</xsl:call-template>
				<div id="grouping_details_section" style="display:none">
					<!-- Show individual records -->
					<!-- commenting this because there is no implemetation for this feature -->
					<!-- <xsl:call-template name="checkbox-field">
						<xsl:with-param name="label">XSL_REPORT_GROUPING_DISPLAY_RECORDS</xsl:with-param>
						<xsl:with-param name="name">grouping_display_records</xsl:with-param>
						<xsl:with-param name="checked">
							<xsl:if test="definition/listdef/group[not(@graph)]/@details = 'Y'">Y</xsl:if>
						</xsl:with-param>
					</xsl:call-template> -->
					<!-- Grouping column -->
					<xsl:call-template name="hidden-field">
						<xsl:with-param name="name">hidden_grouping_column</xsl:with-param>
						<xsl:with-param name="value"><xsl:value-of select="definition/listdef/group[not(@graph)]/column/@name"/></xsl:with-param>
					</xsl:call-template>
					<xsl:call-template name="select-field">
						<xsl:with-param name="label">XSL_REPORT_GROUPING_COLUMN</xsl:with-param>
						<xsl:with-param name="name">grouping_column</xsl:with-param>
						<xsl:with-param name="value"><xsl:value-of select="definition/listdef/group[not(@graph)]/column/@name"/></xsl:with-param>
					</xsl:call-template>
					<script>
					 dojo.subscribe('formOnLoadEventsPerformed', function(){
					  if(dijit.byId('grouping_enable').get('checked')) {
					   dijit.byId('grouping_column').set('value', '<xsl:value-of select="definition/listdef/group[not(@graph)]/column/@name"/>');
					   var groupingColumn = dijit.byId('grouping_column').get('value');
					   dijit.byId('grouping_column_scale').set('required', (groupingColumn != '' &amp;&amp; arrColumn[groupingColumn][0] == 'Date'));
					  }
					 });
					</script>

					<!-- Grouping column scale -->
					<!-- Select values are not created until the page is loaded, so we set value in an onLoad -->
					<!-- Grouping column Scale -->
					<div id="group-scale-section" style="display:none">
					<xsl:call-template name="select-field">
						<xsl:with-param name="label">XSL_REPORT_GROUPING_COLUMN_SCALE</xsl:with-param>
						<xsl:with-param name="name">grouping_column_scale</xsl:with-param>
						<xsl:with-param name="value"><xsl:value-of select="definition/listdef/group[@graph != '']/column/@hierarchy"/></xsl:with-param>
						<xsl:with-param name="options">
							<option value="day">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CHART_SCALE_DAY')"/>
							</option>
							<option value="month">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CHART_SCALE_MONTH')"/>
							</option>
							<!--<option value="trimester">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CHART_SCALE_TRIMESTER')"/>
							</option>-->
							<option value="year">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CHART_SCALE_YEAR')"/>
							</option>
						</xsl:with-param>
					</xsl:call-template>
					</div>
					
					
					<p><br/></p>
					<!-- Grouping Aggregates -->
					<xsl:call-template name="build-group-aggregates-dojo-items">
						<xsl:with-param name="items" select="definition/listdef/group[not(@graph)]/aggregate"/>
					</xsl:call-template>
				</div>
				
			</xsl:with-param>
		</xsl:call-template>
		</div>
	</xsl:template>
 
	<xsl:template name="build-group-aggregates-dojo-items">
		<xsl:param name="items"/>
		
		<div dojoType="misys.report.widget.GroupingAggregates" dialogId="aggregate-dialog-template" gridId="group-aggregates-grid" id="group-aggregates">
			<xsl:attribute name="headers">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_AGGREGATE_TABLE_COLUMN')"/>,
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_AGGREGATE_TABLE_AGGREGATE')"/>
			</xsl:attribute>
			<xsl:attribute name="dialogAddItemTitle"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ADD_AGGREGATE')"/></xsl:attribute>
			<xsl:attribute name="dialogUpdateItemTitle"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UPDATE_AGGREGATE')"/></xsl:attribute>
			<xsl:for-each select="$items">
				<xsl:variable name="aggregate" select="."/>
				<div dojoType="misys.report.widget.Aggregate">
					<xsl:attribute name="column"><xsl:value-of select="$aggregate/column/@name"/></xsl:attribute>
					<xsl:attribute name="type"><xsl:value-of select="$aggregate/@type"/></xsl:attribute>
					<xsl:attribute name="eqv_cur_code"><xsl:value-of select="$aggregate/@cur"/></xsl:attribute>
					<xsl:for-each select="$languages/languages/language">
						<xsl:variable name="lang" select="."/>
						<xsl:attribute name="{concat('label_', $lang)}"><xsl:value-of select="$aggregate/description[@locale = $lang]"/></xsl:attribute>
					</xsl:for-each>
				</div>
			</xsl:for-each>
		</div>
		
	</xsl:template>


	<!--
	Chart Fieldset. 
	-->
	<xsl:template name="chart">
		<div id="chart-section" style="display:none">
		<xsl:call-template name="fieldset-wrapper">
			<xsl:with-param name="legend">XSL_REPORT_CHART</xsl:with-param>
			<xsl:with-param name="content">
			   <!-- Chart -->
				<xsl:call-template name="checkbox-field">
					<xsl:with-param name="label">XSL_REPORT_CHART_FLAG</xsl:with-param>
					<xsl:with-param name="value">
						<xsl:choose>
							<xsl:when test="definition/listdef/group/@graph">Y</xsl:when>
							<xsl:otherwise>N</xsl:otherwise>
						</xsl:choose>
					</xsl:with-param>
					<xsl:with-param name="name">chart_flag</xsl:with-param>
				</xsl:call-template>
			
				<div id="chart-fields" style="display:block">
			
				<!-- Render As -->
				<xsl:call-template name="select-field">
					<xsl:with-param name="label">XSL_REPORT_CHART_RENDERING</xsl:with-param>
					<xsl:with-param name="name">chart_rendering</xsl:with-param>
					<xsl:with-param name="value" select="definition/listdef/group/@graph" />
					<xsl:with-param name="options">
						<option value="pie">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CHART_RENDERING_PIE')"/>
						</option>
						<option value="pie3d">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CHART_RENDERING_PIE_3D')"/>
						</option>
						<option value="bar">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CHART_RENDERING_BAR')"/>
						</option>
						<option value="bar3d">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CHART_RENDERING_BAR_3D')"/>
						</option>
						<option value="line">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CHART_RENDERING_LINE')"/>
						</option>
						<!-- <option value="time">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CHART_RENDERING_TIME')"/>
						</option>
						<option value="area">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CHART_RENDERING_AREA')"/>
						</option>
						<option value="stackedbar">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CHART_RENDERING_STACKED_BAR')"/>
						</option>
						<option value="point">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CHART_RENDERING_POINT')"/>
						</option>
						<option value="step">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CHART_RENDERING_STEP')"/>
						</option> -->
					</xsl:with-param>
				</xsl:call-template>
				<!-- Chart Axis X -->
				<xsl:call-template name="hidden-field">
					<xsl:with-param name="name">hidden_chart_axis_x</xsl:with-param>
					<xsl:with-param name="value"><xsl:value-of select="definition/listdef/group[@graph != '']/column/@name"/></xsl:with-param>
				</xsl:call-template>
				<xsl:call-template name="select-field">
					<xsl:with-param name="label">XSL_REPORT_CHART_AXIS_X</xsl:with-param>
					<xsl:with-param name="name">chart_axis_x</xsl:with-param>
					<xsl:with-param name="value"><xsl:value-of select="definition/listdef/group[@graph != '']/column/@name"/></xsl:with-param>
				</xsl:call-template>
				<!-- Select values are not created until the page is loaded, so we set value in an onLoad -->
				<script>
					dojo.subscribe('formOnLoadEventsPerformed', function(){
						if(dijit.byId('chart_flag').get('checked')) {
							dijit.byId('chart_axis_x').set('value', '<xsl:value-of select="definition/listdef/group[@graph != '']/column/@name"/>');
							var axisX = dijit.byId('chart_axis_x').get('value');
							dijit.byId('chart_axis_x_scale').set('required', (axisX != '' &amp;&amp; arrColumn[axisX][0] == 'Date'));
						}
					});
				</script>
				<!-- Chart Axis X Scale -->
				<div id="chart-x-scale-section" style="display:none">
				<xsl:call-template name="select-field">
					<xsl:with-param name="label">XSL_REPORT_CHART_AXIS_X_SCALE</xsl:with-param>
					<xsl:with-param name="name">chart_axis_x_scale</xsl:with-param>
					<xsl:with-param name="value"><xsl:value-of select="definition/listdef/group[@graph != '']/column/@hierarchy"/></xsl:with-param>
					<xsl:with-param name="options">
						<option value="day">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CHART_SCALE_DAY')"/>
						</option>
						<option value="month">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CHART_SCALE_MONTH')"/>
						</option>
						<!-- <option value="trimester">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CHART_SCALE_TRIMESTER')"/>
						</option>-->
						<option value="year">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CHART_SCALE_YEAR')"/>
						</option>
					</xsl:with-param>
				</xsl:call-template>
				</div>
				<!-- Chart Axis Y -->
				<!-- <xsl:call-template name="hidden-field">
					<xsl:with-param name="name">hidden_chart_axis_y</xsl:with-param>
					<xsl:with-param name="value"><xsl:value-of select="definition/listdef/group/aggregate/column/@name"/></xsl:with-param>
				</xsl:call-template>
				<xsl:call-template name="select-field">
					<xsl:with-param name="label">XSL_REPORT_CHART_AXIS_Y</xsl:with-param>
					<xsl:with-param name="name">chart_axis_y</xsl:with-param>
					<xsl:with-param name="options">
						<option value=""/>
					</xsl:with-param>
				</xsl:call-template>-->

				<!-- Chart Aggregates -->
				<xsl:call-template name="build-chart-aggregates-dojo-items">
					<xsl:with-param name="items" select="definition/listdef/group[@graph != '']/aggregate"/>
				</xsl:call-template>
				</div>
			</xsl:with-param>
		</xsl:call-template>
	  </div>
	</xsl:template>

	<xsl:template name="build-chart-aggregates-dojo-items">
		<xsl:param name="items"/>
		
		<div dojoType="misys.report.widget.ChartAggregates" dialogId="aggregate-dialog-template" gridId="chart-aggregates-grid" id="chart-aggregates">
			<xsl:attribute name="headers">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CHART_TABLE_AXIS_Y')"/>,
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_AGGREGATE_TABLE_AGGREGATE')"/>
			</xsl:attribute>
			<xsl:attribute name="noItemLabel"/>
			<xsl:attribute name="addButtonLabel"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CHART_ADD_AXIS_Y')"/></xsl:attribute>
			<xsl:attribute name="dialogAddItemTitle"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CHART_ADD_AXIS_Y')"/></xsl:attribute>
			<xsl:attribute name="dialogUpdateItemTitle"><xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CHART_UPDATE_AXIS_Y')"/></xsl:attribute>
			<xsl:for-each select="$items">
				<xsl:variable name="aggregate" select="."/>
				<div dojoType="misys.report.widget.Aggregate">
					<xsl:attribute name="column"><xsl:value-of select="$aggregate/column/@name"/></xsl:attribute>
					<xsl:attribute name="type"><xsl:value-of select="$aggregate/@type"/></xsl:attribute>
					<xsl:attribute name="eqv_cur_code"><xsl:value-of select="$aggregate/@cur"/></xsl:attribute>
					<xsl:for-each select="$languages/languages/language">
						<xsl:variable name="lang" select="."/>
						<xsl:attribute name="{concat('label_', $lang)}"><xsl:value-of select="$aggregate/description[@locale = $lang]"/></xsl:attribute>
					</xsl:for-each>
				</div>
			</xsl:for-each>
		</div>
		
	</xsl:template>
















	
	<!--*************************-->
	<!-- LC Transaction columns *-->
	<!--*************************-->
	<xsl:template name="LCTnx_Columns">
		<xsl:param name="isTemplate"/>
		
		<xsl:if test="$isTemplate!='true'">
			<xsl:if test="$structredAddressEnabled = 'true'">
					arrProductColumn["LCTnx"][251] = "ApplicantAddress@department";
					arrProductColumn["LCTnx"][252] = "ApplicantAddress@sub_department";
					arrProductColumn["LCTnx"][253] = "ApplicantAddress@street_name";
					arrProductColumn["LCTnx"][254] = "ApplicantAddress@building_number";
					arrProductColumn["LCTnx"][255] = "ApplicantAddress@building_name";
					arrProductColumn["LCTnx"][256] = "ApplicantAddress@floor";
					arrProductColumn["LCTnx"][257] = "ApplicantAddress@post_box";
					arrProductColumn["LCTnx"][258] = "ApplicantAddress@room";
					arrProductColumn["LCTnx"][259] = "ApplicantAddress@post_code";
					arrProductColumn["LCTnx"][260] = "ApplicantAddress@town_name";
					arrProductColumn["LCTnx"][261] = "ApplicantAddress@town_location_name";
					arrProductColumn["LCTnx"][262] = "ApplicantAddress@district_name";
					arrProductColumn["LCTnx"][263] = "ApplicantAddress@country_sub_division";
					
					arrProductColumn["LCTnx"][1264] = "AltApplicantAddress@department";
					arrProductColumn["LCTnx"][1265] = "AltApplicantAddress@sub_department";
					arrProductColumn["LCTnx"][1266] = "AltApplicantAddress@street_name";
					arrProductColumn["LCTnx"][1267] = "AltApplicantAddress@building_number";
					arrProductColumn["LCTnx"][1268] = "AltApplicantAddress@building_name";
					arrProductColumn["LCTnx"][1269] = "AltApplicantAddress@floor";
					arrProductColumn["LCTnx"][1270] = "AltApplicantAddress@post_box";
					arrProductColumn["LCTnx"][1271] = "AltApplicantAddress@room";
					arrProductColumn["LCTnx"][1272] = "AltApplicantAddress@post_code";
					arrProductColumn["LCTnx"][1273] = "AltApplicantAddress@town_name";
					arrProductColumn["LCTnx"][1274] = "AltApplicantAddress@town_location_name";
					arrProductColumn["LCTnx"][1275] = "AltApplicantAddress@district_name";
					arrProductColumn["LCTnx"][1276] = "AltApplicantAddress@country_sub_division";
					
					arrProductColumn["LCTnx"][1277] = "BeneficiaryAddress@department";
					arrProductColumn["LCTnx"][1278] = "BeneficiaryAddress@sub_department";
					arrProductColumn["LCTnx"][1279] = "BeneficiaryAddress@street_name";
					arrProductColumn["LCTnx"][1280] = "BeneficiaryAddress@building_number";
					arrProductColumn["LCTnx"][1281] = "BeneficiaryAddress@building_name";
					arrProductColumn["LCTnx"][1282] = "BeneficiaryAddress@floor";
					arrProductColumn["LCTnx"][1283] = "BeneficiaryAddress@post_box";
					arrProductColumn["LCTnx"][1284] = "BeneficiaryAddress@room";
					arrProductColumn["LCTnx"][1285] = "BeneficiaryAddress@post_code";
					arrProductColumn["LCTnx"][1286] = "BeneficiaryAddress@town_name";
					arrProductColumn["LCTnx"][1287] = "BeneficiaryAddress@town_location_name";
					arrProductColumn["LCTnx"][1288] = "BeneficiaryAddress@district_name";
					arrProductColumn["LCTnx"][1289] = "BeneficiaryAddress@country_sub_division";
				
					arrProductColumn["LCTnx"][1290] = "IssuingBank@department";
					arrProductColumn["LCTnx"][1291] = "IssuingBank@sub_department";
					arrProductColumn["LCTnx"][1292] = "IssuingBank@street_name";
					arrProductColumn["LCTnx"][1293] = "IssuingBank@building_number";
					arrProductColumn["LCTnx"][1294] = "IssuingBank@building_name";
					arrProductColumn["LCTnx"][1295] = "IssuingBank@floor";
					arrProductColumn["LCTnx"][1296] = "IssuingBank@post_box";
					arrProductColumn["LCTnx"][1297] = "IssuingBank@room";
					arrProductColumn["LCTnx"][1298] = "IssuingBank@post_code";
					arrProductColumn["LCTnx"][1299] = "IssuingBank@town_name";
					arrProductColumn["LCTnx"][1300] = "IssuingBank@town_location_name";
					arrProductColumn["LCTnx"][1301] = "IssuingBank@district_name";
					arrProductColumn["LCTnx"][1302] = "IssuingBank@country_sub_division";
					arrProductColumn["LCTnx"][1350] = "IssuingBank@country";
				
					arrProductColumn["LCTnx"][1303] = "AdvisingBank@department";
					arrProductColumn["LCTnx"][1304] = "AdvisingBank@sub_department";
					arrProductColumn["LCTnx"][1305] = "AdvisingBank@street_name";
					arrProductColumn["LCTnx"][1306] = "AdvisingBank@building_number";
					arrProductColumn["LCTnx"][1307] = "AdvisingBank@building_name";
					arrProductColumn["LCTnx"][1308] = "AdvisingBank@floor";
					arrProductColumn["LCTnx"][1309] = "AdvisingBank@post_box";
					arrProductColumn["LCTnx"][1310] = "AdvisingBank@room";
					arrProductColumn["LCTnx"][1311] = "AdvisingBank@post_code";
					arrProductColumn["LCTnx"][1312] = "AdvisingBank@town_name";
					arrProductColumn["LCTnx"][1313] = "AdvisingBank@town_location_name";
					arrProductColumn["LCTnx"][1314] = "AdvisingBank@district_name";
					arrProductColumn["LCTnx"][1315] = "AdvisingBank@country_sub_division";
					arrProductColumn["LCTnx"][1351] = "AdvisingBank@country";
					
					arrProductColumn["LCTnx"][1316] = "AdviseThruBank@department";
					arrProductColumn["LCTnx"][1317] = "AdviseThruBank@sub_department";
					arrProductColumn["LCTnx"][1318] = "AdviseThruBank@street_name";
					arrProductColumn["LCTnx"][1319] = "AdviseThruBank@building_number";
					arrProductColumn["LCTnx"][1320] = "AdviseThruBank@building_name";
					arrProductColumn["LCTnx"][1321] = "AdviseThruBank@floor";
					arrProductColumn["LCTnx"][1322] = "AdviseThruBank@post_box";
					arrProductColumn["LCTnx"][1323] = "AdviseThruBank@room";
					arrProductColumn["LCTnx"][1324] = "AdviseThruBank@post_code";
					arrProductColumn["LCTnx"][1325] = "AdviseThruBank@town_name";
					arrProductColumn["LCTnx"][1326] = "AdviseThruBank@town_location_name";
					arrProductColumn["LCTnx"][1327] = "AdviseThruBank@district_name";
					arrProductColumn["LCTnx"][1328] = "AdviseThruBank@country_sub_division";
					arrProductColumn["LCTnx"][1352] = "AdviseThruBank@country";
					
					arrProductColumn["LCTnx"][1329] = "CreditAvailableWithBank@department";
					arrProductColumn["LCTnx"][1330] = "CreditAvailableWithBank@sub_department";
					arrProductColumn["LCTnx"][1331] = "CreditAvailableWithBank@street_name";
					arrProductColumn["LCTnx"][1332] = "CreditAvailableWithBank@building_number";
					arrProductColumn["LCTnx"][1333] = "CreditAvailableWithBank@building_name";
					arrProductColumn["LCTnx"][1334] = "CreditAvailableWithBank@floor";
					arrProductColumn["LCTnx"][1335] = "CreditAvailableWithBank@post_box";
					arrProductColumn["LCTnx"][1336] = "CreditAvailableWithBank@room";
					arrProductColumn["LCTnx"][1337] = "CreditAvailableWithBank@post_code";
					arrProductColumn["LCTnx"][1338] = "CreditAvailableWithBank@town_name";
					arrProductColumn["LCTnx"][1339] = "CreditAvailableWithBank@town_location_name";
					arrProductColumn["LCTnx"][1340] = "CreditAvailableWithBank@district_name";
					arrProductColumn["LCTnx"][1341] = "CreditAvailableWithBank@country_sub_division";
					arrProductColumn["LCTnx"][1353] = "CreditAvailableWithBank@country";
					
			</xsl:if>
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["LCTnx"][1342] = "applicant_lei";
				
				arrProductColumn["LCTnx"][1343] = "alt_applicant_lei";
			
				arrProductColumn["LCTnx"][1344] = "beneficiary_lei";
				
				arrProductColumn["LCTnx"][1345] = "IssuingBank@lei_code";
				
				arrProductColumn["LCTnx"][1346] = "AdvisingBank@lei_code";
			
				arrProductColumn["LCTnx"][1347] = "AdviseThruBank@lei_code";
								
				arrProductColumn["LCTnx"][1348] = "CreditAvailableWithBank@lei_code";
			</xsl:if>
			<xsl:choose>
			<!-- Bank only -->
				<xsl:when test="security:isBank($rundata)">
					arrProductColumn["LCTnx"][150] = "company_name";
					arrProductColumn["LCTnx"][151] = "BOInputter@last_name";
					arrProductColumn["LCTnx"][152] = "BOInputter@first_name";
					arrProductColumn["LCTnx"][153] = "bo_inp_dttm";
					arrProductColumn["LCTnx"][154] = "BOController@last_name";
					arrProductColumn["LCTnx"][155] = "BOController@first_name";
					<!-- arrProductColumn["LCTnx"][156] = "bo_ctl_dttm"; -->
					arrProductColumn["LCTnx"][157] = "BOReleaser@last_name";
					arrProductColumn["LCTnx"][158] = "BOReleaser@first_name";
					arrProductColumn["LCTnx"][235] = "Narrative@splPaymentReceiving";

					<xsl:if test="defaultresource:getResource('CHARGE_FIELDS_LC') = 'true'">
						arrProductColumn["LCTnx"][139] = "Charge@chrg_code";
						arrProductColumn["LCTnx"][140] = "Charge@amt";
						arrProductColumn["LCTnx"][141] = "Charge@cur_code";
						arrProductColumn["LCTnx"][142] = "Charge@status";
						arrProductColumn["LCTnx"][143] = "Charge@additional_comment";
						arrProductColumn["LCTnx"][144] = "Charge@settlement_date";
						arrProductColumn["LCTnx"][147] = "Charge@chrg_type";
					</xsl:if>

					<xsl:if test="defaultresource:getResource('CHARGE_SPLITTING_LC') = 'true'">
						arrProductColumn["LCTnx"][170] = "open_chrg_applicant";
						arrProductColumn["LCTnx"][171] = "open_chrg_beneficiary";
						arrProductColumn["LCTnx"][172] = "corr_chrg_applicant";
						arrProductColumn["LCTnx"][173] = "corr_chrg_beneficiary";
						arrProductColumn["LCTnx"][174] = "cfm_chrg_applicant";
						arrProductColumn["LCTnx"][175] = "cfm_chrg_beneficiary";			
					</xsl:if>
					<xsl:if test="defaultresource:getResource('PURCHASE_ORDER_REFERENCE_ENABLED') = 'true'">
						arrProductColumn["LCTnx"][360]= "ObjectDataString@purchase_order";
					</xsl:if>
				</xsl:when>
				<!-- customer -->
				<xsl:otherwise>
					<xsl:if test="defaultresource:getResource('CHARGE_FIELDS_LC') = 'true'">
						arrProductColumn["LCTnx"][139] = "Charge@chrg_code";
						arrProductColumn["LCTnx"][140] = "Charge@amt";
						arrProductColumn["LCTnx"][141] = "Charge@cur_code";
						arrProductColumn["LCTnx"][142] = "Charge@status";
						arrProductColumn["LCTnx"][143] = "Charge@additional_comment";
						arrProductColumn["LCTnx"][144] = "Charge@settlement_date";
						arrProductColumn["LCTnx"][147] = "Charge@chrg_type";
					</xsl:if>
					<xsl:if test="defaultresource:getResource('CHARGE_SPLITTING_LC') = 'true'">
						arrProductColumn["LCTnx"][170] = "open_chrg_applicant";
						arrProductColumn["LCTnx"][171] = "open_chrg_beneficiary";
						arrProductColumn["LCTnx"][172] = "corr_chrg_applicant";
						arrProductColumn["LCTnx"][173] = "corr_chrg_beneficiary";
						arrProductColumn["LCTnx"][174] = "cfm_chrg_applicant";
						arrProductColumn["LCTnx"][175] = "cfm_chrg_beneficiary";			
					</xsl:if>	
					<xsl:if test="securityCheck:hasCompanyPermission($rundata,'lc_display_po_reference') and defaultresource:getResource('PURCHASE_ORDER_REFERENCE_ENABLED') = 'true'">
					arrProductColumn["LCTnx"][176]= "ObjectDataString@purchase_order";
					</xsl:if>
								
				</xsl:otherwise>
			</xsl:choose>
		</xsl:if>
		
		<!-- Object Data -->
		<!-- Commented below code for Issue MPS-87414, Duplicate column in report designer 
		and not used in any core xsl as a additional parameter -->
		<!-- <xsl:if test="securityCheck:hasCompanyPermission($rundata,'lc_display_po') or $isTemplate='true'">
			arrProductColumn["LCTnx"][159] = "ObjectDataString@po_ref_id";
		</xsl:if> -->
		arrProductColumn["LCTnx"][238] = "applicable_rules_text";
		arrProductColumn["LCTnx"][239] = "Narrative@additionalAmount";
		arrProductColumn["LCTnx"][240] = "applicant_address_line_4";
		arrProductColumn["LCTnx"][241] = "alt_applicant_address_line_4";
		arrProductColumn["LCTnx"][242] = "AdvisingBank@iso_code";
		arrProductColumn["LCTnx"][243] = "AdvisingBank@address_line_4";
		arrProductColumn["LCTnx"][244] = "AdviseThruBank@iso_code";
		arrProductColumn["LCTnx"][245] = "AdviseThruBank@address_line_4";
		arrProductColumn["LCTnx"][246] = "CreditAvailableWithBank@address_line_4";
		arrProductColumn["LCTnx"][247] = "CreditAvailableWithBank@type";
		arrProductColumn["LCTnx"][248] = "Narrative@freeFormatText";	
		arrProductColumn["LCTnx"][249] = "Narrative@amdDetails";
		arrProductColumn["LCTnx"][250] = "beneficiary_address_line_4";
		<!-- SWIFT 2018 -->
		<xsl:if test="$swift2018Enabled">
			arrProductColumn["LCTnx"][201] = "period_presentation_days";
			arrProductColumn["LCTnx"][202] = "req_conf_party_flag";
			arrProductColumn["LCTnx"][203] = "RequestedConfirmationParty@name";
			arrProductColumn["LCTnx"][204] = "RequestedConfirmationParty@address_line_1";
			arrProductColumn["LCTnx"][205] = "RequestedConfirmationParty@address_line_2";
			arrProductColumn["LCTnx"][206] = "RequestedConfirmationParty@dom"; 
			arrProductColumn["LCTnx"][207] = "RequestedConfirmationParty@iso_code";
			arrProductColumn["LCTnx"][210] = "amd_chrg_brn_by_code";
			arrProductColumn["LCTnx"][211] = "Narrative@amendCharges";
			arrProductColumn["LCTnx"][212] = "Narrative@legacyPartialShipment";
			arrProductColumn["LCTnx"][213] = "Narrative@legacyTranShipment";
			arrProductColumn["LCTnx"][214] = "Narrative@legacyPeriodOfPresentation";
			arrProductColumn["LCTnx"][215] = "Narrative@legacyMaxCreditAmount";
			arrProductColumn["LCTnx"][216] = "related_ref_id";
			arrProductColumn["LCTnx"][104] = "Narrative@goodsDesc";
			arrProductColumn["LCTnx"][105] = "Narrative@docsRequired";
			arrProductColumn["LCTnx"][106] = "Narrative@additionalInstructions";
			arrProductColumn["LCTnx"][110] = "Narrative@periodOfPresentation";
		</xsl:if>
		<xsl:if test="not($swift2018Enabled)">
			arrProductColumn["LCTnx"][104] = "Narrative@goodsDesc";
			arrProductColumn["LCTnx"][105] = "Narrative@docsRequired";
			arrProductColumn["LCTnx"][106] = "Narrative@additionalInstructions"
			arrProductColumn["LCTnx"][110] = "Narrative@periodOfPresentation";
			arrProductColumn["LCTnx"][53] = "max_cr_desc_code";
		</xsl:if>
		<xsl:if test="defaultresource:getResource('SHIPMENT_PERIOD_STANDARD') = 'false'">
			arrProductColumn["LCTnx"][230] = "ship_name";
			arrProductColumn["LCTnx"][231] = "ship_period";
			arrProductColumn["LCTnx"][232] = "earliest_ship_date";
		</xsl:if>
		<xsl:if test="security:isBank($rundata) and defaultresource:getResource('COURIER_TRACKING_FEATURE_ENABLED') = 'true'">
			arrProductColumn["LCTnx"][236] = "courier_partner";
			arrProductColumn["LCTnx"][237] = "courier_partner_waybill_no";
		</xsl:if>
		
	</xsl:template>
	

	<!--********************-->
	<!-- LC Master columns *-->
	<!--********************-->
	<xsl:template name="LC_Columns">
		<xsl:param name="isTemplate"/>
		<xsl:if test="$isTemplate!='true'">
			<xsl:if test="$structredAddressEnabled = 'true'">
					arrProductColumn["LC"][251] = "ApplicantAddress@department";
					arrProductColumn["LC"][252] = "ApplicantAddress@sub_department";
					arrProductColumn["LC"][253] = "ApplicantAddress@street_name";
					arrProductColumn["LC"][254] = "ApplicantAddress@building_number";
					arrProductColumn["LC"][255] = "ApplicantAddress@building_name";
					arrProductColumn["LC"][256] = "ApplicantAddress@floor";
					arrProductColumn["LC"][257] = "ApplicantAddress@post_box";
					arrProductColumn["LC"][258] = "ApplicantAddress@room";
					arrProductColumn["LC"][259] = "ApplicantAddress@post_code";
					arrProductColumn["LC"][260] = "ApplicantAddress@town_name";
					arrProductColumn["LC"][261] = "ApplicantAddress@town_location_name";
					arrProductColumn["LC"][262] = "ApplicantAddress@district_name";
					arrProductColumn["LC"][263] = "ApplicantAddress@country_sub_division";
					
					arrProductColumn["LC"][1264] = "AltApplicantAddress@department";
					arrProductColumn["LC"][1265] = "AltApplicantAddress@sub_department";
					arrProductColumn["LC"][1266] = "AltApplicantAddress@street_name";
					arrProductColumn["LC"][1267] = "AltApplicantAddress@building_number";
					arrProductColumn["LC"][1268] = "AltApplicantAddress@building_name";
					arrProductColumn["LC"][1269] = "AltApplicantAddress@floor";
					arrProductColumn["LC"][1270] = "AltApplicantAddress@post_box";
					arrProductColumn["LC"][1271] = "AltApplicantAddress@room";
					arrProductColumn["LC"][1272] = "AltApplicantAddress@post_code";
					arrProductColumn["LC"][1273] = "AltApplicantAddress@town_name";
					arrProductColumn["LC"][1274] = "AltApplicantAddress@town_location_name";
					arrProductColumn["LC"][1275] = "AltApplicantAddress@district_name";
					arrProductColumn["LC"][1276] = "AltApplicantAddress@country_sub_division";
					
					arrProductColumn["LC"][1277] = "BeneficiaryAddress@department";
					arrProductColumn["LC"][1278] = "BeneficiaryAddress@sub_department";
					arrProductColumn["LC"][1279] = "BeneficiaryAddress@street_name";
					arrProductColumn["LC"][1280] = "BeneficiaryAddress@building_number";
					arrProductColumn["LC"][1281] = "BeneficiaryAddress@building_name";
					arrProductColumn["LC"][1282] = "BeneficiaryAddress@floor";
					arrProductColumn["LC"][1283] = "BeneficiaryAddress@post_box";
					arrProductColumn["LC"][1284] = "BeneficiaryAddress@room";
					arrProductColumn["LC"][1285] = "BeneficiaryAddress@post_code";
					arrProductColumn["LC"][1286] = "BeneficiaryAddress@town_name";
					arrProductColumn["LC"][1287] = "BeneficiaryAddress@town_location_name";
					arrProductColumn["LC"][1288] = "BeneficiaryAddress@district_name";
					arrProductColumn["LC"][1289] = "BeneficiaryAddress@country_sub_division";
					
					arrProductColumn["LC"][1290] = "IssuingBank@department";
					arrProductColumn["LC"][1291] = "IssuingBank@sub_department";
					arrProductColumn["LC"][1292] = "IssuingBank@street_name";
					arrProductColumn["LC"][1293] = "IssuingBank@building_number";
					arrProductColumn["LC"][1294] = "IssuingBank@building_name";
					arrProductColumn["LC"][1295] = "IssuingBank@floor";
					arrProductColumn["LC"][1296] = "IssuingBank@post_box";
					arrProductColumn["LC"][1297] = "IssuingBank@room";
					arrProductColumn["LC"][1298] = "IssuingBank@post_code";
					arrProductColumn["LC"][1299] = "IssuingBank@town_name";
					arrProductColumn["LC"][1300] = "IssuingBank@town_location_name";
					arrProductColumn["LC"][1301] = "IssuingBank@district_name";
					arrProductColumn["LC"][1302] = "IssuingBank@country_sub_division";
					arrProductColumn["LC"][1303] = "IssuingBank@country";
					
					arrProductColumn["LC"][1304] = "AdvisingBank@department";
					arrProductColumn["LC"][1305] = "AdvisingBank@sub_department";
					arrProductColumn["LC"][1306] = "AdvisingBank@street_name";
					arrProductColumn["LC"][1307] = "AdvisingBank@building_number";
					arrProductColumn["LC"][1308] = "AdvisingBank@building_name";
					arrProductColumn["LC"][1309] = "AdvisingBank@floor";
					arrProductColumn["LC"][1310] = "AdvisingBank@post_box";
					arrProductColumn["LC"][1311] = "AdvisingBank@room";
					arrProductColumn["LC"][1312] = "AdvisingBank@post_code";
					arrProductColumn["LC"][1313] = "AdvisingBank@town_name";
					arrProductColumn["LC"][1314] = "AdvisingBank@town_location_name";
					arrProductColumn["LC"][1315] = "AdvisingBank@district_name";
					arrProductColumn["LC"][1316] = "AdvisingBank@country_sub_division";
					arrProductColumn["LC"][1317] = "AdvisingBank@country";
					
					arrProductColumn["LC"][1318] = "AdviseThruBank@department";
					arrProductColumn["LC"][1319] = "AdviseThruBank@sub_department";
					arrProductColumn["LC"][1320] = "AdviseThruBank@street_name";
					arrProductColumn["LC"][1321] = "AdviseThruBank@building_number";
					arrProductColumn["LC"][1322] = "AdviseThruBank@building_name";
					arrProductColumn["LC"][1323] = "AdviseThruBank@floor";
					arrProductColumn["LC"][1324] = "AdviseThruBank@post_box";
					arrProductColumn["LC"][1325] = "AdviseThruBank@room";
					arrProductColumn["LC"][1326] = "AdviseThruBank@post_code";
					arrProductColumn["LC"][1327] = "AdviseThruBank@town_name";
					arrProductColumn["LC"][1328] = "AdviseThruBank@town_location_name";
					arrProductColumn["LC"][1329] = "AdviseThruBank@district_name";
					arrProductColumn["LC"][1330] = "AdviseThruBank@country_sub_division";
					arrProductColumn["LC"][1331] = "AdviseThruBank@country";
				
					arrProductColumn["LC"][1332] = "CreditAvailableWithBank@department";
					arrProductColumn["LC"][1333] = "CreditAvailableWithBank@sub_department";
					arrProductColumn["LC"][1334] = "CreditAvailableWithBank@street_name";
					arrProductColumn["LC"][1335] = "CreditAvailableWithBank@building_number";
					arrProductColumn["LC"][1336] = "CreditAvailableWithBank@building_name";
					arrProductColumn["LC"][1337] = "CreditAvailableWithBank@floor";
					arrProductColumn["LC"][1338] = "CreditAvailableWithBank@post_box";
					arrProductColumn["LC"][1339] = "CreditAvailableWithBank@room";
					arrProductColumn["LC"][1340] = "CreditAvailableWithBank@post_code";
					arrProductColumn["LC"][1341] = "CreditAvailableWithBank@town_name";
					arrProductColumn["LC"][1342] = "CreditAvailableWithBank@town_location_name";
					arrProductColumn["LC"][1343] = "CreditAvailableWithBank@district_name";
					arrProductColumn["LC"][1344] = "CreditAvailableWithBank@country_sub_division";
					arrProductColumn["LC"][1345] = "CreditAvailableWithBank@country";
					
			</xsl:if>
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["LC"][1346] = "applicant_lei";
				
				arrProductColumn["LC"][1347] = "alt_applicant_lei";
			
				arrProductColumn["LC"][1348] = "beneficiary_lei";
				
				arrProductColumn["LC"][1349] = "IssuingBank@lei_code";
				
				arrProductColumn["LC"][1350] = "AdvisingBank@lei_code";
				
				arrProductColumn["LC"][1351] = "AdviseThruBank@lei_code";
				
				arrProductColumn["LC"][1352] = "CreditAvailableWithBank@lei_code";
			</xsl:if>
			<xsl:choose>	
				<!-- Bank only -->	
				<xsl:when test="security:isBank($rundata)">
					arrProductColumn["LC"][120] = "company_name";
					arrProductColumn["LC"][221] = "Narrative@splPaymentReceiving";
					
					<xsl:if test="defaultresource:getResource('CHARGE_FIELDS_LC') = 'true'">
						arrProductColumn["LC"][139] = "Charge@chrg_code";
						arrProductColumn["LC"][140] = "Charge@amt";
						arrProductColumn["LC"][141] = "Charge@cur_code";
						arrProductColumn["LC"][142] = "Charge@status";
						arrProductColumn["LC"][143] = "Charge@additional_comment";
						arrProductColumn["LC"][144] = "Charge@settlement_date";
						arrProductColumn["LC"][147] = "Charge@chrg_type";
					</xsl:if>
					
					<xsl:if test="defaultresource:getResource('CHARGE_SPLITTING_LC') = 'true'">
						arrProductColumn["LC"][133] = "open_chrg_applicant";
						arrProductColumn["LC"][134] = "open_chrg_beneficiary";
						arrProductColumn["LC"][135] = "corr_chrg_applicant";
						arrProductColumn["LC"][136] = "corr_chrg_beneficiary";
						arrProductColumn["LC"][137] = "cfm_chrg_applicant";
						arrProductColumn["LC"][138] = "cfm_chrg_beneficiary";
					</xsl:if>
					<xsl:if test="defaultresource:getResource('PURCHASE_ORDER_REFERENCE_ENABLED') = 'true'">
						arrProductColumn["LC"][360]= "ObjectDataString@purchase_order";
					</xsl:if>
				</xsl:when>
				<!-- Customer -->
				<xsl:otherwise>
				<xsl:if test="defaultresource:getResource('CHARGE_FIELDS_LC') = 'true'">
						arrProductColumn["LC"][139] = "Charge@chrg_code";
						arrProductColumn["LC"][140] = "Charge@amt";
						arrProductColumn["LC"][141] = "Charge@cur_code";
						arrProductColumn["LC"][142] = "Charge@status";
						arrProductColumn["LC"][143] = "Charge@additional_comment";
						arrProductColumn["LC"][144] = "Charge@settlement_date";
						arrProductColumn["LC"][147] = "Charge@chrg_type";
					</xsl:if>
					<xsl:if test="defaultresource:getResource('CHARGE_SPLITTING_LC') = 'true'">
						arrProductColumn["LC"][133] = "open_chrg_applicant";
						arrProductColumn["LC"][134] = "open_chrg_beneficiary";
						arrProductColumn["LC"][135] = "corr_chrg_applicant";
						arrProductColumn["LC"][136] = "corr_chrg_beneficiary";
						arrProductColumn["LC"][137] = "cfm_chrg_applicant";
						arrProductColumn["LC"][138] = "cfm_chrg_beneficiary";
					</xsl:if>
					<xsl:if test="securityCheck:hasCompanyPermission($rundata,'lc_display_po_reference') and defaultresource:getResource('PURCHASE_ORDER_REFERENCE_ENABLED') = 'true'">
					arrProductColumn["LC"][151]= "ObjectDataString@purchase_order";
					</xsl:if>
				</xsl:otherwise>
			</xsl:choose>
		</xsl:if>
		
		<!-- Object Data -->
		<!-- <xsl:if test="securityCheck:hasCompanyPermission($rundata,'lc_display_po_reference') or $isTemplate='true'">
			arrProductColumn["LC"][121] = "ObjectDataString@po_ref_id";
		</xsl:if> -->

			arrProductColumn["LC"][358] = "lc_available_amt";
			arrProductColumn["LC"][238]  = "applicable_rules";
			arrProductColumn["LC"][239]  = "applicable_rules_text";
			arrProductColumn["LC"][240]  = "applicant_address_line_4";
			arrProductColumn["LC"][241]  = "alt_applicant_address_line_4";
			arrProductColumn["LC"][242]  = "AdvisingBank@iso_code";
			arrProductColumn["LC"][243]  = "AdvisingBank@address_line_4";
			arrProductColumn["LC"][244]  = "AdviseThruBank@iso_code";
			arrProductColumn["LC"][245]  = "AdviseThruBank@address_line_4";
			arrProductColumn["LC"][246]  = "Narrative@additionalAmount";
			arrProductColumn["LC"][247]  = "CreditAvailableWithBank@address_line_4";
			arrProductColumn["LC"][248]  = "CreditAvailableWithBank@type";
			arrProductColumn["LC"][249]  = "maturity_date";
			arrProductColumn["LC"][250] = "beneficiary_address_line_4";
		<xsl:if test="$swift2018Enabled">
			arrProductColumn["LC"][151] = "req_conf_party_flag";
			arrProductColumn["LC"][152] = "RequestedConfirmationParty@name";
			arrProductColumn["LC"][153] = "RequestedConfirmationParty@address_line_1";
			arrProductColumn["LC"][154] = "RequestedConfirmationParty@address_line_2";
			arrProductColumn["LC"][155] = "RequestedConfirmationParty@dom";
			arrProductColumn["LC"][156] = "RequestedConfirmationParty@iso_code";
			arrProductColumn["LC"][159] = "period_presentation_days";
			arrProductColumn["LC"][160] = "amd_chrg_brn_by_code";
			arrProductColumn["LC"][161] = "Narrative@amendCharges";
			arrProductColumn["LC"][162] = "Narrative@legacyPartialShipment";
			arrProductColumn["LC"][163] = "Narrative@legacyTranShipment";
			arrProductColumn["LC"][164] = "Narrative@legacyPeriodOfPresentation";
			arrProductColumn["LC"][165] = "Narrative@legacyMaxCreditAmount";
			arrProductColumn["LC"][104] = "Narrative@goodsDesc";
			arrProductColumn["LC"][105] = "Narrative@docsRequired";
			arrProductColumn["LC"][106] = "Narrative@additionalInstructions";
			arrProductColumn["LC"][110] = "Narrative@periodOfPresentation";
		</xsl:if>
		<xsl:if test="not($swift2018Enabled)">
			arrProductColumn["LC"][104] = "Narrative@goodsDesc";
			arrProductColumn["LC"][105] = "Narrative@docsRequired";
			arrProductColumn["LC"][106] = "Narrative@additionalInstructions";
			arrProductColumn["LC"][53] = "max_cr_desc_code";
		</xsl:if>
		<xsl:if test="defaultresource:getResource('SHIPMENT_PERIOD_STANDARD') = 'false'">
			arrProductColumn["LC"][216] = "ship_name";
			arrProductColumn["LC"][217] = "ship_period";
			arrProductColumn["LC"][218] = "earliest_ship_date";
		</xsl:if>
	</xsl:template>


	<!--**********************-->
	<!-- LC Template columns *-->
	<!--**********************-->
	<xsl:template name="LCTemplate_Columns">
		<xsl:param name="isTemplate"/>
			<xsl:if test="$structredAddressEnabled = 'true'">
					arrProductColumn["LCTemplate"][160] = "ApplicantAddress@department";
					arrProductColumn["LCTemplate"][162] = "ApplicantAddress@sub_department";
					arrProductColumn["LCTemplate"][162] = "ApplicantAddress@street_name";
					arrProductColumn["LCTemplate"][163] = "ApplicantAddress@building_number";
					arrProductColumn["LCTemplate"][164] = "ApplicantAddress@building_name";
					arrProductColumn["LCTemplate"][165] = "ApplicantAddress@floor";
					arrProductColumn["LCTemplate"][166] = "ApplicantAddress@post_box";
					arrProductColumn["LCTemplate"][167] = "ApplicantAddress@room";
					arrProductColumn["LCTemplate"][168] = "ApplicantAddress@post_code";
					arrProductColumn["LCTemplate"][169] = "ApplicantAddress@town_name";
					arrProductColumn["LCTemplate"][170] = "ApplicantAddress@town_location_name";
					arrProductColumn["LCTemplate"][171] = "ApplicantAddress@district_name";
					arrProductColumn["LCTemplate"][172] = "ApplicantAddress@country_sub_division";
					
					arrProductColumn["LCTemplate"][1173] = "AltApplicantAddress@department";
					arrProductColumn["LCTemplate"][1174] = "AltApplicantAddress@sub_department";
					arrProductColumn["LCTemplate"][1175] = "AltApplicantAddress@street_name";
					arrProductColumn["LCTemplate"][1176] = "AltApplicantAddress@building_number";
					arrProductColumn["LCTemplate"][1177] = "AltApplicantAddress@building_name";
					arrProductColumn["LCTemplate"][1178] = "AltApplicantAddress@floor";
					arrProductColumn["LCTemplate"][1179] = "AltApplicantAddress@post_box";
					arrProductColumn["LCTemplate"][1180] = "AltApplicantAddress@room";
					arrProductColumn["LCTemplate"][1181] = "AltApplicantAddress@post_code";
					arrProductColumn["LCTemplate"][1182] = "AltApplicantAddress@town_name";
					arrProductColumn["LCTemplate"][1183] = "AltApplicantAddress@town_location_name";
					arrProductColumn["LCTemplate"][1184] = "AltApplicantAddress@district_name";
					arrProductColumn["LCTemplate"][1185] = "AltApplicantAddress@country_sub_division";
					
					arrProductColumn["LCTemplate"][1186] = "BeneficiaryAddress@department";
					arrProductColumn["LCTemplate"][1187] = "BeneficiaryAddress@sub_department";
					arrProductColumn["LCTemplate"][1188] = "BeneficiaryAddress@street_name";
					arrProductColumn["LCTemplate"][1189] = "BeneficiaryAddress@building_number";
					arrProductColumn["LCTemplate"][1190] = "BeneficiaryAddress@building_name";
					arrProductColumn["LCTemplate"][1191] = "BeneficiaryAddress@floor";
					arrProductColumn["LCTemplate"][1192] = "BeneficiaryAddress@post_box";
					arrProductColumn["LCTemplate"][1193] = "BeneficiaryAddress@room";
					arrProductColumn["LCTemplate"][1194] = "BeneficiaryAddress@post_code";
					arrProductColumn["LCTemplate"][1195] = "BeneficiaryAddress@town_name";
					arrProductColumn["LCTemplate"][1196] = "BeneficiaryAddress@town_location_name";
					arrProductColumn["LCTemplate"][1197] = "BeneficiaryAddress@district_name";
					arrProductColumn["LCTemplate"][1198] = "BeneficiaryAddress@country_sub_division";
					
					arrProductColumn["LCTemplate"][1199] = "IssuingBank@department";
					arrProductColumn["LCTemplate"][1200] = "IssuingBank@sub_department";
					arrProductColumn["LCTemplate"][1201] = "IssuingBank@street_name";
					arrProductColumn["LCTemplate"][1202] = "IssuingBank@building_number";
					arrProductColumn["LCTemplate"][1203] = "IssuingBank@building_name";
					arrProductColumn["LCTemplate"][1204] = "IssuingBank@floor";
					arrProductColumn["LCTemplate"][1205] = "IssuingBank@post_box";
					arrProductColumn["LCTemplate"][1206] = "IssuingBank@room";
					arrProductColumn["LCTemplate"][1207] = "IssuingBank@post_code";
					arrProductColumn["LCTemplate"][1208] = "IssuingBank@town_name";
					arrProductColumn["LCTemplate"][1209] = "IssuingBank@town_location_name";
					arrProductColumn["LCTemplate"][1210] = "IssuingBank@district_name";
					arrProductColumn["LCTemplate"][1211] = "IssuingBank@country_sub_division";
					arrProductColumn["LCTemplate"][1258] = "IssuingBank@country";
					
					arrProductColumn["LCTemplate"][1212] = "AdvisingBank@department";
					arrProductColumn["LCTemplate"][1213] = "AdvisingBank@sub_department";
					arrProductColumn["LCTemplate"][1214] = "AdvisingBank@street_name";
					arrProductColumn["LCTemplate"][1215] = "AdvisingBank@building_number";
					arrProductColumn["LCTemplate"][1216] = "AdvisingBank@building_name";
					arrProductColumn["LCTemplate"][1217] = "AdvisingBank@floor";
					arrProductColumn["LCTemplate"][1218] = "AdvisingBank@post_box";
					arrProductColumn["LCTemplate"][1219] = "AdvisingBank@room";
					arrProductColumn["LCTemplate"][1220] = "AdvisingBank@post_code";
					arrProductColumn["LCTemplate"][1221] = "AdvisingBank@town_name";
					arrProductColumn["LCTemplate"][1222] = "AdvisingBank@town_location_name";
					arrProductColumn["LCTemplate"][1223] = "AdvisingBank@district_name";
					arrProductColumn["LCTemplate"][1224] = "AdvisingBank@country_sub_division";
					arrProductColumn["LCTemplate"][1259] = "AdvisingBank@country";
				
					arrProductColumn["LCTemplate"][1225] = "AdviseThruBank@department";
					arrProductColumn["LCTemplate"][1226] = "AdviseThruBank@sub_department";
					arrProductColumn["LCTemplate"][1227] = "AdviseThruBank@street_name";
					arrProductColumn["LCTemplate"][1228] = "AdviseThruBank@building_number";
					arrProductColumn["LCTemplate"][1229] = "AdviseThruBank@building_name";
					arrProductColumn["LCTemplate"][1230] = "AdviseThruBank@floor";
					arrProductColumn["LCTemplate"][1231] = "AdviseThruBank@post_box";
					arrProductColumn["LCTemplate"][1232] = "AdviseThruBank@room";
					arrProductColumn["LCTemplate"][1233] = "AdviseThruBank@post_code";
					arrProductColumn["LCTemplate"][1234] = "AdviseThruBank@town_name";
					arrProductColumn["LCTemplate"][1235] = "AdviseThruBank@town_location_name";
					arrProductColumn["LCTemplate"][1236] = "AdviseThruBank@district_name";
					arrProductColumn["LCTemplate"][1237] = "AdviseThruBank@country_sub_division";
					arrProductColumn["LCTemplate"][1260] = "AdviseThruBank@country";
			
					arrProductColumn["LCTemplate"][1238] = "CreditAvailableWithBank@department";
					arrProductColumn["LCTemplate"][1239] = "CreditAvailableWithBank@sub_department";
					arrProductColumn["LCTemplate"][1240] = "CreditAvailableWithBank@street_name";
					arrProductColumn["LCTemplate"][1241] = "CreditAvailableWithBank@building_number";
					arrProductColumn["LCTemplate"][1242] = "CreditAvailableWithBank@building_name";
					arrProductColumn["LCTemplate"][1243] = "CreditAvailableWithBank@floor";
					arrProductColumn["LCTemplate"][1244] = "CreditAvailableWithBank@post_box";
					arrProductColumn["LCTemplate"][1245] = "CreditAvailableWithBank@room";
					arrProductColumn["LCTemplate"][1246] = "CreditAvailableWithBank@post_code";
					arrProductColumn["LCTemplate"][1247] = "CreditAvailableWithBank@town_name";
					arrProductColumn["LCTemplate"][1248] = "CreditAvailableWithBank@town_location_name";
					arrProductColumn["LCTemplate"][1249] = "CreditAvailableWithBank@district_name";
					arrProductColumn["LCTemplate"][1250] = "CreditAvailableWithBank@country_sub_division";
					arrProductColumn["LCTemplate"][1261] = "CreditAvailableWithBank@country";
					
			</xsl:if>
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["LCTemplate"][1251] = "applicant_lei";
				
				arrProductColumn["LCTemplate"][1252] = "alt_applicant_lei";
			
				arrProductColumn["LCTemplate"][1253] = "beneficiary_lei";
				
				arrProductColumn["LCTemplate"][1254] = "IssuingBank@lei_code";
			
				arrProductColumn["LCTemplate"][1255] = "AdvisingBank@lei_code";
				
				arrProductColumn["LCTemplate"][1256] = "AdviseThruBank@lei_code";
				
				arrProductColumn["LCTemplate"][1257] = "CreditAvailableWithBank@lei_code";
			</xsl:if>
			
		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata)and $isTemplate!='true'">
			arrProductColumn["LCTemplate"][113] = "company_name";
			arrProductColumn["LCTemplate"][159] = "Narrative@splPaymentReceiving";
		</xsl:if>

		<!-- Object Data -->
		<!-- <xsl:if test="securityCheck:hasCompanyPermission($rundata,'lc_display_po') or $isTemplate='true'">
			arrProductColumn["LCTemplate"][114] = "ObjectDataString@po_ref_id";
		</xsl:if> -->
		<!-- SWIFT 2018 -->
		<xsl:if test="$swift2018Enabled">
			arrProductColumn["LCTemplate"][127] = "period_presentation_days";
			arrProductColumn["LCTemplate"][128] = "req_conf_party_flag";
			arrProductColumn["LCTemplate"][129] = "RequestedConfirmationParty@name";
			arrProductColumn["LCTemplate"][130] = "RequestedConfirmationParty@address_line_1";
			arrProductColumn["LCTemplate"][131] = "RequestedConfirmationParty@address_line_2";
			arrProductColumn["LCTemplate"][132] = "RequestedConfirmationParty@dom"; 
			arrProductColumn["LCTemplate"][133] = "RequestedConfirmationParty@iso_code"; 
			arrProductColumn["LCTemplate"][104] = "Narrative@goodsDesc";
			arrProductColumn["LCTemplate"][105] = "Narrative@docsRequired";
			arrProductColumn["LCTemplate"][106] = "Narrative@additionalInstructions";
		</xsl:if>
		<xsl:if test="not($swift2018Enabled)">
			arrProductColumn["LCTemplate"][104] = "Narrative@goodsDesc";
			arrProductColumn["LCTemplate"][105] = "Narrative@docsRequired";
			arrProductColumn["LCTemplate"][106] = "Narrative@additionalInstructions";
			arrProductColumn["LCTemplate"][53] = "max_cr_desc_code";
		</xsl:if>
		<xsl:if test="defaultresource:getResource('SHIPMENT_PERIOD_STANDARD') = 'false'">
			arrProductColumn["LCTemplate"][155] = "ship_name";
			arrProductColumn["LCTemplate"][156] = "ship_period";
		</xsl:if>
		
	</xsl:template>
	
	
	
	<!--*************************-->
	<!-- LS Transaction columns *-->
	<!--*************************-->
	<xsl:template name="LSTnx_Columns">
		<xsl:param name="isTemplate"/>
		<xsl:if test="$structredAddressEnabled = 'true'">
					arrProductColumn["LSTnx"][212] = "ApplicantAddress@department";
					arrProductColumn["LSTnx"][213] = "ApplicantAddress@sub_department";
					arrProductColumn["LSTnx"][214] = "ApplicantAddress@street_name";
					arrProductColumn["LSTnx"][215] = "ApplicantAddress@building_number";
					arrProductColumn["LSTnx"][216] = "ApplicantAddress@building_name";
					arrProductColumn["LSTnx"][217] = "ApplicantAddress@floor";
					arrProductColumn["LSTnx"][218] = "ApplicantAddress@post_box";
					arrProductColumn["LSTnx"][219] = "ApplicantAddress@room";
					arrProductColumn["LSTnx"][220] = "ApplicantAddress@post_code";
					arrProductColumn["LSTnx"][221] = "ApplicantAddress@town_name";
					arrProductColumn["LSTnx"][222] = "ApplicantAddress@town_location_name";
					arrProductColumn["LSTnx"][223] = "ApplicantAddress@district_name";
					arrProductColumn["LSTnx"][224] = "ApplicantAddress@country_sub_division";
					
					arrProductColumn["LSTnx"][1225] = "BeneficiaryAddress@department";
					arrProductColumn["LSTnx"][1226] = "BeneficiaryAddress@sub_department";
					arrProductColumn["LSTnx"][1227] = "BeneficiaryAddress@street_name";
					arrProductColumn["LSTnx"][1228] = "BeneficiaryAddress@building_number";
					arrProductColumn["LSTnx"][1229] = "BeneficiaryAddress@building_name";
					arrProductColumn["LSTnx"][1230] = "BeneficiaryAddress@floor";
					arrProductColumn["LSTnx"][1231] = "BeneficiaryAddress@post_box";
					arrProductColumn["LSTnx"][1232] = "BeneficiaryAddress@room";
					arrProductColumn["LSTnx"][1233] = "BeneficiaryAddress@post_code";
					arrProductColumn["LSTnx"][1234] = "BeneficiaryAddress@town_name";
					arrProductColumn["LSTnx"][1235] = "BeneficiaryAddress@town_location_name";
					arrProductColumn["LSTnx"][1236] = "BeneficiaryAddress@district_name";
					arrProductColumn["LSTnx"][1237] = "BeneficiaryAddress@country_sub_division";
		
					arrProductColumn["LSTnx"][1238] = "IssuingBank@department";
					arrProductColumn["LSTnx"][1239] = "IssuingBank@sub_department";
					arrProductColumn["LSTnx"][1240] = "IssuingBank@street_name";
					arrProductColumn["LSTnx"][1241] = "IssuingBank@building_number";
					arrProductColumn["LSTnx"][1242] = "IssuingBank@building_name";
					arrProductColumn["LSTnx"][1243] = "IssuingBank@floor";
					arrProductColumn["LSTnx"][1244] = "IssuingBank@post_box";
					arrProductColumn["LSTnx"][1245] = "IssuingBank@room";
					arrProductColumn["LSTnx"][1246] = "IssuingBank@post_code";
					arrProductColumn["LSTnx"][1247] = "IssuingBank@town_name";
					arrProductColumn["LSTnx"][1248] = "IssuingBank@town_location_name";
					arrProductColumn["LSTnx"][1249] = "IssuingBank@district_name";
					arrProductColumn["LSTnx"][1250] = "IssuingBank@country_sub_division";
					arrProductColumn["LSTnx"][1254] = "IssuingBank@country";
				
			</xsl:if>
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["LSTnx"][1251] = "applicant_lei";
				
				arrProductColumn["LSTnx"][1252] = "beneficiary_lei";
				
				arrProductColumn["LSTnx"][1253] = "IssuingBank@lei_code";
			</xsl:if>
		
		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["LSTnx"][201] = "company_name";
			arrProductColumn["LSTnx"][202] = "BOInputter@last_name";
			arrProductColumn["LSTnx"][203] = "BOInputter@first_name";
			arrProductColumn["LSTnx"][204] = "bo_inp_dttm";
			arrProductColumn["LSTnx"][205] = "BOController@last_name";
			arrProductColumn["LSTnx"][206] = "BOController@first_name";
			arrProductColumn["LSTnx"][207] = "bo_ctl_dttm";
			arrProductColumn["LSTnx"][208] = "BOReleaser@last_name";
			arrProductColumn["LSTnx"][209] = "BOReleaser@first_name";
		</xsl:if>

		<!-- Object Data -->
		<!-- <xsl:if test="securityCheck:hasCompanyPermission($rundata,'ls_display_po') or $isTemplate='true'">
			arrProductColumn["LSTnx"][210] = "ObjectDataString@po_ref_id";
		</xsl:if> -->
		arrProductColumn["LSTnx"][211] = "Narrative@goodsDesc";
		
	</xsl:template>
	

	<!--********************-->
	<!-- LS Master columns *-->
	<!--********************-->
	<xsl:template name="LS_Columns">
		<xsl:param name="isTemplate"/>
		<xsl:if test="$structredAddressEnabled = 'true'">
					arrProductColumn["LS"][133] = "ApplicantAddress@department";
					arrProductColumn["LS"][134] = "ApplicantAddress@sub_department";
					arrProductColumn["LS"][135] = "ApplicantAddress@street_name";
					arrProductColumn["LS"][136] = "ApplicantAddress@building_number";
					arrProductColumn["LS"][137] = "ApplicantAddress@building_name";
					arrProductColumn["LS"][138] = "ApplicantAddress@floor";
					arrProductColumn["LS"][139] = "ApplicantAddress@post_box";
					arrProductColumn["LS"][140] = "ApplicantAddress@room";
					arrProductColumn["LS"][141] = "ApplicantAddress@post_code";
					arrProductColumn["LS"][142] = "ApplicantAddress@town_name";
					arrProductColumn["LS"][143] = "ApplicantAddress@town_location_name";
					arrProductColumn["LS"][144] = "ApplicantAddress@district_name";
					arrProductColumn["LS"][145] = "ApplicantAddress@country_sub_division";
					
					arrProductColumn["LS"][1146] = "BeneficiaryAddress@department";
					arrProductColumn["LS"][1147] = "BeneficiaryAddress@sub_department";
					arrProductColumn["LS"][1148] = "BeneficiaryAddress@street_name";
					arrProductColumn["LS"][1149] = "BeneficiaryAddress@building_number";
					arrProductColumn["LS"][1150] = "BeneficiaryAddress@building_name";
					arrProductColumn["LS"][1151] = "BeneficiaryAddress@floor";
					arrProductColumn["LS"][1152] = "BeneficiaryAddress@post_box";
					arrProductColumn["LS"][1153] = "BeneficiaryAddress@room";
					arrProductColumn["LS"][1154] = "BeneficiaryAddress@post_code";
					arrProductColumn["LS"][1155] = "BeneficiaryAddress@town_name";
					arrProductColumn["LS"][1156] = "BeneficiaryAddress@town_location_name";
					arrProductColumn["LS"][1157] = "BeneficiaryAddress@district_name";
					arrProductColumn["LS"][1158] = "BeneficiaryAddress@country_sub_division";
		
					arrProductColumn["LS"][1159] = "IssuingBank@department";
					arrProductColumn["LS"][1160] = "IssuingBank@sub_department";
					arrProductColumn["LS"][1161] = "IssuingBank@street_name";
					arrProductColumn["LS"][1162] = "IssuingBank@building_number";
					arrProductColumn["LS"][1163] = "IssuingBank@building_name";
					arrProductColumn["LS"][1164] = "IssuingBank@floor";
					arrProductColumn["LS"][1165] = "IssuingBank@post_box";
					arrProductColumn["LS"][1166] = "IssuingBank@room";
					arrProductColumn["LS"][1167] = "IssuingBank@post_code";
					arrProductColumn["LS"][1168] = "IssuingBank@town_name";
					arrProductColumn["LS"][1169] = "IssuingBank@town_location_name";
					arrProductColumn["LS"][1170] = "IssuingBank@district_name";
					arrProductColumn["LS"][1171] = "IssuingBank@country_sub_division";
					arrProductColumn["LS"][1175] = "IssuingBank@country";
					
			</xsl:if>
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["LS"][1172] = "applicant_lei";
				
				arrProductColumn["LS"][1173] = "beneficiary_lei";
				
				arrProductColumn["LS"][1174] = "IssuingBank@lei_code";
			</xsl:if>
		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata)and $isTemplate!='true'">
			arrProductColumn["LS"][130] = "company_name";
		</xsl:if>
		
		<!-- Object Data -->
		<!-- <xsl:if test="securityCheck:hasCompanyPermission($rundata,'ls_display_po') or $isTemplate='true'">
			arrProductColumn["LS"][131] = "ObjectDataString@po_ref_id";
		</xsl:if> -->
		arrProductColumn["LS"][132] = "Narrative@goodsDesc";
	</xsl:template>
	
	<!--**********************-->
	<!-- LS Template columns *-->
	<!--**********************-->
	<xsl:template name="LSTemplate_Columns">
		<xsl:param name="isTemplate"/>
		<xsl:if test="$structredAddressEnabled = 'true'">
					arrProductColumn["LSTemplate"][115] = "ApplicantAddress@department";
					arrProductColumn["LSTemplate"][116] = "ApplicantAddress@sub_department";
					arrProductColumn["LSTemplate"][117] = "ApplicantAddress@street_name";
					arrProductColumn["LSTemplate"][118] = "ApplicantAddress@building_number";
					arrProductColumn["LSTemplate"][119] = "ApplicantAddress@building_name";
					arrProductColumn["LSTemplate"][120] = "ApplicantAddress@floor";
					arrProductColumn["LSTemplate"][121] = "ApplicantAddress@post_box";
					arrProductColumn["LSTemplate"][122] = "ApplicantAddress@room";
					arrProductColumn["LSTemplate"][123] = "ApplicantAddress@post_code";
					arrProductColumn["LSTemplate"][124] = "ApplicantAddress@town_name";
					arrProductColumn["LSTemplate"][125] = "ApplicantAddress@town_location_name";
					arrProductColumn["LSTemplate"][126] = "ApplicantAddress@district_name";
					arrProductColumn["LSTemplate"][127] = "ApplicantAddress@country_sub_division";
					
					arrProductColumn["LSTemplate"][1128] = "BeneficiaryAddress@department";
					arrProductColumn["LSTemplate"][1129] = "BeneficiaryAddress@sub_department";
					arrProductColumn["LSTemplate"][1130] = "BeneficiaryAddress@street_name";
					arrProductColumn["LSTemplate"][1131] = "BeneficiaryAddress@building_number";
					arrProductColumn["LSTemplate"][1132] = "BeneficiaryAddress@building_name";
					arrProductColumn["LSTemplate"][1133] = "BeneficiaryAddress@floor";
					arrProductColumn["LSTemplate"][1134] = "BeneficiaryAddress@post_box";
					arrProductColumn["LSTemplate"][1135] = "BeneficiaryAddress@room";
					arrProductColumn["LSTemplate"][1136] = "BeneficiaryAddress@post_code";
					arrProductColumn["LSTemplate"][1137] = "BeneficiaryAddress@town_name";
					arrProductColumn["LSTemplate"][1138] = "BeneficiaryAddress@town_location_name";
					arrProductColumn["LSTemplate"][1139] = "BeneficiaryAddress@district_name";
					arrProductColumn["LSTemplate"][1140] = "BeneficiaryAddress@country_sub_division";
		
					arrProductColumn["LSTemplate"][1141] = "IssuingBank@department";
					arrProductColumn["LSTemplate"][1142] = "IssuingBank@sub_department";
					arrProductColumn["LSTemplate"][1143] = "IssuingBank@street_name";
					arrProductColumn["LSTemplate"][1144] = "IssuingBank@building_number";
					arrProductColumn["LSTemplate"][1145] = "IssuingBank@building_name";
					arrProductColumn["LSTemplate"][1146] = "IssuingBank@floor";
					arrProductColumn["LSTemplate"][1147] = "IssuingBank@post_box";
					arrProductColumn["LSTemplate"][1148] = "IssuingBank@room";
					arrProductColumn["LSTemplate"][1149] = "IssuingBank@post_code";
					arrProductColumn["LSTemplate"][1150] = "IssuingBank@town_name";
					arrProductColumn["LSTemplate"][1151] = "IssuingBank@town_location_name";
					arrProductColumn["LSTemplate"][1152] = "IssuingBank@district_name";
					arrProductColumn["LSTemplate"][1153] = "IssuingBank@country_sub_division";
					
			</xsl:if>
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["LSTemplate"][1154] = "applicant_lei";
				
				arrProductColumn["LSTemplate"][1155] = "beneficiary_lei";
				
				arrProductColumn["LSTemplate"][1156] = "IssuingBank@lei_code";
			</xsl:if>
		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata)and $isTemplate!='true'">
			arrProductColumn["LSTemplate"][113] = "company_name";
		</xsl:if>

		<!-- Object Data -->
		<!-- <xsl:if test="securityCheck:hasCompanyPermission($rundata,'ls_display_po') or $isTemplate='true'">
			arrProductColumn["LSTemplate"][114] = "ObjectDataString@po_ref_id";
		</xsl:if> -->
		
	</xsl:template>
	
	
	<!--*************************-->
	<!-- RI Transaction columns *-->
	<!--*************************-->
	<xsl:template name="RITnx_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
      		arrProductColumn["RITnx"][17] = "tnx_stat_code";
			arrProductColumn["RITnx"][150] = "company_name";
			arrProductColumn["RITnx"][151] = "BOInputter@last_name";
			arrProductColumn["RITnx"][152] = "BOInputter@first_name";
			arrProductColumn["RITnx"][153] = "bo_inp_dttm";
			arrProductColumn["RITnx"][154] = "BOController@last_name";
			arrProductColumn["RITnx"][155] = "BOController@first_name";
			arrProductColumn["RITnx"][156] = "bo_ctl_dttm";
			arrProductColumn["RITnx"][157] = "BOReleaser@last_name";
			arrProductColumn["RITnx"][158] = "BOReleaser@first_name";
		</xsl:if>

		<!-- Object Data -->
	<!-- 	<xsl:if test="securityCheck:hasCompanyPermission($rundata,'ri_display_po') or $isTemplate='true'">
			arrProductColumn["RITnx"][159] = "ObjectDataString@po_ref_id";
		</xsl:if>
		 -->
	</xsl:template>
	

	<!--********************-->
	<!-- LC Master columns *-->
	<!--********************-->
	<xsl:template name="RI_Columns">
		<xsl:param name="isTemplate"/>
		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata)and $isTemplate!='true'">
			arrProductColumn["RI"][120] = "company_name";
		</xsl:if>
		
		<!-- Object Data -->
		<!-- <xsl:if test="securityCheck:hasCompanyPermission($rundata,'ri_display_po') or $isTemplate='true'">
			arrProductColumn["RI"][121] = "ObjectDataString@po_ref_id";
		</xsl:if> -->
	</xsl:template>


	<!--**********************-->
	<!-- RI Template columns *-->
	<!--**********************-->
	<xsl:template name="RITemplate_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata)and $isTemplate!='true'">
			arrProductColumn["RITemplate"][113] = "company_name";
		</xsl:if>

		<!-- Object Data -->
	<!-- 	<xsl:if test="securityCheck:hasCompanyPermission($rundata,'ri_display_po') or $isTemplate='true'">
			arrProductColumn["RITemplate"][114] = "ObjectDataString@po_ref_id";
		</xsl:if>
 -->
	</xsl:template>
		

	<!--*************************-->
	<!-- SE Transaction columns *-->
	<!--*************************-->
	<xsl:template name="SETnx_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
      		<!-- arrProductColumn["SETnx"][17] = "tnx_stat_code"; -->
			arrProductColumn["SETnx"][150] = "company_name";
			arrProductColumn["SETnx"][151] = "BOInputter@last_name";
			arrProductColumn["SETnx"][152] = "BOInputter@first_name";
			arrProductColumn["SETnx"][153] = "bo_inp_dttm";
			arrProductColumn["SETnx"][154] = "BOController@last_name";
			arrProductColumn["SETnx"][155] = "BOController@first_name";
			arrProductColumn["SETnx"][156] = "bo_ctl_dttm";
			arrProductColumn["SETnx"][157] = "BOReleaser@last_name";
			arrProductColumn["SETnx"][158] = "BOReleaser@first_name";
		</xsl:if>
		
	</xsl:template>
	
	
	<!--********************-->
	<!-- SE Master columns *-->
	<!--********************-->
	<xsl:template name="SE_Columns">
		<xsl:param name="isTemplate"/>
		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata)and $isTemplate!='true'">
			arrProductColumn["SE"][120] = "company_name";
		</xsl:if>
		
	</xsl:template>


	<!--**********************-->
	<!-- SE Template columns *-->
	<!--**********************-->
	<xsl:template name="SETemplate_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata)and $isTemplate!='true'">
			arrProductColumn["SETemplate"][113] = "company_name";
		</xsl:if>

		<!-- Object Data -->
		<!-- <xsl:if test="securityCheck:hasCompanyPermission($rundata,'se_display_po') or $isTemplate='true'">
			arrProductColumn["SETemplate"][114] = "ObjectDataString@po_ref_id";
		</xsl:if> -->
	
	</xsl:template>



	<!--*************************-->
	<!-- EL Transaction columns *-->
	<!--*************************-->
	<xsl:template name="ELTnx_Columns">
		<xsl:param name="isTemplate"/>
		<xsl:if test="$structredAddressEnabled = 'true'">
					arrProductColumn["ELTnx"][434] = "ApplicantAddress@department";
					arrProductColumn["ELTnx"][435] = "ApplicantAddress@sub_department";
					arrProductColumn["ELTnx"][436] = "ApplicantAddress@street_name";
					arrProductColumn["ELTnx"][437] = "ApplicantAddress@building_number";
					arrProductColumn["ELTnx"][438] = "ApplicantAddress@building_name";
					arrProductColumn["ELTnx"][439] = "ApplicantAddress@floor";
					arrProductColumn["ELTnx"][440] = "ApplicantAddress@post_box";
					arrProductColumn["ELTnx"][441] = "ApplicantAddress@room";
					arrProductColumn["ELTnx"][442] = "ApplicantAddress@post_code";
					arrProductColumn["ELTnx"][443] = "ApplicantAddress@town_name";
					arrProductColumn["ELTnx"][444] = "ApplicantAddress@town_location_name";
					arrProductColumn["ELTnx"][445] = "ApplicantAddress@district_name";
					arrProductColumn["ELTnx"][446] = "ApplicantAddress@country_sub_division";
					arrProductColumn["ELTnx"][546] = "ApplicantAddress@country";
					
					arrProductColumn["ELTnx"][1447] = "BeneficiaryAddress@department";
					arrProductColumn["ELTnx"][1448] = "BeneficiaryAddress@sub_department";
					arrProductColumn["ELTnx"][1449] = "BeneficiaryAddress@street_name";
					arrProductColumn["ELTnx"][1450] = "BeneficiaryAddress@building_number";
					arrProductColumn["ELTnx"][1451] = "BeneficiaryAddress@building_name";
					arrProductColumn["ELTnx"][1452] = "BeneficiaryAddress@floor";
					arrProductColumn["ELTnx"][1453] = "BeneficiaryAddress@post_box";
					arrProductColumn["ELTnx"][1454] = "BeneficiaryAddress@room";
					arrProductColumn["ELTnx"][1455] = "BeneficiaryAddress@post_code";
					arrProductColumn["ELTnx"][1456] = "BeneficiaryAddress@town_name";
					arrProductColumn["ELTnx"][1457] = "BeneficiaryAddress@town_location_name";
					arrProductColumn["ELTnx"][1458] = "BeneficiaryAddress@district_name";
					arrProductColumn["ELTnx"][1459] = "BeneficiaryAddress@country_sub_division";
					arrProductColumn["ELTnx"][1547] = "BeneficiaryAddress@country";
				
					arrProductColumn["ELTnx"][1460] = "IssuingBank@department";
					arrProductColumn["ELTnx"][1461] = "IssuingBank@sub_department";
					arrProductColumn["ELTnx"][1462] = "IssuingBank@street_name";
					arrProductColumn["ELTnx"][1463] = "IssuingBank@building_number";
					arrProductColumn["ELTnx"][1464] = "IssuingBank@building_name";
					arrProductColumn["ELTnx"][1465] = "IssuingBank@floor";
					arrProductColumn["ELTnx"][1466] = "IssuingBank@post_box";
					arrProductColumn["ELTnx"][1467] = "IssuingBank@room";
					arrProductColumn["ELTnx"][1468] = "IssuingBank@post_code";
					arrProductColumn["ELTnx"][1469] = "IssuingBank@town_name";
					arrProductColumn["ELTnx"][1470] = "IssuingBank@town_location_name";
					arrProductColumn["ELTnx"][1471] = "IssuingBank@district_name";
					arrProductColumn["ELTnx"][1472] = "IssuingBank@country_sub_division";
					arrProductColumn["ELTnx"][1548] = "IssuingBank@country";
				
					arrProductColumn["ELTnx"][1473] = "AdvisingBank@department";
					arrProductColumn["ELTnx"][1474] = "AdvisingBank@sub_department";
					arrProductColumn["ELTnx"][1475] = "AdvisingBank@street_name";
					arrProductColumn["ELTnx"][1476] = "AdvisingBank@building_number";
					arrProductColumn["ELTnx"][1477] = "AdvisingBank@building_name";
					arrProductColumn["ELTnx"][1478] = "AdvisingBank@floor";
					arrProductColumn["ELTnx"][1479] = "AdvisingBank@post_box";
					arrProductColumn["ELTnx"][1480] = "AdvisingBank@room";
					arrProductColumn["ELTnx"][1481] = "AdvisingBank@post_code";
					arrProductColumn["ELTnx"][1482] = "AdvisingBank@town_name";
					arrProductColumn["ELTnx"][1483] = "AdvisingBank@town_location_name";
					arrProductColumn["ELTnx"][1484] = "AdvisingBank@district_name";
					arrProductColumn["ELTnx"][1485] = "AdvisingBank@country_sub_division";
					arrProductColumn["ELTnx"][1549] = "AdvisingBank@country";
					
					arrProductColumn["ELTnx"][1486] = "AdviseThruBank@department";
					arrProductColumn["ELTnx"][1487] = "AdviseThruBank@sub_department";
					arrProductColumn["ELTnx"][1488] = "AdviseThruBank@street_name";
					arrProductColumn["ELTnx"][1489] = "AdviseThruBank@building_number";
					arrProductColumn["ELTnx"][1490] = "AdviseThruBank@building_name";
					arrProductColumn["ELTnx"][1491] = "AdviseThruBank@floor";
					arrProductColumn["ELTnx"][1492] = "AdviseThruBank@post_box";
					arrProductColumn["ELTnx"][1493] = "AdviseThruBank@room";
					arrProductColumn["ELTnx"][1494] = "AdviseThruBank@post_code";
					arrProductColumn["ELTnx"][1495] = "AdviseThruBank@town_name";
					arrProductColumn["ELTnx"][1496] = "AdviseThruBank@town_location_name";
					arrProductColumn["ELTnx"][1497] = "AdviseThruBank@district_name";
					arrProductColumn["ELTnx"][1498] = "AdviseThruBank@country_sub_division";
					arrProductColumn["ELTnx"][1550] = "AdviseThruBank@country";
					
					arrProductColumn["ELTnx"][1499] = "CreditAvailableWithBank@department";
					arrProductColumn["ELTnx"][1500] = "CreditAvailableWithBank@sub_department";
					arrProductColumn["ELTnx"][1501] = "CreditAvailableWithBank@street_name";
					arrProductColumn["ELTnx"][1502] = "CreditAvailableWithBank@building_number";
					arrProductColumn["ELTnx"][1503] = "CreditAvailableWithBank@building_name";
					arrProductColumn["ELTnx"][1504] = "CreditAvailableWithBank@floor";
					arrProductColumn["ELTnx"][1505] = "CreditAvailableWithBank@post_box";
					arrProductColumn["ELTnx"][1506] = "CreditAvailableWithBank@room";
					arrProductColumn["ELTnx"][1507] = "CreditAvailableWithBank@post_code";
					arrProductColumn["ELTnx"][1508] = "CreditAvailableWithBank@town_name";
					arrProductColumn["ELTnx"][1509] = "CreditAvailableWithBank@town_location_name";
					arrProductColumn["ELTnx"][1510] = "CreditAvailableWithBank@district_name";
					arrProductColumn["ELTnx"][1511] = "CreditAvailableWithBank@country_sub_division";
					arrProductColumn["ELTnx"][1551] = "CreditAvailableWithBank@country";
					
					arrProductColumn["ELTnx"][1512] = "DraweeDetailsBank@department";
					arrProductColumn["ELTnx"][1513] = "DraweeDetailsBank@sub_department";
					arrProductColumn["ELTnx"][1514] = "DraweeDetailsBank@street_name";
					arrProductColumn["ELTnx"][1515] = "DraweeDetailsBank@building_number";
					arrProductColumn["ELTnx"][1516] = "DraweeDetailsBank@building_name";
					arrProductColumn["ELTnx"][1517] = "DraweeDetailsBank@floor";
					arrProductColumn["ELTnx"][1518] = "DraweeDetailsBank@post_box";
					arrProductColumn["ELTnx"][1519] = "DraweeDetailsBank@room";
					arrProductColumn["ELTnx"][1520] = "DraweeDetailsBank@post_code";
					arrProductColumn["ELTnx"][1521] = "DraweeDetailsBank@town_name";
					arrProductColumn["ELTnx"][1522] = "DraweeDetailsBank@town_location_name";
					arrProductColumn["ELTnx"][1523] = "DraweeDetailsBank@district_name";
					arrProductColumn["ELTnx"][1524] = "DraweeDetailsBank@country_sub_division";
					arrProductColumn["ELTnx"][1552] = "DraweeDetailsBank@country";
					
					arrProductColumn["ELTnx"][1525] = "SecondBeneficiary@department";
					arrProductColumn["ELTnx"][1526] = "SecondBeneficiary@sub_department";
					arrProductColumn["ELTnx"][1527] = "SecondBeneficiary@street_name";
					arrProductColumn["ELTnx"][1528] = "SecondBeneficiary@building_number";
					arrProductColumn["ELTnx"][1529] = "SecondBeneficiary@building_name";
					arrProductColumn["ELTnx"][1530] = "SecondBeneficiary@floor";
					arrProductColumn["ELTnx"][1531] = "SecondBeneficiary@post_box";
					arrProductColumn["ELTnx"][1532] = "SecondBeneficiary@room";
					arrProductColumn["ELTnx"][1533] = "SecondBeneficiary@post_code";
					arrProductColumn["ELTnx"][1534] = "SecondBeneficiary@town_name";
					arrProductColumn["ELTnx"][1535] = "SecondBeneficiary@town_location_name";
					arrProductColumn["ELTnx"][1536] = "SecondBeneficiary@district_name";
					arrProductColumn["ELTnx"][1537] = "SecondBeneficiary@country_sub_division";
					arrProductColumn["ELTnx"][1553] = "SecondBeneficiary@country";
						
			</xsl:if>
			
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["ELTnx"][1538] = "applicant_lei";
			
				arrProductColumn["ELTnx"][1539] = "beneficiary_lei";
				
				arrProductColumn["ELTnx"][1540] = "IssuingBank@lei_code";
				
				arrProductColumn["ELTnx"][1541] = "AdvisingBank@lei_code";
				
				arrProductColumn["ELTnx"][1542] = "AdviseThruBank@lei_code";
				
				arrProductColumn["ELTnx"][1543] = "CreditAvailableWithBank@lei_code";
				
				arrProductColumn["ELTnx"][1544] = "sec_beneficiary_lei";
				
				arrProductColumn["ELTnx"][1545] = "DraweeDetailsBank@lei_code";
				
			</xsl:if>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["ELTnx"][150] = "company_name";
			arrProductColumn["ELTnx"][151] = "BOInputter@last_name";
			arrProductColumn["ELTnx"][152] = "BOInputter@first_name";
			arrProductColumn["ELTnx"][153] = "bo_inp_dttm";
			arrProductColumn["ELTnx"][154] = "BOController@last_name";
			arrProductColumn["ELTnx"][155] = "BOController@first_name";
			arrProductColumn["ELTnx"][156] = "bo_ctl_dttm";
			arrProductColumn["ELTnx"][157] = "BOReleaser@last_name";
			arrProductColumn["ELTnx"][158] = "BOReleaser@first_name";
			arrProductColumn["ELTnx"][180] = "Narrative@splPaymentReceiving";			
		</xsl:if>	
		<!-- SWIFT 2018 -->
		<xsl:if test="$swift2018Enabled">
			arrProductColumn["ELTnx"][161] = "RequestedConfirmationParty@name";
			arrProductColumn["ELTnx"][162] = "RequestedConfirmationParty@address_line_1";
			arrProductColumn["ELTnx"][163] = "RequestedConfirmationParty@address_line_2";
			arrProductColumn["ELTnx"][164] = "RequestedConfirmationParty@dom";
			arrProductColumn["ELTnx"][165] = "RequestedConfirmationParty@iso_code";
			arrProductColumn["ELTnx"][166] = "period_presentation_days"; 
			arrProductColumn["ELTnx"][167] = "req_conf_party_flag";	
			arrProductColumn["ELTnx"][171] = "Narrative@legacyPartialShipment";
			arrProductColumn["ELTnx"][172] = "Narrative@legacyTranShipment";
			arrProductColumn["ELTnx"][173] = "Narrative@legacyPeriodOfPresentation";
			arrProductColumn["ELTnx"][174] = "Narrative@legacyMaxCreditAmount";
			arrProductColumn["ELTnx"][104] = "Narrative@goodsDesc";
			arrProductColumn["ELTnx"][105] = "Narrative@docsRequired";
			arrProductColumn["ELTnx"][106] = "Narrative@additionalInstructions";
		</xsl:if>
		<xsl:if test="not($swift2018Enabled)">
			arrProductColumn["ELTnx"][104] = "Narrative@goodsDesc";
			arrProductColumn["ELTnx"][105] = "Narrative@docsRequired";
			arrProductColumn["ELTnx"][106] = "Narrative@additionalInstructions";
			arrProductColumn["ELTnx"][56] = "max_cr_desc_code";
		</xsl:if>
		<xsl:if test="$swift2023Enabled and defaultresource:getResource('DISPLAY_EL_NARRATIVE') = 'true'">		
		arrProductColumn["ELTnx"][432] = "Narrative@intermediaryBank";
		arrProductColumn["ELTnx"][433] = "Narrative@transferringBank";
		</xsl:if>
		arrProductColumn["ELTnx"][168] = "Narrative@senderToReceiver";
		arrProductColumn["ELTnx"][169] = "Narrative@paymentInstructions";
		arrProductColumn["ELTnx"][170] = "Narrative@additionalAmount"
		<xsl:if test="defaultresource:getResource('SHIPMENT_PERIOD_STANDARD') = 'false'">
			arrProductColumn["ELTnx"][174] = "ship_name";
			arrProductColumn["ELTnx"][175] = "ship_period";
			arrProductColumn["ELTnx"][176] = "earliest_ship_date";
		</xsl:if>
		<xsl:if test="defaultresource:getResource('COURIER_TRACKING_FEATURE_ENABLED') = 'true'">
			arrProductColumn["ELTnx"][181] = "courier_partner";
			arrProductColumn["ELTnx"][182] = "courier_partner_waybill_no";
		</xsl:if>
		
	</xsl:template>


	<!--********************-->
	<!-- EL Master columns *-->
	<!--********************-->
	<xsl:template name="EL_Columns">
		<xsl:param name="isTemplate"/>
	 	<xsl:if test="$structredAddressEnabled = 'true'">
				arrProductColumn["EL"][142] = "ApplicantAddress@department";
				arrProductColumn["EL"][143] = "ApplicantAddress@sub_department";
				arrProductColumn["EL"][144] = "ApplicantAddress@street_name";
				arrProductColumn["EL"][145] = "ApplicantAddress@building_number";
				arrProductColumn["EL"][146] = "ApplicantAddress@building_name";
				arrProductColumn["EL"][147] = "ApplicantAddress@floor";
				arrProductColumn["EL"][148] = "ApplicantAddress@post_box";
				arrProductColumn["EL"][149] = "ApplicantAddress@room";
				arrProductColumn["EL"][150] = "ApplicantAddress@post_code";
				arrProductColumn["EL"][151] = "ApplicantAddress@town_name";
				arrProductColumn["EL"][152] = "ApplicantAddress@town_location_name";
				arrProductColumn["EL"][153] = "ApplicantAddress@district_name";
				arrProductColumn["EL"][154] = "ApplicantAddress@country_sub_division";
				arrProductColumn["EL"][254] = "ApplicantAddress@country";
			
				arrProductColumn["EL"][1155] = "BeneficiaryAddress@department";
				arrProductColumn["EL"][1156] = "BeneficiaryAddress@sub_department";
				arrProductColumn["EL"][1157] = "BeneficiaryAddress@street_name";
				arrProductColumn["EL"][1158] = "BeneficiaryAddress@building_number";
				arrProductColumn["EL"][1159] = "BeneficiaryAddress@building_name";
				arrProductColumn["EL"][1160] = "BeneficiaryAddress@floor";
				arrProductColumn["EL"][1161] = "BeneficiaryAddress@post_box";
				arrProductColumn["EL"][1162] = "BeneficiaryAddress@room";
				arrProductColumn["EL"][1163] = "BeneficiaryAddress@post_code";
				arrProductColumn["EL"][1164] = "BeneficiaryAddress@town_name";
				arrProductColumn["EL"][1165] = "BeneficiaryAddress@town_location_name";
				arrProductColumn["EL"][1166] = "BeneficiaryAddress@district_name";
				arrProductColumn["EL"][1167] = "BeneficiaryAddress@country_sub_division";
				arrProductColumn["EL"][1255] = "BeneficiaryAddress@country";
				
				arrProductColumn["EL"][1168] = "IssuingBank@department";
				arrProductColumn["EL"][1169] = "IssuingBank@sub_department";
				arrProductColumn["EL"][1170] = "IssuingBank@street_name";
				arrProductColumn["EL"][1171] = "IssuingBank@building_number";
				arrProductColumn["EL"][1172] = "IssuingBank@building_name";
				arrProductColumn["EL"][1173] = "IssuingBank@floor";
				arrProductColumn["EL"][1174] = "IssuingBank@post_box";
				arrProductColumn["EL"][1175] = "IssuingBank@room";
				arrProductColumn["EL"][1176] = "IssuingBank@post_code";
				arrProductColumn["EL"][1177] = "IssuingBank@town_name";
				arrProductColumn["EL"][1178] = "IssuingBank@town_location_name";
				arrProductColumn["EL"][1179] = "IssuingBank@district_name";
				arrProductColumn["EL"][1180] = "IssuingBank@country_sub_division";
				arrProductColumn["EL"][1256] = "IssuingBank@country";
				
				arrProductColumn["EL"][1181] = "AdvisingBank@department";
				arrProductColumn["EL"][1182] = "AdvisingBank@sub_department";
				arrProductColumn["EL"][1183] = "AdvisingBank@street_name";
				arrProductColumn["EL"][1184] = "AdvisingBank@building_number";
				arrProductColumn["EL"][1185] = "AdvisingBank@building_name";
				arrProductColumn["EL"][1186] = "AdvisingBank@floor";
				arrProductColumn["EL"][1187] = "AdvisingBank@post_box";
				arrProductColumn["EL"][1188] = "AdvisingBank@room";
				arrProductColumn["EL"][1189] = "AdvisingBank@post_code";
				arrProductColumn["EL"][1190] = "AdvisingBank@town_name";
				arrProductColumn["EL"][1191] = "AdvisingBank@town_location_name";
				arrProductColumn["EL"][1192] = "AdvisingBank@district_name";
				arrProductColumn["EL"][1193] = "AdvisingBank@country_sub_division";
				arrProductColumn["EL"][1257] = "AdvisingBank@country";
				
				arrProductColumn["EL"][1194] = "AdviseThruBank@department";
				arrProductColumn["EL"][1195] = "AdviseThruBank@sub_department";
				arrProductColumn["EL"][1196] = "AdviseThruBank@street_name";
				arrProductColumn["EL"][1197] = "AdviseThruBank@building_number";
				arrProductColumn["EL"][1198] = "AdviseThruBank@building_name";
				arrProductColumn["EL"][1199] = "AdviseThruBank@floor";
				arrProductColumn["EL"][1200] = "AdviseThruBank@post_box";
				arrProductColumn["EL"][1201] = "AdviseThruBank@room";
				arrProductColumn["EL"][1202] = "AdviseThruBank@post_code";
				arrProductColumn["EL"][1203] = "AdviseThruBank@town_name";
				arrProductColumn["EL"][1204] = "AdviseThruBank@town_location_name";
				arrProductColumn["EL"][1205] = "AdviseThruBank@district_name";
				arrProductColumn["EL"][1206] = "AdviseThruBank@country_sub_division";
				arrProductColumn["EL"][1258] = "AdviseThruBank@country";
			
				arrProductColumn["EL"][1207] = "CreditAvailableWithBank@department";
				arrProductColumn["EL"][1208] = "CreditAvailableWithBank@sub_department";
			 	arrProductColumn["EL"][1209] = "CreditAvailableWithBank@street_name";
				arrProductColumn["EL"][1210] = "CreditAvailableWithBank@building_number";
				arrProductColumn["EL"][1211] = "CreditAvailableWithBank@building_name";
				arrProductColumn["EL"][1212] = "CreditAvailableWithBank@floor";
				arrProductColumn["EL"][1213] = "CreditAvailableWithBank@post_box";
				arrProductColumn["EL"][1214] = "CreditAvailableWithBank@room";
				arrProductColumn["EL"][1215] = "CreditAvailableWithBank@post_code";
				arrProductColumn["EL"][1262] = "CreditAvailableWithBank@town_name";
				arrProductColumn["EL"][1216] = "CreditAvailableWithBank@town_location_name";
				arrProductColumn["EL"][1217] = "CreditAvailableWithBank@district_name";
				arrProductColumn["EL"][1218] = "CreditAvailableWithBank@country_sub_division";
				arrProductColumn["EL"][1259] = "CreditAvailableWithBank@country";
			
				arrProductColumn["EL"][1219] = "DraweeDetailsBank@department";
				arrProductColumn["EL"][1220] = "DraweeDetailsBank@sub_department";
				arrProductColumn["EL"][1221] = "DraweeDetailsBank@street_name";
				arrProductColumn["EL"][1222] = "DraweeDetailsBank@building_number";
				arrProductColumn["EL"][1223] = "DraweeDetailsBank@building_name";
				arrProductColumn["EL"][1224] = "DraweeDetailsBank@floor";
				arrProductColumn["EL"][1225] = "DraweeDetailsBank@post_box";
				arrProductColumn["EL"][1226] = "DraweeDetailsBank@room";
				arrProductColumn["EL"][1227] = "DraweeDetailsBank@post_code";
				arrProductColumn["EL"][1228] = "DraweeDetailsBank@town_name";
				arrProductColumn["EL"][1229] = "DraweeDetailsBank@town_location_name";
				arrProductColumn["EL"][1230] = "DraweeDetailsBank@district_name";
				arrProductColumn["EL"][1231] = "DraweeDetailsBank@country_sub_division";
				arrProductColumn["EL"][1260] = "DraweeDetailsBank@country";
			
				arrProductColumn["EL"][1232] = "SecondBeneficiary@department";
				arrProductColumn["EL"][1233] = "SecondBeneficiary@sub_department";
				arrProductColumn["EL"][1234] = "SecondBeneficiary@street_name";
				arrProductColumn["EL"][1235] = "SecondBeneficiary@building_number";
				arrProductColumn["EL"][1236] = "SecondBeneficiary@building_name";
				arrProductColumn["EL"][1237] = "SecondBeneficiary@floor";
				arrProductColumn["EL"][1238] = "SecondBeneficiary@post_box";
				arrProductColumn["EL"][1239] = "SecondBeneficiary@room";
				arrProductColumn["EL"][1240] = "SecondBeneficiary@post_code";
				arrProductColumn["EL"][1241] = "SecondBeneficiary@town_name";
				arrProductColumn["EL"][1242] = "SecondBeneficiary@town_location_name";
				arrProductColumn["EL"][1243] = "SecondBeneficiary@district_name";
				arrProductColumn["EL"][1244] = "SecondBeneficiary@country_sub_division";
				arrProductColumn["EL"][1261] = "SecondBeneficiary@country";
				
			</xsl:if>
			
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["EL"][1245] = "applicant_lei";
			
				arrProductColumn["EL"][1246] = "beneficiary_lei";
				
				arrProductColumn["EL"][1247] = "IssuingBank@lei_code";
				
				arrProductColumn["EL"][1248] = "AdvisingBank@lei_code";
				
				arrProductColumn["EL"][1249] = "AdviseThruBank@lei_code";
				
				arrProductColumn["EL"][1250] = "CreditAvailableWithBank@lei_code";
				
				arrProductColumn["EL"][1251] = "sec_beneficiary_lei";
				
				arrProductColumn["EL"][1252] = "DraweeDetailsBank@lei_code";
				
				
				
			</xsl:if>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["EL"][120] = "company_name";	
			arrProductColumn["EL"][141] = "Narrative@splPaymentReceiving";	
		</xsl:if>
		arrProductColumn["EL"][263] = "lc_available_amt";
		<!-- SWIFT 2018 -->
		<xsl:if test="$swift2018Enabled">
			arrProductColumn["EL"][123] = "RequestedConfirmationParty@name";
			arrProductColumn["EL"][124] = "RequestedConfirmationParty@address_line_1";
			arrProductColumn["EL"][125] = "RequestedConfirmationParty@address_line_2";
			arrProductColumn["EL"][126] = "RequestedConfirmationParty@dom";
			arrProductColumn["EL"][127] = "RequestedConfirmationParty@iso_code";
			arrProductColumn["EL"][128] = "period_presentation_days";
			arrProductColumn["EL"][129] = "req_conf_party_flag";
			arrProductColumn["EL"][133] = "Narrative@legacyPartialShipment";
			arrProductColumn["EL"][134] = "Narrative@legacyTranShipment";
			arrProductColumn["EL"][135] = "Narrative@legacyPeriodOfPresentation";
			arrProductColumn["EL"][136] = "Narrative@legacyMaxCreditAmount";
			arrProductColumn["EL"][104] = "Narrative@goodsDesc";
			arrProductColumn["EL"][105] = "Narrative@docsRequired";
			arrProductColumn["EL"][106] = "Narrative@additionalInstructions";
		</xsl:if>
		<xsl:if test="not($swift2018Enabled)">
			arrProductColumn["EL"][104] = "Narrative@goodsDesc";
			arrProductColumn["EL"][105] = "Narrative@docsRequired";
			arrProductColumn["EL"][106] = "Narrative@additionalInstructions";
			arrProductColumn["EL"][53] = "max_cr_desc_code";
		</xsl:if>
		arrProductColumn["EL"][130] = "Narrative@senderToReceiver";
		arrProductColumn["EL"][131] = "Narrative@paymentInstructions";
		arrProductColumn["EL"][132] = "Narrative@additionalAmount";
		<xsl:if test="defaultresource:getResource('SHIPMENT_PERIOD_STANDARD') = 'false'">
			arrProductColumn["EL"][136] = "ship_name";
			arrProductColumn["EL"][137] = "ship_period";
			arrProductColumn["EL"][138] = "earliest_ship_date";
		</xsl:if>
	

	</xsl:template>


	<!--*************************-->
	<!-- BG Transaction columns *-->
	<!--*************************-->
	<xsl:template name="BGTnx_Columns">
	<xsl:param name="isTemplate"/>
	<xsl:if test="$structredAddressEnabled = 'true'">
				arrProductColumn["BGTnx"][410] = "ApplicantAddress@department";
				arrProductColumn["BGTnx"][411] = "ApplicantAddress@sub_department";
				arrProductColumn["BGTnx"][412] = "ApplicantAddress@street_name";
				arrProductColumn["BGTnx"][413] = "ApplicantAddress@building_number";
				arrProductColumn["BGTnx"][414] = "ApplicantAddress@building_name";
				arrProductColumn["BGTnx"][415] = "ApplicantAddress@floor";
				arrProductColumn["BGTnx"][416] = "ApplicantAddress@post_box";
				arrProductColumn["BGTnx"][417] = "ApplicantAddress@room";
				arrProductColumn["BGTnx"][418] = "ApplicantAddress@post_code";
				arrProductColumn["BGTnx"][419] = "ApplicantAddress@town_name";
				arrProductColumn["BGTnx"][420] = "ApplicantAddress@town_location_name";
				arrProductColumn["BGTnx"][421] = "ApplicantAddress@district_name";
				arrProductColumn["BGTnx"][422] = "ApplicantAddress@country_sub_division";
				
				arrProductColumn["BGTnx"][1423] = "AltApplicantAddress@department";
				arrProductColumn["BGTnx"][1424] = "AltApplicantAddress@sub_department";
				arrProductColumn["BGTnx"][1425] = "AltApplicantAddress@street_name";
				arrProductColumn["BGTnx"][1426] = "AltApplicantAddress@building_number";
				arrProductColumn["BGTnx"][1427] = "AltApplicantAddress@building_name";
				arrProductColumn["BGTnx"][1428] = "AltApplicantAddress@floor";
				arrProductColumn["BGTnx"][1429] = "AltApplicantAddress@post_box";
				arrProductColumn["BGTnx"][1430] = "AltApplicantAddress@room";
				arrProductColumn["BGTnx"][1431] = "AltApplicantAddress@post_code";
				arrProductColumn["BGTnx"][1432] = "AltApplicantAddress@town_name";
				arrProductColumn["BGTnx"][1433] = "AltApplicantAddress@town_location_name";
				arrProductColumn["BGTnx"][1456] = "AltApplicantAddress@district_name";
				arrProductColumn["BGTnx"][1434] = "AltApplicantAddress@country_sub_division";
				
				arrProductColumn["BGTnx"][1435] = "BeneficiaryAddress@department";
				arrProductColumn["BGTnx"][1436] = "BeneficiaryAddress@sub_department";
				arrProductColumn["BGTnx"][1437] = "BeneficiaryAddress@street_name";
				arrProductColumn["BGTnx"][1438] = "BeneficiaryAddress@building_number";
				arrProductColumn["BGTnx"][1439] = "BeneficiaryAddress@building_name";
				arrProductColumn["BGTnx"][1440] = "BeneficiaryAddress@floor";
				arrProductColumn["BGTnx"][1441] = "BeneficiaryAddress@post_box";
				arrProductColumn["BGTnx"][1442] = "BeneficiaryAddress@room";
				arrProductColumn["BGTnx"][1443] = "BeneficiaryAddress@post_code";
				arrProductColumn["BGTnx"][1444] = "BeneficiaryAddress@town_name";
				arrProductColumn["BGTnx"][1445] = "BeneficiaryAddress@town_location_name";
				arrProductColumn["BGTnx"][1446] = "BeneficiaryAddress@district_name";
				arrProductColumn["BGTnx"][1447] = "BeneficiaryAddress@country_sub_division";
			
				arrProductColumn["BGTnx"][1448] = "IssuingBank@department";
				arrProductColumn["BGTnx"][1449] = "IssuingBank@sub_department";
				arrProductColumn["BGTnx"][1450] = "IssuingBank@street_name";
				arrProductColumn["BGTnx"][1451] = "IssuingBank@building_number";
				arrProductColumn["BGTnx"][1452] = "IssuingBank@building_name";
				arrProductColumn["BGTnx"][1453] = "IssuingBank@floor";
				arrProductColumn["BGTnx"][1454] = "IssuingBank@post_box";
				arrProductColumn["BGTnx"][1455] = "IssuingBank@room";
				arrProductColumn["BGTnx"][1456] = "IssuingBank@post_code";
				arrProductColumn["BGTnx"][1457] = "IssuingBank@town_name";
				arrProductColumn["BGTnx"][1458] = "IssuingBank@town_location_name";
				arrProductColumn["BGTnx"][1459] = "IssuingBank@district_name";
				arrProductColumn["BGTnx"][1460] = "IssuingBank@country_sub_division";
				arrProductColumn["BGTnx"][1550] = "IssuingBank@country";
			
				arrProductColumn["BGTnx"][1461] = "AdvisingBank@department";
				arrProductColumn["BGTnx"][1462] = "AdvisingBank@sub_department";
				arrProductColumn["BGTnx"][1463] = "AdvisingBank@street_name";
				arrProductColumn["BGTnx"][1464] = "AdvisingBank@building_number";
				arrProductColumn["BGTnx"][1465] = "AdvisingBank@building_name";
				arrProductColumn["BGTnx"][1466] = "AdvisingBank@floor";
				arrProductColumn["BGTnx"][1467] = "AdvisingBank@post_box";
				arrProductColumn["BGTnx"][1468] = "AdvisingBank@room";
				arrProductColumn["BGTnx"][1469] = "AdvisingBank@post_code";
				arrProductColumn["BGTnx"][1470] = "AdvisingBank@town_name";
				arrProductColumn["BGTnx"][1471] = "AdvisingBank@town_location_name";
				arrProductColumn["BGTnx"][1472] = "AdvisingBank@district_name";
				arrProductColumn["BGTnx"][1473] = "AdvisingBank@country_sub_division";
				arrProductColumn["BGTnx"][1551] = "AdvisingBank@country";
				
				arrProductColumn["BGTnx"][474] = "UIAdviseThruBank@department";
				arrProductColumn["BGTnx"][475] = "UIAdviseThruBank@sub_department";
				arrProductColumn["BGTnx"][476] = "UIAdviseThruBank@street_name";
				arrProductColumn["BGTnx"][477] = "UIAdviseThruBank@building_number";
				arrProductColumn["BGTnx"][478] = "UIAdviseThruBank@building_name";
				arrProductColumn["BGTnx"][479] = "UIAdviseThruBank@floor";
				arrProductColumn["BGTnx"][480] = "UIAdviseThruBank@post_box";
				arrProductColumn["BGTnx"][481] = "UIAdviseThruBank@room";
				arrProductColumn["BGTnx"][482] = "UIAdviseThruBank@post_code";
				arrProductColumn["BGTnx"][483] = "UIAdviseThruBank@town_name";
				arrProductColumn["BGTnx"][484] = "UIAdviseThruBank@town_location_name";
				arrProductColumn["BGTnx"][485] = "UIAdviseThruBank@district_name";
				arrProductColumn["BGTnx"][486] = "UIAdviseThruBank@country_sub_division";
				arrProductColumn["BGTnx"][552] = "UIAdviseThruBank@country";
				
				arrProductColumn["BGTnx"][1487] = "CreditAvailableWithBank@department";
				arrProductColumn["BGTnx"][1488] = "CreditAvailableWithBank@sub_department";
				arrProductColumn["BGTnx"][1489] = "CreditAvailableWithBank@street_name";
				arrProductColumn["BGTnx"][1490] = "CreditAvailableWithBank@building_number";
				arrProductColumn["BGTnx"][1491] = "CreditAvailableWithBank@building_name";
				arrProductColumn["BGTnx"][1492] = "CreditAvailableWithBank@floor";
				arrProductColumn["BGTnx"][1493] = "CreditAvailableWithBank@post_box";
				arrProductColumn["BGTnx"][1494] = "CreditAvailableWithBank@room";
				arrProductColumn["BGTnx"][1495] = "CreditAvailableWithBank@post_code";
				arrProductColumn["BGTnx"][1496] = "CreditAvailableWithBank@town_name";
				arrProductColumn["BGTnx"][1497] = "CreditAvailableWithBank@town_location_name";
				arrProductColumn["BGTnx"][1498] = "CreditAvailableWithBank@district_name";
				arrProductColumn["BGTnx"][1499] = "CreditAvailableWithBank@country_sub_division";
				arrProductColumn["BGTnx"][1553] = "CreditAvailableWithBank@country";
				
				arrProductColumn["BGTnx"][1500] = "ConfirmingBank@department";
				arrProductColumn["BGTnx"][1501] = "ConfirmingBank@sub_department";
				arrProductColumn["BGTnx"][1502] = "ConfirmingBank@street_name";
				arrProductColumn["BGTnx"][1503] = "ConfirmingBank@building_number";
				arrProductColumn["BGTnx"][1504] = "ConfirmingBank@building_name";
				arrProductColumn["BGTnx"][1505] = "ConfirmingBank@floor";
				arrProductColumn["BGTnx"][1506] = "ConfirmingBank@post_box";
				arrProductColumn["BGTnx"][1507] = "ConfirmingBank@room";
				arrProductColumn["BGTnx"][1508] = "ConfirmingBank@post_code";
				arrProductColumn["BGTnx"][1510] = "ConfirmingBank@town_name";
				arrProductColumn["BGTnx"][1511] = "ConfirmingBank@town_location_name";
				arrProductColumn["BGTnx"][1512] = "ConfirmingBank@district_name";
				arrProductColumn["BGTnx"][1513] = "ConfirmingBank@country_sub_division";
				arrProductColumn["BGTnx"][1554] = "ConfirmingBank@country";
				
				arrProductColumn["BGTnx"][1514] = "LocalAdviseThruBank@department";
				arrProductColumn["BGTnx"][1515] = "LocalAdviseThruBank@sub_department";
				arrProductColumn["BGTnx"][1516] = "LocalAdviseThruBank@street_name";
				arrProductColumn["BGTnx"][1517] = "LocalAdviseThruBank@building_number";
				arrProductColumn["BGTnx"][1518] = "LocalAdviseThruBank@building_name";
				arrProductColumn["BGTnx"][1519] = "LocalAdviseThruBank@floor";
				arrProductColumn["BGTnx"][1520] = "LocalAdviseThruBank@post_box";
				arrProductColumn["BGTnx"][1521] = "LocalAdviseThruBank@room";
				arrProductColumn["BGTnx"][1522] = "LocalAdviseThruBank@post_code";
				arrProductColumn["BGTnx"][1523] = "LocalAdviseThruBank@town_name";
				arrProductColumn["BGTnx"][1524] = "LocalAdviseThruBank@town_location_name";
				arrProductColumn["BGTnx"][1525] = "LocalAdviseThruBank@district_name";
				arrProductColumn["BGTnx"][1526] = "LocalAdviseThruBank@country_sub_division";
				arrProductColumn["BGTnx"][1555] = "LocalAdviseThruBank@country";
				
			 	arrProductColumn["BGTnx"][1527] = "CUBeneProductPartyDetails@department";
				arrProductColumn["BGTnx"][1528] = "CUBeneProductPartyDetails@sub_department";
				arrProductColumn["BGTnx"][1529] = "CUBeneProductPartyDetails@street_name";
				arrProductColumn["BGTnx"][1530] = "CUBeneProductPartyDetails@building_number";
				arrProductColumn["BGTnx"][1531] = "CUBeneProductPartyDetails@building_name";
				arrProductColumn["BGTnx"][1532] = "CUBeneProductPartyDetails@floor";
				arrProductColumn["BGTnx"][1533] = "CUBeneProductPartyDetails@post_box";
				arrProductColumn["BGTnx"][1534] = "CUBeneProductPartyDetails@room";
				arrProductColumn["BGTnx"][1535] = "CUBeneProductPartyDetails@post_code";
				arrProductColumn["BGTnx"][1536] = "CUBeneProductPartyDetails@town_name";
				arrProductColumn["BGTnx"][1537] = "CUBeneProductPartyDetails@town_location_name";
				arrProductColumn["BGTnx"][1538] = "CUBeneProductPartyDetails@district_name";
				arrProductColumn["BGTnx"][1539] = "CUBeneProductPartyDetails@country_sub_division";
				
				arrProductColumn["BGTnx"][611] = "CUCreditAvailableWithBank@department";
				arrProductColumn["BGTnx"][612] = "CUCreditAvailableWithBank@sub_department";
			 	arrProductColumn["BGTnx"][613] = "CUCreditAvailableWithBank@street_name";
				arrProductColumn["BGTnx"][614] = "CUCreditAvailableWithBank@building_number";
				arrProductColumn["BGTnx"][615] = "CUCreditAvailableWithBank@building_name";
				arrProductColumn["BGTnx"][616] = "CUCreditAvailableWithBank@floor";
				arrProductColumn["BGTnx"][617] = "CUCreditAvailableWithBank@post_box";
				arrProductColumn["BGTnx"][618] = "CUCreditAvailableWithBank@room";
				arrProductColumn["BGTnx"][619] = "CUCreditAvailableWithBank@post_code";
				arrProductColumn["BGTnx"][620] = "CUCreditAvailableWithBank@town_name";
				arrProductColumn["BGTnx"][621] = "CUCreditAvailableWithBank@town_location_name";
				arrProductColumn["BGTnx"][622] = "CUCreditAvailableWithBank@district_name";
				arrProductColumn["BGTnx"][623] = "CUCreditAvailableWithBank@country_sub_division";
				
			</xsl:if>
			
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["BGTnx"][1540] = "applicant_lei";
	
				arrProductColumn["BGTnx"][1541] = "alt_applicant_lei";
			
				arrProductColumn["BGTnx"][1542] = "beneficiary_lei";
				
				arrProductColumn["BGTnx"][1543] = "IssuingBank@lei_code";
				
				arrProductColumn["BGTnx"][1544] = "AdvisingBank@lei_code";
			
				arrProductColumn["BGTnx"][545] = "UIAdviseThruBank@lei_code";
								
				arrProductColumn["BGTnx"][1546] = "CreditAvailableWithBank@lei_code";
				
				arrProductColumn["BGTnx"][1547] = "ConfirmingBank@lei_code";
								
				arrProductColumn["BGTnx"][1548] = "LocalAdviseThruBank@lei_code";
				
			 	arrProductColumn["BGTnx"][1549] = "CUBeneProductPartyDetails@lei_code";
			</xsl:if>
	
		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["BGTnx"][306] = "BOInputter@last_name";
			arrProductColumn["BGTnx"][307] = "BOInputter@first_name";
			arrProductColumn["BGTnx"][308] = "bo_inp_dttm";
			arrProductColumn["BGTnx"][309] = "BOController@last_name";
			arrProductColumn["BGTnx"][310] = "BOController@first_name";
			arrProductColumn["BGTnx"][311] = "bo_ctl_dttm";
			arrProductColumn["BGTnx"][312] = "BOReleaser@last_name";
			arrProductColumn["BGTnx"][313] = "BOReleaser@first_name";
			arrProductColumn["BRTnx"][413] = "extended_date";
		</xsl:if>
			arrProductColumn["BGTnx"][314] = "Narrative@transferDetails";
			arrProductColumn["BGTnx"][315] = "beneficiary_abbv_name";
			arrProductColumn["BGTnx"][316] = "company_name";
			arrProductColumn["BGTnx"][317] = "Narrative@additionalAmount";
			arrProductColumn["BGTnx"][318] = "consortium_details";
			arrProductColumn["BGTnx"][319] = "CreditAvailableWithBank@abbv_name";
			arrProductColumn["BGTnx"][320] = "Narrative@presentationInstructions";
			arrProductColumn["BGTnx"][321] = "cu_approx_expiry_date";
			arrProductColumn["BGTnx"][322] = "CUContactProductPartyDetails@country";
			arrProductColumn["BGTnx"][323] = "cu_consortium_details";
			arrProductColumn["BGTnx"][324] = "CuVariation@type";
			arrProductColumn["BGTnx"][325] = "CuVariation@advise_flag";
			arrProductColumn["BGTnx"][326] = "CuVariation@advise_reduction_days";
			arrProductColumn["BGTnx"][327] = "CuVariation@maximum_nb_days";
			arrProductColumn["BGTnx"][328] = "CuVariation@frequency";
			arrProductColumn["BGTnx"][329] = "CuVariation@period";
			arrProductColumn["BGTnx"][330] = "CuVariation@day_in_month";
			arrProductColumn["BGTnx"][331] = "CuVariation@first_date";
			arrProductColumn["BGTnx"][332] = "CuVariation@percentage";
			arrProductColumn["BGTnx"][333] = "CuVariation@cur_code";
			arrProductColumn["BGTnx"][334] = "CuVariation@amount";
			arrProductColumn["BGTnx"][347] = "Narrative@amdDetails";
			arrProductColumn["BGTnx"][348] = "Narrative@freeFormatText";
			arrProductColumn["BGTnx"][349] = "Narrative@additionalAmountCU";
			arrProductColumn["BGTnx"][350] = "Narrative@presentationInstructionCU";
			arrProductColumn["BGTnx"][351] = "Narrative@underlyingTnxDetailsCU";
			arrProductColumn["BGTnx"][352] = "Narrative@undertakingTermsConditionCU";
			arrProductColumn["BGTnx"][354] = "tnx_id";
			arrProductColumn["BGTnx"][355] = "TemplateIssuedUndertaking@template_description"
		<xsl:if test="defaultresource:getResource('SHIPMENT_PERIOD_STANDARD') = 'false'">
			arrProductColumn["BGTnx"][356] = "ship_name";
			arrProductColumn["BGTnx"][357] = "ship_period";
			arrProductColumn["BGTnx"][358] = "earliest_ship_date";
			arrProductColumn["BGTnx"][359] = "Narrative@shipmentPeriod";
		</xsl:if>
		<xsl:if test="defaultresource:getResource('COURIER_TRACKING_FEATURE_ENABLED') = 'true'">
			arrProductColumn["BGTnx"][360] = "courier_partner";
			arrProductColumn["BGTnx"][361] = "courier_partner_waybill_no";
		</xsl:if>
		<xsl:if test="$swift2023Enabled">
		arrProductColumn["BGTnx"][297] = "bg_govern_country_subdiv";
		arrProductColumn["BGTnx"][298] = "cu_govern_country_subdiv";
		arrProductColumn["BGTnx"][299] = "LocalAdviseThruBank@name";
		arrProductColumn["BGTnx"][300] = "LocalAdviseThruBank@address_line_1";
		arrProductColumn["BGTnx"][301] = "LocalAdviseThruBank@address_line_2";
		arrProductColumn["BGTnx"][302] = "LocalAdviseThruBank@dom";
		arrProductColumn["BGTnx"][303] = "LocalAdviseThruBank@address_line_4";
		arrProductColumn["BGTnx"][304] = "LocalAdviseThruBank@iso_code";
		arrProductColumn["BGTnx"][409] = "extended_date_local";
		</xsl:if>
	</xsl:template>


	<!--********************-->
	<!-- BG Master columns *-->
	<!--********************-->
	<xsl:template name="BG_Columns">
		<xsl:param name="isTemplate"/>
<xsl:if test="$structredAddressEnabled = 'true'">
				arrProductColumn["BG"][338] = "ApplicantAddress@department";
				arrProductColumn["BG"][339] = "ApplicantAddress@sub_department";
				arrProductColumn["BG"][340] = "ApplicantAddress@street_name";
				arrProductColumn["BG"][341] = "ApplicantAddress@building_number";
				arrProductColumn["BG"][342] = "ApplicantAddress@building_name";
				arrProductColumn["BG"][343] = "ApplicantAddress@floor";
				arrProductColumn["BG"][344] = "ApplicantAddress@post_box";
				arrProductColumn["BG"][345] = "ApplicantAddress@room";
				arrProductColumn["BG"][346] = "ApplicantAddress@post_code";
				arrProductColumn["BG"][347] = "ApplicantAddress@town_name";
				arrProductColumn["BG"][348] = "ApplicantAddress@town_location_name";
				arrProductColumn["BG"][349] = "ApplicantAddress@district_name";
				arrProductColumn["BG"][350] = "ApplicantAddress@country_sub_division";
				
				arrProductColumn["BG"][1351] = "AltApplicantAddress@department";
				arrProductColumn["BG"][1352] = "AltApplicantAddress@sub_department";
				arrProductColumn["BG"][1353] = "AltApplicantAddress@street_name";
				arrProductColumn["BG"][1354] = "AltApplicantAddress@building_number";
				arrProductColumn["BG"][1355] = "AltApplicantAddress@building_name";
				arrProductColumn["BG"][1356] = "AltApplicantAddress@floor";
				arrProductColumn["BG"][1357] = "AltApplicantAddress@post_box";
				arrProductColumn["BG"][1358] = "AltApplicantAddress@room";
				arrProductColumn["BG"][1359] = "AltApplicantAddress@post_code";
				arrProductColumn["BG"][1360] = "AltApplicantAddress@town_name";
				arrProductColumn["BG"][1361] = "AltApplicantAddress@town_location_name";
				arrProductColumn["BG"][1362] = "AltApplicantAddress@district_name";
				arrProductColumn["BG"][1363] = "AltApplicantAddress@country_sub_division";
				
				arrProductColumn["BG"][1364] = "BeneficiaryAddress@department";
				arrProductColumn["BG"][1365] = "BeneficiaryAddress@sub_department";
				arrProductColumn["BG"][1366] = "BeneficiaryAddress@street_name";
				arrProductColumn["BG"][1367] = "BeneficiaryAddress@building_number";
				arrProductColumn["BG"][1368] = "BeneficiaryAddress@building_name";
				arrProductColumn["BG"][1369] = "BeneficiaryAddress@floor";
				arrProductColumn["BG"][1370] = "BeneficiaryAddress@post_box";
				arrProductColumn["BG"][1371] = "BeneficiaryAddress@room";
				arrProductColumn["BG"][1372] = "BeneficiaryAddress@post_code";
				arrProductColumn["BG"][1373] = "BeneficiaryAddress@town_name";
				arrProductColumn["BG"][1374] = "BeneficiaryAddress@town_location_name";
				arrProductColumn["BG"][1375] = "BeneficiaryAddress@district_name";
				arrProductColumn["BG"][1376] = "BeneficiaryAddress@country_sub_division";
			
				arrProductColumn["BG"][1377] = "IssuingBank@department";
				arrProductColumn["BG"][1378] = "IssuingBank@sub_department";
				arrProductColumn["BG"][1379] = "IssuingBank@street_name";
				arrProductColumn["BG"][1380] = "IssuingBank@building_number";
				arrProductColumn["BG"][1381] = "IssuingBank@building_name";
				arrProductColumn["BG"][1382] = "IssuingBank@floor";
				arrProductColumn["BG"][1383] = "IssuingBank@post_box";
				arrProductColumn["BG"][1384] = "IssuingBank@room";
				arrProductColumn["BG"][1385] = "IssuingBank@post_code";
				arrProductColumn["BG"][1386] = "IssuingBank@town_name";
				arrProductColumn["BG"][1387] = "IssuingBank@town_location_name";
				arrProductColumn["BG"][1388] = "IssuingBank@district_name";
				arrProductColumn["BG"][1389] = "IssuingBank@country_sub_division";
				arrProductColumn["BG"][1479] = "IssuingBank@country";
			
				arrProductColumn["BG"][1390] = "AdvisingBank@department";
				arrProductColumn["BG"][1391] = "AdvisingBank@sub_department";
				arrProductColumn["BG"][1392] = "AdvisingBank@street_name";
				arrProductColumn["BG"][1393] = "AdvisingBank@building_number";
				arrProductColumn["BG"][1394] = "AdvisingBank@building_name";
				arrProductColumn["BG"][1395] = "AdvisingBank@floor";
				arrProductColumn["BG"][1396] = "AdvisingBank@post_box";
				arrProductColumn["BG"][1397] = "AdvisingBank@room";
				arrProductColumn["BG"][1398] = "AdvisingBank@post_code";
				arrProductColumn["BG"][1399] = "AdvisingBank@town_name";
				arrProductColumn["BG"][1400] = "AdvisingBank@town_location_name";
				arrProductColumn["BG"][1401] = "AdvisingBank@district_name";
				arrProductColumn["BG"][1402] = "AdvisingBank@country_sub_division";
				arrProductColumn["BG"][1480] = "AdvisingBank@country";
				
				arrProductColumn["BG"][403] = "UIAdviseThruBank@department";
				arrProductColumn["BG"][404] = "UIAdviseThruBank@sub_department";
				arrProductColumn["BG"][405] = "UIAdviseThruBank@street_name";
				arrProductColumn["BG"][406] = "UIAdviseThruBank@building_number";
				arrProductColumn["BG"][407] = "UIAdviseThruBank@building_name";
				arrProductColumn["BG"][408] = "UIAdviseThruBank@floor";
				arrProductColumn["BG"][409] = "UIAdviseThruBank@post_box";
				arrProductColumn["BG"][410] = "UIAdviseThruBank@room";
				arrProductColumn["BG"][411] = "UIAdviseThruBank@post_code";
				arrProductColumn["BG"][412] = "UIAdviseThruBank@town_name";
				arrProductColumn["BG"][413] = "UIAdviseThruBank@town_location_name";
				arrProductColumn["BG"][414] = "UIAdviseThruBank@district_name";
				arrProductColumn["BG"][415] = "UIAdviseThruBank@country_sub_division";
				arrProductColumn["BG"][481] = "UIAdviseThruBank@country";
				
				arrProductColumn["BG"][1416] = "CreditAvailableWithBank@department";
				arrProductColumn["BG"][1417] = "CreditAvailableWithBank@sub_department";
				arrProductColumn["BG"][1418] = "CreditAvailableWithBank@street_name";
				arrProductColumn["BG"][1419] = "CreditAvailableWithBank@building_number";
				arrProductColumn["BG"][1420] = "CreditAvailableWithBank@building_name";
				arrProductColumn["BG"][1421] = "CreditAvailableWithBank@floor";
				arrProductColumn["BG"][1422] = "CreditAvailableWithBank@post_box";
				arrProductColumn["BG"][1423] = "CreditAvailableWithBank@room";
				arrProductColumn["BG"][1424] = "CreditAvailableWithBank@post_code";
				arrProductColumn["BG"][1425] = "CreditAvailableWithBank@town_name";
				arrProductColumn["BG"][1426] = "CreditAvailableWithBank@town_location_name";
				arrProductColumn["BG"][1427] = "CreditAvailableWithBank@district_name";
				arrProductColumn["BG"][1428] = "CreditAvailableWithBank@country_sub_division";
				arrProductColumn["BG"][1482] = "CreditAvailableWithBank@country";
				
				arrProductColumn["BG"][1429] = "ConfirmingBank@department";
				arrProductColumn["BG"][1430] = "ConfirmingBank@sub_department";
				arrProductColumn["BG"][1431] = "ConfirmingBank@street_name";
				arrProductColumn["BG"][1432] = "ConfirmingBank@building_number";
				arrProductColumn["BG"][1433] = "ConfirmingBank@building_name";
				arrProductColumn["BG"][1434] = "ConfirmingBank@floor";
				arrProductColumn["BG"][1435] = "ConfirmingBank@post_box";
				arrProductColumn["BG"][1436] = "ConfirmingBank@room";
				arrProductColumn["BG"][1437] = "ConfirmingBank@post_code";
				arrProductColumn["BG"][1438] = "ConfirmingBank@town_name";
				arrProductColumn["BG"][1439] = "ConfirmingBank@town_location_name";
				arrProductColumn["BG"][1440] = "ConfirmingBank@district_name";
				arrProductColumn["BG"][1441] = "ConfirmingBank@country_sub_division";
				arrProductColumn["BG"][1483] = "ConfirmingBank@country";
				
				arrProductColumn["BG"][1442] = "LocalAdviseThruBank@department";
				arrProductColumn["BG"][1443] = "LocalAdviseThruBank@sub_department";
				arrProductColumn["BG"][1444] = "LocalAdviseThruBank@street_name";
				arrProductColumn["BG"][1445] = "LocalAdviseThruBank@building_number";
				arrProductColumn["BG"][1446] = "LocalAdviseThruBank@building_name";
				arrProductColumn["BG"][1447] = "LocalAdviseThruBank@floor";
				arrProductColumn["BG"][1448] = "LocalAdviseThruBank@post_box";
				arrProductColumn["BG"][1449] = "LocalAdviseThruBank@room";
				arrProductColumn["BG"][1450] = "LocalAdviseThruBank@post_code";
				arrProductColumn["BG"][1451] = "LocalAdviseThruBank@town_name";
				arrProductColumn["BG"][1452] = "LocalAdviseThruBank@town_location_name";
				arrProductColumn["BG"][1453] = "LocalAdviseThruBank@district_name";
				arrProductColumn["BG"][1454] = "LocalAdviseThruBank@country_sub_division";
				arrProductColumn["BG"][1484] = "LocalAdviseThruBank@country";
				
				arrProductColumn["BG"][455] = "CUBeneProductPartyDetails@department";
				arrProductColumn["BG"][456] = "CUBeneProductPartyDetails@sub_department";
			 	arrProductColumn["BG"][457] = "CUBeneProductPartyDetails@street_name";
				arrProductColumn["BG"][458] = "CUBeneProductPartyDetails@building_number";
				arrProductColumn["BG"][559] = "CUBeneProductPartyDetails@building_name";
				arrProductColumn["BG"][560] = "CUBeneProductPartyDetails@floor";
				arrProductColumn["BG"][561] = "CUBeneProductPartyDetails@post_box";
				arrProductColumn["BG"][562] = "CUBeneProductPartyDetails@room";
				arrProductColumn["BG"][563] = "CUBeneProductPartyDetails@post_code";
				arrProductColumn["BG"][564] = "CUBeneProductPartyDetails@town_name";
				arrProductColumn["BG"][565] = "CUBeneProductPartyDetails@town_location_name";
				arrProductColumn["BG"][566] = "CUBeneProductPartyDetails@district_name";
				arrProductColumn["BG"][467] = "CUBeneProductPartyDetails@country_sub_division";
				
				arrProductColumn["BG"][611] = "CUCreditAvailableWithBank@department";
				arrProductColumn["BG"][612] = "CUCreditAvailableWithBank@sub_department";
			 	arrProductColumn["BG"][613] = "CUCreditAvailableWithBank@street_name";
				arrProductColumn["BG"][614] = "CUCreditAvailableWithBank@building_number";
				arrProductColumn["BG"][615] = "CUCreditAvailableWithBank@building_name";
				arrProductColumn["BG"][616] = "CUCreditAvailableWithBank@floor";
				arrProductColumn["BG"][617] = "CUCreditAvailableWithBank@post_box";
				arrProductColumn["BG"][618] = "CUCreditAvailableWithBank@room";
				arrProductColumn["BG"][619] = "CUCreditAvailableWithBank@post_code";
				arrProductColumn["BG"][620] = "CUCreditAvailableWithBank@town_name";
				arrProductColumn["BG"][621] = "CUCreditAvailableWithBank@town_location_name";
				arrProductColumn["BG"][622] = "CUCreditAvailableWithBank@district_name";
				arrProductColumn["BG"][623] = "CUCreditAvailableWithBank@country_sub_division";
				
			</xsl:if>
			
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["BG"][1468] = "applicant_lei";
	
				arrProductColumn["BG"][1469] = "alt_applicant_lei";
			
				arrProductColumn["BG"][1470] = "beneficiary_lei";
	
				arrProductColumn["BG"][1471] = "IssuingBank@lei_code";
				
				arrProductColumn["BG"][1472] = "AdvisingBank@lei_code";
			
				arrProductColumn["BG"][473] = "UIAdviseThruBank@lei_code";
								
				arrProductColumn["BG"][1474] = "CreditAvailableWithBank@lei_code";
				
				arrProductColumn["BG"][1475] = "ConfirmingBank@lei_code";
								
				arrProductColumn["BG"][1476] = "LocalAdviseThruBank@lei_code";
				
				arrProductColumn["BG"][1477] = "CUBeneProductPartyDetails@lei_code";
			</xsl:if>
		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["BG"][120] = "company_name";
		</xsl:if>
			arrProductColumn["BG"][307] = "beneficiary_abbv_name";
			arrProductColumn["BG"][308] = "Narrative@additionalAmount";
			arrProductColumn["BG"][309] = "consortium_details";
			arrProductColumn["BG"][310] = "CreditAvailableWithBank@abbv_name";
			arrProductColumn["BG"][311] = "Narrative@presentationInstructions";
			arrProductColumn["BG"][312] = "cu_approx_expiry_date";
			arrProductColumn["BG"][314] = "cu_consortium_details";
			arrProductColumn["BG"][315] = "CuVariation@type";
			arrProductColumn["BG"][316] = "CuVariation@advise_flag";
			arrProductColumn["BG"][317] = "CuVariation@advise_reduction_days";
			arrProductColumn["BG"][318] = "CuVariation@maximum_nb_days";
			arrProductColumn["BG"][319] = "CuVariation@frequency";
			arrProductColumn["BG"][320] = "CuVariation@period";
			arrProductColumn["BG"][321] = "CuVariation@day_in_month";
			arrProductColumn["BG"][322] = "CuVariation@first_date";
			arrProductColumn["BG"][323] = "CuVariation@percentage";
			arrProductColumn["BG"][324] = "CuVariation@cur_code";
			arrProductColumn["BG"][325] = "CuVariation@amount";
			arrProductColumn["BG"][326] = "tnx_cur_code";
			arrProductColumn["BG"][327] = "tnx_amt";
			arrProductColumn["BG"][329] = "tnx_type_code";
			arrProductColumn["BG"][330] = "Narrative@additionalAmountCU";
			arrProductColumn["BG"][331] = "Narrative@presentationInstructionCU";
			arrProductColumn["BG"][332] = "Narrative@underlyingTnxDetailsCU";
			arrProductColumn["BG"][333] = "Narrative@undertakingTermsConditionCU";
		<xsl:if test="defaultresource:getResource('SHIPMENT_PERIOD_STANDARD') = 'false'">
			arrProductColumn["BG"][334] = "ship_name";
			arrProductColumn["BG"][335] = "ship_period";
			arrProductColumn["BG"][336] = "earliest_ship_date";
			arrProductColumn["BG"][337] = "Narrative@shipmentPeriod";
		</xsl:if>
		
		<xsl:if test="( ($templateMaintenance!='true' and $structredAddressEnabled = 'true') or $structredAddressEnabled = 'false') and $swift2023Enabled" >
		arrProductColumn["BG"][299] = "bg_govern_country_subdiv";
		arrProductColumn["BG"][300] = "cu_govern_country_subdiv";
		
		
		arrProductColumn["BG"][302] = "LocalAdviseThruBank@address_line_1";
		arrProductColumn["BG"][303] = "LocalAdviseThruBank@address_line_2";
		arrProductColumn["BG"][304] = "LocalAdviseThruBank@dom";
		arrProductColumn["BG"][305] = "LocalAdviseThruBank@address_line_4";
		arrProductColumn["BG"][306] = "LocalAdviseThruBank@iso_code";
		</xsl:if>
		
		<xsl:if test="($templateMaintenance!='true' and $structredAddressEnabled = 'true') or $structredAddressEnabled = 'false'">
		arrProductColumn["BG"][529] = "applicant_address_line_1";
		arrProductColumn["BG"][530] = "applicant_address_line_2";
		arrProductColumn["BG"][531] = "applicant_dom";
		arrProductColumn["BG"][532] = "applicant_address_line_4";
		
		arrProductColumn["BG"][463] = "alt_applicant_address_line_1";
		arrProductColumn["BG"][464] = "alt_applicant_address_line_2";
		arrProductColumn["BG"][465] = "alt_applicant_dom";
		arrProductColumn["BG"][466] = "alt_applicant_address_line_4";
		
		arrProductColumn["BG"][536] = "beneficiary_address_line_1";
		arrProductColumn["BG"][537] = "beneficiary_address_line_2";
		arrProductColumn["BG"][538] = "beneficiary_dom";
		arrProductColumn["BG"][539] = "beneficiary_address_line_4";
		
		arrProductColumn["BG"][540] = "IssuingBank@address_line_1";
		arrProductColumn["BG"][541] = "IssuingBank@address_line_2";
		arrProductColumn["BG"][542] = "IssuingBank@dom";
		arrProductColumn["BG"][543] = "IssuingBank@address_line_4";
		
		arrProductColumn["BG"][544] = "AdvisingBank@address_line_1";
		arrProductColumn["BG"][545] = "AdvisingBank@address_line_2";
		arrProductColumn["BG"][546] = "AdvisingBank@dom";
		arrProductColumn["BG"][547] = "AdvisingBank@address_line_4";
		
		arrProductColumn["BG"][548] = "RecipientBank@address_line_1";
		arrProductColumn["BG"][549] = "RecipientBank@address_line_2";
		arrProductColumn["BG"][550] = "RecipientBank@dom";
		
		arrProductColumn["BG"][551] = "ConfirmingBank@address_line_1";
		arrProductColumn["BG"][552] = "ConfirmingBank@address_line_2";
	 	arrProductColumn["BG"][553] = "ConfirmingBank@dom";
		arrProductColumn["BG"][554] = "ConfirmingBank@address_line_4";
		
		arrProductColumn["BG"][302] = "LocalAdviseThruBank@address_line_1";
		arrProductColumn["BG"][303] = "LocalAdviseThruBank@address_line_2";
		arrProductColumn["BG"][304] = "LocalAdviseThruBank@dom";
		arrProductColumn["BG"][305] = "LocalAdviseThruBank@address_line_4";
		
		arrProductColumn["BG"][591] = "UIAdviseThruBank@address_line_1";
		arrProductColumn["BG"][592] = "UIAdviseThruBank@address_line_2";
		arrProductColumn["BG"][593] = "UIAdviseThruBank@dom";
		arrProductColumn["BG"][594] = "UIAdviseThruBank@address_line_4";
		
		
		arrProductColumn["BG"][129] = "CUBeneProductPartyDetails@address_line_1";
		arrProductColumn["BG"][130] = "CUBeneProductPartyDetails@address_line_2";
		arrProductColumn["BG"][131] = "CUBeneProductPartyDetails@dom";
		arrProductColumn["BG"][132] = "CUBeneProductPartyDetails@address_line_4";
        </xsl:if>
        
        <xsl:if test="defaultresource:getResource('ENABLED_BENEFICAIRY_CONTACT_DETAILS') = 'true'">
        
		arrProductColumn["BG"][134] = "CUContactProductPartyDetails@name";
		arrProductColumn["BG"][135] = "CUContactProductPartyDetails@address_line_1";
		arrProductColumn["BG"][136] = "CUContactProductPartyDetails@address_line_2";
		arrProductColumn["BG"][138] = "CUContactProductPartyDetails@address_line_4";
		arrProductColumn["BG"][137] = "CUContactProductPartyDetails@dom";
		arrProductColumn["BG"][313] = "CUContactProductPartyDetails@country";
		
		arrProductColumn["BG"][164] = "contact_name";
		arrProductColumn["BG"][165] = "contact_address_line_1";
		arrProductColumn["BG"][166] = "contact_address_line_2";
		arrProductColumn["BG"][167] = "contact_dom";
		arrProductColumn["BG"][168] = "contact_address_line_4";
		arrProductColumn["BG"][169] = "contact_country";
        </xsl:if>
        
        <xsl:if test="$swift2023Enabled" >
		arrProductColumn["BG"][301] = "LocalAdviseThruBank@name";
		</xsl:if>
		
	</xsl:template>
	
	
	<!--**********************-->
	<!-- BG Template columns *-->
	<!--**********************-->
	<xsl:template name="BGTemplate_Columns">
		<xsl:param name="isTemplate"/>
		<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["BGTemplate"][1328] = "applicant_lei";
				
				arrProductColumn["BGTemplate"][1329] = "alt_applicant_lei";
			
				arrProductColumn["BGTemplate"][1330] = "beneficiary_lei";
				
				arrProductColumn["BGTemplate"][1331] = "IssuingBank@lei_code";
				
				arrProductColumn["BGTemplate"][1332] = "AdvisingBank@lei_code";
			
				arrProductColumn["BGTemplate"][333] = "UIAdviseThruBank@lei_code";
								
				arrProductColumn["BGTemplate"][1334] = "CreditAvailableWithBank@lei_code";
				
				arrProductColumn["BGTemplate"][1335] = "ConfirmingBank@lei_code";
								
				arrProductColumn["BGTemplate"][1336] = "LocalAdviseThruBank@lei_code";
				
				arrProductColumn["BGTemplate"][1337] = "CUBeneProductPartyDetails@lei_code";
			</xsl:if>
		
		<xsl:if test="$structredAddressEnabled = 'true'">
				arrProductColumn["BGTemplate"][338] = "ApplicantAddress@department";
				arrProductColumn["BGTemplate"][339] = "ApplicantAddress@sub_department";
				arrProductColumn["BGTemplate"][340] = "ApplicantAddress@street_name";
				arrProductColumn["BGTemplate"][341] = "ApplicantAddress@building_number";
				arrProductColumn["BGTemplate"][342] = "ApplicantAddress@building_name";
				arrProductColumn["BGTemplate"][343] = "ApplicantAddress@floor";
				arrProductColumn["BGTemplate"][344] = "ApplicantAddress@post_box";
				arrProductColumn["BGTemplate"][345] = "ApplicantAddress@room";
				arrProductColumn["BGTemplate"][346] = "ApplicantAddress@post_code";
				arrProductColumn["BGTemplate"][347] = "ApplicantAddress@town_name";
				arrProductColumn["BGTemplate"][348] = "ApplicantAddress@town_location_name";
				arrProductColumn["BGTemplate"][349] = "ApplicantAddress@district_name";
				arrProductColumn["BGTemplate"][350] = "ApplicantAddress@country_sub_division";
				
				arrProductColumn["BGTemplate"][1351] = "AltApplicantAddress@department";
				arrProductColumn["BGTemplate"][1352] = "AltApplicantAddress@sub_department";
				arrProductColumn["BGTemplate"][1353] = "AltApplicantAddress@street_name";
				arrProductColumn["BGTemplate"][1354] = "AltApplicantAddress@building_number";
				arrProductColumn["BGTemplate"][1355] = "AltApplicantAddress@building_name";
				arrProductColumn["BGTemplate"][1356] = "AltApplicantAddress@floor";
				arrProductColumn["BGTemplate"][1357] = "AltApplicantAddress@post_box";
				arrProductColumn["BGTemplate"][1358] = "AltApplicantAddress@room";
				arrProductColumn["BGTemplate"][1359] = "AltApplicantAddress@post_code";
				arrProductColumn["BGTemplate"][1360] = "AltApplicantAddress@town_name";
				arrProductColumn["BGTemplate"][1361] = "AltApplicantAddress@town_location_name";
				arrProductColumn["BGTemplate"][1362] = "AltApplicantAddress@district_name";
				arrProductColumn["BGTemplate"][1363] = "AltApplicantAddress@country_sub_division";
				
				arrProductColumn["BGTemplate"][1364] = "BeneficiaryAddress@department";
				arrProductColumn["BGTemplate"][1365] = "BeneficiaryAddress@sub_department";
				arrProductColumn["BGTemplate"][1366] = "BeneficiaryAddress@street_name";
				arrProductColumn["BGTemplate"][1367] = "BeneficiaryAddress@building_number";
				arrProductColumn["BGTemplate"][1368] = "BeneficiaryAddress@building_name";
				arrProductColumn["BGTemplate"][1369] = "BeneficiaryAddress@floor";
				arrProductColumn["BGTemplate"][1370] = "BeneficiaryAddress@post_box";
				arrProductColumn["BGTemplate"][1371] = "BeneficiaryAddress@room";
				arrProductColumn["BGTemplate"][1372] = "BeneficiaryAddress@post_code";
				arrProductColumn["BGTemplate"][1373] = "BeneficiaryAddress@town_name";
				arrProductColumn["BGTemplate"][1374] = "BeneficiaryAddress@town_location_name";
				arrProductColumn["BGTemplate"][1375] = "BeneficiaryAddress@district_name";
				arrProductColumn["BGTemplate"][1376] = "BeneficiaryAddress@country_sub_division";
			
				arrProductColumn["BGTemplate"][1377] = "IssuingBank@department";
				arrProductColumn["BGTemplate"][1378] = "IssuingBank@sub_department";
				arrProductColumn["BGTemplate"][1379] = "IssuingBank@street_name";
				arrProductColumn["BGTemplate"][1380] = "IssuingBank@building_number";
				arrProductColumn["BGTemplate"][1381] = "IssuingBank@building_name";
				arrProductColumn["BGTemplate"][1382] = "IssuingBank@floor";
				arrProductColumn["BGTemplate"][1383] = "IssuingBank@post_box";
				arrProductColumn["BGTemplate"][1384] = "IssuingBank@room";
				arrProductColumn["BGTemplate"][1385] = "IssuingBank@post_code";
				arrProductColumn["BGTemplate"][1386] = "IssuingBank@town_name";
				arrProductColumn["BGTemplate"][1387] = "IssuingBank@town_location_name";
				arrProductColumn["BGTemplate"][1388] = "IssuingBank@district_name";
				arrProductColumn["BGTemplate"][1389] = "IssuingBank@country_sub_division";
				arrProductColumn["BGTemplate"][1468] = "IssuingBank@country";
			
				arrProductColumn["BGTemplate"][1390] = "AdvisingBank@department";
				arrProductColumn["BGTemplate"][1391] = "AdvisingBank@sub_department";
				arrProductColumn["BGTemplate"][1392] = "AdvisingBank@street_name";
				arrProductColumn["BGTemplate"][1393] = "AdvisingBank@building_number";
				arrProductColumn["BGTemplate"][1394] = "AdvisingBank@building_name";
				arrProductColumn["BGTemplate"][1395] = "AdvisingBank@floor";
				arrProductColumn["BGTemplate"][1396] = "AdvisingBank@post_box";
				arrProductColumn["BGTemplate"][1397] = "AdvisingBank@room";
				arrProductColumn["BGTemplate"][1398] = "AdvisingBank@post_code";
				arrProductColumn["BGTemplate"][1399] = "AdvisingBank@town_name";
				arrProductColumn["BGTemplate"][1400] = "AdvisingBank@town_location_name";
				arrProductColumn["BGTemplate"][1401] = "AdvisingBank@district_name";
				arrProductColumn["BGTemplate"][1402] = "AdvisingBank@country_sub_division";
				arrProductColumn["BGTemplate"][1469] = "AdvisingBank@country";
				
				arrProductColumn["BGTemplate"][403] = "UIAdviseThruBank@department";
				arrProductColumn["BGTemplate"][404] = "UIAdviseThruBank@sub_department";
				arrProductColumn["BGTemplate"][405] = "UIAdviseThruBank@street_name";
				arrProductColumn["BGTemplate"][406] = "UIAdviseThruBank@building_number";
				arrProductColumn["BGTemplate"][407] = "UIAdviseThruBank@building_name";
				arrProductColumn["BGTemplate"][408] = "UIAdviseThruBank@floor";
				arrProductColumn["BGTemplate"][409] = "UIAdviseThruBank@post_box";
				arrProductColumn["BGTemplate"][410] = "UIAdviseThruBank@room";
				arrProductColumn["BGTemplate"][411] = "UIAdviseThruBank@post_code";
				arrProductColumn["BGTemplate"][412] = "UIAdviseThruBank@town_name";
				arrProductColumn["BGTemplate"][413] = "UIAdviseThruBank@town_location_name";
				arrProductColumn["BGTemplate"][414] = "UIAdviseThruBank@district_name";
				arrProductColumn["BGTemplate"][415] = "UIAdviseThruBank@country_sub_division";
				arrProductColumn["BGTemplate"][470] = "UIAdviseThruBank@country";
				
				arrProductColumn["BGTemplate"][1416] = "CreditAvailableWithBank@department";
				arrProductColumn["BGTemplate"][1417] = "CreditAvailableWithBank@sub_department";
				arrProductColumn["BGTemplate"][1418] = "CreditAvailableWithBank@street_name";
				arrProductColumn["BGTemplate"][1419] = "CreditAvailableWithBank@building_number";
				arrProductColumn["BGTemplate"][1420] = "CreditAvailableWithBank@building_name";
				arrProductColumn["BGTemplate"][1421] = "CreditAvailableWithBank@floor";
				arrProductColumn["BGTemplate"][1422] = "CreditAvailableWithBank@post_box";
				arrProductColumn["BGTemplate"][1423] = "CreditAvailableWithBank@room";
				arrProductColumn["BGTemplate"][1424] = "CreditAvailableWithBank@post_code";
				arrProductColumn["BGTemplate"][1425] = "CreditAvailableWithBank@town_name";
				arrProductColumn["BGTemplate"][1426] = "CreditAvailableWithBank@town_location_name";
				arrProductColumn["BGTemplate"][1427] = "CreditAvailableWithBank@district_name";
				arrProductColumn["BGTemplate"][1428] = "CreditAvailableWithBank@country_sub_division";
				arrProductColumn["BGTemplate"][1471] = "CreditAvailableWithBank@country";
				
				arrProductColumn["BGTemplate"][1429] = "ConfirmingBank@department";
				arrProductColumn["BGTemplate"][1430] = "ConfirmingBank@sub_department";
				arrProductColumn["BGTemplate"][1431] = "ConfirmingBank@street_name";
				arrProductColumn["BGTemplate"][1432] = "ConfirmingBank@building_number";
				arrProductColumn["BGTemplate"][1433] = "ConfirmingBank@building_name";
				arrProductColumn["BGTemplate"][1434] = "ConfirmingBank@floor";
				arrProductColumn["BGTemplate"][1435] = "ConfirmingBank@post_box";
				arrProductColumn["BGTemplate"][1436] = "ConfirmingBank@room";
				arrProductColumn["BGTemplate"][1437] = "ConfirmingBank@post_code";
				arrProductColumn["BGTemplate"][1438] = "ConfirmingBank@town_name";
				arrProductColumn["BGTemplate"][1439] = "ConfirmingBank@town_location_name";
				arrProductColumn["BGTemplate"][1440] = "ConfirmingBank@district_name";
				arrProductColumn["BGTemplate"][1441] = "ConfirmingBank@country_sub_division";
				arrProductColumn["BGTemplate"][1472] = "ConfirmingBank@country";
				
				arrProductColumn["BGTemplate"][1442] = "LocalAdviseThruBank@department";
				arrProductColumn["BGTemplate"][1443] = "LocalAdviseThruBank@sub_department";
				arrProductColumn["BGTemplate"][1444] = "LocalAdviseThruBank@street_name";
				arrProductColumn["BGTemplate"][1445] = "LocalAdviseThruBank@building_number";
				arrProductColumn["BGTemplate"][1446] = "LocalAdviseThruBank@building_name";
				arrProductColumn["BGTemplate"][1447] = "LocalAdviseThruBank@floor";
				arrProductColumn["BGTemplate"][1448] = "LocalAdviseThruBank@post_box";
				arrProductColumn["BGTemplate"][1449] = "LocalAdviseThruBank@room";
				arrProductColumn["BGTemplate"][1450] = "LocalAdviseThruBank@post_code";
				arrProductColumn["BGTemplate"][1451] = "LocalAdviseThruBank@town_name";
				arrProductColumn["BGTemplate"][1452] = "LocalAdviseThruBank@town_location_name";
				arrProductColumn["BGTemplate"][1453] = "LocalAdviseThruBank@district_name";
				arrProductColumn["BGTemplate"][1454] = "LocalAdviseThruBank@country_sub_division";
				arrProductColumn["BGTemplate"][1473] = "LocalAdviseThruBank@country";
				
			 	arrProductColumn["BGTemplate"][1455] = "CUBeneProductPartyDetails@department";
				arrProductColumn["BGTemplate"][1456] = "CUBeneProductPartyDetails@sub_department";
				arrProductColumn["BGTemplate"][1457] = "CUBeneProductPartyDetails@street_name";
				arrProductColumn["BGTemplate"][1458] = "CUBeneProductPartyDetails@building_number";
				arrProductColumn["BGTemplate"][1459] = "CUBeneProductPartyDetails@building_name";
				arrProductColumn["BGTemplate"][1460] = "CUBeneProductPartyDetails@floor";
				arrProductColumn["BGTemplate"][1461] = "CUBeneProductPartyDetails@post_box";
				arrProductColumn["BGTemplate"][1462] = "CUBeneProductPartyDetails@room";
				arrProductColumn["BGTemplate"][1463] = "CUBeneProductPartyDetails@post_code";
				arrProductColumn["BGTemplate"][1464] = "CUBeneProductPartyDetails@town_name";
				arrProductColumn["BGTemplate"][1465] = "CUBeneProductPartyDetails@town_location_name";
				arrProductColumn["BGTemplate"][1466] = "CUBeneProductPartyDetails@district_name";
				arrProductColumn["BGTemplate"][1467] = "CUBeneProductPartyDetails@country_sub_division";
				
				arrProductColumn["BGTemplate"][611] = "CUCreditAvailableWithBank@department";
				arrProductColumn["BGTemplate"][612] = "CUCreditAvailableWithBank@sub_department";
			 	arrProductColumn["BGTemplate"][613] = "CUCreditAvailableWithBank@street_name";
				arrProductColumn["BGTemplate"][614] = "CUCreditAvailableWithBank@building_number";
				arrProductColumn["BGTemplate"][615] = "CUCreditAvailableWithBank@building_name";
				arrProductColumn["BGTemplate"][616] = "CUCreditAvailableWithBank@floor";
				arrProductColumn["BGTemplate"][617] = "CUCreditAvailableWithBank@post_box";
				arrProductColumn["BGTemplate"][618] = "CUCreditAvailableWithBank@room";
				arrProductColumn["BGTemplate"][619] = "CUCreditAvailableWithBank@post_code";
				arrProductColumn["BGTemplate"][620] = "CUCreditAvailableWithBank@town_name";
				arrProductColumn["BGTemplate"][621] = "CUCreditAvailableWithBank@town_location_name";
				arrProductColumn["BGTemplate"][622] = "CUCreditAvailableWithBank@district_name";
				arrProductColumn["BGTemplate"][623] = "CUCreditAvailableWithBank@country_sub_division";
				
			</xsl:if>
		
		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["BGTemplate"][110] = "company_name";
		</xsl:if>
			arrProductColumn["BGTemplate"][319] = "product_code";
		<xsl:if test="defaultresource:getResource('SHIPMENT_PERIOD_STANDARD') = 'false'">
			arrProductColumn["BGTemplate"][189] = "ship_name";
			arrProductColumn["BGTemplate"][190] = "ship_period";
		</xsl:if>
		<xsl:if test="$swift2023Enabled">
		arrProductColumn["BGTemplate"][301] = "bg_govern_country_subdiv";
		arrProductColumn["BGTemplate"][302] = "cu_govern_country_subdiv";
		arrProductColumn["BGTemplate"][304] = "LocalAdviseThruBank@name";
		arrProductColumn["BGTemplate"][305] = "LocalAdviseThruBank@address_line_1";
		arrProductColumn["BGTemplate"][306] = "LocalAdviseThruBank@address_line_2";
		arrProductColumn["BGTemplate"][307] = "LocalAdviseThruBank@dom";
		arrProductColumn["BGTemplate"][308] = "LocalAdviseThruBank@address_line_4";
		arrProductColumn["BGTemplate"][309] = "LocalAdviseThruBank@iso_code";
		</xsl:if>

	</xsl:template>
	
	<!--*************************-->
	<!-- BK Transaction columns *-->
	<!--*************************-->
	<xsl:template name="BKTnx_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["BKTnx"][150] = "company_name";
			arrProductColumn["BKTnx"][151] = "BOInputter@last_name";
			arrProductColumn["BKTnx"][152] = "BOInputter@first_name";
			arrProductColumn["BKTnx"][153] = "bo_inp_dttm";
			arrProductColumn["BKTnx"][154] = "BOController@last_name";
			arrProductColumn["BKTnx"][155] = "BOController@first_name";
			arrProductColumn["BKTnx"][156] = "bo_ctl_dttm";
			arrProductColumn["BKTnx"][157] = "BOReleaser@last_name";
			arrProductColumn["BKTnx"][158] = "BOReleaser@first_name";
			
			arrProductCriteriaColumn["BKTnx"][151] = "BOInputter@last_name";
			arrProductCriteriaColumn["BKTnx"][152] = "BOInputter@first_name";
			arrProductCriteriaColumn["BKTnx"][154] = "BOController@last_name";
			arrProductCriteriaColumn["BKTnx"][155] = "BOController@first_name";
			arrProductCriteriaColumn["BKTnx"][156] = "bo_ctl_dttm";
			arrProductCriteriaColumn["BKTnx"][157] = "BOReleaser@last_name";
			arrProductCriteriaColumn["BKTnx"][158] = "BOReleaser@first_name";
			arrProductCriteriaColumn["BKTnx"][100] = "company_name";
			arrProductGroupColumn["BKTnx"][100] = "company_name";
			arrProductChartXAxisColumn["BKTnx"][100] = "company_name";
			arrProductAggregateColumn["BKTnx"][100] = "company_name";
	</xsl:if>
	
	<!-- Entity -->
	<xsl:if test="securityCheck:hasEntities($rundata)">
		arrProductColumn["BKTnx"][159] = "entity";
	</xsl:if>
	</xsl:template>
	<!--********************-->
	<!-- BK Master columns *-->
	<!--********************-->
	<xsl:template name="BK_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["BK"][120] = "company_name";
			arrProductCriteriaColumn["BK"][100] = "company_name";
			arrProductGroupColumn["BK"][100] = "company_name";
			arrProductChartXAxisColumn["BK"][100] = "company_name";
			arrProductAggregateColumn["BK"][100] = "company_name";

			
		</xsl:if>
		
		<!-- Entity -->
		<xsl:if test="securityCheck:hasEntities($rundata)">
			arrProductColumn["BK"][121] = "entity";
		</xsl:if>
		
		
	</xsl:template>


	<!--*************************-->
	<!-- BR Transaction columns *-->
	<!--*************************-->
	<xsl:template name="BRTnx_Columns">
		<xsl:param name="isTemplate"/>
<xsl:if test="$structredAddressEnabled = 'true'">
					arrProductColumn["BRTnx"][300] = "BeneficiaryAddress@department";
					arrProductColumn["BRTnx"][301] = "BeneficiaryAddress@sub_department";
					arrProductColumn["BRTnx"][302] = "BeneficiaryAddress@street_name";
					arrProductColumn["BRTnx"][303] = "BeneficiaryAddress@building_number";
					arrProductColumn["BRTnx"][304] = "BeneficiaryAddress@building_name";
					arrProductColumn["BRTnx"][305] = "BeneficiaryAddress@floor";
					arrProductColumn["BRTnx"][306] = "BeneficiaryAddress@post_box";
					arrProductColumn["BRTnx"][307] = "BeneficiaryAddress@room";
					arrProductColumn["BRTnx"][308] = "BeneficiaryAddress@post_code";
					arrProductColumn["BRTnx"][309] = "BeneficiaryAddress@town_name";
					arrProductColumn["BRTnx"][310] = "BeneficiaryAddress@town_location_name";
					arrProductColumn["BRTnx"][311] = "BeneficiaryAddress@district_name";
					arrProductColumn["BRTnx"][312] = "BeneficiaryAddress@country_sub_division";
					
					arrProductColumn["BRTnx"][1313] = "IssuingBank@department";
					arrProductColumn["BRTnx"][1314] = "IssuingBank@sub_department";
					arrProductColumn["BRTnx"][1315] = "IssuingBank@street_name";
					arrProductColumn["BRTnx"][1316] = "IssuingBank@building_number";
					arrProductColumn["BRTnx"][1317] = "IssuingBank@building_name";
					arrProductColumn["BRTnx"][1318] = "IssuingBank@floor";
					arrProductColumn["BRTnx"][1319] = "IssuingBank@post_box";
					arrProductColumn["BRTnx"][1320] = "IssuingBank@room";
					arrProductColumn["BRTnx"][1321] = "IssuingBank@post_code";
					arrProductColumn["BRTnx"][1322] = "IssuingBank@town_name";
					arrProductColumn["BRTnx"][1323] = "IssuingBank@town_location_name";
					arrProductColumn["BRTnx"][1324] = "IssuingBank@district_name";
					arrProductColumn["BRTnx"][1325] = "IssuingBank@country_sub_division";
					arrProductColumn["BRTnx"][1385] = "IssuingBank@country";
					
					arrProductColumn["BRTnx"][1326] = "AdviseThruBank@department";
					arrProductColumn["BRTnx"][1327] = "AdviseThruBank@sub_department";
					arrProductColumn["BRTnx"][1328] = "AdviseThruBank@street_name";
					arrProductColumn["BRTnx"][1329] = "AdviseThruBank@building_number";
					arrProductColumn["BRTnx"][1330] = "AdviseThruBank@building_name";
					arrProductColumn["BRTnx"][1331] = "AdviseThruBank@floor";
					arrProductColumn["BRTnx"][1332] = "AdviseThruBank@post_box";
					arrProductColumn["BRTnx"][1333] = "AdviseThruBank@room";
					arrProductColumn["BRTnx"][1334] = "AdviseThruBank@post_code";
					arrProductColumn["BRTnx"][1335] = "AdviseThruBank@town_name";
					arrProductColumn["BRTnx"][1336] = "AdviseThruBank@town_location_name";
					arrProductColumn["BRTnx"][1337] = "AdviseThruBank@district_name";
					arrProductColumn["BRTnx"][1338] = "AdviseThruBank@country_sub_division";
					arrProductColumn["BRTnx"][1386] = "AdviseThruBank@country";
				
					arrProductColumn["BRTnx"][1339] = "CreditAvailableWithBank@department";
					arrProductColumn["BRTnx"][1340] = "CreditAvailableWithBank@sub_department";
					arrProductColumn["BRTnx"][1341] = "CreditAvailableWithBank@street_name";
					arrProductColumn["BRTnx"][1342] = "CreditAvailableWithBank@building_number";
					arrProductColumn["BRTnx"][1343] = "CreditAvailableWithBank@building_name";
					arrProductColumn["BRTnx"][1344] = "CreditAvailableWithBank@floor";
					arrProductColumn["BRTnx"][1345] = "CreditAvailableWithBank@post_box";
					arrProductColumn["BRTnx"][1346] = "CreditAvailableWithBank@room";
					arrProductColumn["BRTnx"][1347] = "CreditAvailableWithBank@post_code";
					arrProductColumn["BRTnx"][1348] = "CreditAvailableWithBank@town_name";
					arrProductColumn["BRTnx"][1349] = "CreditAvailableWithBank@town_location_name";
					arrProductColumn["BRTnx"][1350] = "CreditAvailableWithBank@district_name";
					arrProductColumn["BRTnx"][1351] = "CreditAvailableWithBank@country_sub_division";
					arrProductColumn["BRTnx"][1387] = "CreditAvailableWithBank@country";
					
					arrProductColumn["BRTnx"][1352] = "ConfirmingBank@department";
					arrProductColumn["BRTnx"][1353] = "ConfirmingBank@sub_department";
					arrProductColumn["BRTnx"][1354] = "ConfirmingBank@street_name";
					arrProductColumn["BRTnx"][1355] = "ConfirmingBank@building_number";
					arrProductColumn["BRTnx"][1356] = "ConfirmingBank@building_name";
					arrProductColumn["BRTnx"][1357] = "ConfirmingBank@floor";
					arrProductColumn["BRTnx"][1358] = "ConfirmingBank@post_box";
					arrProductColumn["BRTnx"][1359] = "ConfirmingBank@room";
					arrProductColumn["BRTnx"][1360] = "ConfirmingBank@post_code";
					arrProductColumn["BRTnx"][1361] = "ConfirmingBank@town_name";
					arrProductColumn["BRTnx"][1362] = "ConfirmingBank@town_location_name";
					arrProductColumn["BRTnx"][1363] = "ConfirmingBank@district_name";
					arrProductColumn["BRTnx"][1364] = "ConfirmingBank@country_sub_division";
					arrProductColumn["BRTnx"][1388] = "ConfirmingBank@country";
					
					arrProductColumn["BRTnx"][1365] = "ApplicantAddress@department";
					arrProductColumn["BRTnx"][1366] = "ApplicantAddress@sub_department";
					arrProductColumn["BRTnx"][1367] = "ApplicantAddress@street_name";
					arrProductColumn["BRTnx"][1368] = "ApplicantAddress@building_number";
					arrProductColumn["BRTnx"][1369] = "ApplicantAddress@building_name";
					arrProductColumn["BRTnx"][1370] = "ApplicantAddress@floor";
					arrProductColumn["BRTnx"][1371] = "ApplicantAddress@post_box";
					arrProductColumn["BRTnx"][1372] = "ApplicantAddress@room";
					arrProductColumn["BRTnx"][1373] = "ApplicantAddress@post_code";
					arrProductColumn["BRTnx"][1374] = "ApplicantAddress@town_name";
					arrProductColumn["BRTnx"][1375] = "ApplicantAddress@town_location_name";
					arrProductColumn["BRTnx"][1376] = "ApplicantAddress@district_name";
					arrProductColumn["BRTnx"][1377] = "ApplicantAddress@country_sub_division";
			</xsl:if>
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["BRTnx"][1378] = "applicant_lei";
			
				arrProductColumn["BRTnx"][1379] = "beneficiary_lei";
				
				arrProductColumn["BRTnx"][1380] = "IssuingBank@lei_code";
				
				arrProductColumn["BRTnx"][1381] = "AdviseThruBank@lei_code";
				
				arrProductColumn["BRTnx"][1382] = "CreditAvailableWithBank@lei_code";
				
				arrProductColumn["BRTnx"][1383] = "ConfirmingBank@lei_code";
			</xsl:if>
		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["BRTnx"][150] = "company_name";
			arrProductColumn["BRTnx"][151] = "BOInputter@last_name";
			arrProductColumn["BRTnx"][152] = "BOInputter@first_name";
			arrProductColumn["BRTnx"][153] = "bo_inp_dttm";
			arrProductColumn["BRTnx"][154] = "BOController@last_name";
			arrProductColumn["BRTnx"][155] = "BOController@first_name";
			arrProductColumn["BRTnx"][156] = "bo_ctl_dttm";
			arrProductColumn["BRTnx"][157] = "BOReleaser@last_name";
			arrProductColumn["BRTnx"][158] = "BOReleaser@first_name";
		</xsl:if>
			arrProductColumn["BRTnx"][284] = "Narrative@additionalAmount";
			arrProductColumn["BRTnx"][285] = "beneficiary_abbv_name";
			arrProductColumn["BRTnx"][286] = "adv_send_mode";
			arrProductColumn["BRTnx"][287] = "exp_event";
			arrProductColumn["BRTnx"][288] = "Narrative@presentationInstructions";
			arrProductColumn["BRTnx"][289] = "Narrative@boComment";	
			arrProductColumn["BRTnx"][297] = "Narrative@freeFormatText";
		<xsl:if test="defaultresource:getResource('SHIPMENT_PERIOD_STANDARD') = 'false'">
			arrProductColumn["BRTnx"][267] = "ship_name";
			arrProductColumn["BRTnx"][268] = "ship_period";
			arrProductColumn["BRTnx"][269] = "earliest_ship_date";
		</xsl:if>
		<xsl:if test="defaultresource:getResource('COURIER_TRACKING_FEATURE_ENABLED') = 'true'">
			arrProductColumn["BRTnx"][270] = "courier_partner";
			arrProductColumn["BRTnx"][271] = "courier_partner_waybill_no";
		</xsl:if>
		<xsl:if test="$swift2023Enabled">
		arrProductColumn["BRTnx"][281] = "bg_govern_country_subdiv";
		</xsl:if>

	</xsl:template>


	<!--********************-->
	<!-- BR Master columns *-->
	<!--********************-->
	<xsl:template name="BR_Columns">
		<xsl:param name="isTemplate"/>
		<xsl:if test="$structredAddressEnabled = 'true'">
					arrProductColumn["BR"][287] = "ApplicantAddress@department";
					arrProductColumn["BR"][288] = "ApplicantAddress@sub_department";
					arrProductColumn["BR"][289] = "ApplicantAddress@street_name";
					arrProductColumn["BR"][290] = "ApplicantAddress@building_number";
					arrProductColumn["BR"][291] = "ApplicantAddress@building_name";
					arrProductColumn["BR"][292] = "ApplicantAddress@floor";
					arrProductColumn["BR"][293] = "ApplicantAddress@post_box";
					arrProductColumn["BR"][294] = "ApplicantAddress@room";
					arrProductColumn["BR"][295] = "ApplicantAddress@post_code";
					arrProductColumn["BR"][296] = "ApplicantAddress@town_name";
					arrProductColumn["BR"][297] = "ApplicantAddress@town_location_name";
					arrProductColumn["BR"][298] = "ApplicantAddress@district_name";
					arrProductColumn["BR"][299] = "ApplicantAddress@country_sub_division";
					
					arrProductColumn["BR"][1300] = "BeneficiaryAddress@department";
					arrProductColumn["BR"][1301] = "BeneficiaryAddress@sub_department";
					arrProductColumn["BR"][1302] = "BeneficiaryAddress@street_name";
					arrProductColumn["BR"][1303] = "BeneficiaryAddress@building_number";
					arrProductColumn["BR"][1304] = "BeneficiaryAddress@building_name";
					arrProductColumn["BR"][1305] = "BeneficiaryAddress@floor";
					arrProductColumn["BR"][1306] = "BeneficiaryAddress@post_box";
					arrProductColumn["BR"][1307] = "BeneficiaryAddress@room";
					arrProductColumn["BR"][1308] = "BeneficiaryAddress@post_code";
					arrProductColumn["BR"][1309] = "BeneficiaryAddress@town_name";
					arrProductColumn["BR"][1310] = "BeneficiaryAddress@town_location_name";
					arrProductColumn["BR"][1311] = "BeneficiaryAddress@district_name";
					arrProductColumn["BR"][1312] = "BeneficiaryAddress@country_sub_division";
					
					arrProductColumn["BR"][1313] = "IssuingBank@department";
					arrProductColumn["BR"][1314] = "IssuingBank@sub_department";
					arrProductColumn["BR"][1315] = "IssuingBank@street_name";
					arrProductColumn["BR"][1316] = "IssuingBank@building_number";
					arrProductColumn["BR"][1317] = "IssuingBank@building_name";
					arrProductColumn["BR"][1318] = "IssuingBank@floor";
					arrProductColumn["BR"][1319] = "IssuingBank@post_box";
					arrProductColumn["BR"][1320] = "IssuingBank@room";
					arrProductColumn["BR"][1321] = "IssuingBank@post_code";
					arrProductColumn["BR"][1322] = "IssuingBank@town_name";
					arrProductColumn["BR"][1323] = "IssuingBank@town_location_name";
					arrProductColumn["BR"][1324] = "IssuingBank@district_name";
					arrProductColumn["BR"][1325] = "IssuingBank@country_sub_division";
					arrProductColumn["BR"][1373] = "IssuingBank@country";
					
					arrProductColumn["BR"][1326] = "AdviseThruBank@department";
					arrProductColumn["BR"][1327] = "AdviseThruBank@sub_department";
					arrProductColumn["BR"][1328] = "AdviseThruBank@street_name";
					arrProductColumn["BR"][1329] = "AdviseThruBank@building_number";
					arrProductColumn["BR"][1330] = "AdviseThruBank@building_name";
					arrProductColumn["BR"][1331] = "AdviseThruBank@floor";
					arrProductColumn["BR"][1332] = "AdviseThruBank@post_box";
					arrProductColumn["BR"][1333] = "AdviseThruBank@room";
					arrProductColumn["BR"][1334] = "AdviseThruBank@post_code";
					arrProductColumn["BR"][1335] = "AdviseThruBank@town_name";
					arrProductColumn["BR"][1336] = "AdviseThruBank@town_location_name";
					arrProductColumn["BR"][1337] = "AdviseThruBank@district_name";
					arrProductColumn["BR"][1338] = "AdviseThruBank@country_sub_division";
					arrProductColumn["BR"][1374] = "AdviseThruBank@country";
				
					arrProductColumn["BR"][1339] = "CreditAvailableWithBank@department";
					arrProductColumn["BR"][1340] = "CreditAvailableWithBank@sub_department";
					arrProductColumn["BR"][1341] = "CreditAvailableWithBank@street_name";
					arrProductColumn["BR"][1342] = "CreditAvailableWithBank@building_number";
					arrProductColumn["BR"][1343] = "CreditAvailableWithBank@building_name";
					arrProductColumn["BR"][1344] = "CreditAvailableWithBank@floor";
					arrProductColumn["BR"][1345] = "CreditAvailableWithBank@post_box";
					arrProductColumn["BR"][1346] = "CreditAvailableWithBank@room";
					arrProductColumn["BR"][1347] = "CreditAvailableWithBank@post_code";
					arrProductColumn["BR"][1348] = "CreditAvailableWithBank@town_name";
					arrProductColumn["BR"][1349] = "CreditAvailableWithBank@town_location_name";
					arrProductColumn["BR"][1350] = "CreditAvailableWithBank@district_name";
					arrProductColumn["BR"][1351] = "CreditAvailableWithBank@country_sub_division";
					arrProductColumn["BR"][1375] = "CreditAvailableWithBank@country";
					
					arrProductColumn["BR"][1352] = "ConfirmingBank@department";
					arrProductColumn["BR"][1353] = "ConfirmingBank@sub_department";
					arrProductColumn["BR"][1354] = "ConfirmingBank@street_name";
					arrProductColumn["BR"][1355] = "ConfirmingBank@building_number";
					arrProductColumn["BR"][1356] = "ConfirmingBank@building_name";
					arrProductColumn["BR"][1357] = "ConfirmingBank@floor";
					arrProductColumn["BR"][1358] = "ConfirmingBank@post_box";
					arrProductColumn["BR"][1359] = "ConfirmingBank@room";
					arrProductColumn["BR"][1360] = "ConfirmingBank@post_code";
					arrProductColumn["BR"][1361] = "ConfirmingBank@town_name";
					arrProductColumn["BR"][1362] = "ConfirmingBank@town_location_name";
					arrProductColumn["BR"][1363] = "ConfirmingBank@district_name";
					arrProductColumn["BR"][1364] = "ConfirmingBank@country_sub_division";
					arrProductColumn["BR"][1376] = "ConfirmingBank@country";
				
					
			</xsl:if>
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["BR"][1365] = "applicant_lei";
			
				arrProductColumn["BR"][1367] = "beneficiary_lei";
	
				arrProductColumn["BR"][1368] = "IssuingBank@lei_code";
				
				arrProductColumn["BR"][1369] = "AdviseThruBank@lei_code";
				
				arrProductColumn["BR"][1370] = "CreditAvailableWithBank@lei_code";
				
				arrProductColumn["BR"][1371] = "ConfirmingBank@lei_code";
			</xsl:if>
			


		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["BR"][110] = "company_name";
			arrProductColumn["BR"][278] = "tnx_type_code";
			arrProductColumn["BR"][279] = "Narrative@additionalAmount";
			arrProductColumn["BR"][280] = "Charge@chrg_code";
		</xsl:if>
			arrProductColumn["BR"][281] = "beneficiary_abbv_name";
			arrProductColumn["BR"][284] = "exp_event";
			arrProductColumn["BR"][286] = "Narrative@presentationInstructions";
		<xsl:if test="defaultresource:getResource('SHIPMENT_PERIOD_STANDARD') = 'false'">
			arrProductColumn["BR"][242] = "ship_name";
			arrProductColumn["BR"][243] = "ship_period";
			arrProductColumn["BR"][244] = "earliest_ship_date";
		</xsl:if>
		<xsl:if test="$swift2023Enabled">
		arrProductColumn["BR"][277] = "bg_govern_country_subdiv";
		</xsl:if>
		
	</xsl:template>
	
	
	<!--*************************-->
	<!-- SG Transaction columns *-->
	<!--*************************-->
	<xsl:template name="SGTnx_Columns">
		<xsl:param name="isTemplate"/>
		<xsl:if test="$structredAddressEnabled = 'true'">
					arrProductColumn["SGTnx"][165] = "ApplicantAddress@department";
					arrProductColumn["SGTnx"][166] = "ApplicantAddress@sub_department";
					arrProductColumn["SGTnx"][167] = "ApplicantAddress@street_name";
					arrProductColumn["SGTnx"][168] = "ApplicantAddress@building_number";
					arrProductColumn["SGTnx"][169] = "ApplicantAddress@building_name";
					arrProductColumn["SGTnx"][170] = "ApplicantAddress@floor";
					arrProductColumn["SGTnx"][171] = "ApplicantAddress@post_box";
					arrProductColumn["SGTnx"][172] = "ApplicantAddress@room";
					arrProductColumn["SGTnx"][173] = "ApplicantAddress@post_code";
					arrProductColumn["SGTnx"][174] = "ApplicantAddress@town_name";
					arrProductColumn["SGTnx"][175] = "ApplicantAddress@town_location_name";
					arrProductColumn["SGTnx"][176] = "ApplicantAddress@district_name";
					arrProductColumn["SGTnx"][177] = "ApplicantAddress@country_sub_division";
					arrProductColumn["SGTnx"][207] = "ApplicantAddress@country";
					
					arrProductColumn["SGTnx"][1178] = "BeneficiaryAddress@department";
					arrProductColumn["SGTnx"][1179] = "BeneficiaryAddress@sub_department";
					arrProductColumn["SGTnx"][1180] = "BeneficiaryAddress@street_name";
					arrProductColumn["SGTnx"][1181] = "BeneficiaryAddress@building_number";
					arrProductColumn["SGTnx"][1182] = "BeneficiaryAddress@building_name";
					arrProductColumn["SGTnx"][1183] = "BeneficiaryAddress@floor";
					arrProductColumn["SGTnx"][1184] = "BeneficiaryAddress@post_box";
					arrProductColumn["SGTnx"][1185] = "BeneficiaryAddress@room";
					arrProductColumn["SGTnx"][1186] = "BeneficiaryAddress@post_code";
					arrProductColumn["SGTnx"][1187] = "BeneficiaryAddress@town_name";
					arrProductColumn["SGTnx"][1188] = "BeneficiaryAddress@town_location_name";
					arrProductColumn["SGTnx"][1189] = "BeneficiaryAddress@district_name";
					arrProductColumn["SGTnx"][1190] = "BeneficiaryAddress@country_sub_division";
					arrProductColumn["SGTnx"][1208] = "BeneficiaryAddress@country";
				
					arrProductColumn["SGTnx"][1191] = "IssuingBank@department";
					arrProductColumn["SGTnx"][1192] = "IssuingBank@sub_department";
					arrProductColumn["SGTnx"][1193] = "IssuingBank@street_name";
					arrProductColumn["SGTnx"][1194] = "IssuingBank@building_number";
					arrProductColumn["SGTnx"][1195] = "IssuingBank@building_name";
					arrProductColumn["SGTnx"][1196] = "IssuingBank@floor";
					arrProductColumn["SGTnx"][1197] = "IssuingBank@post_box";
					arrProductColumn["SGTnx"][1198] = "IssuingBank@room";
					arrProductColumn["SGTnx"][1199] = "IssuingBank@post_code";
					arrProductColumn["SGTnx"][1200] = "IssuingBank@town_name";
					arrProductColumn["SGTnx"][1201] = "IssuingBank@town_location_name";
					arrProductColumn["SGTnx"][1202] = "IssuingBank@district_name";
					arrProductColumn["SGTnx"][1203] = "IssuingBank@country_sub_division";
					arrProductColumn["SGTnx"][1209] = "IssuingBank@country";
				
					
					
			</xsl:if>
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["SGTnx"][1204] = "applicant_lei";
				
				arrProductColumn["SGTnx"][1205] = "beneficiary_lei";
				
				arrProductColumn["SGTnx"][1206] = "IssuingBank@lei_code";
			</xsl:if>
		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["SGTnx"][150] = "company_name";
			arrProductColumn["SGTnx"][151] = "BOInputter@last_name";
			arrProductColumn["SGTnx"][152] = "BOInputter@first_name";
			arrProductColumn["SGTnx"][153] = "bo_inp_dttm";
			arrProductColumn["SGTnx"][154] = "BOController@last_name";
			arrProductColumn["SGTnx"][155] = "BOController@first_name";
			arrProductColumn["SGTnx"][156] = "bo_ctl_dttm";
			arrProductColumn["SGTnx"][157] = "BOReleaser@last_name";
			arrProductColumn["SGTnx"][158] = "BOReleaser@first_name";
		</xsl:if>
			arrProductColumn["SGTnx"][160] = "applicant_address_line_4";
			arrProductColumn["SGTnx"][161] = "beneficiary_address_line_4";
			arrProductColumn["SGTnx"][162] = "beneficiary_abbv_name";
			arrProductColumn["SGTnx"][163] = "action_req_code";
			arrProductColumn["SGTnx"][164] = "tnx_id";
	</xsl:template>


	<!--**********************-->
	<!-- SG Master columns *-->
	<!--**********************-->
	<xsl:template name="SG_Columns">
		<xsl:param name="isTemplate"/>
		<xsl:if test="$structredAddressEnabled = 'true'">
					arrProductColumn["SG"][115] = "ApplicantAddress@department";
					arrProductColumn["SG"][116] = "ApplicantAddress@sub_department";
					arrProductColumn["SG"][117] = "ApplicantAddress@street_name";
					arrProductColumn["SG"][118] = "ApplicantAddress@building_number";
					arrProductColumn["SG"][119] = "ApplicantAddress@building_name";
					arrProductColumn["SG"][120] = "ApplicantAddress@floor";
					arrProductColumn["SG"][121] = "ApplicantAddress@post_box";
					arrProductColumn["SG"][122] = "ApplicantAddress@room";
					arrProductColumn["SG"][123] = "ApplicantAddress@post_code";
					arrProductColumn["SG"][124] = "ApplicantAddress@town_name";
					arrProductColumn["SG"][125] = "ApplicantAddress@town_location_name";
					arrProductColumn["SG"][126] = "ApplicantAddress@district_name";
					arrProductColumn["SG"][127] = "ApplicantAddress@country_sub_division";
					arrProductColumn["SG"][157] = "ApplicantAddress@country";
					
					arrProductColumn["SG"][1128] = "BeneficiaryAddress@department";
					arrProductColumn["SG"][1129] = "BeneficiaryAddress@sub_department";
					arrProductColumn["SG"][1130] = "BeneficiaryAddress@street_name";
					arrProductColumn["SG"][1131] = "BeneficiaryAddress@building_number";
					arrProductColumn["SG"][1132] = "BeneficiaryAddress@building_name";
					arrProductColumn["SG"][1133] = "BeneficiaryAddress@floor";
					arrProductColumn["SG"][1134] = "BeneficiaryAddress@post_box";
					arrProductColumn["SG"][1135] = "BeneficiaryAddress@room";
					arrProductColumn["SG"][1136] = "BeneficiaryAddress@post_code";
					arrProductColumn["SG"][1137] = "BeneficiaryAddress@town_name";
					arrProductColumn["SG"][1138] = "BeneficiaryAddress@town_location_name";
					arrProductColumn["SG"][1139] = "BeneficiaryAddress@district_name";
					arrProductColumn["SG"][1140] = "BeneficiaryAddress@country_sub_division";
					arrProductColumn["SG"][1158] = "BeneficiaryAddress@country";
				
					arrProductColumn["SG"][1141] = "IssuingBank@department";
					arrProductColumn["SG"][1142] = "IssuingBank@sub_department";
					arrProductColumn["SG"][1143] = "IssuingBank@street_name";
					arrProductColumn["SG"][1144] = "IssuingBank@building_number";
					arrProductColumn["SG"][1145] = "IssuingBank@building_name";
					arrProductColumn["SG"][1146] = "IssuingBank@floor";
					arrProductColumn["SG"][1147] = "IssuingBank@post_box";
					arrProductColumn["SG"][1148] = "IssuingBank@room";
					arrProductColumn["SG"][1149] = "IssuingBank@post_code";
					arrProductColumn["SG"][1150] = "IssuingBank@town_name";
					arrProductColumn["SG"][1151] = "IssuingBank@town_location_name";
					arrProductColumn["SG"][1152] = "IssuingBank@district_name";
					arrProductColumn["SG"][1153] = "IssuingBank@country_sub_division";
					arrProductColumn["SG"][1159] = "IssuingBank@country";
				
					
					
			</xsl:if>
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["SG"][1154] = "applicant_lei";
				
				arrProductColumn["SG"][1155] = "beneficiary_lei";
				
				arrProductColumn["SG"][1156] = "IssuingBank@lei_code";
			</xsl:if>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["SG"][110] = "company_name";
		</xsl:if>
			arrProductColumn["SG"][112] = "applicant_address_line_4";
			arrProductColumn["SG"][113] = "beneficiary_address_line_4";
			arrProductColumn["SG"][114] = "beneficiary_abbv_name";
	</xsl:template>


	<!--*************************-->
	<!-- TF Transaction columns *-->
	<!--*************************-->
	<xsl:template name="TFTnx_Columns">
		<xsl:param name="isTemplate"/>
		<xsl:if test="$structredAddressEnabled = 'true'">
					arrProductColumn["TFTnx"][159] = "ApplicantAddress@department";
					arrProductColumn["TFTnx"][160] = "ApplicantAddress@sub_department";
					arrProductColumn["TFTnx"][161] = "ApplicantAddress@street_name";
					arrProductColumn["TFTnx"][162] = "ApplicantAddress@building_number";
					arrProductColumn["TFTnx"][163] = "ApplicantAddress@building_name";
					arrProductColumn["TFTnx"][164] = "ApplicantAddress@floor";
					arrProductColumn["TFTnx"][165] = "ApplicantAddress@post_box";
					arrProductColumn["TFTnx"][166] = "ApplicantAddress@room";
					arrProductColumn["TFTnx"][167] = "ApplicantAddress@post_code";
					arrProductColumn["TFTnx"][168] = "ApplicantAddress@town_name";
					arrProductColumn["TFTnx"][169] = "ApplicantAddress@town_location_name";
					arrProductColumn["TFTnx"][170] = "ApplicantAddress@district_name";
					arrProductColumn["TFTnx"][171] = "ApplicantAddress@country_sub_division";
					arrProductColumn["TFTnx"][187] = "ApplicantAddress@country";
				
					arrProductColumn["TFTnx"][1172] = "IssuingBank@department";
					arrProductColumn["TFTnx"][1173] = "IssuingBank@sub_department";
					arrProductColumn["TFTnx"][1174] = "IssuingBank@street_name";
					arrProductColumn["TFTnx"][1175] = "IssuingBank@building_number";
					arrProductColumn["TFTnx"][1176] = "IssuingBank@building_name";
					arrProductColumn["TFTnx"][1177] = "IssuingBank@floor";
					arrProductColumn["TFTnx"][1178] = "IssuingBank@post_box";
					arrProductColumn["TFTnx"][1179] = "IssuingBank@room";
					arrProductColumn["TFTnx"][1180] = "IssuingBank@post_code";
					arrProductColumn["TFTnx"][1181] = "IssuingBank@town_name";
					arrProductColumn["TFTnx"][1182] = "IssuingBank@town_location_name";
					arrProductColumn["TFTnx"][1183] = "IssuingBank@district_name";
					arrProductColumn["TFTnx"][1184] = "IssuingBank@country_sub_division";
					arrProductColumn["TFTnx"][1188] = "IssuingBank@country";
				
			</xsl:if>
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["TFTnx"][1185] = "applicant_lei";
				
				arrProductColumn["TFTnx"][1186] = "IssuingBank@lei_code";
			</xsl:if>

		
		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
      arrProductColumn["TFTnx"][17] = "tnx_stat_code";
			arrProductColumn["TFTnx"][151] = "BOInputter@last_name";
			arrProductColumn["TFTnx"][152] = "BOInputter@first_name";
			arrProductColumn["TFTnx"][153] = "bo_inp_dttm";
			arrProductColumn["TFTnx"][154] = "BOController@last_name";
			arrProductColumn["TFTnx"][155] = "BOController@first_name";
			arrProductColumn["TFTnx"][156] = "bo_ctl_dttm";
			arrProductColumn["TFTnx"][157] = "BOReleaser@last_name";
			arrProductColumn["TFTnx"][158] = "BOReleaser@first_name";
		</xsl:if>
			arrProductColumn["TFTnx"][150] = "company_name";
	</xsl:template>


	<!--********************-->
	<!-- TF Master columns *-->
	<!--********************-->
	<xsl:template name="TF_Columns">
		<xsl:param name="isTemplate"/>
			<xsl:if test="$structredAddressEnabled = 'true'">
					arrProductColumn["TF"][111] = "ApplicantAddress@department";
					arrProductColumn["TF"][112] = "ApplicantAddress@sub_department";
					arrProductColumn["TF"][113] = "ApplicantAddress@street_name";
					arrProductColumn["TF"][114] = "ApplicantAddress@building_number";
					arrProductColumn["TF"][115] = "ApplicantAddress@building_name";
					arrProductColumn["TF"][116] = "ApplicantAddress@floor";
					arrProductColumn["TF"][117] = "ApplicantAddress@post_box";
					arrProductColumn["TF"][118] = "ApplicantAddress@room";
					arrProductColumn["TF"][119] = "ApplicantAddress@post_code";
					arrProductColumn["TF"][120] = "ApplicantAddress@town_name";
					arrProductColumn["TF"][121] = "ApplicantAddress@town_location_name";
					arrProductColumn["TF"][122] = "ApplicantAddress@district_name";
					arrProductColumn["TF"][123] = "ApplicantAddress@country_sub_division";
					arrProductColumn["TF"][139] = "ApplicantAddress@country";
				
					arrProductColumn["TF"][1124] = "IssuingBank@department";
					arrProductColumn["TF"][1125] = "IssuingBank@sub_department";
					arrProductColumn["TF"][1126] = "IssuingBank@street_name";
					arrProductColumn["TF"][1127] = "IssuingBank@building_number";
					arrProductColumn["TF"][1128] = "IssuingBank@building_name";
					arrProductColumn["TF"][1129] = "IssuingBank@floor";
					arrProductColumn["TF"][1130] = "IssuingBank@post_box";
					arrProductColumn["TF"][1131] = "IssuingBank@room";
					arrProductColumn["TF"][1132] = "IssuingBank@post_code";
					arrProductColumn["TF"][1133] = "IssuingBank@town_name";
					arrProductColumn["TF"][1134] = "IssuingBank@town_location_name";
					arrProductColumn["TF"][1135] = "IssuingBank@district_name";
					arrProductColumn["TF"][1136] = "IssuingBank@country_sub_division";
					arrProductColumn["TF"][1140] = "IssuingBank@country";
				
			</xsl:if>
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["TF"][1137] = "applicant_lei";
				
				arrProductColumn["TF"][1138] = "IssuingBank@lei_code";
			</xsl:if>
		<!-- Bank only -->
		<xsl:if test="$isTemplate!='true'">
			arrProductColumn["TF"][110] = "company_name";
		</xsl:if>
	</xsl:template>


	<!--*************************-->
	<!-- FT Transaction columns *-->
	<!--*************************-->
	<xsl:template name="FTTnx_Columns">
		<xsl:param name="isTemplate"/>
		<xsl:if test="$structredAddressEnabled = 'true'">
					arrProductColumn["FTTnx"][196] = "ApplicantAddress@department";
					arrProductColumn["FTTnx"][197] = "ApplicantAddress@sub_department";
					arrProductColumn["FTTnx"][198] = "ApplicantAddress@street_name";
					arrProductColumn["FTTnx"][199] = "ApplicantAddress@building_number";
					arrProductColumn["FTTnx"][200] = "ApplicantAddress@building_name";
					arrProductColumn["FTTnx"][201] = "ApplicantAddress@floor";
					arrProductColumn["FTTnx"][202] = "ApplicantAddress@post_box";
					arrProductColumn["FTTnx"][203] = "ApplicantAddress@room";
					arrProductColumn["FTTnx"][204] = "ApplicantAddress@post_code";
					arrProductColumn["FTTnx"][205] = "ApplicantAddress@town_name";
					arrProductColumn["FTTnx"][206] = "ApplicantAddress@town_location_name";
					arrProductColumn["FTTnx"][207] = "ApplicantAddress@district_name";
					arrProductColumn["FTTnx"][208] = "ApplicantAddress@country_sub_division";
					arrProductColumn["FTTnx"][268] = "ApplicantAddress@country";
					
					arrProductColumn["FTTnx"][1210] = "BeneficiaryAddress@department";
					arrProductColumn["FTTnx"][1211] = "BeneficiaryAddress@sub_department";
					arrProductColumn["FTTnx"][1213] = "BeneficiaryAddress@street_name";
					arrProductColumn["FTTnx"][1214] = "BeneficiaryAddress@building_number";
					arrProductColumn["FTTnx"][1215] = "BeneficiaryAddress@building_name";
					arrProductColumn["FTTnx"][1216] = "BeneficiaryAddress@floor";
					arrProductColumn["FTTnx"][1217] = "BeneficiaryAddress@post_box";
					arrProductColumn["FTTnx"][1218] = "BeneficiaryAddress@room";
					arrProductColumn["FTTnx"][1219] = "BeneficiaryAddress@post_code";
					arrProductColumn["FTTnx"][1220] = "BeneficiaryAddress@town_name";
					arrProductColumn["FTTnx"][1221] = "BeneficiaryAddress@town_location_name";
					arrProductColumn["FTTnx"][1222] = "BeneficiaryAddress@district_name";
					arrProductColumn["FTTnx"][1223] = "BeneficiaryAddress@country_sub_division";
					arrProductColumn["FTTnx"][1269] = "BeneficiaryAddress@country";
				
					arrProductColumn["FTTnx"][1224] = "IssuingBank@department";
					arrProductColumn["FTTnx"][1225] = "IssuingBank@sub_department";
					arrProductColumn["FTTnx"][1226] = "IssuingBank@street_name";
					arrProductColumn["FTTnx"][1227] = "IssuingBank@building_number";
					arrProductColumn["FTTnx"][1228] = "IssuingBank@building_name";
					arrProductColumn["FTTnx"][1229] = "IssuingBank@floor";
					arrProductColumn["FTTnx"][1230] = "IssuingBank@post_box";
					arrProductColumn["FTTnx"][1231] = "IssuingBank@room";
					arrProductColumn["FTTnx"][1232] = "IssuingBank@post_code";
					arrProductColumn["FTTnx"][1233] = "IssuingBank@town_name";
					arrProductColumn["FTTnx"][1234] = "IssuingBank@town_location_name";
					arrProductColumn["FTTnx"][1235] = "IssuingBank@district_name";
					arrProductColumn["FTTnx"][1236] = "IssuingBank@country_sub_division";
					arrProductColumn["FTTnx"][1270] = "IssuingBank@country";
					
					arrProductColumn["FTTnx"][1237] = "AccountWithBank@department";
					arrProductColumn["FTTnx"][1238] = "AccountWithBank@sub_department";
					arrProductColumn["FTTnx"][1239] = "AccountWithBank@street_name";
					arrProductColumn["FTTnx"][1240] = "AccountWithBank@building_number";
					arrProductColumn["FTTnx"][1241] = "AccountWithBank@building_name";
					arrProductColumn["FTTnx"][1242] = "AccountWithBank@floor";
					arrProductColumn["FTTnx"][1243] = "AccountWithBank@post_box";
					arrProductColumn["FTTnx"][1244] = "AccountWithBank@room";
					arrProductColumn["FTTnx"][1245] = "AccountWithBank@post_code";
					arrProductColumn["FTTnx"][1246] = "AccountWithBank@town_name";
					arrProductColumn["FTTnx"][1247] = "AccountWithBank@town_location_name";
					arrProductColumn["FTTnx"][1248] = "AccountWithBank@district_name";
					arrProductColumn["FTTnx"][1249] = "AccountWithBank@country_sub_division";
					arrProductColumn["FTTnx"][1271] = "AccountWithBank@country";
					
					arrProductColumn["FTTnx"][1250] = "PayThroughBank@department";
					arrProductColumn["FTTnx"][1251] = "PayThroughBank@sub_department";
					arrProductColumn["FTTnx"][1252] = "PayThroughBank@street_name";
					arrProductColumn["FTTnx"][1253] = "PayThroughBank@building_number";
					arrProductColumn["FTTnx"][1254] = "PayThroughBank@building_name";
					arrProductColumn["FTTnx"][1255] = "PayThroughBank@floor";
					arrProductColumn["FTTnx"][1256] = "PayThroughBank@post_box";
					arrProductColumn["FTTnx"][1257] = "PayThroughBank@room";
					arrProductColumn["FTTnx"][1258] = "PayThroughBank@post_code";
					arrProductColumn["FTTnx"][1259] = "PayThroughBank@town_name";
					arrProductColumn["FTTnx"][1260] = "PayThroughBank@town_location_name";
					arrProductColumn["FTTnx"][1261] = "PayThroughBank@district_name";
					arrProductColumn["FTTnx"][1262] = "PayThroughBank@country_sub_division";
					arrProductColumn["FTTnx"][1272] = "PayThroughBank@country";
				
			</xsl:if>
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["FTTnx"][1263] = "applicant_lei";
				
				arrProductColumn["FTTnx"][1264] = "beneficiary_lei";
	
				arrProductColumn["FTTnx"][1265] = "IssuingBank@lei_code";
				
				arrProductColumn["FTTnx"][1266] = "AccountWithBank@lei_code";
				
				arrProductColumn["FTTnx"][1267] = "PayThroughBank@lei_code";
			</xsl:if>
		
				<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
      <!-- arrProductColumn["FTTnx"][17] = "tnx_stat_code"; -->
			arrProductColumn["FTTnx"][150] = "company_name";
			arrProductColumn["FTTnx"][151] = "BOInputter@last_name";
			arrProductColumn["FTTnx"][152] = "BOInputter@first_name";
			arrProductColumn["FTTnx"][154] = "BOController@last_name";
			arrProductColumn["FTTnx"][155] = "BOController@first_name";
			arrProductColumn["FTTnx"][156] = "bo_ctl_dttm";
			arrProductColumn["FTTnx"][157] = "BOReleaser@last_name";
			arrProductColumn["FTTnx"][158] = "BOReleaser@first_name";
			arrProductCriteriaColumn["FTTnx"][151] = "BOInputter@last_name";
			arrProductCriteriaColumn["FTTnx"][152] = "BOInputter@first_name";
			arrProductCriteriaColumn["FTTnx"][154] = "BOController@last_name";
			arrProductCriteriaColumn["FTTnx"][155] = "BOController@first_name";
			arrProductCriteriaColumn["FTTnx"][156] = "bo_ctl_dttm";
			arrProductCriteriaColumn["FTTnx"][157] = "BOReleaser@last_name";
			arrProductCriteriaColumn["FTTnx"][158] = "BOReleaser@first_name";
			arrProductCriteriaColumn["FTTnx"][100] = "company_name";
			arrProductGroupColumn["FTTnx"][100] = "company_name";
			arrProductChartXAxisColumn["FTTnx"][100] = "company_name";
			arrProductAggregateColumn["FTTnx"][100] = "company_name";
		</xsl:if>
		
		<!-- <xsl:if test="securityCheck:hasEntities($rundata)">
			arrProductColumn["FTTnx"][159] = "entity";
		</xsl:if> -->
		arrProductColumn["FTTnx"][159] = "entity";
		arrProductColumn["FTTnx"][160] = "adv_send_mode";
		arrProductColumn["FTTnx"][162] = "fee_act_no";
		
		arrProductColumn["FTTnx"][165] = "AccountWithBank@name";
		arrProductColumn["FTTnx"][166] = "AccountWithBank@address_line_1";
		arrProductColumn["FTTnx"][167] = "AccountWithBank@address_line_2";
		arrProductColumn["FTTnx"][168] = "AccountWithBank@dom";
		
		arrProductColumn["FTTnx"][170] = "PayThroughBank@name";
		arrProductColumn["FTTnx"][171] = "PayThroughBank@address_line_1";
		arrProductColumn["FTTnx"][172] = "PayThroughBank@address_line_2";
		arrProductColumn["FTTnx"][173] = "PayThroughBank@dom";
		
		arrProductColumn["FTTnx"][174] = "imp_bill_ref_id";
		arrProductColumn["FTTnx"][175] = "Narrative@boComment";
		
		arrProductColumn["FTTnx"][176] = "Charge@chrg_code";
		arrProductColumn["FTTnx"][177] = "Charge@amt";
		arrProductColumn["FTTnx"][178] = "Charge@cur_code";
		arrProductColumn["FTTnx"][179] = "Charge@status";
		arrProductColumn["FTTnx"][180] = "Charge@additional_comment";
		arrProductColumn["FTTnx"][181] = "Charge@settlement_date";
		arrProductColumn["FTTnx"][188] = "Charge@chrg_type";
		
		arrProductColumn["FTTnx"][187] = "AccountWithBank@iso_code";
		arrProductColumn["FTTnx"][190] = "PayThroughBank@iso_code";
		
		arrProductColumn["FTTnx"][193] = "template_description";
		arrProductColumn["FTTnx"][194] = "bo_tnx_id";
		
	</xsl:template>


	<!--********************-->
	<!-- FT Master columns *-->
	<!--********************-->
	<xsl:template name="FT_Columns">
		<xsl:param name="isTemplate"/>
		<xsl:if test="$structredAddressEnabled = 'true'">
					arrProductColumn["FT"][136] = "ApplicantAddress@department";
					arrProductColumn["FT"][137] = "ApplicantAddress@sub_department";
					arrProductColumn["FT"][138] = "ApplicantAddress@street_name";
					arrProductColumn["FT"][139] = "ApplicantAddress@building_number";
					arrProductColumn["FT"][140] = "ApplicantAddress@building_name";
					arrProductColumn["FT"][141] = "ApplicantAddress@floor";
					arrProductColumn["FT"][142] = "ApplicantAddress@post_box";
					arrProductColumn["FT"][143] = "ApplicantAddress@room";
					arrProductColumn["FT"][144] = "ApplicantAddress@post_code";
					arrProductColumn["FT"][145] = "ApplicantAddress@town_name";
					arrProductColumn["FT"][146] = "ApplicantAddress@town_location_name";
					arrProductColumn["FT"][147] = "ApplicantAddress@district_name";
					arrProductColumn["FT"][148] = "ApplicantAddress@country_sub_division";
					arrProductColumn["FT"][206] = "ApplicantAddress@country";
					
					arrProductColumn["FT"][1149] = "BeneficiaryAddress@department";
					arrProductColumn["FT"][1150] = "BeneficiaryAddress@sub_department";
					arrProductColumn["FT"][1151] = "BeneficiaryAddress@street_name";
					arrProductColumn["FT"][1152] = "BeneficiaryAddress@building_number";
					arrProductColumn["FT"][1153] = "BeneficiaryAddress@building_name";
					arrProductColumn["FT"][1154] = "BeneficiaryAddress@floor";
					arrProductColumn["FT"][1155] = "BeneficiaryAddress@post_box";
					arrProductColumn["FT"][1156] = "BeneficiaryAddress@room";
					arrProductColumn["FT"][1157] = "BeneficiaryAddress@post_code";
					arrProductColumn["FT"][1158] = "BeneficiaryAddress@town_name";
					arrProductColumn["FT"][1159] = "BeneficiaryAddress@town_location_name";
					arrProductColumn["FT"][1160] = "BeneficiaryAddress@district_name";
					arrProductColumn["FT"][1161] = "BeneficiaryAddress@country_sub_division";
					arrProductColumn["FT"][1207] = "BeneficiaryAddress@country";
				
					arrProductColumn["FT"][1162] = "IssuingBank@department";
					arrProductColumn["FT"][1163] = "IssuingBank@sub_department";
					arrProductColumn["FT"][1164] = "IssuingBank@street_name";
					arrProductColumn["FT"][1165] = "IssuingBank@building_number";
					arrProductColumn["FT"][1166] = "IssuingBank@building_name";
					arrProductColumn["FT"][1167] = "IssuingBank@floor";
					arrProductColumn["FT"][1168] = "IssuingBank@post_box";
					arrProductColumn["FT"][1169] = "IssuingBank@room";
					arrProductColumn["FT"][1170] = "IssuingBank@post_code";
					arrProductColumn["FT"][1171] = "IssuingBank@town_name";
					arrProductColumn["FT"][1172] = "IssuingBank@town_location_name";
					arrProductColumn["FT"][1173] = "IssuingBank@district_name";
					arrProductColumn["FT"][1174] = "IssuingBank@country_sub_division";
					arrProductColumn["FT"][1208] = "IssuingBank@country";
					
					arrProductColumn["FT"][1175] = "AccountWithBank@department";
					arrProductColumn["FT"][1176] = "AccountWithBank@sub_department";
					arrProductColumn["FT"][1177] = "AccountWithBank@street_name";
					arrProductColumn["FT"][1178] = "AccountWithBank@building_number";
					arrProductColumn["FT"][1179] = "AccountWithBank@building_name";
					arrProductColumn["FT"][1180] = "AccountWithBank@floor";
					arrProductColumn["FT"][1181] = "AccountWithBank@post_box";
					arrProductColumn["FT"][1182] = "AccountWithBank@room";
					arrProductColumn["FT"][1183] = "AccountWithBank@post_code";
					arrProductColumn["FT"][1184] = "AccountWithBank@town_name";
					arrProductColumn["FT"][1185] = "AccountWithBank@town_location_name";
					arrProductColumn["FT"][1186] = "AccountWithBank@district_name";
					arrProductColumn["FT"][1187] = "AccountWithBank@country_sub_division";
					arrProductColumn["FT"][1209] = "AccountWithBank@country";
					
					arrProductColumn["FT"][1188] = "PayThroughBank@department";
					arrProductColumn["FT"][1189] = "PayThroughBank@sub_department";
					arrProductColumn["FT"][1190] = "PayThroughBank@street_name";
					arrProductColumn["FT"][1191] = "PayThroughBank@building_number";
					arrProductColumn["FT"][1192] = "PayThroughBank@building_name";
					arrProductColumn["FT"][1193] = "PayThroughBank@floor";
					arrProductColumn["FT"][1194] = "PayThroughBank@post_box";
					arrProductColumn["FT"][1195] = "PayThroughBank@room";
					arrProductColumn["FT"][1196] = "PayThroughBank@post_code";
					arrProductColumn["FT"][1197] = "PayThroughBank@town_name";
					arrProductColumn["FT"][1198] = "PayThroughBank@town_location_name";
					arrProductColumn["FT"][1199] = "PayThroughBank@district_name";
					arrProductColumn["FT"][1200] = "PayThroughBank@country_sub_division";
					arrProductColumn["FT"][1210] = "PayThroughBank@country";
					
			</xsl:if>
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["FT"][1201] = "applicant_lei";
				
				arrProductColumn["FT"][1202] = "beneficiary_lei";
				
				arrProductColumn["FT"][1203] = "IssuingBank@lei_code";
				
				arrProductColumn["FT"][1204] = "AccountWithBank@lei_code";
				
				arrProductColumn["FT"][1205] = "PayThroughBank@lei_code";
			</xsl:if>
		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["FT"][110] = "company_name";
			arrProductCriteriaColumn["FT"][100] = "company_name";
			arrProductGroupColumn["FT"][100] = "company_name";
			arrProductChartXAxisColumn["FT"][100] = "company_name";
			arrProductAggregateColumn["FT"][100] = "company_name";
		</xsl:if>
		<!-- Entity -->
		arrProductColumn["FT"][111] = "entity";
		arrProductColumn["FT"][112] = "adv_send_mode";
		arrProductColumn["FT"][114] = "fee_act_no";
		
		arrProductColumn["FT"][116] = "AccountWithBank@iso_code";
		arrProductColumn["FT"][117] = "AccountWithBank@name";
		arrProductColumn["FT"][118] = "AccountWithBank@address_line_1";
		arrProductColumn["FT"][119] = "AccountWithBank@address_line_2";
		arrProductColumn["FT"][120] = "AccountWithBank@dom";
		
		arrProductColumn["FT"][121] = "PayThroughBank@iso_code";
		arrProductColumn["FT"][122] = "PayThroughBank@name";
		arrProductColumn["FT"][123] = "PayThroughBank@address_line_1";
		arrProductColumn["FT"][124] = "PayThroughBank@address_line_2";
		arrProductColumn["FT"][125] = "PayThroughBank@dom";
		
		arrProductColumn["FT"][126] = "imp_bill_ref_id";
		
		arrProductColumn["FT"][134] = "template_description";
		<!-- arrProductColumn["FT"][127] = "tnx_type_code"; -->
		
		<!-- <xsl:if test="securityCheck:hasEntities($rundata)">
			arrProductColumn["FT"][111] = "entity";
		</xsl:if> -->
		</xsl:template>

	<!--**********************-->
	<!-- FT Template columns *-->
	<!--**********************-->
	<xsl:template name="FTTemplate_Columns">
		<xsl:param name="isTemplate"/>
		<xsl:if test="$structredAddressEnabled = 'true'">
					arrProductColumn["FTTemplate"][116] = "ApplicantAddress@department";
					arrProductColumn["FTTemplate"][117] = "ApplicantAddress@sub_department";
					arrProductColumn["FTTemplate"][118] = "ApplicantAddress@street_name";
					arrProductColumn["FTTemplate"][119] = "ApplicantAddress@building_number";
					arrProductColumn["FTTemplate"][120] = "ApplicantAddress@building_name";
					arrProductColumn["FTTemplate"][121] = "ApplicantAddress@floor";
					arrProductColumn["FTTemplate"][122] = "ApplicantAddress@post_box";
					arrProductColumn["FTTemplate"][123] = "ApplicantAddress@room";
					arrProductColumn["FTTemplate"][124] = "ApplicantAddress@post_code";
					arrProductColumn["FTTemplate"][125] = "ApplicantAddress@town_name";
					arrProductColumn["FTTemplate"][126] = "ApplicantAddress@town_location_name";
					arrProductColumn["FTTemplate"][127] = "ApplicantAddress@district_name";
					arrProductColumn["FTTemplate"][128] = "ApplicantAddress@country_sub_division";
					arrProductColumn["FTTemplate"][186] = "ApplicantAddress@country";
					
					arrProductColumn["FTTemplate"][1129] = "BeneficiaryAddress@department";
					arrProductColumn["FTTemplate"][1130] = "BeneficiaryAddress@sub_department";
					arrProductColumn["FTTemplate"][1131] = "BeneficiaryAddress@street_name";
					arrProductColumn["FTTemplate"][1132] = "BeneficiaryAddress@building_number";
					arrProductColumn["FTTemplate"][1133] = "BeneficiaryAddress@building_name";
					arrProductColumn["FTTemplate"][1134] = "BeneficiaryAddress@floor";
					arrProductColumn["FTTemplate"][1135] = "BeneficiaryAddress@post_box";
					arrProductColumn["FTTemplate"][1136] = "BeneficiaryAddress@room";
					arrProductColumn["FTTemplate"][1137] = "BeneficiaryAddress@post_code";
					arrProductColumn["FTTemplate"][1138] = "BeneficiaryAddress@town_name";
					arrProductColumn["FTTemplate"][1139] = "BeneficiaryAddress@town_location_name";
					arrProductColumn["FTTemplate"][1140] = "BeneficiaryAddress@district_name";
					arrProductColumn["FTTemplate"][1141] = "BeneficiaryAddress@country_sub_division";
					arrProductColumn["FTTemplate"][1187] = "BeneficiaryAddress@country";
				
					arrProductColumn["FTTemplate"][1142] = "IssuingBank@department";
					arrProductColumn["FTTemplate"][1143] = "IssuingBank@sub_department";
					arrProductColumn["FTTemplate"][1144] = "IssuingBank@street_name";
					arrProductColumn["FTTemplate"][1145] = "IssuingBank@building_number";
					arrProductColumn["FTTemplate"][1146] = "IssuingBank@building_name";
					arrProductColumn["FTTemplate"][1147] = "IssuingBank@floor";
					arrProductColumn["FTTemplate"][1148] = "IssuingBank@post_box";
					arrProductColumn["FTTemplate"][1149] = "IssuingBank@room";
					arrProductColumn["FTTemplate"][1150] = "IssuingBank@post_code";
					arrProductColumn["FTTemplate"][1151] = "IssuingBank@town_name";
					arrProductColumn["FTTemplate"][1152] = "IssuingBank@town_location_name";
					arrProductColumn["FTTemplate"][1153] = "IssuingBank@district_name";
					arrProductColumn["FTTemplate"][1154] = "IssuingBank@country_sub_division";
					arrProductColumn["FTTemplate"][1188] = "IssuingBank@country";
					
					arrProductColumn["FTTemplate"][1155] = "AccountWithBank@department";
					arrProductColumn["FTTemplate"][1156] = "AccountWithBank@sub_department";
					arrProductColumn["FTTemplate"][1157] = "AccountWithBank@street_name";
					arrProductColumn["FTTemplate"][1158] = "AccountWithBank@building_number";
					arrProductColumn["FTTemplate"][1159] = "AccountWithBank@building_name";
					arrProductColumn["FTTemplate"][1160] = "AccountWithBank@floor";
					arrProductColumn["FTTemplate"][1161] = "AccountWithBank@post_box";
					arrProductColumn["FTTemplate"][1162] = "AccountWithBank@room";
					arrProductColumn["FTTemplate"][1163] = "AccountWithBank@post_code";
					arrProductColumn["FTTemplate"][1164] = "AccountWithBank@town_name";
					arrProductColumn["FTTemplate"][1165] = "AccountWithBank@town_location_name";
					arrProductColumn["FTTemplate"][1166] = "AccountWithBank@district_name";
					arrProductColumn["FTTemplate"][1167] = "AccountWithBank@country_sub_division";
					arrProductColumn["FTTemplate"][1189] = "AccountWithBank@country";
					
					arrProductColumn["FTTemplate"][1168] = "PayThroughBank@department";
					arrProductColumn["FTTemplate"][1169] = "PayThroughBank@sub_department";
					arrProductColumn["FTTemplate"][1170] = "PayThroughBank@street_name";
					arrProductColumn["FTTemplate"][1171] = "PayThroughBank@building_number";
					arrProductColumn["FTTemplate"][1172] = "PayThroughBank@building_name";
					arrProductColumn["FTTemplate"][1173] = "PayThroughBank@floor";
					arrProductColumn["FTTemplate"][1174] = "PayThroughBank@post_box";
					arrProductColumn["FTTemplate"][1175] = "PayThroughBank@room";
					arrProductColumn["FTTemplate"][1176] = "PayThroughBank@post_code";
					arrProductColumn["FTTemplate"][1177] = "PayThroughBank@town_name";
					arrProductColumn["FTTemplate"][1178] = "PayThroughBank@town_location_name";
					arrProductColumn["FTTemplate"][1179] = "PayThroughBank@district_name";
					arrProductColumn["FTTemplate"][1180] = "PayThroughBank@country_sub_division";
					arrProductColumn["FTTemplate"][1190] = "PayThroughBank@country";
				
			</xsl:if>
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["FTTemplate"][1181] = "applicant_lei";
				
				arrProductColumn["FTTemplate"][1182] = "beneficiary_lei";
		
				arrProductColumn["FTTemplate"][1183] = "IssuingBank@lei_code";
				
				arrProductColumn["FTTemplate"][1184] = "AccountWithBank@lei_code";
				
				arrProductColumn["FTTemplate"][1185] = "PayThroughBank@lei_code";
			</xsl:if>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["FTTemplate"][113] = "company_name";
		</xsl:if>
		<xsl:if test="securityCheck:hasEntities($rundata)">
			arrProductColumn["FTTemplate"][114] = "entity";
		</xsl:if>

	</xsl:template>


	<!--*************************-->
	<!-- EC Transaction columns *-->
	<!--*************************-->
	<xsl:template name="ECTnx_Columns">
		<xsl:param name="isTemplate"/>

		<xsl:if test="$structredAddressEnabled = 'true'">
					arrProductColumn["ECTnx"][217] = "DrawerAddress@department";
					arrProductColumn["ECTnx"][218] = "DrawerAddress@sub_department";
					arrProductColumn["ECTnx"][219] = "DrawerAddress@street_name";
					arrProductColumn["ECTnx"][220] = "DrawerAddress@building_number";
					arrProductColumn["ECTnx"][221] = "DrawerAddress@building_name";
					arrProductColumn["ECTnx"][222] = "DrawerAddress@floor";
					arrProductColumn["ECTnx"][223] = "DrawerAddress@post_box";
					arrProductColumn["ECTnx"][224] = "DrawerAddress@room";
					arrProductColumn["ECTnx"][225] = "DrawerAddress@post_code";
					arrProductColumn["ECTnx"][226] = "DrawerAddress@town_name";
					arrProductColumn["ECTnx"][227] = "DrawerAddress@town_location_name";
					arrProductColumn["ECTnx"][228] = "DrawerAddress@district_name";
					arrProductColumn["ECTnx"][229] = "DrawerAddress@country_sub_division";
					arrProductColumn["ECTnx"][288] = "DrawerAddress@country";
					
					arrProductColumn["ECTnx"][1230] = "DraweeAddress@department";
					arrProductColumn["ECTnx"][1231] = "DraweeAddress@sub_department";
					arrProductColumn["ECTnx"][1232] = "DraweeAddress@street_name";
					arrProductColumn["ECTnx"][1233] = "DraweeAddress@building_number";
					arrProductColumn["ECTnx"][1234] = "DraweeAddress@building_name";
					arrProductColumn["ECTnx"][1235] = "DraweeAddress@floor";
					arrProductColumn["ECTnx"][1236] = "DraweeAddress@post_box";
					arrProductColumn["ECTnx"][1237] = "DraweeAddress@room";
					arrProductColumn["ECTnx"][1238] = "DraweeAddress@post_code";
					arrProductColumn["ECTnx"][1239] = "DraweeAddress@town_name";
					arrProductColumn["ECTnx"][1240] = "DraweeAddress@town_location_name";
					arrProductColumn["ECTnx"][1241] = "DraweeAddress@district_name";
					arrProductColumn["ECTnx"][1242] = "DraweeAddress@country_sub_division";
					
					arrProductColumn["ECTnx"][1243] = "RemittingBank@department";
					arrProductColumn["ECTnx"][1244] = "RemittingBank@sub_department";
					arrProductColumn["ECTnx"][1245] = "RemittingBank@street_name";
					arrProductColumn["ECTnx"][1246] = "RemittingBank@building_number";
					arrProductColumn["ECTnx"][1247] = "RemittingBank@building_name";
					arrProductColumn["ECTnx"][1248] = "RemittingBank@floor";
					arrProductColumn["ECTnx"][1249] = "RemittingBank@post_box";
					arrProductColumn["ECTnx"][1250] = "RemittingBank@room";
					arrProductColumn["ECTnx"][1251] = "RemittingBank@post_code";
					arrProductColumn["ECTnx"][1252] = "RemittingBank@town_name";
					arrProductColumn["ECTnx"][1253] = "RemittingBank@town_location_name";
					arrProductColumn["ECTnx"][1254] = "RemittingBank@district_name";
					arrProductColumn["ECTnx"][1255] = "RemittingBank@country_sub_division";
					arrProductColumn["ECTnx"][1289] = "RemittingBank@country";
					
					arrProductColumn["ECTnx"][1256] = "PresentingBank@department";
					arrProductColumn["ECTnx"][1257] = "PresentingBank@sub_department";
					arrProductColumn["ECTnx"][1258] = "PresentingBank@street_name";
					arrProductColumn["ECTnx"][1259] = "PresentingBank@building_number";
					arrProductColumn["ECTnx"][1260] = "PresentingBank@building_name";
					arrProductColumn["ECTnx"][1261] = "PresentingBank@floor";
					arrProductColumn["ECTnx"][1262] = "PresentingBank@post_box";
					arrProductColumn["ECTnx"][1263] = "PresentingBank@room";
					arrProductColumn["ECTnx"][1264] = "PresentingBank@post_code";
					arrProductColumn["ECTnx"][1265] = "PresentingBank@town_name";
					arrProductColumn["ECTnx"][1266] = "PresentingBank@town_location_name";
					arrProductColumn["ECTnx"][1267] = "PresentingBank@district_name";
					arrProductColumn["ECTnx"][1268] = "PresentingBank@country_sub_division";
					arrProductColumn["ECTnx"][1290] = "PresentingBank@country";
					
					arrProductColumn["ECTnx"][1269] = "CollectingBank@department";
					arrProductColumn["ECTnx"][1270] = "CollectingBank@sub_department";
					arrProductColumn["ECTnx"][1271] = "CollectingBank@street_name";
					arrProductColumn["ECTnx"][1272] = "CollectingBank@building_number";
					arrProductColumn["ECTnx"][1273] = "CollectingBank@building_name";
					arrProductColumn["ECTnx"][1274] = "CollectingBank@floor";
					arrProductColumn["ECTnx"][1275] = "CollectingBank@post_box";
					arrProductColumn["ECTnx"][1276] = "CollectingBank@room";
					arrProductColumn["ECTnx"][1277] = "CollectingBank@post_code";
					arrProductColumn["ECTnx"][1278] = "CollectingBank@town_name";
					arrProductColumn["ECTnx"][1279] = "CollectingBank@town_location_name";
					arrProductColumn["ECTnx"][1280] = "CollectingBank@district_name";
					arrProductColumn["ECTnx"][1281] = "CollectingBank@country_sub_division";
					arrProductColumn["ECTnx"][1291] = "CollectingBank@country";
						
			</xsl:if>
			
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["ECTnx"][1282] = "DraweeAddress_lei";
			
				arrProductColumn["ECTnx"][1283] = "DrawerAddress_lei";
				
				arrProductColumn["ECTnx"][1284] = "RemittingBank@lei_code";
				
				arrProductColumn["ECTnx"][1285] = "PresentingBank@lei_code";
				
				arrProductColumn["ECTnx"][1286] = "CollectingBank@lei_code";
				
			</xsl:if>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["ECTnx"][150] = "company_name";
			arrProductColumn["ECTnx"][151] = "BOInputter@last_name";
			arrProductColumn["ECTnx"][152] = "BOInputter@first_name";
			arrProductColumn["ECTnx"][153] = "bo_inp_dttm";
			arrProductColumn["ECTnx"][154] = "BOController@last_name";
			arrProductColumn["ECTnx"][155] = "BOController@first_name";
			arrProductColumn["ECTnx"][156] = "bo_ctl_dttm";
			arrProductColumn["ECTnx"][157] = "BOReleaser@last_name";
			arrProductColumn["ECTnx"][158] = "BOReleaser@first_name";
		</xsl:if>
		<xsl:if test="defaultresource:getResource('COURIER_TRACKING_FEATURE_ENABLED') = 'true'">
			arrProductColumn["ECTnx"][215] = "courier_partner";
			arrProductColumn["ECTnx"][216] = "courier_partner_waybill_no";
		</xsl:if>
	</xsl:template>


	<!--********************-->
	<!-- EC Master columns *-->
	<!--********************-->
	<xsl:template name="EC_Columns">
		<xsl:param name="isTemplate"/>

		<xsl:if test="$structredAddressEnabled = 'true'">
					arrProductColumn["EC"][116] = "DrawerAddress@department";
					arrProductColumn["EC"][117] = "DrawerAddress@sub_department";
					arrProductColumn["EC"][189] = "DrawerAddress@street_name";
					arrProductColumn["EC"][118] = "DrawerAddress@building_number";
					arrProductColumn["EC"][119] = "DrawerAddress@building_name";
					arrProductColumn["EC"][120] = "DrawerAddress@floor";
					arrProductColumn["EC"][121] = "DrawerAddress@post_box";
					arrProductColumn["EC"][122] = "DrawerAddress@room";
					arrProductColumn["EC"][123] = "DrawerAddress@post_code";
					arrProductColumn["EC"][124] = "DrawerAddress@town_name";
					arrProductColumn["EC"][125] = "DrawerAddress@town_location_name";
					arrProductColumn["EC"][126] = "DrawerAddress@district_name";
					arrProductColumn["EC"][127] = "DrawerAddress@country_sub_division";
					arrProductColumn["EC"][185] = "DrawerAddress@country";
					
					arrProductColumn["EC"][1128] = "DraweeAddress@department";
					arrProductColumn["EC"][1129] = "DraweeAddress@sub_department";
					arrProductColumn["EC"][1130] = "DraweeAddress@street_name";
					arrProductColumn["EC"][1131] = "DraweeAddress@building_number";
					arrProductColumn["EC"][1132] = "DraweeAddress@building_name";
					arrProductColumn["EC"][1133] = "DraweeAddress@floor";
					arrProductColumn["EC"][1134] = "DraweeAddress@post_box";
					arrProductColumn["EC"][1135] = "DraweeAddress@room";
					arrProductColumn["EC"][1136] = "DraweeAddress@post_code";
					arrProductColumn["EC"][1137] = "DraweeAddress@town_name";
					arrProductColumn["EC"][1138] = "DraweeAddress@town_location_name";
					arrProductColumn["EC"][1139] = "DraweeAddress@district_name";
					arrProductColumn["EC"][1140] = "DraweeAddress@country_sub_division";
					arrProductColumn["EC"][1190] = "DraweeAddress@country";
					
					arrProductColumn["EC"][1141] = "RemittingBank@department";
					arrProductColumn["EC"][1142] = "RemittingBank@sub_department";
					arrProductColumn["EC"][1143] = "RemittingBank@street_name";
					arrProductColumn["EC"][1144] = "RemittingBank@building_number";
					arrProductColumn["EC"][1145] = "RemittingBank@building_name";
					arrProductColumn["EC"][1146] = "RemittingBank@floor";
					arrProductColumn["EC"][1147] = "RemittingBank@post_box";
					arrProductColumn["EC"][1148] = "RemittingBank@room";
					arrProductColumn["EC"][1149] = "RemittingBank@post_code";
					arrProductColumn["EC"][1150] = "RemittingBank@town_name";
					arrProductColumn["EC"][1151] = "RemittingBank@town_location_name";
					arrProductColumn["EC"][1152] = "RemittingBank@district_name";
					arrProductColumn["EC"][1153] = "RemittingBank@country_sub_division";
					arrProductColumn["EC"][1186] = "RemittingBank@country";
					
					arrProductColumn["EC"][1154] = "PresentingBank@department";
					arrProductColumn["EC"][1155] = "PresentingBank@sub_department";
					arrProductColumn["EC"][1156] = "PresentingBank@street_name";
					arrProductColumn["EC"][1157] = "PresentingBank@building_number";
					arrProductColumn["EC"][1158] = "PresentingBank@building_name";
					arrProductColumn["EC"][1159] = "PresentingBank@floor";
					arrProductColumn["EC"][1160] = "PresentingBank@post_box";
					arrProductColumn["EC"][1161] = "PresentingBank@room";
					arrProductColumn["EC"][1162] = "PresentingBank@post_code";
					arrProductColumn["EC"][1163] = "PresentingBank@town_name";
					arrProductColumn["EC"][1164] = "PresentingBank@town_location_name";
					arrProductColumn["EC"][1165] = "PresentingBank@district_name";
					arrProductColumn["EC"][1166] = "PresentingBank@country_sub_division";
					arrProductColumn["EC"][1187] = "PresentingBank@country";
				
					arrProductColumn["EC"][1167] = "CollectingBank@department";
					arrProductColumn["EC"][1168] = "CollectingBank@sub_department";
					arrProductColumn["EC"][1169] = "CollectingBank@street_name";
					arrProductColumn["EC"][1170] = "CollectingBank@building_number";
					arrProductColumn["EC"][1171] = "CollectingBank@building_name";
					arrProductColumn["EC"][1172] = "CollectingBank@floor";
					arrProductColumn["EC"][1173] = "CollectingBank@post_box";
					arrProductColumn["EC"][1174] = "CollectingBank@room";
					arrProductColumn["EC"][1175] = "CollectingBank@post_code";
					arrProductColumn["EC"][1176] = "CollectingBank@town_name";
					arrProductColumn["EC"][1177] = "CollectingBank@town_location_name";
					arrProductColumn["EC"][1178] = "CollectingBank@district_name";
					arrProductColumn["EC"][1179] = "CollectingBank@country_sub_division";
					arrProductColumn["EC"][1188] = "CollectingBank@country";
					
			</xsl:if>
			
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["EC"][1180] = "DraweeAddress_lei";
			
				arrProductColumn["EC"][1181] = "DrawerAddress_lei";
				
				arrProductColumn["EC"][1182] = "RemittingBank@lei_code";
				
				arrProductColumn["EC"][1183] = "PresentingBank@lei_code";
				
				arrProductColumn["EC"][1184] = "CollectingBank@lei_code";
				
			</xsl:if>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["EC"][115] = "company_name";
		</xsl:if>
	</xsl:template>


	<!--**********************-->
	<!-- EC Template columns *-->
	<!--**********************-->
	<xsl:template name="ECTemplate_Columns">
		<xsl:param name="isTemplate"/>
		<xsl:if test="$structredAddressEnabled = 'true'">
					arrProductColumn["ECTemplate"][116] = "DrawerAddress@department";
					arrProductColumn["ECTemplate"][117] = "DrawerAddress@sub_department";
					arrProductColumn["ECTemplate"][118] = "DrawerAddress@street_name";
					arrProductColumn["ECTemplate"][119] = "DrawerAddress@building_number";
					arrProductColumn["ECTemplate"][120] = "DrawerAddress@building_name";
					arrProductColumn["ECTemplate"][121] = "DrawerAddress@floor";
					arrProductColumn["ECTemplate"][122] = "DrawerAddress@post_box";
					arrProductColumn["ECTemplate"][123] = "DrawerAddress@room";
					arrProductColumn["ECTemplate"][124] = "DrawerAddress@post_code";
					arrProductColumn["ECTemplate"][125] = "DrawerAddress@town_name";
					arrProductColumn["ECTemplate"][126] = "DrawerAddress@town_location_name";
					arrProductColumn["ECTemplate"][127] = "DrawerAddress@district_name";
					arrProductColumn["ECTemplate"][128] = "DrawerAddress@country_sub_division";
					arrProductColumn["ECTemplate"][186] = "DrawerAddress@country";
					
					arrProductColumn["ECTemplate"][1129] = "DraweeAddress@department";
					arrProductColumn["ECTemplate"][1130] = "DraweeAddress@sub_department";
					arrProductColumn["ECTemplate"][1131] = "DraweeAddress@street_name";
					arrProductColumn["ECTemplate"][1132] = "DraweeAddress@building_number";
					arrProductColumn["ECTemplate"][1133] = "DraweeAddress@building_name";
					arrProductColumn["ECTemplate"][1134] = "DraweeAddress@floor";
					arrProductColumn["ECTemplate"][1135] = "DraweeAddress@post_box";
					arrProductColumn["ECTemplate"][1136] = "DraweeAddress@room";
					arrProductColumn["ECTemplate"][1137] = "DraweeAddress@post_code";
					arrProductColumn["ECTemplate"][1138] = "DraweeAddress@town_name";
					arrProductColumn["ECTemplate"][1139] = "DraweeAddress@town_location_name";
					arrProductColumn["ECTemplate"][1140] = "DraweeAddress@district_name";
					arrProductColumn["ECTemplate"][1141] = "DraweeAddress@country_sub_division";
					arrProductColumn["ECTemplate"][1191] = "DraweeAddress@country";
					
					arrProductColumn["ECTemplate"][1142] = "RemittingBank@department";
					arrProductColumn["ECTemplate"][1143] = "RemittingBank@sub_department";
					arrProductColumn["ECTemplate"][1144] = "RemittingBank@street_name";
					arrProductColumn["ECTemplate"][1145] = "RemittingBank@building_number";
					arrProductColumn["ECTemplate"][1146] = "RemittingBank@building_name";
					arrProductColumn["ECTemplate"][1147] = "RemittingBank@floor";
					arrProductColumn["ECTemplate"][1148] = "RemittingBank@post_box";
					arrProductColumn["ECTemplate"][1149] = "RemittingBank@room";
					arrProductColumn["ECTemplate"][1150] = "RemittingBank@post_code";
					arrProductColumn["ECTemplate"][1151] = "RemittingBank@town_name";
					arrProductColumn["ECTemplate"][1152] = "RemittingBank@town_location_name";
					arrProductColumn["ECTemplate"][1153] = "RemittingBank@district_name";
					arrProductColumn["ECTemplate"][1154] = "RemittingBank@country_sub_division";
					arrProductColumn["ECTemplate"][1187] = "RemittingBank@country";
					
					arrProductColumn["ECTemplate"][1155] = "PresentingBank@department";
					arrProductColumn["ECTemplate"][1156] = "PresentingBank@sub_department";
					arrProductColumn["ECTemplate"][1157] = "PresentingBank@street_name";
					arrProductColumn["ECTemplate"][1158] = "PresentingBank@building_number";
					arrProductColumn["ECTemplate"][1159] = "PresentingBank@building_name";
					arrProductColumn["ECTemplate"][1160] = "PresentingBank@floor";
					arrProductColumn["ECTemplate"][1161] = "PresentingBank@post_box";
					arrProductColumn["ECTemplate"][1162] = "PresentingBank@room";
					arrProductColumn["ECTemplate"][1163] = "PresentingBank@post_code";
					arrProductColumn["ECTemplate"][1164] = "PresentingBank@town_name";
					arrProductColumn["ECTemplate"][1165] = "PresentingBank@town_location_name";
					arrProductColumn["ECTemplate"][1166] = "PresentingBank@district_name";
					arrProductColumn["ECTemplate"][1167] = "PresentingBank@country_sub_division";
					arrProductColumn["ECTemplate"][1188] = "PresentingBank@country";
					
					arrProductColumn["ECTemplate"][1168] = "CollectingBank@department";
					arrProductColumn["ECTemplate"][1169] = "CollectingBank@sub_department";
					arrProductColumn["ECTemplate"][1170] = "CollectingBank@street_name";
					arrProductColumn["ECTemplate"][1171] = "CollectingBank@building_number";
					arrProductColumn["ECTemplate"][1172] = "CollectingBank@building_name";
					arrProductColumn["ECTemplate"][1173] = "CollectingBank@floor";
					arrProductColumn["ECTemplate"][1174] = "CollectingBank@post_box";
					arrProductColumn["ECTemplate"][1175] = "CollectingBank@room";
					arrProductColumn["ECTemplate"][1176] = "CollectingBank@post_code";
					arrProductColumn["ECTemplate"][1177] = "CollectingBank@town_name";
					arrProductColumn["ECTemplate"][1178] = "CollectingBank@town_location_name";
					arrProductColumn["ECTemplate"][1179] = "CollectingBank@district_name";
					arrProductColumn["ECTemplate"][1180] = "CollectingBank@country_sub_division";
					arrProductColumn["ECTemplate"][1189] = "CollectingBank@country";
						
			</xsl:if>
			
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["ECTemplate"][1181] = "DraweeAddress_lei";
			
				arrProductColumn["ECTemplate"][1182] = "DrawerAddress_lei";
				
				arrProductColumn["ECTemplate"][1183] = "RemittingBank@lei_code";
				
				arrProductColumn["ECTemplate"][1184] = "PresentingBank@lei_code";
				
				arrProductColumn["ECTemplate"][1185] = "CollectingBank@lei_code";
				
			</xsl:if>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["ECTemplate"][115] = "company_name";
		</xsl:if>
	</xsl:template>


	<!--*************************-->
	<!-- IC Transaction columns *-->
	<!--*************************-->
	<xsl:template name="ICTnx_Columns">
		<xsl:param name="isTemplate"/>
		<xsl:if test="$structredAddressEnabled = 'true'">
					arrProductColumn["ICTnx"][161] = "DrawerAddress@department";
					arrProductColumn["ICTnx"][162] = "DrawerAddress@sub_department";
					arrProductColumn["ICTnx"][163] = "DrawerAddress@street_name";
					arrProductColumn["ICTnx"][164] = "DrawerAddress@building_number";
					arrProductColumn["ICTnx"][165] = "DrawerAddress@building_name";
					arrProductColumn["ICTnx"][166] = "DrawerAddress@floor";
					arrProductColumn["ICTnx"][167] = "DrawerAddress@post_box";
					arrProductColumn["ICTnx"][168] = "DrawerAddress@room";
					arrProductColumn["ICTnx"][169] = "DrawerAddress@post_code";
					arrProductColumn["ICTnx"][170] = "DrawerAddress@town_name";
					arrProductColumn["ICTnx"][171] = "DrawerAddress@town_location_name";
					arrProductColumn["ICTnx"][172] = "DrawerAddress@district_name";
					arrProductColumn["ICTnx"][173] = "DrawerAddress@country_sub_division";
					arrProductColumn["ICTnx"][217] = "DrawerAddress@country";
					
					arrProductColumn["ICTnx"][1174] = "DraweeAddress@department";
					arrProductColumn["ICTnx"][1175] = "DraweeAddress@sub_department";
					arrProductColumn["ICTnx"][1176] = "DraweeAddress@street_name";
					arrProductColumn["ICTnx"][1177] = "DraweeAddress@building_number";
					arrProductColumn["ICTnx"][1178] = "DraweeAddress@building_name";
					arrProductColumn["ICTnx"][1179] = "DraweeAddress@floor";
					arrProductColumn["ICTnx"][1180] = "DraweeAddress@post_box";
					arrProductColumn["ICTnx"][1181] = "DraweeAddress@room";
					arrProductColumn["ICTnx"][1182] = "DraweeAddress@post_code";
					arrProductColumn["ICTnx"][1183] = "DraweeAddress@town_name";
					arrProductColumn["ICTnx"][1184] = "DraweeAddress@town_location_name";
					arrProductColumn["ICTnx"][1185] = "DraweeAddress@district_name";
					arrProductColumn["ICTnx"][1186] = "DraweeAddress@country_sub_division";
					arrProductColumn["ICTnx"][1218] = "DraweeAddress@country";
					
					arrProductColumn["ICTnx"][1187] = "PresentingBank@department";
					arrProductColumn["ICTnx"][1188] = "PresentingBank@sub_department";
					arrProductColumn["ICTnx"][1189] = "PresentingBank@street_name";
					arrProductColumn["ICTnx"][1190] = "PresentingBank@building_number";
					arrProductColumn["ICTnx"][1191] = "PresentingBank@building_name";
					arrProductColumn["ICTnx"][1192] = "PresentingBank@floor";
					arrProductColumn["ICTnx"][1193] = "PresentingBank@post_box";
					arrProductColumn["ICTnx"][1194] = "PresentingBank@room";
					arrProductColumn["ICTnx"][1195] = "PresentingBank@post_code";
					arrProductColumn["ICTnx"][1196] = "PresentingBank@town_name";
					arrProductColumn["ICTnx"][1197] = "PresentingBank@town_location_name";
					arrProductColumn["ICTnx"][1198] = "PresentingBank@district_name";
					arrProductColumn["ICTnx"][1199] = "PresentingBank@country_sub_division";
					arrProductColumn["ICTnx"][1219] = "PresentingBank@country";
					
					arrProductColumn["ICTnx"][1200] = "CollectingBank@department";
					arrProductColumn["ICTnx"][1201] = "CollectingBank@sub_department";
					arrProductColumn["ICTnx"][1202] = "CollectingBank@street_name";
					arrProductColumn["ICTnx"][1203] = "CollectingBank@building_number";
					arrProductColumn["ICTnx"][1204] = "CollectingBank@building_name";
					arrProductColumn["ICTnx"][1205] = "CollectingBank@floor";
					arrProductColumn["ICTnx"][1206] = "CollectingBank@post_box";
					arrProductColumn["ICTnx"][1207] = "CollectingBank@room";
					arrProductColumn["ICTnx"][1208] = "CollectingBank@post_code";
					arrProductColumn["ICTnx"][1209] = "CollectingBank@town_name";
					arrProductColumn["ICTnx"][1210] = "CollectingBank@town_location_name";
					arrProductColumn["ICTnx"][1211] = "CollectingBank@district_name";
					arrProductColumn["ICTnx"][1212] = "CollectingBank@country_sub_division";
					arrProductColumn["ICTnx"][1220] = "CollectingBank@country";
						
			</xsl:if>
			
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["ICTnx"][1213] = "DraweeAddress_lei";
			
				arrProductColumn["ICTnx"][1214] = "DrawerAddress_lei";
							
				arrProductColumn["ICTnx"][1215] = "PresentingBank@lei_code";
				
				arrProductColumn["ICTnx"][1216] = "CollectingBank@lei_code";
				
			</xsl:if>
		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["ICTnx"][150] = "company_name";
			arrProductColumn["ICTnx"][151] = "BOInputter@last_name";
			arrProductColumn["ICTnx"][152] = "BOInputter@first_name";
			arrProductColumn["ICTnx"][153] = "bo_inp_dttm";
			arrProductColumn["ICTnx"][154] = "BOController@last_name";
			arrProductColumn["ICTnx"][155] = "BOController@first_name";
			arrProductColumn["ICTnx"][156] = "bo_ctl_dttm";
			arrProductColumn["ICTnx"][157] = "BOReleaser@last_name";
			arrProductColumn["ICTnx"][158] = "BOReleaser@first_name";
		</xsl:if>
		<xsl:if test="defaultresource:getResource('COURIER_TRACKING_FEATURE_ENABLED') = 'true'">
			arrProductColumn["ICTnx"][159] = "courier_partner";
			arrProductColumn["ICTnx"][160] = "courier_partner_waybill_no";
		</xsl:if>
	</xsl:template>
	
	<!--********************-->
	<!-- IC Master columns *-->
	<!--********************-->
	<xsl:template name="IC_Columns">
		<xsl:param name="isTemplate"/>
		<xsl:if test="$structredAddressEnabled = 'true'">
					arrProductColumn["IC"][118] = "DrawerAddress@department";
					arrProductColumn["IC"][119] = "DrawerAddress@sub_department";
					arrProductColumn["IC"][120] = "DrawerAddress@street_name";
					arrProductColumn["IC"][121] = "DrawerAddress@building_number";
					arrProductColumn["IC"][122] = "DrawerAddress@building_name";
					arrProductColumn["IC"][123] = "DrawerAddress@floor";
					arrProductColumn["IC"][124] = "DrawerAddress@post_box";
					arrProductColumn["IC"][125] = "DrawerAddress@room";
					arrProductColumn["IC"][126] = "DrawerAddress@post_code";
					arrProductColumn["IC"][127] = "DrawerAddress@town_name";
					arrProductColumn["IC"][128] = "DrawerAddress@town_location_name";
					arrProductColumn["IC"][129] = "DrawerAddress@district_name";
					arrProductColumn["IC"][130] = "DrawerAddress@country_sub_division";
					arrProductColumn["IC"][174] = "DrawerAddress@country";
					
					arrProductColumn["IC"][1131] = "DraweeAddress@department";
					arrProductColumn["IC"][1132] = "DraweeAddress@sub_department";
					arrProductColumn["IC"][1133] = "DraweeAddress@street_name";
					arrProductColumn["IC"][1134] = "DraweeAddress@building_number";
					arrProductColumn["IC"][1135] = "DraweeAddress@building_name";
					arrProductColumn["IC"][1136] = "DraweeAddress@floor";
					arrProductColumn["IC"][1137] = "DraweeAddress@post_box";
					arrProductColumn["IC"][1138] = "DraweeAddress@room";
					arrProductColumn["IC"][1139] = "DraweeAddress@post_code";
					arrProductColumn["IC"][1140] = "DraweeAddress@town_name";
					arrProductColumn["IC"][1141] = "DraweeAddress@town_location_name";
					arrProductColumn["IC"][1142] = "DraweeAddress@district_name";
					arrProductColumn["IC"][1143] = "DraweeAddress@country_sub_division";
					arrProductColumn["IC"][1175] = "DraweeAddress@country";
					
					arrProductColumn["IC"][1144] = "PresentingBank@department";
					arrProductColumn["IC"][1145] = "PresentingBank@sub_department";
					arrProductColumn["IC"][1146] = "PresentingBank@street_name";
					arrProductColumn["IC"][1147] = "PresentingBank@building_number";
					arrProductColumn["IC"][1148] = "PresentingBank@building_name";
					arrProductColumn["IC"][1149] = "PresentingBank@floor";
					arrProductColumn["IC"][1150] = "PresentingBank@post_box";
					arrProductColumn["IC"][1151] = "PresentingBank@room";
					arrProductColumn["IC"][1152] = "PresentingBank@post_code";
					arrProductColumn["IC"][1153] = "PresentingBank@town_name";
					arrProductColumn["IC"][1154] = "PresentingBank@town_location_name";
					arrProductColumn["IC"][1155] = "PresentingBank@district_name";
					arrProductColumn["IC"][1156] = "PresentingBank@country_sub_division";
					arrProductColumn["IC"][1176] = "PresentingBank@country";
					
					arrProductColumn["IC"][1157] = "CollectingBank@department";
					arrProductColumn["IC"][1158] = "CollectingBank@sub_department";
					arrProductColumn["IC"][1159] = "CollectingBank@street_name";
					arrProductColumn["IC"][1160] = "CollectingBank@building_number";
					arrProductColumn["IC"][1161] = "CollectingBank@building_name";
					arrProductColumn["IC"][1162] = "CollectingBank@floor";
					arrProductColumn["IC"][1163] = "CollectingBank@post_box";
					arrProductColumn["IC"][1164] = "CollectingBank@room";
					arrProductColumn["IC"][1165] = "CollectingBank@post_code";
					arrProductColumn["IC"][1166] = "CollectingBank@town_name";
					arrProductColumn["IC"][1167] = "CollectingBank@town_location_name";
					arrProductColumn["IC"][1168] = "CollectingBank@district_name";
					arrProductColumn["IC"][1169] = "CollectingBank@country_sub_division";
					arrProductColumn["IC"][1177] = "CollectingBank@country";
						
			</xsl:if>
			
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["IC"][1170] = "DraweeAddress_lei";
			
				arrProductColumn["IC"][1171] = "DrawerAddress_lei";
							
				arrProductColumn["IC"][1172] = "PresentingBank@lei_code";
				
				arrProductColumn["IC"][1173] = "CollectingBank@lei_code";
				
			</xsl:if>
		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["IC"][115] = "company_name";
		</xsl:if>
		<xsl:if test="defaultresource:getResource('COURIER_TRACKING_FEATURE_ENABLED') = 'true'">
			arrProductColumn["IC"][116] = "courier_partner";
			arrProductColumn["IC"][117] = "courier_partner_waybill_no";
		</xsl:if>
	</xsl:template>

	<!--*************************-->
	<!-- IR Transaction columns *-->
	<!--*************************-->
	<xsl:template name="IRTnx_Columns">
		<xsl:param name="isTemplate"/>
		<xsl:if test="$structredAddressEnabled = 'true'">	
					arrProductColumn["IRTnx"][159] = "BeneficiaryAddress@department";
					arrProductColumn["IRTnx"][160] = "BeneficiaryAddress@sub_department";
					arrProductColumn["IRTnx"][161] = "BeneficiaryAddress@street_name";
					arrProductColumn["IRTnx"][162] = "BeneficiaryAddress@building_number";
					arrProductColumn["IRTnx"][163] = "BeneficiaryAddress@building_name";
					arrProductColumn["IRTnx"][164] = "BeneficiaryAddress@floor";
					arrProductColumn["IRTnx"][165] = "BeneficiaryAddress@post_box";
					arrProductColumn["IRTnx"][166] = "BeneficiaryAddress@room";
					arrProductColumn["IRTnx"][167] = "BeneficiaryAddress@post_code";
					arrProductColumn["IRTnx"][168] = "BeneficiaryAddress@town_name";
					arrProductColumn["IRTnx"][169] = "BeneficiaryAddress@town_location_name";
					arrProductColumn["IRTnx"][170] = "BeneficiaryAddress@district_name";
					arrProductColumn["IRTnx"][171] = "BeneficiaryAddress@country_sub_division";
					arrProductColumn["IRTnx"][201] = "BeneficiaryAddress@country";
			
					arrProductColumn["IRTnx"][1172] = "IssuingBank@department";
					arrProductColumn["IRTnx"][1173] = "IssuingBank@sub_department";
					arrProductColumn["IRTnx"][1174] = "IssuingBank@street_name";
					arrProductColumn["IRTnx"][1175] = "IssuingBank@building_number";
					arrProductColumn["IRTnx"][1176] = "IssuingBank@building_name";
					arrProductColumn["IRTnx"][1177] = "IssuingBank@floor";
					arrProductColumn["IRTnx"][1178] = "IssuingBank@post_box";
					arrProductColumn["IRTnx"][1179] = "IssuingBank@room";
					arrProductColumn["IRTnx"][1180] = "IssuingBank@post_code";
					arrProductColumn["IRTnx"][1181] = "IssuingBank@town_name";
					arrProductColumn["IRTnx"][1182] = "IssuingBank@town_location_name";
					arrProductColumn["IRTnx"][1183] = "IssuingBank@district_name";
					arrProductColumn["IRTnx"][1184] = "IssuingBank@country_sub_division";
					arrProductColumn["IRTnx"][1202] = "IssuingBank@country";
					
					arrProductColumn["IRTnx"][1185] = "RemittingBank@department";
					arrProductColumn["IRTnx"][1186] = "RemittingBank@sub_department";
					arrProductColumn["IRTnx"][1187] = "RemittingBank@street_name";
					arrProductColumn["IRTnx"][1188] = "RemittingBank@building_number";
					arrProductColumn["IRTnx"][1189] = "RemittingBank@building_name";
					arrProductColumn["IRTnx"][1190] = "RemittingBank@floor";
					arrProductColumn["IRTnx"][1191] = "RemittingBank@post_box";
					arrProductColumn["IRTnx"][1192] = "RemittingBank@room";
					arrProductColumn["IRTnx"][1193] = "RemittingBank@post_code";
					arrProductColumn["IRTnx"][1194] = "RemittingBank@town_name";
					arrProductColumn["IRTnx"][1195] = "RemittingBank@town_location_name";
					arrProductColumn["IRTnx"][1196] = "RemittingBank@district_name";
					arrProductColumn["IRTnx"][1197] = "RemittingBank@country_sub_division";
					arrProductColumn["IRTnx"][1203] = "RemittingBank@country";
					
			</xsl:if>
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				
				arrProductColumn["IRTnx"][1198] = "beneficiary_lei";
				
				arrProductColumn["IRTnx"][1199] = "IssuingBank@lei_code";
				
				arrProductColumn["IRTnx"][1200] = "RemittingBank@lei_code";

			</xsl:if>
		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
     <!--  arrProductColumn["IRTnx"][17] = "tnx_stat_code"; -->
			arrProductColumn["IRTnx"][150] = "company_name";
			arrProductColumn["IRTnx"][151] = "BOInputter@last_name";
			arrProductColumn["IRTnx"][152] = "BOInputter@first_name";
			arrProductColumn["IRTnx"][153] = "bo_inp_dttm";
			arrProductColumn["IRTnx"][154] = "BOController@last_name";
			arrProductColumn["IRTnx"][155] = "BOController@first_name";
			arrProductColumn["IRTnx"][156] = "bo_ctl_dttm";
			arrProductColumn["IRTnx"][157] = "BOReleaser@last_name";
			arrProductColumn["IRTnx"][158] = "BOReleaser@first_name";
		</xsl:if>

	</xsl:template>
	
	<!--********************-->
	<!-- IR Master columns *-->
	<!--********************-->
	<xsl:template name="IR_Columns">
		<xsl:param name="isTemplate"/>
			<xsl:if test="$structredAddressEnabled = 'true'">	
					arrProductColumn["IR"][116] = "BeneficiaryAddress@department";
					arrProductColumn["IR"][117] = "BeneficiaryAddress@sub_department";
					arrProductColumn["IR"][118] = "BeneficiaryAddress@street_name";
					arrProductColumn["IR"][119] = "BeneficiaryAddress@building_number";
					arrProductColumn["IR"][120] = "BeneficiaryAddress@building_name";
					arrProductColumn["IR"][121] = "BeneficiaryAddress@floor";
					arrProductColumn["IR"][122] = "BeneficiaryAddress@post_box";
					arrProductColumn["IR"][123] = "BeneficiaryAddress@room";
					arrProductColumn["IR"][124] = "BeneficiaryAddress@post_code";
					arrProductColumn["IR"][125] = "BeneficiaryAddress@town_name";
					arrProductColumn["IR"][126] = "BeneficiaryAddress@town_location_name";
					arrProductColumn["IR"][127] = "BeneficiaryAddress@district_name";
					arrProductColumn["IR"][128] = "BeneficiaryAddress@country_sub_division";
					arrProductColumn["IR"][158] = "BeneficiaryAddress@country";
			
					arrProductColumn["IR"][1129] = "IssuingBank@department";
					arrProductColumn["IR"][1130] = "IssuingBank@sub_department";
					arrProductColumn["IR"][1131] = "IssuingBank@street_name";
					arrProductColumn["IR"][1132] = "IssuingBank@building_number";
					arrProductColumn["IR"][1133] = "IssuingBank@building_name";
					arrProductColumn["IR"][1134] = "IssuingBank@floor";
					arrProductColumn["IR"][1135] = "IssuingBank@post_box";
					arrProductColumn["IR"][1136] = "IssuingBank@room";
					arrProductColumn["IR"][1137] = "IssuingBank@post_code";
					arrProductColumn["IR"][1138] = "IssuingBank@town_name";
					arrProductColumn["IR"][1139] = "IssuingBank@town_location_name";
					arrProductColumn["IR"][1140] = "IssuingBank@district_name";
					arrProductColumn["IR"][1141] = "IssuingBank@country_sub_division";
					arrProductColumn["IR"][1159] = "IssuingBank@country";
					
					arrProductColumn["IR"][1142] = "RemittingBank@department";
					arrProductColumn["IR"][1143] = "RemittingBank@sub_department";
					arrProductColumn["IR"][1144] = "RemittingBank@street_name";
					arrProductColumn["IR"][1145] = "RemittingBank@building_number";
					arrProductColumn["IR"][1146] = "RemittingBank@building_name";
					arrProductColumn["IR"][1147] = "RemittingBank@floor";
					arrProductColumn["IR"][1148] = "RemittingBank@post_box";
					arrProductColumn["IR"][1149] = "RemittingBank@room";
					arrProductColumn["IR"][1150] = "RemittingBank@post_code";
					arrProductColumn["IR"][1151] = "RemittingBank@town_name";
					arrProductColumn["IR"][1152] = "RemittingBank@town_location_name";
					arrProductColumn["IR"][1153] = "RemittingBank@district_name";
					arrProductColumn["IR"][1154] = "RemittingBank@country_sub_division";
					arrProductColumn["IR"][1160] = "RemittingBank@country";
					
			</xsl:if>
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				
				arrProductColumn["IR"][1155] = "beneficiary_lei";
				
				arrProductColumn["IR"][1156] = "IssuingBank@lei_code";
				
				arrProductColumn["IR"][1157] = "RemittingBank@lei_code";

			</xsl:if>
		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["IR"][115] = "company_name";
		</xsl:if>
	</xsl:template>

	<!--*************************-->
	<!-- SI Transaction columns *-->
	<!--*************************-->
	<xsl:template name="SITnx_Columns">
		<xsl:param name="isTemplate"/>
			<xsl:if test="$structredAddressEnabled = 'true'">
					arrProductColumn["SITnx"][331] = "ApplicantAddress@department";
					arrProductColumn["SITnx"][332] = "ApplicantAddress@sub_department";
					arrProductColumn["SITnx"][333] = "ApplicantAddress@street_name";
					arrProductColumn["SITnx"][334] = "ApplicantAddress@building_number";
					arrProductColumn["SITnx"][335] = "ApplicantAddress@building_name";
					arrProductColumn["SITnx"][336] = "ApplicantAddress@floor";
					arrProductColumn["SITnx"][337] = "ApplicantAddress@post_box";
					arrProductColumn["SITnx"][338] = "ApplicantAddress@room";
					arrProductColumn["SITnx"][339] = "ApplicantAddress@post_code";
					arrProductColumn["SITnx"][340] = "ApplicantAddress@town_name";
					arrProductColumn["SITnx"][341] = "ApplicantAddress@town_location_name";
					arrProductColumn["SITnx"][342] = "ApplicantAddress@district_name";
					arrProductColumn["SITnx"][343] = "ApplicantAddress@country_sub_division";
					
					arrProductColumn["SITnx"][1344] = "AltApplicantAddress@department";
					arrProductColumn["SITnx"][1345] = "AltApplicantAddress@sub_department";
					arrProductColumn["SITnx"][1346] = "AltApplicantAddress@street_name";
					arrProductColumn["SITnx"][1347] = "AltApplicantAddress@building_number";
					arrProductColumn["SITnx"][1348] = "AltApplicantAddress@building_name";
					arrProductColumn["SITnx"][1349] = "AltApplicantAddress@floor";
					arrProductColumn["SITnx"][1350] = "AltApplicantAddress@post_box";
					arrProductColumn["SITnx"][1351] = "AltApplicantAddress@room";
					arrProductColumn["SITnx"][1352] = "AltApplicantAddress@post_code";
					arrProductColumn["SITnx"][1353] = "AltApplicantAddress@town_name";
					arrProductColumn["SITnx"][1354] = "AltApplicantAddress@town_location_name";
					arrProductColumn["SITnx"][1355] = "AltApplicantAddress@district_name";
					arrProductColumn["SITnx"][1356] = "AltApplicantAddress@country_sub_division";
					arrProductColumn["SITnx"][1430] = "AltApplicantAddress@country";
					
					arrProductColumn["SITnx"][1357] = "BeneficiaryAddress@department";
					arrProductColumn["SITnx"][1358] = "BeneficiaryAddress@sub_department";
					arrProductColumn["SITnx"][1359] = "BeneficiaryAddress@street_name";
					arrProductColumn["SITnx"][1360] = "BeneficiaryAddress@building_number";
					arrProductColumn["SITnx"][1361] = "BeneficiaryAddress@building_name";
					arrProductColumn["SITnx"][1362] = "BeneficiaryAddress@floor";
					arrProductColumn["SITnx"][1363] = "BeneficiaryAddress@post_box";
					arrProductColumn["SITnx"][1364] = "BeneficiaryAddress@room";
					arrProductColumn["SITnx"][1365] = "BeneficiaryAddress@post_code";
					arrProductColumn["SITnx"][1366] = "BeneficiaryAddress@town_name";
					arrProductColumn["SITnx"][1367] = "BeneficiaryAddress@town_location_name";
					arrProductColumn["SITnx"][1368] = "BeneficiaryAddress@district_name";
					arrProductColumn["SITnx"][1369] = "BeneficiaryAddress@country_sub_division";
				
					arrProductColumn["SITnx"][1370] = "IssuingBank@department";
					arrProductColumn["SITnx"][1371] = "IssuingBank@sub_department";
					arrProductColumn["SITnx"][1372] = "IssuingBank@street_name";
					arrProductColumn["SITnx"][1373] = "IssuingBank@building_number";
					arrProductColumn["SITnx"][1374] = "IssuingBank@building_name";
					arrProductColumn["SITnx"][1375] = "IssuingBank@floor";
					arrProductColumn["SITnx"][1376] = "IssuingBank@post_box";
					arrProductColumn["SITnx"][1377] = "IssuingBank@room";
					arrProductColumn["SITnx"][1378] = "IssuingBank@post_code";
					arrProductColumn["SITnx"][1379] = "IssuingBank@town_name";
					arrProductColumn["SITnx"][1380] = "IssuingBank@town_location_name";
					arrProductColumn["SITnx"][1381] = "IssuingBank@district_name";
					arrProductColumn["SITnx"][1382] = "IssuingBank@country_sub_division";
					arrProductColumn["SITnx"][1432] = "IssuingBank@country";
				
					arrProductColumn["SITnx"][1383] = "AdvisingBank@department";
					arrProductColumn["SITnx"][1384] = "AdvisingBank@sub_department";
					arrProductColumn["SITnx"][1385] = "AdvisingBank@street_name";
					arrProductColumn["SITnx"][1386] = "AdvisingBank@building_number";
					arrProductColumn["SITnx"][1387] = "AdvisingBank@building_name";
					arrProductColumn["SITnx"][1388] = "AdvisingBank@floor";
					arrProductColumn["SITnx"][1389] = "AdvisingBank@post_box";
					arrProductColumn["SITnx"][1390] = "AdvisingBank@room";
					arrProductColumn["SITnx"][1391] = "AdvisingBank@post_code";
					arrProductColumn["SITnx"][1392] = "AdvisingBank@town_name";
					arrProductColumn["SITnx"][1393] = "AdvisingBank@town_location_name";
					arrProductColumn["SITnx"][1394] = "AdvisingBank@district_name";
					arrProductColumn["SITnx"][1395] = "AdvisingBank@country_sub_division";
					arrProductColumn["SITnx"][1433] = "AdvisingBank@country";
					
					arrProductColumn["SITnx"][1396] = "AdviseThruBank@department";
					arrProductColumn["SITnx"][1397] = "AdviseThruBank@sub_department";
					arrProductColumn["SITnx"][1398] = "AdviseThruBank@street_name";
					arrProductColumn["SITnx"][1399] = "AdviseThruBank@building_number";
					arrProductColumn["SITnx"][1400] = "AdviseThruBank@building_name";
					arrProductColumn["SITnx"][1401] = "AdviseThruBank@floor";
					arrProductColumn["SITnx"][1402] = "AdviseThruBank@post_box";
					arrProductColumn["SITnx"][1403] = "AdviseThruBank@room";
					arrProductColumn["SITnx"][1404] = "AdviseThruBank@post_code";
					arrProductColumn["SITnx"][1405] = "AdviseThruBank@town_name";
					arrProductColumn["SITnx"][1406] = "AdviseThruBank@town_location_name";
					arrProductColumn["SITnx"][1407] = "AdviseThruBank@district_name";
					arrProductColumn["SITnx"][1408] = "AdviseThruBank@country_sub_division";
					arrProductColumn["SITnx"][1434] = "AdviseThruBank@country";
				
					arrProductColumn["SITnx"][1409] = "CreditAvailableWithBank@department";
					arrProductColumn["SITnx"][1410] = "CreditAvailableWithBank@sub_department";
					arrProductColumn["SITnx"][1411] = "CreditAvailableWithBank@street_name";
					arrProductColumn["SITnx"][1412] = "CreditAvailableWithBank@building_number";
					arrProductColumn["SITnx"][1413] = "CreditAvailableWithBank@building_name";
					arrProductColumn["SITnx"][1414] = "CreditAvailableWithBank@floor";
					arrProductColumn["SITnx"][1415] = "CreditAvailableWithBank@post_box";
					arrProductColumn["SITnx"][1416] = "CreditAvailableWithBank@room";
					arrProductColumn["SITnx"][1417] = "CreditAvailableWithBank@post_code";
					arrProductColumn["SITnx"][1418] = "CreditAvailableWithBank@town_name";
					arrProductColumn["SITnx"][1419] = "CreditAvailableWithBank@town_location_name";
					arrProductColumn["SITnx"][1420] = "CreditAvailableWithBank@district_name";
					arrProductColumn["SITnx"][1421] = "CreditAvailableWithBank@country_sub_division";
					arrProductColumn["SITnx"][1435] = "CreditAvailableWithBank@country";
					
			</xsl:if>
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["SITnx"][1422] = "applicant_lei";
				
				arrProductColumn["SITnx"][1423] = "alt_applicant_lei";
			
				arrProductColumn["SITnx"][1424] = "beneficiary_lei";
				
				arrProductColumn["SITnx"][1425] = "IssuingBank@lei_code";
				
				arrProductColumn["SITnx"][1426] = "AdvisingBank@lei_code";
			
				arrProductColumn["SITnx"][1427] = "AdviseThruBank@lei_code";
								
				arrProductColumn["SITnx"][1428] = "CreditAvailableWithBank@lei_code";
			</xsl:if>


		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["SITnx"][150] = "company_name";
			arrProductColumn["SITnx"][151] = "BOInputter@last_name";
			arrProductColumn["SITnx"][152] = "BOInputter@first_name";
			arrProductColumn["SITnx"][153] = "bo_inp_dttm";
			arrProductColumn["SITnx"][154] = "BOController@last_name";
			arrProductColumn["SITnx"][155] = "BOController@first_name";
			arrProductColumn["SITnx"][156] = "bo_ctl_dttm";
			arrProductColumn["SITnx"][157] = "BOReleaser@last_name";
			arrProductColumn["SITnx"][158] = "BOReleaser@first_name";
			arrProductColumn["SITnx"][226] = "Narrative@splPaymentReceiving";
		</xsl:if>

		<!-- <xsl:if test="securityCheck:hasCompanyPermission($rundata,'lc_display_po') or $isTemplate='true'">
			arrProductColumn["SITnx"][203] = "ObjectDataString@po_ref_id";
		</xsl:if> -->
		<xsl:if test="securityCheck:hasCompanyPermission($rundata,'si_display_po_reference') and defaultresource:getResource('PURCHASE_ORDER_REFERENCE_ENABLED') = 'true'">
		arrProductColumn["SITnx"][176]= "ObjectDataString@purchase_order";
		</xsl:if>
		<xsl:if test="$swift2018Enabled">
			arrProductColumn["SITnx"][206] = "period_presentation_days";
			arrProductColumn["SITnx"][207] = "req_conf_party_flag";
			arrProductColumn["SITnx"][208] = "RequestedConfirmationParty@name";
			arrProductColumn["SITnx"][209] = "RequestedConfirmationParty@address_line_1";
			arrProductColumn["SITnx"][210] = "RequestedConfirmationParty@address_line_2";
			arrProductColumn["SITnx"][211] = "RequestedConfirmationParty@dom"; 
			arrProductColumn["SITnx"][212] = "RequestedConfirmationParty@iso_code";
			arrProductColumn["SITnx"][213] = "amd_chrg_brn_by_code";
			arrProductColumn["SITnx"][214] = "Narrative@amendCharges";
			arrProductColumn["SITnx"][215] = "Narrative@legacyPartialShipment";
			arrProductColumn["SITnx"][216] = "Narrative@legacyTranShipment";
			arrProductColumn["SITnx"][217] = "Narrative@legacyPeriodOfPresentation";
			arrProductColumn["SITnx"][218] = "Narrative@legacyMaxCreditAmount";
			arrProductColumn["SITnx"][219] = "related_ref_id";
		</xsl:if>
		<!-- Swift 2020 SI Columns -->
		<xsl:choose>	
			<xsl:when test="$swift2019Enabled">
				arrProductColumn["SITnx"][220] = "Narrative@transferDetails";
				arrProductColumn["SITnx"][221] = "Narrative@deliveryTo";
				arrProductColumn["SITnx"][194] = "lc_govern_country";
				arrProductColumn["SITnx"][195] = "lc_govern_text";
				arrProductColumn["SITnx"][196] = "lc_exp_date_type_code";
				arrProductColumn["SITnx"][197] = "delv_org";
				arrProductColumn["SITnx"][198] = "delv_org_text";
				arrProductColumn["SITnx"][199] = "delivery_to";
				arrProductColumn["SITnx"][200] = "exp_event";
				arrProductColumn["SITnx"][124] = "Narrative@goodsDesc";
				arrProductColumn["SITnx"][125] = "Narrative@docsRequired";
				arrProductColumn["SITnx"][126] = "Narrative@additionalInstructions";
		</xsl:when>
		</xsl:choose>
			arrProductColumn["SITnx"][312] = "applicable_rules_text";
			arrProductColumn["SITnx"][313] = "Narrative@additionalAmount";
			arrProductColumn["SITnx"][314] = "applicant_address_line_4";
			arrProductColumn["SITnx"][315] = "AdvisingBank@iso_code";
			arrProductColumn["SITnx"][316] = "AdvisingBank@address_line_4";
			arrProductColumn["SITnx"][317] = "AdviseThruBank@iso_code";
			arrProductColumn["SITnx"][318] = "AdviseThruBank@address_line_4";
			arrProductColumn["SITnx"][319] = "CreditAvailableWithBank@address_line_4";
			arrProductColumn["SITnx"][320] = "CreditAvailableWithBank@type";
			arrProductColumn["SITnx"][321] = "Narrative@freeFormatText";
			arrProductColumn["SITnx"][322] = "Narrative@amdDetails";
			arrProductColumn["SITnx"][323] = "tenor_type";
			arrProductColumn["SITnx"][324] = "beneficiary_address_line_4";
			arrProductColumn["SITnx"][325] = "alt_applicant_address_line_4";
			arrProductColumn["SITnx"][326] = "alt_applicant_dom";
		<xsl:if test="not($swift2018Enabled)">
			arrProductColumn["SITnx"][124] = "Narrative@goodsDesc";
			arrProductColumn["SITnx"][125] = "Narrative@docsRequired";
			arrProductColumn["SITnx"][126] = "Narrative@additionalInstructions";
			arrProductColumn["SITnx"][53] = "max_cr_desc_code";
		</xsl:if>
		<xsl:if test="defaultresource:getResource('SHIPMENT_PERIOD_STANDARD') = 'false'">
			arrProductColumn["SITnx"][223] = "ship_name";
			arrProductColumn["SITnx"][224] = "ship_period";
			arrProductColumn["SITnx"][225] = "earliest_ship_date";
		</xsl:if>
		<xsl:if test="security:isBank($rundata) and defaultresource:getResource('COURIER_TRACKING_FEATURE_ENABLED') = 'true'">
			arrProductColumn["SITnx"][227] = "courier_partner";
			arrProductColumn["SITnx"][228] = "courier_partner_waybill_no";
		</xsl:if>
	<xsl:if test="$swift2023Enabled">
		arrProductColumn["SITnx"][309] = "lc_govern_country_subdiv";
		</xsl:if>
	</xsl:template>
	
	
	<!--********************-->
	<!-- SI Master columns *-->
	<!--********************-->
	<xsl:template name="SI_Columns">
		<xsl:param name="isTemplate"/>

			<xsl:if test="$structredAddressEnabled = 'true'">
					arrProductColumn["SI"][331] = "ApplicantAddress@department";
					arrProductColumn["SI"][332] = "ApplicantAddress@sub_department";
					arrProductColumn["SI"][333] = "ApplicantAddress@street_name";
					arrProductColumn["SI"][334] = "ApplicantAddress@building_number";
					arrProductColumn["SI"][335] = "ApplicantAddress@building_name";
					arrProductColumn["SI"][336] = "ApplicantAddress@floor";
					arrProductColumn["SI"][337] = "ApplicantAddress@post_box";
					arrProductColumn["SI"][338] = "ApplicantAddress@room";
					arrProductColumn["SI"][339] = "ApplicantAddress@post_code";
					arrProductColumn["SI"][340] = "ApplicantAddress@town_name";
					arrProductColumn["SI"][341] = "ApplicantAddress@town_location_name";
					arrProductColumn["SI"][342] = "ApplicantAddress@district_name";
					arrProductColumn["SI"][343] = "ApplicantAddress@country_sub_division";
					arrProductColumn["SI"][436] = "ApplicantAddress@country";
					
					arrProductColumn["SI"][357] = "BeneficiaryAddress@department";
					arrProductColumn["SI"][358] = "BeneficiaryAddress@sub_department";
					arrProductColumn["SI"][359] = "BeneficiaryAddress@street_name";
					arrProductColumn["SI"][360] = "BeneficiaryAddress@building_number";
					arrProductColumn["SI"][361] = "BeneficiaryAddress@building_name";
					arrProductColumn["SI"][362] = "BeneficiaryAddress@floor";
					arrProductColumn["SI"][363] = "BeneficiaryAddress@post_box";
					arrProductColumn["SI"][364] = "BeneficiaryAddress@room";
					arrProductColumn["SI"][365] = "BeneficiaryAddress@post_code";
					arrProductColumn["SI"][366] = "BeneficiaryAddress@town_name";
					arrProductColumn["SI"][367] = "BeneficiaryAddress@town_location_name";
					arrProductColumn["SI"][368] = "BeneficiaryAddress@district_name";
					arrProductColumn["SI"][369] = "BeneficiaryAddress@country_sub_division";
					arrProductColumn["SI"][437] = "BeneficiaryAddress@country";
				
					arrProductColumn["SI"][1370] = "IssuingBank@department";
					arrProductColumn["SI"][1371] = "IssuingBank@sub_department";
					arrProductColumn["SI"][1372] = "IssuingBank@street_name";
					arrProductColumn["SI"][1373] = "IssuingBank@building_number";
					arrProductColumn["SI"][1374] = "IssuingBank@building_name";
					arrProductColumn["SI"][1375] = "IssuingBank@floor";
					arrProductColumn["SI"][1376] = "IssuingBank@post_box";
					arrProductColumn["SI"][1377] = "IssuingBank@room";
					arrProductColumn["SI"][1378] = "IssuingBank@post_code";
					arrProductColumn["SI"][1379] = "IssuingBank@town_name";
					arrProductColumn["SI"][1380] = "IssuingBank@town_location_name";
					arrProductColumn["SI"][1381] = "IssuingBank@district_name";
					arrProductColumn["SI"][1382] = "IssuingBank@country_sub_division";
					arrProductColumn["SI"][1432] = "IssuingBank@country";
				
					arrProductColumn["SI"][1383] = "AdvisingBank@department";
					arrProductColumn["SI"][1384] = "AdvisingBank@sub_department";
					arrProductColumn["SI"][1385] = "AdvisingBank@street_name";
					arrProductColumn["SI"][1386] = "AdvisingBank@building_number";
					arrProductColumn["SI"][1387] = "AdvisingBank@building_name";
					arrProductColumn["SI"][1388] = "AdvisingBank@floor";
					arrProductColumn["SI"][1389] = "AdvisingBank@post_box";
					arrProductColumn["SI"][1390] = "AdvisingBank@room";
					arrProductColumn["SI"][1391] = "AdvisingBank@post_code";
					arrProductColumn["SI"][1392] = "AdvisingBank@town_name";
					arrProductColumn["SI"][1393] = "AdvisingBank@town_location_name";
					arrProductColumn["SI"][1394] = "AdvisingBank@district_name";
					arrProductColumn["SI"][1395] = "AdvisingBank@country_sub_division";
					arrProductColumn["SI"][1433] = "AdvisingBank@country";
					
					arrProductColumn["SI"][1396] = "AdviseThruBank@department";
					arrProductColumn["SI"][1397] = "AdviseThruBank@sub_department";
					arrProductColumn["SI"][1398] = "AdviseThruBank@street_name";
					arrProductColumn["SI"][1399] = "AdviseThruBank@building_number";
					arrProductColumn["SI"][1400] = "AdviseThruBank@building_name";
					arrProductColumn["SI"][1401] = "AdviseThruBank@floor";
					arrProductColumn["SI"][1402] = "AdviseThruBank@post_box";
					arrProductColumn["SI"][1403] = "AdviseThruBank@room";
					arrProductColumn["SI"][1404] = "AdviseThruBank@post_code";
					arrProductColumn["SI"][1405] = "AdviseThruBank@town_name";
					arrProductColumn["SI"][1406] = "AdviseThruBank@town_location_name";
					arrProductColumn["SI"][1407] = "AdviseThruBank@district_name";
					arrProductColumn["SI"][1408] = "AdviseThruBank@country_sub_division";
					arrProductColumn["SI"][1434] = "AdviseThruBank@country";
				
					arrProductColumn["SI"][1409] = "CreditAvailableWithBank@department";
					arrProductColumn["SI"][1410] = "CreditAvailableWithBank@sub_department";
					arrProductColumn["SI"][1411] = "CreditAvailableWithBank@street_name";
					arrProductColumn["SI"][1412] = "CreditAvailableWithBank@building_number";
					arrProductColumn["SI"][1413] = "CreditAvailableWithBank@building_name";
					arrProductColumn["SI"][1414] = "CreditAvailableWithBank@floor";
					arrProductColumn["SI"][1415] = "CreditAvailableWithBank@post_box";
					arrProductColumn["SI"][1416] = "CreditAvailableWithBank@room";
					arrProductColumn["SI"][1417] = "CreditAvailableWithBank@post_code";
					arrProductColumn["SI"][1418] = "CreditAvailableWithBank@town_name";
					arrProductColumn["SI"][1419] = "CreditAvailableWithBank@town_location_name";
					arrProductColumn["SI"][1420] = "CreditAvailableWithBank@district_name";
					arrProductColumn["SI"][1421] = "CreditAvailableWithBank@country_sub_division";
					arrProductColumn["SI"][1435] = "CreditAvailableWithBank@country";
					
			</xsl:if>
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["SI"][422] = "applicant_lei";
			
				arrProductColumn["SI"][1424] = "beneficiary_lei";
				
				arrProductColumn["SI"][1425] = "IssuingBank@lei_code";
				
				arrProductColumn["SI"][1426] = "AdvisingBank@lei_code";
			
				arrProductColumn["SI"][1427] = "AdviseThruBank@lei_code";
								
				arrProductColumn["SI"][1428] = "CreditAvailableWithBank@lei_code";
			</xsl:if>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["SI"][201] = "company_name";
			arrProductColumn["SI"][226] = "Narrative@splPaymentReceiving";
		</xsl:if>

		<!--  <xsl:if test="securityCheck:hasCompanyPermission($rundata,'lc_display_po_reference') or $isTemplate='true'">
			arrProductColumn["SI"][202] = "ObjectDataString@po_ref_id";
		</xsl:if>  -->
		<xsl:if test="$swift2018Enabled">
			arrProductColumn["SI"][205] = "period_presentation_days";
			arrProductColumn["SI"][206] = "req_conf_party_flag";
			arrProductColumn["SI"][207] = "RequestedConfirmationParty@name";
			arrProductColumn["SI"][208] = "RequestedConfirmationParty@address_line_1";
			arrProductColumn["SI"][209] = "RequestedConfirmationParty@address_line_2";
			arrProductColumn["SI"][210] = "RequestedConfirmationParty@dom"; 
			arrProductColumn["SI"][211] = "RequestedConfirmationParty@iso_code";
			arrProductColumn["SI"][212] = "amd_chrg_brn_by_code";
			arrProductColumn["SI"][213] = "Narrative@amendCharges";
			arrProductColumn["SI"][214] = "Narrative@legacyPartialShipment";
			arrProductColumn["SI"][215] = "Narrative@legacyTranShipment";
			arrProductColumn["SI"][216] = "Narrative@legacyPeriodOfPresentation";
			arrProductColumn["SI"][217] = "Narrative@legacyMaxCreditAmount";
		</xsl:if>
		<!-- Swift 2020 SI Columns -->
		<xsl:choose>	
			<xsl:when test="$swift2019Enabled">
				arrProductColumn["SI"][218] = "Narrative@transferDetails";
				arrProductColumn["SI"][219] = "Narrative@deliveryTo";
				arrProductColumn["SI"][192] = "lc_govern_country";
				arrProductColumn["SI"][193] = "lc_govern_text";
				arrProductColumn["SI"][194] = "lc_exp_date_type_code";
				arrProductColumn["SI"][195] = "delv_org";
				arrProductColumn["SI"][196] = "delv_org_text";
				arrProductColumn["SI"][197] = "delivery_to";
				arrProductColumn["SI"][198] = "exp_event";
				arrProductColumn["SI"][114] = "Narrative@goodsDesc";
				arrProductColumn["SI"][115] = "Narrative@docsRequired";
				arrProductColumn["SI"][116] = "Narrative@additionalInstructions";
				
			</xsl:when>
		</xsl:choose>
			arrProductColumn["SI"][312]  = "applicable_rules_text";
			arrProductColumn["SI"][314]  = "AdvisingBank@iso_code";
			arrProductColumn["SI"][316]  = "AdviseThruBank@iso_code";
			arrProductColumn["SI"][318]  = "other_bank_address_line_4";
			arrProductColumn["SI"][319]  = "Narrative@additionalAmount";
			arrProductColumn["SI"][321]  = "CreditAvailableWithBank@type";
			arrProductColumn["SI"][322]  = "maturity_date";
			arrProductColumn["SI"][324]  = "tenor_type";
		<xsl:if test="not($swift2018Enabled)">
			arrProductColumn["SI"][114] = "Narrative@goodsDesc";
			arrProductColumn["SI"][115] = "Narrative@docsRequired";
			arrProductColumn["SI"][116] = "Narrative@additionalInstructions";
			arrProductColumn["SI"][53] = "max_cr_desc_code";
		</xsl:if>
		<xsl:if test="securityCheck:hasCompanyPermission($rundata,'si_display_po_reference') and defaultresource:getResource('PURCHASE_ORDER_REFERENCE_ENABLED') = 'true'">
		arrProductColumn["SI"][176]= "ObjectDataString@purchase_order";
		</xsl:if>
		<xsl:if test="defaultresource:getResource('SHIPMENT_PERIOD_STANDARD') = 'false'">
			arrProductColumn["SI"][223] = "ship_name";
			arrProductColumn["SI"][224] = "ship_period";
			arrProductColumn["SI"][225] = "earliest_ship_date";
		</xsl:if>
		<xsl:if test="$swift2023Enabled">
		arrProductColumn["SI"][309] = "lc_govern_country_subdiv";
		</xsl:if>
		<xsl:if test="($templateMaintenance!='true' and $structredAddressEnabled = 'true') or $structredAddressEnabled = 'false'">
		arrProductColumn["SI"][36] = "applicant_address_line_1";
		arrProductColumn["SI"][37] = "applicant_address_line_2";
		arrProductColumn["SI"][38] = "applicant_dom";
		arrProductColumn["SI"][39]  = "applicant_address_line_4";
		
		
		arrProductColumn["SI"][30] = "beneficiary_address_line_1";
		arrProductColumn["SI"][31] = "beneficiary_address_line_2";
		arrProductColumn["SI"][32] = "beneficiary_dom";
		arrProductColumn["SI"][33]  = "beneficiary_address_line_4";
		
		
		arrProductColumn["SI"][82] = "IssuingBank@address_line_1";
		arrProductColumn["SI"][83] = "IssuingBank@address_line_2";
		arrProductColumn["SI"][84] = "IssuingBank@dom";
		
		
		arrProductColumn["SI"][88] = "AdvisingBank@address_line_1";
		arrProductColumn["SI"][89] = "AdvisingBank@address_line_2";
		arrProductColumn["SI"][90] = "AdvisingBank@dom";
		arrProductColumn["SI"][315]  = "AdvisingBank@address_line_4";
		
		
		arrProductColumn["SI"][95] = "AdviseThruBank@address_line_1";
		arrProductColumn["SI"][96] = "AdviseThruBank@address_line_2";
		arrProductColumn["SI"][97] = "AdviseThruBank@dom";
		arrProductColumn["SI"][317]  = "AdviseThruBank@address_line_4";
		
		
		arrProductColumn["SI"][102] = "CreditAvailableWithBank@address_line_1";
		arrProductColumn["SI"][103] = "CreditAvailableWithBank@address_line_2";
		arrProductColumn["SI"][104] = "CreditAvailableWithBank@dom";
		arrProductColumn["SI"][320]  = "CreditAvailableWithBank@address_line_4";
		
		
		arrProductColumn["SI"][109] = "DraweeDetailsBank@address_line_1";
		arrProductColumn["SI"][110] = "DraweeDetailsBank@address_line_2";
		arrProductColumn["SI"][111] = "DraweeDetailsBank@dom";
		arrProductColumn["SI"][229] = "DraweeDetailsBank@address_line_4";
        </xsl:if>
	</xsl:template>


	<!--**********************-->
	<!-- SI Template columns *-->
	<!--**********************-->
	<xsl:template name="SITemplate_Columns">
		<xsl:param name="isTemplate"/>

			<xsl:if test="$structredAddressEnabled = 'true'">
					arrProductColumn["SITemplate"][331] = "ApplicantAddress@department";
					arrProductColumn["SITemplate"][332] = "ApplicantAddress@sub_department";
					arrProductColumn["SITemplate"][333] = "ApplicantAddress@street_name";
					arrProductColumn["SITemplate"][334] = "ApplicantAddress@building_number";
					arrProductColumn["SITemplate"][335] = "ApplicantAddress@building_name";
					arrProductColumn["SITemplate"][336] = "ApplicantAddress@floor";
					arrProductColumn["SITemplate"][337] = "ApplicantAddress@post_box";
					arrProductColumn["SITemplate"][338] = "ApplicantAddress@room";
					arrProductColumn["SITemplate"][339] = "ApplicantAddress@post_code";
					arrProductColumn["SITemplate"][340] = "ApplicantAddress@town_name";
					arrProductColumn["SITemplate"][341] = "ApplicantAddress@town_location_name";
					arrProductColumn["SITemplate"][342] = "ApplicantAddress@district_name";
					arrProductColumn["SITemplate"][343] = "ApplicantAddress@country_sub_division";
					arrProductColumn["SITemplate"][436] = "ApplicantAddress@country";
					
					arrProductColumn["SITemplate"][1344] = "AltApplicantAddress@department";
					arrProductColumn["SITemplate"][1345] = "AltApplicantAddress@sub_department";
					arrProductColumn["SITemplate"][1346] = "AltApplicantAddress@street_name";
					arrProductColumn["SITemplate"][1347] = "AltApplicantAddress@building_number";
					arrProductColumn["SITemplate"][1348] = "AltApplicantAddress@building_name";
					arrProductColumn["SITemplate"][1349] = "AltApplicantAddress@floor";
					arrProductColumn["SITemplate"][1350] = "AltApplicantAddress@post_box";
					arrProductColumn["SITemplate"][1351] = "AltApplicantAddress@room";
					arrProductColumn["SITemplate"][1352] = "AltApplicantAddress@post_code";
					arrProductColumn["SITemplate"][1353] = "AltApplicantAddress@town_name";
					arrProductColumn["SITemplate"][1354] = "AltApplicantAddress@town_location_name";
					arrProductColumn["SITemplate"][1355] = "AltApplicantAddress@district_name";
					arrProductColumn["SITemplate"][1356] = "AltApplicantAddress@country_sub_division";
					arrProductColumn["SITemplate"][1430] = "AltApplicantAddress@country";
					
					arrProductColumn["SITemplate"][1357] = "BeneficiaryAddress@department";
					arrProductColumn["SITemplate"][1358] = "BeneficiaryAddress@sub_department";
					arrProductColumn["SITemplate"][1359] = "BeneficiaryAddress@street_name";
					arrProductColumn["SITemplate"][1360] = "BeneficiaryAddress@building_number";
					arrProductColumn["SITemplate"][1361] = "BeneficiaryAddress@building_name";
					arrProductColumn["SITemplate"][1362] = "BeneficiaryAddress@floor";
					arrProductColumn["SITemplate"][1363] = "BeneficiaryAddress@post_box";
					arrProductColumn["SITemplate"][1364] = "BeneficiaryAddress@room";
					arrProductColumn["SITemplate"][1365] = "BeneficiaryAddress@post_code";
					arrProductColumn["SITemplate"][1366] = "BeneficiaryAddress@town_name";
					arrProductColumn["SITemplate"][1367] = "BeneficiaryAddress@town_location_name";
					arrProductColumn["SITemplate"][1368] = "BeneficiaryAddress@district_name";
					arrProductColumn["SITemplate"][1369] = "BeneficiaryAddress@country_sub_division";
					arrProductColumn["SITemplate"][1437] = "BeneficiaryAddress@country";
				
					arrProductColumn["SITemplate"][1370] = "IssuingBank@department";
					arrProductColumn["SITemplate"][1371] = "IssuingBank@sub_department";
					arrProductColumn["SITemplate"][1372] = "IssuingBank@street_name";
					arrProductColumn["SITemplate"][1373] = "IssuingBank@building_number";
					arrProductColumn["SITemplate"][1374] = "IssuingBank@building_name";
					arrProductColumn["SITemplate"][1375] = "IssuingBank@floor";
					arrProductColumn["SITemplate"][1376] = "IssuingBank@post_box";
					arrProductColumn["SITemplate"][1377] = "IssuingBank@room";
					arrProductColumn["SITemplate"][1378] = "IssuingBank@post_code";
					arrProductColumn["SITemplate"][1379] = "IssuingBank@town_name";
					arrProductColumn["SITemplate"][1380] = "IssuingBank@town_location_name";
					arrProductColumn["SITemplate"][1381] = "IssuingBank@district_name";
					arrProductColumn["SITemplate"][1382] = "IssuingBank@country_sub_division";
					arrProductColumn["SITemplate"][1431] = "IssuingBank@country";
				
					arrProductColumn["SITemplate"][1383] = "AdvisingBank@department";
					arrProductColumn["SITemplate"][1384] = "AdvisingBank@sub_department";
					arrProductColumn["SITemplate"][1385] = "AdvisingBank@street_name";
					arrProductColumn["SITemplate"][1386] = "AdvisingBank@building_number";
					arrProductColumn["SITemplate"][1387] = "AdvisingBank@building_name";
					arrProductColumn["SITemplate"][1388] = "AdvisingBank@floor";
					arrProductColumn["SITemplate"][1389] = "AdvisingBank@post_box";
					arrProductColumn["SITemplate"][1390] = "AdvisingBank@room";
					arrProductColumn["SITemplate"][1391] = "AdvisingBank@post_code";
					arrProductColumn["SITemplate"][1392] = "AdvisingBank@town_name";
					arrProductColumn["SITemplate"][1393] = "AdvisingBank@town_location_name";
					arrProductColumn["SITemplate"][1394] = "AdvisingBank@district_name";
					arrProductColumn["SITemplate"][1395] = "AdvisingBank@country_sub_division";
					arrProductColumn["SITemplate"][1432] = "AdvisingBank@country";
					
					arrProductColumn["SITemplate"][1396] = "AdviseThruBank@department";
					arrProductColumn["SITemplate"][1397] = "AdviseThruBank@sub_department";
					arrProductColumn["SITemplate"][1398] = "AdviseThruBank@street_name";
					arrProductColumn["SITemplate"][1399] = "AdviseThruBank@building_number";
					arrProductColumn["SITemplate"][1400] = "AdviseThruBank@building_name";
					arrProductColumn["SITemplate"][1401] = "AdviseThruBank@floor";
					arrProductColumn["SITemplate"][1402] = "AdviseThruBank@post_box";
					arrProductColumn["SITemplate"][1403] = "AdviseThruBank@room";
					arrProductColumn["SITemplate"][1404] = "AdviseThruBank@post_code";
					arrProductColumn["SITemplate"][1405] = "AdviseThruBank@town_name";
					arrProductColumn["SITemplate"][1406] = "AdviseThruBank@town_location_name";
					arrProductColumn["SITemplate"][1407] = "AdviseThruBank@district_name";
					arrProductColumn["SITemplate"][1408] = "AdviseThruBank@country_sub_division";
					arrProductColumn["SITemplate"][1433] = "AdviseThruBank@country";
				
					arrProductColumn["SITemplate"][1409] = "CreditAvailableWithBank@department";
					arrProductColumn["SITemplate"][1410] = "CreditAvailableWithBank@sub_department";
					arrProductColumn["SITemplate"][1411] = "CreditAvailableWithBank@street_name";
					arrProductColumn["SITemplate"][1412] = "CreditAvailableWithBank@building_number";
					arrProductColumn["SITemplate"][1413] = "CreditAvailableWithBank@building_name";
					arrProductColumn["SITemplate"][1414] = "CreditAvailableWithBank@floor";
					arrProductColumn["SITemplate"][1415] = "CreditAvailableWithBank@post_box";
					arrProductColumn["SITemplate"][1416] = "CreditAvailableWithBank@room";
					arrProductColumn["SITemplate"][1417] = "CreditAvailableWithBank@post_code";
					arrProductColumn["SITemplate"][1418] = "CreditAvailableWithBank@town_name";
					arrProductColumn["SITemplate"][1419] = "CreditAvailableWithBank@town_location_name";
					arrProductColumn["SITemplate"][1420] = "CreditAvailableWithBank@district_name";
					arrProductColumn["SITemplate"][1421] = "CreditAvailableWithBank@country_sub_division";
					arrProductColumn["SITemplate"][1434] = "CreditAvailableWithBank@country";
					
			</xsl:if>
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["SITemplate"][1422] = "applicant_lei";
				
				arrProductColumn["SITemplate"][1423] = "alt_applicant_lei";
			
				arrProductColumn["SITemplate"][1424] = "beneficiary_lei";
				
				arrProductColumn["SITemplate"][1425] = "IssuingBank@lei_code";
				
				arrProductColumn["SITemplate"][1426] = "AdvisingBank@lei_code";
			
				arrProductColumn["SITemplate"][1427] = "AdviseThruBank@lei_code";
								
				arrProductColumn["SITemplate"][1428] = "CreditAvailableWithBank@lei_code";
			</xsl:if>


		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata)and $isTemplate!='true'">
			arrProductColumn["SITemplate"][113] = "company_name";
			arrProductColumn["SITemplate"][205] = "Narrative@splPaymentReceiving";
		</xsl:if>
<!-- 
		<xsl:if test="securityCheck:hasCompanyPermission($rundata,'lc_display_po') or $isTemplate='true'">
			arrProductColumn["SITemplate"][202] = "ObjectDataString@po_ref_id";
		</xsl:if> -->

		<xsl:if test="defaultresource:getResource('SHIPMENT_PERIOD_STANDARD') = 'false'">
			arrProductColumn["SITemplate"][203] = "ship_name";
			arrProductColumn["SITemplate"][204] = "ship_period";
		</xsl:if>
		<xsl:if test="$swift2023Enabled">
		arrProductColumn["SITemplate"][309] = "lc_govern_country_subdiv";
		</xsl:if>
	</xsl:template>


	<!--*************************-->
	<!-- SR Transaction columns *-->
	<!--*************************-->
	<xsl:template name="SRTnx_Columns">
		<xsl:param name="isTemplate"/>
		<xsl:if test="$structredAddressEnabled = 'true'">
					arrProductColumn["SRTnx"][310] = "ApplicantAddress@department";
					arrProductColumn["SRTnx"][311] = "ApplicantAddress@sub_department";
					arrProductColumn["SRTnx"][312] = "ApplicantAddress@street_name";
					arrProductColumn["SRTnx"][313] = "ApplicantAddress@building_number";
					arrProductColumn["SRTnx"][314] = "ApplicantAddress@building_name";
					arrProductColumn["SRTnx"][315] = "ApplicantAddress@floor";
					arrProductColumn["SRTnx"][316] = "ApplicantAddress@post_box";
					arrProductColumn["SRTnx"][317] = "ApplicantAddress@room";
					arrProductColumn["SRTnx"][318] = "ApplicantAddress@post_code";
					arrProductColumn["SRTnx"][319] = "ApplicantAddress@town_name";
					arrProductColumn["SRTnx"][320] = "ApplicantAddress@town_location_name";
					arrProductColumn["SRTnx"][321] = "ApplicantAddress@district_name";
					arrProductColumn["SRTnx"][322] = "ApplicantAddress@country_sub_division";
					arrProductColumn["SRTnx"][395] = "ApplicantAddress@country";
					
					arrProductColumn["SRTnx"][1323] = "BeneficiaryAddress@department";
					arrProductColumn["SRTnx"][1324] = "BeneficiaryAddress@sub_department";
					arrProductColumn["SRTnx"][1325] = "BeneficiaryAddress@street_name";
					arrProductColumn["SRTnx"][1326] = "BeneficiaryAddress@building_number";
					arrProductColumn["SRTnx"][1327] = "BeneficiaryAddress@building_name";
					arrProductColumn["SRTnx"][1328] = "BeneficiaryAddress@floor";
					arrProductColumn["SRTnx"][1329] = "BeneficiaryAddress@post_box";
					arrProductColumn["SRTnx"][1330] = "BeneficiaryAddress@room";
					arrProductColumn["SRTnx"][1331] = "BeneficiaryAddress@post_code";
					arrProductColumn["SRTnx"][1332] = "BeneficiaryAddress@town_name";
					arrProductColumn["SRTnx"][1333] = "BeneficiaryAddress@town_location_name";
					arrProductColumn["SRTnx"][1334] = "BeneficiaryAddress@district_name";
					arrProductColumn["SRTnx"][1335] = "BeneficiaryAddress@country_sub_division";
					arrProductColumn["SRTnx"][1396] = "BeneficiaryAddress@country";
				
					arrProductColumn["SRTnx"][1336] = "IssuingBank@department";
					arrProductColumn["SRTnx"][1337] = "IssuingBank@sub_department";
					arrProductColumn["SRTnx"][1338] = "IssuingBank@street_name";
					arrProductColumn["SRTnx"][1339] = "IssuingBank@building_number";
					arrProductColumn["SRTnx"][1340] = "IssuingBank@building_name";
					arrProductColumn["SRTnx"][1341] = "IssuingBank@floor";
					arrProductColumn["SRTnx"][1342] = "IssuingBank@post_box";
					arrProductColumn["SRTnx"][1343] = "IssuingBank@room";
					arrProductColumn["SRTnx"][1344] = "IssuingBank@post_code";
					arrProductColumn["SRTnx"][1345] = "IssuingBank@town_name";
					arrProductColumn["SRTnx"][1346] = "IssuingBank@town_location_name";
					arrProductColumn["SRTnx"][1347] = "IssuingBank@district_name";
					arrProductColumn["SRTnx"][1348] = "IssuingBank@country_sub_division";
					arrProductColumn["SRTnx"][1397] = "IssuingBank@country";
	
					arrProductColumn["SRTnx"][1349] = "AdvisingBank@department";
					arrProductColumn["SRTnx"][1350] = "AdvisingBank@sub_department";
					arrProductColumn["SRTnx"][1351] = "AdvisingBank@street_name";
					arrProductColumn["SRTnx"][1352] = "AdvisingBank@building_number";
					arrProductColumn["SRTnx"][1353] = "AdvisingBank@building_name";
					arrProductColumn["SRTnx"][1354] = "AdvisingBank@floor";
					arrProductColumn["SRTnx"][1355] = "AdvisingBank@post_box";
					arrProductColumn["SRTnx"][1356] = "AdvisingBank@room";
					arrProductColumn["SRTnx"][1357] = "AdvisingBank@post_code";
					arrProductColumn["SRTnx"][1358] = "AdvisingBank@town_name";
					arrProductColumn["SRTnx"][1359] = "AdvisingBank@town_location_name";
					arrProductColumn["SRTnx"][1360] = "AdvisingBank@district_name";
					arrProductColumn["SRTnx"][1361] = "AdvisingBank@country_sub_division";
					arrProductColumn["SRTnx"][1398] = "AdvisingBank@country";
					
					arrProductColumn["SRTnx"][1362] = "AdviseThruBank@department";
					arrProductColumn["SRTnx"][1363] = "AdviseThruBank@sub_department";
					arrProductColumn["SRTnx"][1364] = "AdviseThruBank@street_name";
					arrProductColumn["SRTnx"][1365] = "AdviseThruBank@building_number";
					arrProductColumn["SRTnx"][1366] = "AdviseThruBank@building_name";
					arrProductColumn["SRTnx"][1367] = "AdviseThruBank@floor";
					arrProductColumn["SRTnx"][1368] = "AdviseThruBank@post_box";
					arrProductColumn["SRTnx"][1369] = "AdviseThruBank@room";
					arrProductColumn["SRTnx"][1370] = "AdviseThruBank@post_code";
					arrProductColumn["SRTnx"][1371] = "AdviseThruBank@town_name";
					arrProductColumn["SRTnx"][1372] = "AdviseThruBank@town_location_name";
					arrProductColumn["SRTnx"][1373] = "AdviseThruBank@district_name";
					arrProductColumn["SRTnx"][1374] = "AdviseThruBank@country_sub_division";
					arrProductColumn["SRTnx"][1399] = "AdviseThruBank@country";
				
					arrProductColumn["SRTnx"][1375] = "CreditAvailableWithBank@department";
					arrProductColumn["SRTnx"][1376] = "CreditAvailableWithBank@sub_department";
					arrProductColumn["SRTnx"][1377] = "CreditAvailableWithBank@street_name";
					arrProductColumn["SRTnx"][1378] = "CreditAvailableWithBank@building_number";
					arrProductColumn["SRTnx"][1379] = "CreditAvailableWithBank@building_name";
					arrProductColumn["SRTnx"][1380] = "CreditAvailableWithBank@floor";
					arrProductColumn["SRTnx"][1381] = "CreditAvailableWithBank@post_box";
					arrProductColumn["SRTnx"][1382] = "CreditAvailableWithBank@room";
					arrProductColumn["SRTnx"][1383] = "CreditAvailableWithBank@post_code";
					arrProductColumn["SRTnx"][1384] = "CreditAvailableWithBank@town_name";
					arrProductColumn["SRTnx"][1385] = "CreditAvailableWithBank@town_location_name";
					arrProductColumn["SRTnx"][1386] = "CreditAvailableWithBank@district_name";
					arrProductColumn["SRTnx"][1387] = "CreditAvailableWithBank@country_sub_division";
					arrProductColumn["SRTnx"][1400] = "CreditAvailableWithBank@country";
					
			</xsl:if>
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["SRTnx"][1388] = "applicant_lei";
	
				arrProductColumn["SRTnx"][1389] = "beneficiary_lei";
				
				arrProductColumn["SRTnx"][1390] = "IssuingBank@lei_code";
				
				arrProductColumn["SRTnx"][1391] = "AdvisingBank@lei_code";
			
				arrProductColumn["SRTnx"][1392] = "AdviseThruBank@lei_code";
								
				arrProductColumn["SRTnx"][1393] = "CreditAvailableWithBank@lei_code";
			</xsl:if>
		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["SRTnx"][160] = "company_name";
			arrProductColumn["SRTnx"][161] = "BOInputter@last_name";
			arrProductColumn["SRTnx"][162] = "BOInputter@first_name";
			arrProductColumn["SRTnx"][163] = "bo_inp_dttm";
			arrProductColumn["SRTnx"][164] = "BOController@last_name";
			arrProductColumn["SRTnx"][165] = "BOController@first_name";
			arrProductColumn["SRTnx"][166] = "bo_ctl_dttm";
			arrProductColumn["SRTnx"][167] = "BOReleaser@last_name";
			arrProductColumn["SRTnx"][168] = "BOReleaser@first_name";
			arrProductColumn["SRTnx"][226] = "Narrative@splPaymentReceiving";
		</xsl:if>
		<xsl:if test="$swift2018Enabled">
			arrProductColumn["SRTnx"][171] = "RequestedConfirmationParty@name";
			arrProductColumn["SRTnx"][172] = "RequestedConfirmationParty@address_line_1";
			arrProductColumn["SRTnx"][173] = "RequestedConfirmationParty@address_line_2";
			arrProductColumn["SRTnx"][174] = "RequestedConfirmationParty@dom";
			arrProductColumn["SRTnx"][175] = "RequestedConfirmationParty@iso_code";
			arrProductColumn["SRTnx"][176] = "period_presentation_days"; 
			arrProductColumn["SRTnx"][177] = "req_conf_party_flag";
			arrProductColumn["SRTnx"][178] = "amd_chrg_brn_by_code";
			arrProductColumn["SRTnx"][179] = "Narrative@amendCharges";
			arrProductColumn["SRTnx"][182] = "Narrative@legacyPartialShipment";
			arrProductColumn["SRTnx"][183] = "Narrative@legacyTranShipment";
			arrProductColumn["SRTnx"][184] = "Narrative@legacyPeriodOfPresentation";
			arrProductColumn["SRTnx"][186] = "Narrative@legacyMaxCreditAmount";
			arrProductColumn["SRTnx"][104] = "Narrative@goodsDesc";
			arrProductColumn["SRTnx"][105] = "Narrative@docsRequired";
			arrProductColumn["SRTnx"][106] = "Narrative@additionalInstructions";
		</xsl:if>
		<xsl:if test="not($swift2018Enabled)">
			arrProductColumn["SRTnx"][104] = "Narrative@goodsDesc";
			arrProductColumn["SRTnx"][105] = "Narrative@docsRequired";
			arrProductColumn["SRTnx"][106] = "Narrative@additionalInstructions";
			arrProductColumn["SRTnx"][53] = "max_cr_desc_code";
		</xsl:if>
		
		<xsl:if test="$swift2019Enabled">
		arrProductColumn["SRTnx"][220] = "Narrative@transferDetails";
				arrProductColumn["SRTnx"][221] = "Narrative@deliveryTo";
				arrProductColumn["SRTnx"][194] = "lc_govern_country";
				arrProductColumn["SRTnx"][195] = "lc_govern_text";
				arrProductColumn["SRTnx"][196] = "lc_exp_date_type_code";
				arrProductColumn["SRTnx"][197] = "delv_org";
				arrProductColumn["SRTnx"][198] = "delv_org_text";
				arrProductColumn["SRTnx"][199] = "delivery_to";
				arrProductColumn["SRTnx"][200] = "exp_event";
		</xsl:if>
		arrProductColumn["SRTnx"][180] = "Narrative@senderToReceiver";
		arrProductColumn["SRTnx"][181] = "Narrative@paymentInstructions";
		arrProductColumn["SRTnx"][185] = "Narrative@additionalAmount";
		<xsl:if test="defaultresource:getResource('SHIPMENT_PERIOD_STANDARD') = 'false'">
			arrProductColumn["SRTnx"][223] = "ship_name";
			arrProductColumn["SRTnx"][224] = "ship_period";
			arrProductColumn["SRTnx"][225] = "earliest_ship_date";
		</xsl:if>
		<xsl:if test="defaultresource:getResource('COURIER_TRACKING_FEATURE_ENABLED') = 'true'">
			arrProductColumn["SRTnx"][227] = "courier_partner";
			arrProductColumn["SRTnx"][228] = "courier_partner_waybill_no";
		</xsl:if>
   <xsl:if test="$swift2023Enabled">
		arrProductColumn["SRTnx"][309] = "lc_govern_country_subdiv";
		</xsl:if>
	</xsl:template>


	<!--********************-->
	<!-- SR Master columns *-->
	<!--********************-->
	<xsl:template name="SR_Columns">
		<xsl:param name="isTemplate"/>
		<xsl:if test="$structredAddressEnabled = 'true'">
					arrProductColumn["SR"][310] = "ApplicantAddress@department";
					arrProductColumn["SR"][311] = "ApplicantAddress@sub_department";
					arrProductColumn["SR"][312] = "ApplicantAddress@street_name";
					arrProductColumn["SR"][313] = "ApplicantAddress@building_number";
					arrProductColumn["SR"][314] = "ApplicantAddress@building_name";
					arrProductColumn["SR"][315] = "ApplicantAddress@floor";
					arrProductColumn["SR"][316] = "ApplicantAddress@post_box";
					arrProductColumn["SR"][317] = "ApplicantAddress@room";
					arrProductColumn["SR"][318] = "ApplicantAddress@post_code";
					arrProductColumn["SR"][319] = "ApplicantAddress@town_name";
					arrProductColumn["SR"][320] = "ApplicantAddress@town_location_name";
					arrProductColumn["SR"][321] = "ApplicantAddress@district_name";
					arrProductColumn["SR"][322] = "ApplicantAddress@country_sub_division";
					arrProductColumn["SR"][394] = "ApplicantAddress@country";
					
					arrProductColumn["SR"][1323] = "BeneficiaryAddress@department";
					arrProductColumn["SR"][1324] = "BeneficiaryAddress@sub_department";
					arrProductColumn["SR"][1325] = "BeneficiaryAddress@street_name";
					arrProductColumn["SR"][1326] = "BeneficiaryAddress@building_number";
					arrProductColumn["SR"][1327] = "BeneficiaryAddress@building_name";
					arrProductColumn["SR"][1328] = "BeneficiaryAddress@floor";
					arrProductColumn["SR"][1329] = "BeneficiaryAddress@post_box";
					arrProductColumn["SR"][1330] = "BeneficiaryAddress@room";
					arrProductColumn["SR"][1331] = "BeneficiaryAddress@post_code";
					arrProductColumn["SR"][1332] = "BeneficiaryAddress@town_name";
					arrProductColumn["SR"][1333] = "BeneficiaryAddress@town_location_name";
					arrProductColumn["SR"][1334] = "BeneficiaryAddress@district_name";
					arrProductColumn["SR"][1335] = "BeneficiaryAddress@country_sub_division";
					arrProductColumn["SR"][1395] = "BeneficiaryAddress@country";
				
					arrProductColumn["SR"][1336] = "IssuingBank@department";
					arrProductColumn["SR"][1337] = "IssuingBank@sub_department";
					arrProductColumn["SR"][1338] = "IssuingBank@street_name";
					arrProductColumn["SR"][1339] = "IssuingBank@building_number";
					arrProductColumn["SR"][1340] = "IssuingBank@building_name";
					arrProductColumn["SR"][1341] = "IssuingBank@floor";
					arrProductColumn["SR"][1342] = "IssuingBank@post_box";
					arrProductColumn["SR"][1343] = "IssuingBank@room";
					arrProductColumn["SR"][1344] = "IssuingBank@post_code";
					arrProductColumn["SR"][1345] = "IssuingBank@town_name";
					arrProductColumn["SR"][1346] = "IssuingBank@town_location_name";
					arrProductColumn["SR"][1347] = "IssuingBank@district_name";
					arrProductColumn["SR"][1348] = "IssuingBank@country_sub_division";
					arrProductColumn["SR"][1396] = "IssuingBank@country";
				
					arrProductColumn["SR"][1349] = "AdvisingBank@department";
					arrProductColumn["SR"][1350] = "AdvisingBank@sub_department";
					arrProductColumn["SR"][1351] = "AdvisingBank@street_name";
					arrProductColumn["SR"][1352] = "AdvisingBank@building_number";
					arrProductColumn["SR"][1353] = "AdvisingBank@building_name";
					arrProductColumn["SR"][1354] = "AdvisingBank@floor";
					arrProductColumn["SR"][1355] = "AdvisingBank@post_box";
					arrProductColumn["SR"][1356] = "AdvisingBank@room";
					arrProductColumn["SR"][1357] = "AdvisingBank@post_code";
					arrProductColumn["SR"][1358] = "AdvisingBank@town_name";
					arrProductColumn["SR"][1359] = "AdvisingBank@town_location_name";
					arrProductColumn["SR"][1360] = "AdvisingBank@district_name";
					arrProductColumn["SR"][1361] = "AdvisingBank@country_sub_division";
					arrProductColumn["SR"][1397] = "AdvisingBank@country";
					
					arrProductColumn["SR"][1362] = "AdviseThruBank@department";
					arrProductColumn["SR"][1363] = "AdviseThruBank@sub_department";
					arrProductColumn["SR"][1364] = "AdviseThruBank@street_name";
					arrProductColumn["SR"][1365] = "AdviseThruBank@building_number";
					arrProductColumn["SR"][1366] = "AdviseThruBank@building_name";
					arrProductColumn["SR"][1367] = "AdviseThruBank@floor";
					arrProductColumn["SR"][1368] = "AdviseThruBank@post_box";
					arrProductColumn["SR"][1369] = "AdviseThruBank@room";
					arrProductColumn["SR"][1370] = "AdviseThruBank@post_code";
					arrProductColumn["SR"][1371] = "AdviseThruBank@town_name";
					arrProductColumn["SR"][1372] = "AdviseThruBank@town_location_name";
					arrProductColumn["SR"][1373] = "AdviseThruBank@district_name";
					arrProductColumn["SR"][1374] = "AdviseThruBank@country_sub_division";
					arrProductColumn["SR"][1398] = "AdviseThruBank@country";
				
					arrProductColumn["SR"][1375] = "CreditAvailableWithBank@department";
					arrProductColumn["SR"][1376] = "CreditAvailableWithBank@sub_department";
					arrProductColumn["SR"][1377] = "CreditAvailableWithBank@street_name";
					arrProductColumn["SR"][1378] = "CreditAvailableWithBank@building_number";
					arrProductColumn["SR"][1379] = "CreditAvailableWithBank@building_name";
					arrProductColumn["SR"][1380] = "CreditAvailableWithBank@floor";
					arrProductColumn["SR"][1381] = "CreditAvailableWithBank@post_box";
					arrProductColumn["SR"][1382] = "CreditAvailableWithBank@room";
					arrProductColumn["SR"][1383] = "CreditAvailableWithBank@post_code";
					arrProductColumn["SR"][1384] = "CreditAvailableWithBank@town_name";
					arrProductColumn["SR"][1385] = "CreditAvailableWithBank@town_location_name";
					arrProductColumn["SR"][1386] = "CreditAvailableWithBank@district_name";
					arrProductColumn["SR"][1387] = "CreditAvailableWithBank@country_sub_division";
					arrProductColumn["SR"][1399] = "CreditAvailableWithBank@country";
					
			</xsl:if>
			<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true'">
				arrProductColumn["SR"][1388] = "applicant_lei";
			
				arrProductColumn["SR"][1389] = "beneficiary_lei";
				
				arrProductColumn["SR"][1390] = "IssuingBank@lei_code";
				
				arrProductColumn["SR"][1391] = "AdvisingBank@lei_code";
			
				arrProductColumn["SR"][1392] = "AdviseThruBank@lei_code";
								
				arrProductColumn["SR"][1393] = "CreditAvailableWithBank@lei_code";
			</xsl:if>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["SR"][120] = "company_name";
			arrProductColumn["SR"][226] = "Narrative@splPaymentReceiving";
		</xsl:if>
		<xsl:if test="$swift2018Enabled">
			arrProductColumn["SR"][133] = "RequestedConfirmationParty@name";
			arrProductColumn["SR"][134] = "RequestedConfirmationParty@address_line_1";
			arrProductColumn["SR"][135] = "RequestedConfirmationParty@address_line_2";
			arrProductColumn["SR"][136] = "RequestedConfirmationParty@dom";
			arrProductColumn["SR"][137] = "RequestedConfirmationParty@iso_code";
			arrProductColumn["SR"][138] = "period_presentation_days"; 
			arrProductColumn["SR"][139] = "req_conf_party_flag";
			arrProductColumn["SR"][140] = "amd_chrg_brn_by_code";
			arrProductColumn["SR"][141] = "Narrative@amendCharges";
			arrProductColumn["SR"][144] = "Narrative@legacyPartialShipment";
			arrProductColumn["SR"][145] = "Narrative@legacyTranShipment";
			arrProductColumn["SR"][146] = "Narrative@legacyPeriodOfPresentation";
			arrProductColumn["SR"][148] = "Narrative@legacyMaxCreditAmount";
			arrProductColumn["SR"][104] = "Narrative@goodsDesc";
			arrProductColumn["SR"][105] = "Narrative@docsRequired";
			arrProductColumn["SR"][106] = "Narrative@additionalInstructions";
		</xsl:if>
		<xsl:if test="not($swift2018Enabled)">
			arrProductColumn["SR"][104] = "Narrative@goodsDesc";
			arrProductColumn["SR"][105] = "Narrative@docsRequired";
			arrProductColumn["SR"][106] = "Narrative@additionalInstructions";
			arrProductColumn["SR"][53] = "max_cr_desc_code";
		</xsl:if>
		<xsl:if test="$swift2019Enabled">
				arrProductColumn["SR"][218] = "Narrative@transferDetails";
				arrProductColumn["SR"][219] = "Narrative@deliveryTo";
				arrProductColumn["SR"][192] = "lc_govern_country";
				arrProductColumn["SR"][193] = "lc_govern_text";
				arrProductColumn["SR"][194] = "lc_exp_date_type_code";
				arrProductColumn["SR"][195] = "delv_org";
				arrProductColumn["SR"][196] = "delv_org_text";
				arrProductColumn["SR"][197] = "delivery_to";
				arrProductColumn["SR"][198] = "exp_event";
		</xsl:if>
		arrProductColumn["SR"][142] = "Narrative@senderToReceiver";
		arrProductColumn["SR"][143] = "Narrative@paymentInstructions";
		arrProductColumn["SR"][147] = "Narrative@additionalAmount";
		<xsl:if test="defaultresource:getResource('SHIPMENT_PERIOD_STANDARD') = 'false'">
			arrProductColumn["SR"][223] = "ship_name";
			arrProductColumn["SR"][224] = "ship_period";
			arrProductColumn["SR"][225] = "earliest_ship_date";
		</xsl:if>
		<xsl:if test="$swift2023Enabled">
		arrProductColumn["SR"][309] = "lc_govern_country_subdiv";
		</xsl:if>
	</xsl:template>
	

	<!--*************************-->
	<!-- LI Transaction columns *-->
	<!--*************************-->
	<xsl:template name="LITnx_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
      		arrProductColumn["LITnx"][17] = "tnx_stat_code";
			arrProductColumn["LITnx"][150] = "company_name";
			arrProductColumn["LITnx"][151] = "BOInputter@last_name";
			arrProductColumn["LITnx"][152] = "BOInputter@first_name";
			arrProductColumn["LITnx"][153] = "bo_inp_dttm";
			arrProductColumn["LITnx"][154] = "BOController@last_name";
			arrProductColumn["LITnx"][155] = "BOController@first_name";
			arrProductColumn["LITnx"][156] = "bo_ctl_dttm";
			arrProductColumn["LITnx"][157] = "BOReleaser@last_name";
			arrProductColumn["LITnx"][158] = "BOReleaser@first_name";
		<xsl:if test="defaultresource:getResource('COURIER_TRACKING_FEATURE_ENABLED') = 'true'">
			arrProductColumn["LITnx"][199] = "courier_partner";
			arrProductColumn["LITnx"][200] = "courier_partner_waybill_no";
		</xsl:if>
		</xsl:if>
	</xsl:template>


	<!--********************-->
	<!-- LI Master columns *-->
	<!--********************-->
	<xsl:template name="LI_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["LI"][120] = "company_name";
		</xsl:if>
	</xsl:template>


	<!--*************************-->
	<!-- PO Transaction columns *-->
	<!--*************************-->
	<xsl:template name="POTnx_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["POTnx"][17] = "tnx_stat_code";
			arrProductColumn["POTnx"][150] = "company_name";
			arrProductColumn["POTnx"][151] = "BOInputter@last_name";
			arrProductColumn["POTnx"][152] = "BOInputter@first_name";
			arrProductColumn["POTnx"][153] = "bo_inp_dttm";
			arrProductColumn["POTnx"][154] = "BOController@last_name";
			arrProductColumn["POTnx"][155] = "BOController@first_name";
			arrProductColumn["POTnx"][156] = "bo_ctl_dttm";
			arrProductColumn["POTnx"][157] = "BOReleaser@last_name";
			arrProductColumn["POTnx"][158] = "BOReleaser@first_name";
		</xsl:if>
	</xsl:template>
	
	
	<!--********************-->
	<!-- PO Master columns *-->
	<!--********************-->
	<xsl:template name="PO_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["PO"][120] = "company_name";
		</xsl:if>

	</xsl:template>
	
	<!--*************************-->
	<!-- IO Transaction columns *-->
	<!--*************************-->
	<xsl:template name="IOTnx_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["IOTnx"][17] = "tnx_stat_code";
			arrProductColumn["IOTnx"][150] = "company_name";
			arrProductColumn["IOTnx"][151] = "BOInputter@last_name";
			arrProductColumn["IOTnx"][152] = "BOInputter@first_name";
			arrProductColumn["IOTnx"][153] = "bo_inp_dttm";
			arrProductColumn["IOTnx"][154] = "BOController@last_name";
			arrProductColumn["IOTnx"][155] = "BOController@first_name";
			arrProductColumn["IOTnx"][156] = "bo_ctl_dttm";
			arrProductColumn["IOTnx"][157] = "BOReleaser@last_name";
			arrProductColumn["IOTnx"][158] = "BOReleaser@first_name";
		</xsl:if>

	</xsl:template>
	
	
	<!--********************-->
	<!-- IO Master columns *-->
	<!--********************-->
	<xsl:template name="IO_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["IO"][120] = "company_name";
		</xsl:if>

	</xsl:template>
	
	<!--*************************-->
	<!-- EA Transaction columns *-->
	<!--*************************-->
	<xsl:template name="EATnx_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["EATnx"][17] = "tnx_stat_code";
			arrProductColumn["EATnx"][150] = "company_name";
			arrProductColumn["EATnx"][151] = "BOInputter@last_name";
			arrProductColumn["EATnx"][152] = "BOInputter@first_name";
			arrProductColumn["EATnx"][153] = "bo_inp_dttm";
			arrProductColumn["EATnx"][154] = "BOController@last_name";
			arrProductColumn["EATnx"][155] = "BOController@first_name";
			arrProductColumn["EATnx"][156] = "bo_ctl_dttm";
			arrProductColumn["EATnx"][157] = "BOReleaser@last_name";
			arrProductColumn["EATnx"][158] = "BOReleaser@first_name";
		</xsl:if>

	</xsl:template>
	
	<!--********************-->
	<!-- EA Master columns *-->
	<!--********************-->
	<xsl:template name="EA_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["EA"][120] = "company_name";
		</xsl:if>

	</xsl:template>


	<!--**********************-->
	<!-- PO Template columns *-->
	<!--**********************-->
	<xsl:template name="POTemplate_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata)and $isTemplate!='true'">
			arrProductColumn["POTemplate"][113] = "company_name";
		</xsl:if>

	</xsl:template>
	
	<!--*************************-->
	<!-- IN Transaction columns *-->
	<!--*************************-->
	<xsl:template name="INTnx_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["INTnx"][17] = "tnx_stat_code";
			arrProductColumn["INTnx"][150] = "company_name";
			arrProductColumn["INTnx"][151] = "BOInputter@last_name";
			arrProductColumn["INTnx"][152] = "BOInputter@first_name";
			arrProductColumn["INTnx"][153] = "bo_inp_dttm";
			arrProductColumn["INTnx"][154] = "BOController@last_name";
			arrProductColumn["INTnx"][155] = "BOController@first_name";
			arrProductColumn["INTnx"][156] = "bo_ctl_dttm";
			arrProductColumn["INTnx"][157] = "BOReleaser@last_name";
			arrProductColumn["INTnx"][158] = "BOReleaser@first_name";
		</xsl:if>

	</xsl:template>
	
	
	<!--********************-->
	<!-- IN Master columns *-->
	<!--********************-->
	<xsl:template name="IN_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["IN"][120] = "company_name";
		</xsl:if>

	</xsl:template>
		
	<!--*************************-->
	<!-- IP Transaction columns *-->
	<!--*************************-->
	<xsl:template name="IPTnx_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["IPTnx"][150] = "company_name";
			arrProductColumn["IPTnx"][151] = "BOInputter@last_name";
			arrProductColumn["IPTnx"][152] = "BOInputter@first_name";
			arrProductColumn["IPTnx"][153] = "bo_inp_dttm";
			arrProductColumn["IPTnx"][154] = "BOController@last_name";
			arrProductColumn["IPTnx"][155] = "BOController@first_name";
			arrProductColumn["IPTnx"][156] = "bo_ctl_dttm";
			arrProductColumn["IPTnx"][157] = "BOReleaser@last_name";
			arrProductColumn["IPTnx"][158] = "BOReleaser@first_name";
		</xsl:if>
		
	</xsl:template>
		
	<!--********************-->
	<!-- IP Master columns *-->
	<!--********************-->
	<xsl:template name="IP_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["IP"][120] = "company_name";
		</xsl:if>

	</xsl:template>

	<!--*************************-->
	<!-- LT Transaction columns *-->
	<!--*************************-->
	<xsl:template name="LTTnx_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["LTTnx"][17] = "tnx_stat_code";
			arrProductColumn["LTTnx"][150] = "company_name";
			arrProductColumn["LTTnx"][151] = "BOInputter@last_name";
			arrProductColumn["LTTnx"][152] = "BOInputter@first_name";
			arrProductColumn["LTTnx"][153] = "bo_inp_dttm";
			arrProductColumn["LTTnx"][154] = "BOController@last_name";
			arrProductColumn["LTTnx"][155] = "BOController@first_name";
			arrProductColumn["LTTnx"][156] = "bo_ctl_dttm";
			arrProductColumn["LTTnx"][157] = "BOReleaser@last_name";
			arrProductColumn["LTTnx"][158] = "BOReleaser@first_name";
		</xsl:if>

	</xsl:template>
	
	
	<!--********************-->
	<!-- LT Master columns *-->
	<!--********************-->
	<xsl:template name="LT_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["LT"][120] = "company_name";
		</xsl:if>

	</xsl:template>


	<!--**********************-->
	<!-- LT Template columns *-->
	<!--**********************-->
	<xsl:template name="LTTemplate_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata)and $isTemplate!='true'">
			arrProductColumn["LTTemplate"][113] = "company_name";
		</xsl:if>

	</xsl:template>


	<!--*************************-->
	<!-- SO Transaction columns *-->
	<!--*************************-->
	<xsl:template name="SOTnx_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["SOTnx"][17] = "tnx_stat_code";
			arrProductColumn["SOTnx"][150] = "company_name";
			arrProductColumn["SOTnx"][151] = "BOInputter@last_name";
			arrProductColumn["SOTnx"][152] = "BOInputter@first_name";
			arrProductColumn["SOTnx"][153] = "bo_inp_dttm";
			arrProductColumn["SOTnx"][154] = "BOController@last_name";
			arrProductColumn["SOTnx"][155] = "BOController@first_name";
			arrProductColumn["SOTnx"][156] = "bo_ctl_dttm";
			arrProductColumn["SOTnx"][157] = "BOReleaser@last_name";
			arrProductColumn["SOTnx"][158] = "BOReleaser@first_name";
		</xsl:if>

	</xsl:template>


	<!--********************-->
	<!-- SO Master columns *-->
	<!--********************-->
	<xsl:template name="SO_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["SO"][120] = "company_name";
		</xsl:if>
	</xsl:template>
	
	<!--*************************-->
	<!-- TU Transaction columns *-->
	<!--*************************-->
	<xsl:template name="TUTnx_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
      	arrProductColumn["TUTnx"][17] = "tnx_stat_code";
			arrProductColumn["TUTnx"][150] = "company_name";
			arrProductColumn["TUTnx"][151] = "BOInputter@last_name";
			arrProductColumn["TUTnx"][152] = "BOInputter@first_name";
			arrProductColumn["TUTnx"][153] = "bo_inp_dttm";
			arrProductColumn["TUTnx"][154] = "BOController@last_name";
			arrProductColumn["TUTnx"][155] = "BOController@first_name";
			arrProductColumn["TUTnx"][156] = "bo_ctl_dttm";
			arrProductColumn["TUTnx"][157] = "BOReleaser@last_name";
			arrProductColumn["TUTnx"][158] = "BOReleaser@first_name";
		</xsl:if>

		<!-- Object Data -->
		
	</xsl:template>
	

	<!--********************-->
	<!-- TU Master columns *-->
	<!--********************-->
	<xsl:template name="TU_Columns">
		<xsl:param name="isTemplate"/>
		
		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata)and $isTemplate!='true'">
			arrProductColumn["TU"][120] = "company_name";
		</xsl:if>
		
		<!-- Object Data -->
		
	</xsl:template>
	
	<!--********************-->
	<!-- BN Master columns *-->
	<!--********************-->
	<xsl:template name="BN_Columns">
		<xsl:param name="isTemplate"/>
		
		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata)and $isTemplate!='true'">
			arrProductColumn["BN"][120] = "company_name";
		</xsl:if>
		
		<!-- Object Data -->
		
	</xsl:template>
	
	
	<!--*************************-->
	<!-- FX Transaction columns *-->
	<!--*************************-->
	<xsl:template name="FXTnx_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["FXTnx"][17] = "tnx_stat_code";
			arrProductColumn["FXTnx"][150] = "company_name";
			arrProductColumn["FXTnx"][151] = "BOInputter@last_name";
			arrProductColumn["FXTnx"][152] = "BOInputter@first_name";
			arrProductColumn["FXTnx"][153] = "bo_inp_dttm";
			arrProductColumn["FXTnx"][154] = "BOController@last_name";
			arrProductColumn["FXTnx"][155] = "BOController@first_name";
			arrProductColumn["FXTnx"][156] = "bo_ctl_dttm";
			arrProductColumn["FXTnx"][157] = "BOReleaser@last_name";
			arrProductColumn["FXTnx"][158] = "BOReleaser@first_name";
		</xsl:if>

	</xsl:template>

	<!--********************-->
	<!-- FX Master columns *-->
	<!--********************-->
	<xsl:template name="FX_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["FX"][120] = "company_name";
		</xsl:if>
	</xsl:template>

	
	<!--*************************-->
	<!-- LN Transaction columns *-->
	<!--*************************-->
	<xsl:template name="LNTnx_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["LNTnx"][17]  = "tnx_stat_code";
			arrProductColumn["LNTnx"][150] = "company_name";
			arrProductColumn["LNTnx"][151] = "BOInputter@last_name";
			arrProductColumn["LNTnx"][152] = "BOInputter@first_name";
			arrProductColumn["LNTnx"][153] = "bo_inp_dttm";
			arrProductColumn["LNTnx"][154] = "BOController@last_name";
			arrProductColumn["LNTnx"][155] = "BOController@first_name";
			arrProductColumn["LNTnx"][156] = "bo_ctl_dttm";
			arrProductColumn["LNTnx"][157] = "BOReleaser@last_name";
			arrProductColumn["LNTnx"][158] = "BOReleaser@first_name";
		</xsl:if>

	</xsl:template>

	<!--********************-->
	<!-- LN Master columns *-->
	<!--********************-->
	<xsl:template name="LN_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["LN"][120] = "company_name";
		</xsl:if>
	</xsl:template>
		
	<!--*************************-->
	<!-- TD Transaction columns *-->
	<!--*************************-->
	<xsl:template name="TDTnx_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["TDTnx"][150] = "company_name";
			arrProductColumn["TDTnx"][151] = "BOInputter@last_name";
			arrProductColumn["TDTnx"][152] = "BOInputter@first_name";
			arrProductColumn["TDTnx"][154] = "BOController@last_name";
			arrProductColumn["TDTnx"][155] = "BOController@first_name";
			arrProductColumn["TDTnx"][156] = "bo_ctl_dttm";
			arrProductColumn["TDTnx"][157] = "BOReleaser@last_name";
			arrProductColumn["TDTnx"][158] = "BOReleaser@first_name";
			
			
			arrProductCriteriaColumn["TDTnx"][151] = "BOInputter@last_name";
			arrProductCriteriaColumn["TDTnx"][152] = "BOInputter@first_name";
			arrProductCriteriaColumn["TDTnx"][154] = "BOController@last_name";
			arrProductCriteriaColumn["TDTnx"][155] = "BOController@first_name";
			arrProductCriteriaColumn["TDTnx"][156] = "bo_ctl_dttm";
			arrProductCriteriaColumn["TDTnx"][157] = "BOReleaser@last_name";
			arrProductCriteriaColumn["TDTnx"][158] = "BOReleaser@first_name";
			
			
			arrProductCriteriaColumn["TDTnx"][100] = "company_name";
			arrProductGroupColumn["TDTnx"][100] = "company_name";
			arrProductChartXAxisColumn["TDTnx"][100] = "company_name";
			arrProductAggregateColumn["TDTnx"][100] = "company_name";
		</xsl:if>
		
		
		<xsl:if test="securityCheck:hasEntities($rundata)">
			arrProductColumn["TDTnx"][159] = "entity";
		</xsl:if>

	</xsl:template>

	<!--********************-->
	<!-- TD Master columns *-->
	<!--********************-->
	<xsl:template name="TD_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["TD"][120] = "company_name";
			arrProductCriteriaColumn["TD"][100] = "company_name";
			arrProductGroupColumn["TD"][100] = "company_name";
			arrProductChartXAxisColumn["TD"][100] = "company_name";
			arrProductAggregateColumn["TD"][100] = "company_name";
		</xsl:if>
		
		<xsl:if test="securityCheck:hasEntities($rundata)">
			arrProductColumn["TD"][121] = "entity";
		</xsl:if>
		
	</xsl:template>
	
	<!--*************************-->
	<!-- LA Transaction columns *-->
	<!--*************************-->
	<xsl:template name="LATnx_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["LATnx"][17] = "tnx_stat_code";
			arrProductColumn["LATnx"][150] = "company_name";
			arrProductColumn["LATnx"][151] = "BOInputter@last_name";
			arrProductColumn["LATnx"][152] = "BOInputter@first_name";
			arrProductColumn["LATnx"][153] = "bo_inp_dttm";
			arrProductColumn["LATnx"][154] = "BOController@last_name";
			arrProductColumn["LATnx"][155] = "BOController@first_name";
			arrProductColumn["LATnx"][156] = "bo_ctl_dttm";
			arrProductColumn["LATnx"][157] = "BOReleaser@last_name";
			arrProductColumn["LATnx"][158] = "BOReleaser@first_name";
		</xsl:if>

	</xsl:template>

	<!--********************-->
	<!-- LA Master columns *-->
	<!--********************-->
	<xsl:template name="LA_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["LA"][120] = "company_name";
		</xsl:if>
	</xsl:template>
	
	
	
	<!--*************************-->
	<!-- SP Transaction columns *-->
	<!--*************************-->
	<xsl:template name="SPTnx_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["SPTnx"][17] = "tnx_stat_code";
			arrProductColumn["SPTnx"][150] = "company_name";
			arrProductColumn["SPTnx"][151] = "BOInputter@last_name";
			arrProductColumn["SPTnx"][152] = "BOInputter@first_name";
			arrProductColumn["SPTnx"][153] = "bo_inp_dttm";
			arrProductColumn["SPTnx"][154] = "BOController@last_name";
			arrProductColumn["SPTnx"][155] = "BOController@first_name";
			arrProductColumn["SPTnx"][156] = "bo_ctl_dttm";
			arrProductColumn["SPTnx"][157] = "BOReleaser@last_name";
			arrProductColumn["SPTnx"][158] = "BOReleaser@first_name";
		</xsl:if>

	</xsl:template>

	<!--********************-->
	<!-- SP Master columns *-->
	<!--********************-->
	<xsl:template name="SP_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["SP"][120] = "company_name";
		</xsl:if>
	</xsl:template>
	
	<!--*************************-->
	<!-- CN Transaction columns *-->
	<!--*************************-->
	<xsl:template name="CNTnx_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["CNTnx"][17] = "tnx_stat_code";
			arrProductColumn["CNTnx"][150] = "company_name";
		</xsl:if>

	</xsl:template>
	
	
	<!--********************-->
	<!-- CN Master columns *-->
	<!--********************-->
	<xsl:template name="CN_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["CN"][120] = "company_name";
		</xsl:if>

	</xsl:template>


	<!--**********************-->
	<!-- CN Template columns *-->
	<!--**********************-->
	<xsl:template name="CNTemplate_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata)and $isTemplate!='true'">
			arrProductColumn["CNTemplate"][113] = "company_name";
		</xsl:if>

	</xsl:template>
	
	<!--*************************-->
	<!-- CR Transaction columns *-->
	<!--*************************-->
	<xsl:template name="CRTnx_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["CRTnx"][17] = "tnx_stat_code";
			arrProductColumn["CRTnx"][150] = "company_name";
		</xsl:if>

	</xsl:template>
	
	
	<!--********************-->
	<!-- CR Master columns *-->
	<!--********************-->
	<xsl:template name="CR_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata) and $isTemplate!='true'">
			arrProductColumn["CR"][120] = "company_name";
		</xsl:if>

	</xsl:template>


	<!--**********************-->
	<!-- CR Template columns *-->
	<!--**********************-->
	<xsl:template name="CRTemplate_Columns">
		<xsl:param name="isTemplate"/>

		<!-- Bank only -->
		<xsl:if test="security:isBank($rundata)and $isTemplate!='true'">
			arrProductColumn["CRTemplate"][113] = "company_name";
		</xsl:if>

	</xsl:template>
	
	<!--*************************************************************************-->
	<!-- Template used that returns the localized description of a business code -->
	<!--*************************************************************************-->
	<xsl:template name="Column_Value_Description">
		<xsl:param name="columnName"></xsl:param>
		<xsl:param name="columnValue"></xsl:param><!--  UNUSED ... -->
		<xsl:param name="prefix"><xsl:value-of select="business_codes:getCode($columnName)"/></xsl:param>
		
		<xsl:value-of select="localization:getDecode($language, $prefix, $columnValue)"/>
			
		<!-- Add specific columns processing -->
		<xsl:call-template name="Specific_Column_Value_Description">
			<xsl:with-param name="columnName"></xsl:with-param>
			<xsl:with-param name="columnValue"></xsl:with-param>
		</xsl:call-template>

	</xsl:template>

	<!--*************************************************************************-->
	<!-- Template that returns the product description based on the candidate    -->
	<!--*************************************************************************-->
	<xsl:template name="PRODUCT_DESCRIPTION">
		<xsl:choose>
			<xsl:when test="./@name = 'LCTnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LC_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'LC'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LC')"/>
			</xsl:when>
			<xsl:when test="./@name = 'LCTemplate'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LC_TEMPLATE')"/>
			</xsl:when>
			
			<xsl:when test="./@name = 'LSTnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LS_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'LS'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LS')"/>
			</xsl:when>
			<xsl:when test="./@name = 'LSTemplate'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LS_TEMPLATE')"/>
			</xsl:when>
			
			<xsl:when test="./@name = 'RITnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_RI_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'RI'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_RI')"/>
			</xsl:when>
			<xsl:when test="./@name = 'RITemplate'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_RI_TEMPLATE')"/>
			</xsl:when>
			<xsl:when test="./@name = 'SETnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SE_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'SE'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SE')"/>
			</xsl:when>
			<xsl:when test="./@name = 'SETemplate'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SE_TEMPLATE')"/>
			</xsl:when>
			<xsl:when test="./@name = 'EL'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EL')"/>
			</xsl:when>
			<xsl:when test="./@name = 'ELTnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EL_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'SI'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SI')"/>
			</xsl:when>
			<xsl:when test="./@name = 'SITnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SI_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'SITemplate'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SI_TEMPLATE')"/>
			</xsl:when>
			<xsl:when test="./@name = 'SR'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SR')"/>
			</xsl:when>
			<xsl:when test="./@name = 'SRTnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SR_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'SG'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SG')"/>
			</xsl:when>
			<xsl:when test="./@name = 'SGTnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SG_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'TF'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_TF')"/>
			</xsl:when>
			<xsl:when test="./@name = 'TFTnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_TF_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'FA'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FA')"/>
			</xsl:when>
			<xsl:when test="./@name = 'FATnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FA_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'BGTnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BG_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'BG'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BG')"/>
			</xsl:when>
			<xsl:when test="./@name = 'BGTemplate'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BG_TEMPLATE')"/>
			</xsl:when>
			<xsl:when test="./@name = 'BRTnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BR_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'BR'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BR')"/>
			</xsl:when>
			<xsl:when test="./@name = 'BKTnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BK_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'BK'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BK')"/>
			</xsl:when>
			<xsl:when test="./@name = 'ECTnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EC_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'EC'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EC')"/>
			</xsl:when>
			<xsl:when test="./@name = 'ECTemplate'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EC_TEMPLATE')"/>
			</xsl:when>
			<xsl:when test="./@name = 'IC'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IC')"/>
			</xsl:when>
			<xsl:when test="./@name = 'ICTnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IC_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'IR'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IR')"/>
			</xsl:when>
			<xsl:when test="./@name = 'IRTnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IR_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'FT'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FT')"/>
			</xsl:when>
			<xsl:when test="./@name = 'FTTnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FT_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'FTTemplate'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FT_TEMPLATE')"/>
			</xsl:when>
			<xsl:when test="./@name = 'LI'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LI')"/>
			</xsl:when>
			<xsl:when test="./@name = 'LITnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LI_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'TU'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_TU')"/>
			</xsl:when>
			<xsl:when test="./@name = 'TUTnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_TU_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'BN'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BN')"/>
			</xsl:when>
			<xsl:when test="./@name = 'Audit'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_AUDIT')"/>
			</xsl:when>
			<xsl:when test="./@name = 'POTnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_PO_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'PO'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_PO')"/>
			</xsl:when>
			<xsl:when test="./@name = 'POTemplate'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_PO_TEMPLATE')"/>
			</xsl:when>
			<xsl:when test="./@name = 'IOTnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IO_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'IO'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IO')"/>
			</xsl:when>
			<xsl:when test="./@name = 'EATnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EA_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'EA'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EA')"/>
			</xsl:when>
			<xsl:when test="./@name = 'INTnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IN_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'IN'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IN')"/>
			</xsl:when>
			<xsl:when test="./@name = 'IPTnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IP_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'IP'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_IP')"/>
			</xsl:when>
			<xsl:when test="./@name = 'SOTnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SO_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'SO'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SO')"/>
			</xsl:when>	
			<xsl:when test="./@name = 'LTTnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LT_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'LT'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LT')"/>
			</xsl:when>
			<xsl:when test="./@name = 'LTTemplate'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LT_TEMPLATE')"/>
			</xsl:when>
			<xsl:when test="./@name = 'FXTnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FX_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'FX'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'LN'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LN')"/>
			</xsl:when>
			<xsl:when test="./@name = 'TDTnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_TD_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'TD'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_TD')"/>
			</xsl:when>
			<xsl:when test="./@name = 'CN'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CN')"/>
			</xsl:when>
			<xsl:when test="./@name = 'CNTemplate'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CN_TEMPLATE')"/>
			</xsl:when>
			<xsl:when test="./@name = 'CNTnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CN_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'CR'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CR')"/>
			</xsl:when>
			<xsl:when test="./@name = 'CRTemplate'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CR_TEMPLATE')"/>
			</xsl:when>
			<xsl:when test="./@name = 'CRTnx'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CR_TNX')"/>
			</xsl:when>
			<xsl:when test="./@name = 'AccountStatementLine'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ACCOUNT_STATEMENT_LINE')"/>
			</xsl:when>	
			<xsl:when test="./@name = 'CompanyRolePermission'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COMPANY_ENTITY_USER_ROLE')"/>
			</xsl:when>
			<xsl:when test="./@name = 'FacilityLimitMaintenance'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FACILITY_LIMIT_MAINTENANCE')"/>
			</xsl:when>	
			<xsl:when test="./@name = 'AccountStatement'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ACCOUNT_STATEMENT')"/>
			</xsl:when>	
			<xsl:when test="./@name = 'UserProfile'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_USER')"/>
			</xsl:when>
			<xsl:when test="./@name = 'CompanyProfile'">
				<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COMPANY_ENTITY')"/>
			</xsl:when>
		</xsl:choose>
	</xsl:template>
	
  
	<xsl:template name="Columns_Definitions">
    <xsl:param name="isTemplate"/>
    
		//
		// Definition of columns
		//
		
		// Translated (cross product) columns
		
		arrColumn["FundTransfer@ref_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_FundTransfer@ref_id')"/>");
		arrColumn["FundTransfer@tnx_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_FundTransfer@tnx_id')"/>");
		arrColumn["FundTransfer@ft_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_FundTransfer@ft_amt')"/>");
		arrColumn["FundTransfer@Counterparty@counterparty_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_FundTransfer@Counterparty@counterparty_name')"/>");
		arrColumn["FundTransfer@Counterparty@counterparty_act_no"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_FundTransfer@Counterparty@counterparty_act_no')"/>");
		arrColumn["FundTransfer@Counterparty@cpty_bank_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_FundTransfer@Counterparty@cpty_bank_name')"/>");
		arrColumn["FundTransfer@Counterparty@counterparty_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_FundTransfer@Counterparty@counterparty_cur_code')"/>");
		arrColumn["FundTransfer@Counterparty@cpty_bank_swift_bic_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_FundTransfer@Counterparty@cpty_bank_swift_bic_code')"/>");
		arrColumn["cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cur_code')"/>", "Currency");
		arrColumn["amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_amt')"/>");
		arrColumn["liab_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_liab_amt')"/>");
		arrColumn["outstanding_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_outstanding_amt')"/>");
		arrColumn["customer_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_customer_name')"/>");
		arrColumn["customer_address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_customer_address_line_1')"/>");
		arrColumn["customer_address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_customer_address_line_2')"/>");
		arrColumn["customer_dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_customer_dom')"/>");
		arrColumn["customer_reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_customer_reference')"/>");
		arrColumn["counterparty_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_counterparty_name')"/>");
		arrColumn["counterparty_address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_counterparty_address_line_1')"/>");
		arrColumn["counterparty_address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_counterparty_address_line_2')"/>");
		arrColumn["counterparty_dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_counterparty_dom')"/>");
		//arrColumn["counterparty_country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_counterparty_country')"/>");
		arrColumn["counterparty_reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_counterparty_reference')"/>");
		arrColumn["MainBank@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_MainBank@name')"/>");
		arrColumn["MainBank@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_MainBank@address_line_1')"/>");
		arrColumn["MainBank@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_MainBank@address_line_2')"/>");
		arrColumn["MainBank@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_MainBank@dom')"/>");
		<!-- Swift 2020 SI Columns -->
		<xsl:choose>	
			<xsl:when test="$swift2019Enabled">
				arrColumn["lc_govern_country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_lc_govern_country')"/>");
				arrColumn["lc_govern_text"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_lc_govern_text')"/>");
				arrColumn["lc_exp_date_type_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_lc_exp_date_type_code')"/>");
				arrColumn["delv_org"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_delv_org')"/>");
				arrColumn["delv_org_text"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_delv_org_text')"/>");
				arrColumn["delivery_to"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_delivery_to')"/>");
				arrColumn["exp_event"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_exp_event')"/>");
				arrColumn["demand_indicator"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_demand_indicator')"/>");
			</xsl:when>
		</xsl:choose>
		
		// Other
		arrColumn["ref_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ref_id')"/>");
		arrColumn["entity"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_entity')"/>");
		arrColumn["product_type"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_product_type')"/>");
		arrColumn["product_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_product_code')"/>");
		arrColumn["template_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_template_id')"/>");
		arrColumn["template_description"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_template_description')"/>");
		arrColumn["bo_ref_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bo_ref_id')"/>");
		arrColumn["fin_bo_ref_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_fin_bo_ref_id')"/>");
		arrColumn["bo_tnx_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bo_tnx_id')"/>");
		arrColumn["related_ref_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_related_ref_id')"/>");
		arrColumn["cust_ref_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cust_ref_id')"/>");
		arrColumn["adv_send_mode"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_adv_send_mode')"/>");
		arrColumn["tnx_type_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tnx_type_code')"/>");
		arrColumn["sub_tnx_type_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_sub_tnx_type_code')"/>");
		arrColumn["prod_stat_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_prod_stat_code')"/>");
		arrColumn["inp_dttm"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_inp_dttm')"/>");
		arrColumn["LastController@LastControllerUser@first_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_first_name')"/>");
		arrColumn["LastController@LastControllerUser@last_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_last_name')"/>");
		arrColumn["LastController@validation_dttm"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ctl_dttm')"/>");
		arrColumn["release_dttm"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_release_dttm')"/>");
		arrColumn["tnx_val_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tnx_val_date')"/>");
		arrColumn["tnx_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tnx_amt')"/>");
		arrColumn["tnx_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tnx_cur_code')"/>", "Currency");
		arrColumn["appl_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_appl_date')"/>");
		arrColumn["iss_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_iss_date')"/>");
		arrColumn["exp_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_exp_date')"/>");
		arrColumn["amd_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_amd_date')"/>");
		arrColumn["due_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_due_date')"/>");
		arrColumn["amd_no"] = new Array("Number", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_amd_no')"/>");
		arrColumn["last_ship_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_last_ship_date')"/>");
		arrColumn["lc_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_lc_cur_code')"/>", "Currency");
		arrColumn["lc_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_lc_amt')"/>");
		arrColumn["ri_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ri_cur_code')"/>", "Currency");
		arrColumn["ri_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ri_amt')"/>");
		arrColumn["fwd_contract_no"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_fwd_contract_no')"/>");
		arrColumn["latest_answer_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_latest_answer_date')"/>");
		arrColumn["doc_ref_no"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_doc_ref_no')"/>");
		arrColumn["related_ref"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_related_ref')"/>");
		arrColumn["lc_liab_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_lc_liab_amt')"/>");
		arrColumn["ri_liab_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ri_liab_amt')"/>");
		arrColumn["lc_type"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_lc_type')"/>");
		arrColumn["beneficiary_act_no"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_beneficiary_act_no')"/>");		
		arrColumn["substitute_invoice_flag"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_substitute_invoice_flag')"/>");
		<!-- added localization for Report Designer Issue -->
		arrColumn["ObjectDataString@beneficiary_act_no"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_beneficiary_act_no')"/>");

		arrColumn["se_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_se_cur_code')"/>", "Currency");
		arrColumn["se_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_se_amt')"/>");
		arrColumn["se_liab_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_se_liab_amt')"/>");
		arrColumn["se_type"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_se_type')"/>");
		arrColumn["ObjectDataString@credit_act_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_credit_act_name')"/>");
		arrColumn["remarks"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_remarks')"/>");
		arrColumn["act_no"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_act_no')"/>");	
		arrColumn["topic"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_topic')"/>");
		arrColumn["ObjectDataString@upload_file_type"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_UPLOAD_FILE_TYPE')"/>");
		
		arrColumn["beneficiary_abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_beneficiary_abbv_name')"/>");
		arrColumn["beneficiary_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_beneficiary_name')"/>");
		arrColumn["ObjectDataString@beneficiary_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_beneficiary_name')"/>");
		arrColumn["beneficiary_address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_beneficiary_address_line_1')"/>");
		arrColumn["beneficiary_address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_beneficiary_address_line_2')"/>");
		arrColumn["beneficiary_dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_beneficiary_dom')"/>");
		arrColumn["ObjectDataString@beneficiary_dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_beneficiary_dom')"/>");
		arrColumn["beneficiary_country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_beneficiary_country')"/>");
		arrColumn["beneficiary_reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_beneficiary_reference')"/>");
		arrColumn["ObjectDataString@beneficiary_reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_beneficiary_reference')"/>");
		arrColumn["beneficiary_reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_beneficiary_reference')"/>");
		arrColumn["beneficiary_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_beneficiary_cur_code')"/>", "Currency");
		arrColumn["sec_beneficiary_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_sec_beneficiary_name')"/>");
		arrColumn["sec_beneficiary_address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_sec_beneficiary_address_line_1')"/>");
		arrColumn["sec_beneficiary_address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_sec_beneficiary_address_line_2')"/>");
		arrColumn["sec_beneficiary_dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_sec_beneficiary_dom')"/>");
		//arrColumn["sec_beneficiary_country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_sec_beneficiary_country')"/>");
		arrColumn["sec_beneficiary_reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_sec_beneficiary_reference')"/>");
		arrColumn["sec_beneficiary_address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_sec_beneficiary_address_line_4')"/>");
		arrColumn["applicant_act_no"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_applicant_act_no')"/>");		
		arrColumn["applicant_abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_applicant_abbv_name')"/>");
		arrColumn["applicant_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_applicant_name')"/>");
		arrColumn["applicant_address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_applicant_address_line_1')"/>");
		arrColumn["applicant_address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_applicant_address_line_2')"/>");
		arrColumn["applicant_dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_applicant_dom')"/>");
		arrColumn["applicant_country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_applicant_country')"/>");
		arrColumn["applicant_reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_applicant_reference')"/>");

		arrColumn["expiry_place"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_expiry_place')"/>");
		arrColumn["inco_term"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_inco_term')"/>");
		arrColumn["inco_term_year"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_INCO_TERM_YEAR')"/>");
		arrColumn["inco_place"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_inco_place')"/>");
		arrColumn["part_ship_detl"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_part_ship_detl')"/>");
		arrColumn["tran_ship_detl"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tran_ship_detl')"/>");
		arrColumn["ship_from"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ship_from')"/>");
		arrColumn["ship_loading"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ship_loading')"/>");
		arrColumn["ship_discharge"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ship_discharge')"/>");
		arrColumn["ship_to"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ship_to')"/>");
		arrColumn["ship_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ship_name')"/>");
		arrColumn["ship_period"] = new Array("AvailableMultiShipmentCode", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ship_period')"/>");
		arrColumn["earliest_ship_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_earliest_ship_date')"/>");
		arrColumn["courier_partner"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_courier_partner')"/>");
		arrColumn["courier_partner_waybill_no"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_courier_partner_waybill_no')"/>");
		arrColumn["draft_term"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_draft_term')"/>");
		arrColumn["cty_of_dest"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cty_of_dest')"/>");
		
		arrColumn["rvlv_lc_type_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_rvlv_lc_type_code')"/>");
		arrColumn["max_no_of_rvlv"] = new Array("Number", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_max_no_of_rvlv')"/>");
		arrColumn["neg_tol_pct"] = new Array("Number", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_neg_tol_pct')"/>");
		arrColumn["pstv_tol_pct"] = new Array("Number", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_pstv_tol_pct')"/>");
		arrColumn["max_cr_desc_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_max_cr_desc_code')"/>");
		arrColumn["cr_avl_by_code"] = new Array("AvailableCreditCode", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cr_avl_by_code')"/>");
		arrColumn["dir_reim_flag"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_dir_reim_flag')"/>");
		arrColumn["irv_flag"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_irv_flag')"/>");
		arrColumn["ntf_flag"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ntf_flag')"/>");
		arrColumn["ntrf_flag"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ntrf_flag')"/>");
		arrColumn["stnd_by_lc_flag"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_stnd_by_lc_flag')"/>");
		arrColumn["release_amt"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_release_amt')"/>");
		arrColumn["lc_release_flag"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_lc_release_flag')"/>");
		arrColumn["cfm_inst_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cfm_inst_code')"/>");
		arrColumn["cfm_flag"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cfm_flag')"/>");
		arrColumn["cfm_chrg_brn_by_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cfm_chrg_brn_by_code')"/>");
		arrColumn["corr_chrg_brn_by_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_corr_chrg_brn_by_code')"/>");
		arrColumn["open_chrg_brn_by_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_open_chrg_brn_by_code')"/>");
		arrColumn["amd_chrg_brn_by_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_amd_chrg_brn_by_code')"/>");
		
		
		arrColumn["renew_flag"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_renew_flag')"/>");
		arrColumn["renew_on_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_renew_on_code')"/>");
		arrColumn["renewal_calendar_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_renewal_calendar_date')"/>");
		arrColumn["renew_for_nb"] = new Array("Number", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_renew_for_nb')"/>");
		arrColumn["renew_for_period"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_renew_for_period')"/>");
		arrColumn["advise_renewal_flag"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_advise_renewal_flag')"/>");
		arrColumn["advise_renewal_days_nb"] = new Array("Number", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_advise_renewal_days_nb')"/>");
		arrColumn["rolling_renewal_flag"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_rolling_renewal_flag')"/>");
		arrColumn["rolling_renewal_nb"] = new Array("Number", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_rolling_renewal_nb')"/>");
		arrColumn["rolling_cancellation_days"] = new Array("Number", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_rolling_cancellation_days')"/>");
		arrColumn["renew_amt_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_renew_amt_code')"/>");
		arrColumn["rolling_renew_on_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_rolling_renewal_on_code')"/>");
		arrColumn["rolling_renew_for_nb"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_rolling_renew_for_nb')"/>");
		arrColumn["rolling_renew_for_period"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_rolling_renew_for_period')"/>");
		arrColumn["rolling_day_in_month"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_rolling_day_in_month')"/>");
		
		arrColumn["revolving_flag"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_revolving_flag')"/>");
		arrColumn["revolve_period"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_revolve_period')"/>");
		arrColumn["revolve_frequency"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_revolve_frequency')"/>");
		arrColumn["revolve_time_no"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_revolve_time_no')"/>");
		arrColumn["cumulative_flag"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cumulative_flag')"/>");
		arrColumn["next_revolve_date"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_next_revolve_date')"/>");
		arrColumn["notice_days"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_notice_days')"/>");
		arrColumn["charge_upto"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_charge_upto')"/>");

		arrColumn["principal_act_no"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_principal_act_no')"/>");
		arrColumn["fee_act_no"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_fee_act_no')"/>");
		//arrColumn["bo_comment"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bo_comment')"/>");
		arrColumn["free_format_text"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_free_format_text')"/>");
		arrColumn["amd_details"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_amd_details')"/>");
		arrColumn["tnx_stat_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tnx_stat_code')"/>");
		arrColumn["sub_tnx_stat_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_sub_tnx_stat_code')"/>");
		arrColumn["claim_cur_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_claim_cur_code')"/>");
		arrColumn["claim_amt"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_claim_amt')"/>");
		arrColumn["claim_reference"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_claim_reference')"/>");
		arrColumn["claim_present_date"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_claim_present_date')"/>");
		arrColumn["company_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_company_name')"/>");
		arrColumn["bo_inp_dttm"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bo_inp_dttm')"/>");
		arrColumn["bo_release_dttm"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bo_release_dttm')"/>");
		arrColumn["iss_date_type_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_effective_date_type_code')"/>");
		arrColumn["iss_date_type_details"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_iss_date_type_details')"/>");
		arrColumn["exp_date_type_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_exp_date_type_code')"/>");
		arrColumn["exp_event"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_exp_event')"/>", "Currency");
		arrColumn["text_language"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_text_language')"/>");
		arrColumn["text_language_other"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_text_language_other')"/>");
		arrColumn["imp_bill_ref_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_imp_bill_ref_id')"/>");
		arrColumn["issuing_bank_type_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_issuing_bank_type_code')"/>");
		arrColumn["contract_ref"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_contract_ref')"/>");
		arrColumn["contract_narrative"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_contract_narrative')"/>");
		arrColumn["tender_expiry_date"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tender_expiry_date')"/>");
		arrColumn["contract_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_contract_date')"/>");
		arrColumn["contract_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_contract_amt')"/>");
		arrColumn["contract_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_contract_cur_code')"/>", "Currency");
		arrColumn["contract_pct"] = new Array("Number", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_contract_pct')"/>");
		arrColumn["sg_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_sg_cur_code')"/>", "Currency");
		arrColumn["sg_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_sg_amt')"/>");
		arrColumn["sg_liab_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_sg_liab_amt')"/>");
		//arrColumn["goods_desc"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_goods_desc')"/>");
		arrColumn["bol_number"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bol_number')"/>");
		arrColumn["shipping_mode"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_shipping_mode')"/>");
		arrColumn["shipping_by"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_shipping_by')"/>");
		arrColumn["fin_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_fin_cur_code')"/>", "Currency");
		arrColumn["fin_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_fin_amt')"/>");
		arrColumn["fin_liab_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_fin_liab_amt')"/>");
		arrColumn["fin_type"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_fin_type')"/>");
		<!-- arrColumn["tenor"] = new Array("Number", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tenor')"/>"); -->
		arrColumn["term_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tenor')"/>");
		arrColumn["maturity_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_maturity_date')"/>");
		arrColumn["provisional_status"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_provisional_status')"/>");
		arrColumn["req_pct"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_req_pct')"/>");
		arrColumn["req_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_req_amt')"/>");
		arrColumn["req_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_req_cur_code')"/>");
		arrColumn["ft_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ft_cur_code')"/>", "Currency");
		arrColumn["ft_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ft_amt')"/>");
		arrColumn["ft_type"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ft_type')"/>");
		arrColumn["fwd_contract_no"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_fwd_contract_no')"/>");
		arrColumn["act_no"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_act_no')"/>");
		arrColumn["remittance_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_remittance_date')"/>");
		arrColumn["ec_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ec_cur_code')"/>", "Currency");
		arrColumn["ec_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ec_amt')"/>");
		arrColumn["ec_liab_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ec_liab_amt')"/>");
		arrColumn["ec_type_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ec_type_code')"/>");
		arrColumn["drawee_abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_drawee_abbv_name')"/>");
		arrColumn["drawee_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_drawee_name')"/>");
		arrColumn["drawee_address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_drawee_address_line_1')"/>");
		arrColumn["drawee_address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_drawee_address_line_2')"/>");
		arrColumn["drawee_dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_drawee_dom')"/>");
		arrColumn["drawee_country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_drawee_country')"/>");
		arrColumn["drawee_reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_drawee_reference')"/>");
		arrColumn["drawer_abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_drawer_abbv_name')"/>");
		arrColumn["drawer_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_drawer_name')"/>");
		arrColumn["drawer_address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_drawer_address_line_1')"/>");
		arrColumn["drawer_address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_drawer_address_line_2')"/>");
		arrColumn["drawer_dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_drawer_dom')"/>");
		//arrColumn["drawer_country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_drawer_country')"/>");
		arrColumn["drawer_reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_drawer_reference')"/>");
		arrColumn["remitter_abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_remitter_abbv_name')"/>");
		arrColumn["remitter_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_remitter_name')"/>");
		arrColumn["remitter_address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_remitter_address_line_1')"/>");
		arrColumn["remitter_address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_remitter_address_line_2')"/>");
		arrColumn["remitter_dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_remitter_dom')"/>");
		//arrColumn["remitter_country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_remitter_country')"/>");
		arrColumn["remitter_reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_remitter_reference')"/>");
		
		arrColumn["drawer_address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_drawer_address_line_4')"/>");
		arrColumn["drawee_address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_drawee_address_line_4')"/>");
		
		
		<!-- arrColumn["term_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_term_code')"/>");-->
		arrColumn["docs_send_mode"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_docs_send_mode')"/>");
		arrColumn["dir_coll_letter_flag"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_dir_coll_letter_flag')"/>");
		arrColumn["accpt_adv_send_mode"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_accpt_adv_send_mode')"/>");
		arrColumn["protest_non_paymt"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_protest_non_paymt')"/>");
		arrColumn["protest_non_accpt"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_protest_non_accpt')"/>");
		arrColumn["protest_adv_send_mode"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_protest_adv_send_mode')"/>");
		arrColumn["accpt_defd_flag"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_accpt_defd_flag')"/>");
		arrColumn["store_goods_flag"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_store_goods_flag')"/>");
		
		arrColumn["multi_payment"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_multi_payment')"/>");
		<!-- Payment Tenor, EC, IC fields -->
		arrColumn["paymenttenor@tenor_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tenor_id')"/>");		
		arrColumn["paymenttenor@payment_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_payment_cur_code')"/>", "Currency");
		arrColumn["paymenttenor@payment_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_payment_amt')"/>");
		arrColumn["paymenttenor@tenor_days_type_sight"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tenor_days_type_sight')"/>");
		arrColumn["paymenttenor@tenor_type_details"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tenor_type_details')"/>");
		arrColumn["paymenttenor@draft_text"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_MULITPAYMENT_DRAFT_TEXT')"/>");
		arrColumn["paymenttenor@status"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_status')"/>");
		arrColumn["paymenttenor@tenor_type_details_sight"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tenor_type_details_sight')"/>");
		arrColumn["paymenttenor@tenor_days"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tenor_days')"/>");
		arrColumn["paymenttenor@tenor_period"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tenor_period')"/>");
		arrColumn["paymenttenor@tenor_from_after"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tenor_from_after')"/>");
		arrColumn["paymenttenor@tenor_days_type"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tenor_days_type')"/>");
		arrColumn["paymenttenor@tenor_base_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tenor_base_date')"/>");
		arrColumn["paymenttenor@maturity_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tenor_maturity_date')"/>");
		arrColumn["paymenttenor@tenor_type"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_draft_against')"/>");
		<!-- Payment Tenor, EC, IC fields -->
				
		arrColumn["needs_refer_to"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_needs_refer_to')"/>");
		arrColumn["needs_instr_by_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_needs_instr_by_code')"/>");
		
		arrColumn["paymt_adv_send_mode"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_paymt_adv_send_mode')"/>");
		arrColumn["tenor_desc"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tenor_desc')"/>");
		arrColumn["tenor_unit"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tenor_unit')"/>");
		arrColumn["tenor_event"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tenor_event')"/>");
		arrColumn["tenor_start_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tenor_start_date')"/>");
		<!-- arrColumn["tenor_maturity_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tenor_maturity_date')"/>");-->
		
		arrColumn["tenor"] = new Array("Number", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tenor_in_days')"/>");
		
		arrColumn["waive_chrg_flag"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_waive_chrg_flag')"/>");
		arrColumn["int_rate"] = new Array("Number", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_int_rate')"/>");
		arrColumn["int_start_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_int_start_date')"/>");
		arrColumn["int_maturity_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_int_maturity_date')"/>");
		arrColumn["insr_req_flag"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_insr_req_flag')"/>");
		arrColumn["ic_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ic_cur_code')"/>", "Currency");
		arrColumn["ic_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ic_amt')"/>");
		arrColumn["ic_liab_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ic_liab_amt')"/>");
		arrColumn["ic_type_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ic_type_code')"/>");
		
		arrColumn["ir_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ir_cur_code')"/>", "Currency");
		arrColumn["ir_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ir_amt')"/>");
		arrColumn["ir_liab_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ir_liab_amt')"/>");
		arrColumn["ir_type_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ir_type_code')"/>");
		
		arrColumn["bol_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bol_date')"/>");
		arrColumn["deal_ref_id"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_deal_ref_id')"/>");
		arrColumn["countersign_flag"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_countersign_flag')"/>");
		arrColumn["trans_doc_type_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_trans_doc_type_code')"/>");
		arrColumn["bene_type_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bene_type_code')"/>");
		arrColumn["bene_type_other"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bene_type_other')"/>");
		arrColumn["li_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_li_cur_code')"/>", "Currency");
		arrColumn["li_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_li_amt')"/>");
		arrColumn["li_liab_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_li_liab_amt')"/>");		
		arrColumn["creation_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_creation_date')"/>");		
		arrColumn["tid"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tid')"/>");		
		arrColumn["po_ref_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_po_ref_id')"/>");		
		arrColumn["cpty_ref_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cpty_ref_id')"/>");		
		arrColumn["cpty_bank"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cpty_bank')"/>");		
		arrColumn["role"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_role')"/>");		
		arrColumn["buyer_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_buyer_name')"/>");		
		arrColumn["seller_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_seller_name')"/>");		
		arrColumn["ordered_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ordered_amt')"/>");		
		arrColumn["baseline_stat_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_baseline_stat_code')"/>");		
		arrColumn["baseline_ref_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_baseline_ref_id')"/>");		
		arrColumn["request_for_action"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_request_for_action')"/>");		
		arrColumn["message_type"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_message_type')"/>");
		arrColumn["trans_doc_type_other"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_trans_doc_type_other')"/>");
		arrColumn["lc_ref_id"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_lc_ref_id')"/>");
		arrColumn["advise_mode_code"] = new Array("arrValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_advise_mode_code')"/>");
		<!-- SWIFT 2018 -->
		arrColumn["period_presentation_days"] = new Array("Number", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_period_presentation_days')"/>");
		arrColumn["req_conf_party_flag"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_req_conf_party_flag')"/>");
		<!-- LS Columns -->
		
		arrColumn["allow_multi_cur"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_allow_multi_cur')"/>");
		arrColumn["valid_for_period"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_valid_for_period')"/>");
		arrColumn["valid_for_nb"] = new Array("Number", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_valid_for_nb')"/>");
		arrColumn["valid_from_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_valid_from_date')"/>");
		arrColumn["valid_to_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_valid_to_date')"/>");
		arrColumn["reg_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_reg_date')"/>");
		arrColumn["reg_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_reg_date')"/>");
		arrColumn["original_xml"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_original_xml')"/>");
		arrColumn["master_version"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_master_version')"/>");
		arrColumn["latest_payment_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_latest_payment_date')"/>");
		arrColumn["origin_country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_origin_country')"/>");
		arrColumn["supply_country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_supply_country')"/>");
		arrColumn["bulk_ref_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bulk_ref_id')"/>");
		arrColumn["brch_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_brch_code')"/>");
		arrColumn["auth_reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_auth_reference')"/>");
		arrColumn["further_identification"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_further_identification')"/>");
		arrColumn["additional_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_additional_cur_code')"/>", "Currency");
		arrColumn["ls_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ls_cur_code')"/>", "Currency");
		arrColumn["ls_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ls_amt')"/>");
		arrColumn["ls_def_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ls_def_id')"/>");		
		arrColumn["ls_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ls_name')"/>");
		arrColumn["ls_number"] = new Array("Number", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ls_number')"/>");
		arrColumn["ls_outstanding_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ls_outstanding_amt')"/>");		
		arrColumn["ls_type"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ls_type')"/>");
		arrColumn["ls_liab_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ls_liab_amt')"/>");
		arrColumn["converted_os_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_converted_os_amt')"/>");		
		
		<!-- LSTnx Column -->	
		arrColumn["tnx_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tnx_id')"/>");
		arrColumn["action_req_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_action_req_code')"/>");
		arrColumn["additional_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_additional_amt')"/>");
		arrColumn["bo_tnx_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bo_tnx_id')"/>");
		arrColumn["bo_inp_user_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bo_inp_user_id')"/>");
		arrColumn["bo_release_user_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bo_release_user_id')"/>");
		arrColumn["dest_master_version"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_dest_master_version')"/>");
		arrColumn["inp_user_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_inp_user_id')"/>");
		arrColumn["release_user_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_release_user_id')"/>");
		
		
		
		
		arrColumn["reduction_authorised"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_reduction_authorised')"/>");
		arrColumn["reduction_clause"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_reduction_clause')"/>");
		arrColumn["reduction_clause_other"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_reduction_clause_other')"/>");
		arrColumn["contact_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_contact_name')"/>");
		arrColumn["contact_address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_contact_address_line_1')"/>");
		arrColumn["contact_address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_contact_address_line_2')"/>");
		arrColumn["contact_dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_contact_dom')"/>");
		arrColumn["contact_country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_contact_country')"/>");
		arrColumn["for_account"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_for_account')"/>");
		arrColumn["alt_applicant_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_alt_applicant_name')"/>");
		arrColumn["alt_applicant_address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_alt_applicant_address_line_1')"/>");
		arrColumn["alt_applicant_address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_alt_applicant_address_line_2')"/>");
		arrColumn["alt_applicant_dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_alt_applicant_dom')"/>");
		arrColumn["alt_applicant_country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_alt_applicant_country')"/>");
		arrColumn["consortium"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_consortium')"/>");
		arrColumn["consortium_details"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_consortium_details')"/>");
		arrColumn["net_exposure_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_net_exposure_cur_code')"/>", "Currency");
		arrColumn["net_exposure_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_net_exposure_amt')"/>");
		arrColumn["adv_bank_conf_req"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_adv_bank_conf_req')"/>");
		arrColumn["character_commitment"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_character_commitment')"/>");
		arrColumn["delivery_to"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_delivery_to')"/>");
		arrColumn["delivery_to_other"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_delivery_to_other')"/>");
			
		
		// Inputer/Controler full mane
		arrColumn["Inputter@last_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Inputter@last_name')"/>");
		arrColumn["Inputter@first_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Inputter@first_name')"/>");
		arrColumn["Controller@last_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Controller@last_name')"/>");
		arrColumn["Controller@first_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Controller@first_name')"/>");
		arrColumn["Releaser@last_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Releaser@last_name')"/>");
		arrColumn["Releaser@first_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Releaser@first_name')"/>");
		arrColumn["BOInputter@last_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_BOInputter@last_name')"/>");
		arrColumn["BOInputter@first_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_BOInputter@first_name')"/>");
		arrColumn["BOReleaser@last_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_BOReleaser@last_name')"/>");
		arrColumn["BOReleaser@first_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_BOReleaser@first_name')"/>");
			
		arrColumn["IssuingBank@abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_IssuingBank@abbv_name')"/>");
		arrColumn["IssuingBank@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_IssuingBank@name')"/>");
		arrColumn["IssuingBank@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_IssuingBank@address_line_1')"/>");
		arrColumn["IssuingBank@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_IssuingBank@address_line_2')"/>");
		arrColumn["IssuingBank@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_IssuingBank@dom')"/>");
		arrColumn["IssuingBank@reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_IssuingBank@reference')"/>");
		arrColumn["IssuingBank@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_IssuingBank@country')"/>");
		arrColumn["IssuingBank@address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_IssuingBank@address_line_4')"/>");

		arrColumn["AdvisingBank@abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdvisingBank@abbv_name')"/>");
		arrColumn["AdvisingBank@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdvisingBank@name')"/>");
		arrColumn["AdvisingBank@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdvisingBank@address_line_1')"/>");
		arrColumn["AdvisingBank@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdvisingBank@address_line_2')"/>");
		arrColumn["AdvisingBank@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdvisingBank@dom')"/>");
		arrColumn["AdvisingBank@reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdvisingBank@reference')"/>");
		arrColumn["AdvisingBank@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdvisingBank@country')"/>");
		arrColumn["AdvisingBank@address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdvisingBank@address_line_4')"/>");

		arrColumn["AdviseThruBank@abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdviseThruBank@abbv_name')"/>");
		arrColumn["AdviseThruBank@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdviseThruBank@name')"/>");
		arrColumn["AdviseThruBank@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdviseThruBank@address_line_1')"/>");
		arrColumn["AdviseThruBank@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdviseThruBank@address_line_2')"/>");
		arrColumn["AdviseThruBank@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdviseThruBank@dom')"/>");
		arrColumn["AdviseThruBank@reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdviseThruBank@reference')"/>");
		arrColumn["AdviseThruBank@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdviseThruBank@country')"/>");
		arrColumn["AdviseThruBank@address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdviseThruBank@address_line_4')"/>");
		
		arrColumn["UIAdviseThruBank@abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_UIAdviseThruBank@abbv_name')"/>");
		arrColumn["UIAdviseThruBank@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_UIAdviseThruBank@name')"/>");
		arrColumn["UIAdviseThruBank@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_UIAdviseThruBank@address_line_1')"/>");
		arrColumn["UIAdviseThruBank@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_UIAdviseThruBank@address_line_2')"/>");
		arrColumn["UIAdviseThruBank@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_UIAdviseThruBank@dom')"/>");
		arrColumn["UIAdviseThruBank@reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_UIAdviseThruBank@reference')"/>");
		arrColumn["UIAdviseThruBank@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_UIAdviseThruBank@country')"/>");
		arrColumn["UIAdviseThruBank@address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_UIAdviseThruBank@address_line_4')"/>");
		
		arrColumn["assignee_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_assignee_name')"/>");
		arrColumn["assignee_address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_assignee_address_line_1')"/>");
		arrColumn["assignee_address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_assignee_address_line_2')"/>");
		arrColumn["assignee_dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_assignee_dom')"/>");
		arrColumn["assignee_address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_assignee_address_line_4')"/>");
		arrColumn["assignee_reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_assignee_reference')"/>");
		arrColumn["assignee_country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_assignee_country')"/>");		
		arrColumn["free_format_text"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_free_format_text')"/>");					
		
		<xsl:if test="$swift2023Enabled">
		arrColumn["LocalAdviseThruBank@abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@abbv_name')"/>");
		arrColumn["LocalAdviseThruBank@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@name')"/>");
		arrColumn["LocalAdviseThruBank@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@address_line_1')"/>");
		arrColumn["LocalAdviseThruBank@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@address_line_2')"/>");
		arrColumn["LocalAdviseThruBank@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@dom')"/>");
		arrColumn["LocalAdviseThruBank@reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@reference')"/>");
		arrColumn["LocalAdviseThruBank@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@country')"/>");
		</xsl:if>

		arrColumn["CreditAvailableWithBank@abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CreditAvailableWithBank@abbv_name')"/>");
		arrColumn["CreditAvailableWithBank@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CreditAvailableWithBank@name')"/>");
		arrColumn["CreditAvailableWithBank@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CreditAvailableWithBank@address_line_1')"/>");
		arrColumn["CreditAvailableWithBank@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CreditAvailableWithBank@address_line_2')"/>");
		arrColumn["CreditAvailableWithBank@address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CreditAvailableWithBank@address_line_4')"/>");
		arrColumn["CreditAvailableWithBank@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CreditAvailableWithBank@dom')"/>");
		arrColumn["CreditAvailableWithBank@reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CreditAvailableWithBank@reference')"/>");
		arrColumn["CreditAvailableWithBank@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CreditAvailableWithBank@country')"/>");

		arrColumn["DraweeDetailsBank@abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeDetailsBank@abbv_name')"/>");
		arrColumn["DraweeDetailsBank@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeDetailsBank@name')"/>");
		arrColumn["DraweeDetailsBank@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeDetailsBank@address_line_1')"/>");
		arrColumn["DraweeDetailsBank@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeDetailsBank@address_line_2')"/>");
		arrColumn["DraweeDetailsBank@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeDetailsBank@dom')"/>");
		arrColumn["DraweeDetailsBank@reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeDetailsBank@reference')"/>");
		arrColumn["DraweeDetailsBank@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeDetailsBank@country')"/>");
		arrColumn["DraweeDetailsBank@address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeDetailsBank@address_line_4')"/>");
		
		arrColumn["RemittingBank@abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RemittingBank@abbv_name')"/>");
		arrColumn["RemittingBank@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RemittingBank@name')"/>");
		arrColumn["RemittingBank@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RemittingBank@address_line_1')"/>");
		arrColumn["RemittingBank@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RemittingBank@address_line_2')"/>");
		arrColumn["RemittingBank@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RemittingBank@dom')"/>");
		arrColumn["RemittingBank@reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RemittingBank@reference')"/>");
		arrColumn["RemittingBank@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RemittingBank@country')"/>");
		arrColumn["RemittingBank@address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RemittingBank@address_line_4')"/>");
		arrColumn["RemittingBank@iso_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RemittingBank@iso_code')"/>");
		
		arrColumn["CollectingBank@abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CollectingBank@abbv_name')"/>");
		arrColumn["CollectingBank@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CollectingBank@name')"/>");
		arrColumn["CollectingBank@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CollectingBank@address_line_1')"/>");
		arrColumn["CollectingBank@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CollectingBank@address_line_2')"/>");
		arrColumn["CollectingBank@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CollectingBank@dom')"/>");
		arrColumn["CollectingBank@reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CollectingBank@reference')"/>");
		arrColumn["CollectingBank@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CollectingBank@country')"/>");
		arrColumn["CollectingBank@address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CollectingBank@address_line_4')"/>");
		arrColumn["CollectingBank@iso_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CollectingBank@iso_code')"/>");
		
		
		arrColumn["PresentingBank@abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PresentingBank@abbv_name')"/>");
		arrColumn["PresentingBank@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PresentingBank@name')"/>");
		arrColumn["PresentingBank@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PresentingBank@address_line_1')"/>");
		arrColumn["PresentingBank@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PresentingBank@address_line_2')"/>");
		arrColumn["PresentingBank@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PresentingBank@dom')"/>");
		arrColumn["PresentingBank@reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PresentingBank@reference')"/>");
		arrColumn["PresentingBank@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PresentingBank@country')"/>");
		arrColumn["PresentingBank@contact_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PresentingBank@contact_name')"/>");
		arrColumn["PresentingBank@phone"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PresentingBank@phone')"/>");
		arrColumn["PresentingBank@address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PresentingBank@address_line_4')"/>");
		arrColumn["PresentingBank@iso_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PresentingBank@iso_code')"/>");
		
	
		arrColumn["RecipientBank@abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RecipientBank@abbv_name')"/>");
		arrColumn["RecipientBank@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RecipientBank@name')"/>");
		arrColumn["RecipientBank@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RecipientBank@address_line_1')"/>");
		arrColumn["RecipientBank@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RecipientBank@address_line_2')"/>");
		arrColumn["RecipientBank@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RecipientBank@dom')"/>");
		arrColumn["RecipientBank@reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RecipientBank@reference')"/>");
		arrColumn["RecipientBank@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RecipientBank@country')"/>");
		
		arrColumn["ConfirmingBank@abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ConfirmingBank@abbv_name')"/>");
		arrColumn["ConfirmingBank@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ConfirmingBank@name')"/>");
		arrColumn["ConfirmingBank@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ConfirmingBank@address_line_1')"/>");
		arrColumn["ConfirmingBank@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ConfirmingBank@address_line_2')"/>");
		arrColumn["ConfirmingBank@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ConfirmingBank@dom')"/>");
		arrColumn["ConfirmingBank@reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ConfirmingBank@reference')"/>");
		arrColumn["ConfirmingBank@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ConfirmingBank@country')"/>");
		arrColumn["ConfirmingBank@address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ConfirmingBank@address_line_4')"/>");

		arrColumn["AccountWithBank@abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AccountWithBank@abbv_name')"/>");
		arrColumn["AccountWithBank@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AccountWithBank@name')"/>");
		arrColumn["AccountWithBank@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AccountWithBank@address_line_1')"/>");
		arrColumn["AccountWithBank@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AccountWithBank@address_line_2')"/>");
		arrColumn["AccountWithBank@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AccountWithBank@dom')"/>");
		arrColumn["AccountWithBank@reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AccountWithBank@reference')"/>");
		arrColumn["AccountWithBank@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AccountWithBank@country')"/>");
		arrColumn["AccountWithBank@iso_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AccountWithBank@iso_code')"/>");
		
		
		arrColumn["PayThroughBank@abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PayThroughBank@abbv_name')"/>");
		arrColumn["PayThroughBank@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PayThroughBank@name')"/>");
		arrColumn["PayThroughBank@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PayThroughBank@address_line_1')"/>");
		arrColumn["PayThroughBank@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PayThroughBank@address_line_2')"/>");
		arrColumn["PayThroughBank@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PayThroughBank@dom')"/>");
		arrColumn["PayThroughBank@reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PayThroughBank@reference')"/>");
		arrColumn["PayThroughBank@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PayThroughBank@country')"/>");
		arrColumn["PayThroughBank@iso_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PayThroughBank@iso_code')"/>");

		arrColumn["CorrespondentBank@abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CorrespondentBank@abbv_name')"/>");
		arrColumn["CorrespondentBank@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CorrespondentBank@name')"/>");
		arrColumn["CorrespondentBank@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CorrespondentBank@address_line_1')"/>");
		arrColumn["CorrespondentBank@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CorrespondentBank@address_line_2')"/>");
		arrColumn["CorrespondentBank@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CorrespondentBank@dom')"/>");
		arrColumn["CorrespondentBank@reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CorrespondentBank@reference')"/>");
		arrColumn["CorrespondentBank@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CorrespondentBank@country')"/>");

		arrColumn["BuyerBank@abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_BuyerBank@abbv_name')"/>");
		arrColumn["BuyerBank@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_BuyerBank@name')"/>");
		arrColumn["BuyerBank@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_BuyerBank@address_line_1')"/>");
		arrColumn["BuyerBank@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_BuyerBank@address_line_2')"/>");
		arrColumn["BuyerBank@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_BuyerBank@dom')"/>");
		arrColumn["BuyerBank@reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_BuyerBank@reference')"/>");
		arrColumn["BuyerBank@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_BuyerBank@country')"/>");

		arrColumn["SellerBank@abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_SellerBank@abbv_name')"/>");
		arrColumn["SellerBank@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_SellerBank@name')"/>");
		arrColumn["SellerBank@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_SellerBank@address_line_1')"/>");
		arrColumn["SellerBank@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_SellerBank@address_line_2')"/>");
		arrColumn["SellerBank@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_SellerBank@dom')"/>");
		arrColumn["SellerBank@reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_SellerBank@reference')"/>");
		arrColumn["SellerBank@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_SellerBank@country')"/>");
		
		<xsl:if test="$swift2019Enabled">
			arrColumn["req_conf_party"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_req_conf_party_flag')"/>");
		</xsl:if>
		
		<!-- SWIFT 2018 -->
		arrColumn["RequestedConfirmationParty@abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RequestedConfirmationParty@abbv_name')"/>");
		arrColumn["RequestedConfirmationParty@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RequestedConfirmationParty@name')"/>");
		arrColumn["RequestedConfirmationParty@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RequestedConfirmationParty@address_line_1')"/>");
		arrColumn["RequestedConfirmationParty@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RequestedConfirmationParty@address_line_2')"/>");
		arrColumn["RequestedConfirmationParty@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RequestedConfirmationParty@dom')"/>");
		<xsl:if test="$swift2019Enabled">
			arrColumn["RequestedConfirmationParty@address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RequestedConfirmationParty@address_line_4')"/>");
		</xsl:if>
		arrColumn["RequestedConfirmationParty@iso_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RequestedConfirmationParty@iso_code')"/>");
		arrColumn["RequestedConfirmationParty@reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RequestedConfirmationParty@reference')"/>");
		arrColumn["RequestedConfirmationParty@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RequestedConfirmationParty@country')"/>");

		arrColumn["Narrative@goodsDesc"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@goodsDesc')"/>", "CLOB");
		arrColumn["Narrative@docsRequired"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@docsRequired')"/>", "CLOB");
		arrColumn["Narrative@additionalInstructions"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@additionalInstructions')"/>", "CLOB");
		<!-- SWIFT 2018 -->
		arrColumn["Narrative@splPaymentBeneficiary"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@splPaymentBeneficiary')"/>", "CLOB");
		arrColumn["Narrative@splPaymentReceiving"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@splPaymentReceiving')"/>", "CLOB");
		arrColumn["Narrative@legacyPartialShipment"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@legacyPartialShipment')"/>", "CLOB");
		arrColumn["Narrative@legacyTranShipment"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@legacyTranShipment')"/>", "CLOB");
		arrColumn["Narrative@legacyPeriodOfPresentation"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@legacyPeriodOfPresentation')"/>", "CLOB");
		arrColumn["Narrative@legacyMaxCreditAmount"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@legacyMaxCreditAmount')"/>", "CLOB");
		arrColumn["Narrative@chargesDetails"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@chargesDetails')"/>", "CLOB");
		arrColumn["Narrative@additionalAmount"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@additionalAmount')"/>", "CLOB");
		arrColumn["Narrative@paymentInstructions"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@paymentInstructions')"/>", "CLOB");
		arrColumn["Narrative@periodOfPresentation"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@periodOfPresentation')"/>", "CLOB");
		arrColumn["Narrative@shipmentPeriod"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@shipmentPeriod')"/>", "CLOB");
		arrColumn["Narrative@senderToReceiver"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@senderToReceiver')"/>", "CLOB");
		arrColumn["Narrative@fullDetails"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@fullDetails')"/>", "CLOB");
		arrColumn["Narrative@boComment"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@boComment')"/>", "CLOB");
		arrColumn["Narrative@freeFormatText"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@freeFormatText')"/>", "CLOB");
		arrColumn["Narrative@amdDetails"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@amdDetails')"/>", "CLOB");
		arrColumn["Narrative@goodsDesc"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@goodsDesc')"/>", "CLOB");
		arrColumn["Narrative@return_comments"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@return_comments')"/>", "CLOB");
		arrColumn["Narrative@amendCharges"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@amendCharges')"/>", "CLOB");
		arrColumn["Narrative@presentationInstructions"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@presentationInstructions')"/>", "CLOB");
		arrColumn["Narrative@additionalAmountCU"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@additionalAmountCU')"/>", "CLOB");
		arrColumn["Narrative@presentationInstructionCU"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@presentationInstructionCU')"/>", "CLOB");
		arrColumn["Narrative@underlyingTnxDetailsCU"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@underlyingTnxDetailsCU')"/>", "CLOB");
		arrColumn["Narrative@undertakingTermsConditionCU"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@undertakingTermsConditionCU')"/>", "CLOB");
		arrColumn["Narrative@paymentDetails"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@paymentDetails')"/>", "CLOB");
		arrColumn["Narrative@goodsDescription"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@goodsDesc')"/>", "CLOB");
		<xsl:if test="$swift2023Enabled and defaultresource:getResource('DISPLAY_EL_NARRATIVE') = 'true'">
		arrColumn["Narrative@intermediaryBank"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_NARRATIVE_INTERMEDIARY_BANK')"/>", "CLOB");	
        arrColumn["Narrative@transferringBank"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_NARRATIVE_TRANSFERRING_BANK')"/>", "CLOB");	
        </xsl:if>	
		<!-- Swift 2020 SI Columns -->
		<xsl:choose>	
			<xsl:when test="$swift2019Enabled">
				arrColumn["Narrative@transferDetails"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@transferDetails')"/>", "CLOB");
				arrColumn["Narrative@deliveryTo"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@deliveryTo')"/>", "CLOB");
				arrColumn["Narrative@underlyingTransactionDetails"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@underlyingTransactionDetails')"/>", "CLOB");
				arrColumn["Narrative@textOfUndertaking"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Narrative@textOfUndertaking')"/>", "CLOB");
			</xsl:when>
		</xsl:choose>
		arrColumn["AllowanceTaxMaster@amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AllowanceTaxMaster@amt')"/>");
		arrColumn["AllowanceTaxMaster@cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AllowanceTaxMaster@cur_code')"/>","Currency");
		arrColumn["AllowanceTaxMaster@rate"] = new Array("Number", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AllowanceTaxMaster@rate')"/>");
		arrColumn["AllowanceTaxMaster@type"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AllowanceTaxMaster@type')"/>");
		arrColumn["AllowanceTax@amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AllowanceTaxMaster@amt')"/>");
		arrColumn["AllowanceTax@cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AllowanceTaxMaster@cur_code')"/>","Currency");
		arrColumn["AllowanceTax@rate"] = new Array("Number", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AllowanceTaxMaster@rate')"/>");
		arrColumn["AllowanceTax@type"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AllowanceTaxMaster@type')"/>");
		
		arrColumn["Charge@chrg_code"] = new Array("AvailableChargeCode", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Charge@chrg_code')"/>");
		arrColumn["Charge@amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Charge@amt')"/>");
		arrColumn["Charge@cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Charge@cur_code')"/>", "Currency");
		arrColumn["Charge@status"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Charge@status')"/>");
		arrColumn["Charge@additional_comment"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Charge@additional_comment')"/>");
		arrColumn["Charge@settlement_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Charge@settlement_date')"/>");
		arrColumn["Charge@chrg_type"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Charge@chrg_type')"/>");
		
		arrColumn["Document@code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Document@code')"/>");
		arrColumn["Document@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Document@name')"/>");
		arrColumn["Document@first_mail"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Document@first_mail')"/>");
		arrColumn["Document@second_mail"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Document@second_mail')"/>");
		arrColumn["Document@total"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Document@total')"/>");
		arrColumn["Document@doc_no"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Document@doc_no')"/>");
		arrColumn["Document@doc_date"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Document@doc_date')"/>");
		
		// Object Data
		<!-- arrColumn["ObjectDataString@po_ref_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ObjectDataString@po_ref_id')"/>");
		 -->
		arrColumn["ObjectDataNumber@counterparty_nb"] = new Array("Number", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ObjectDataNumber@counterparty_nb')"/>");
		arrColumn["ObjectDataString@objectdata_counterparty_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ObjectDataString@objectdata_counterparty_name')"/>");
		arrColumn["TemplateObjectDataString@objectdata_counterparty_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_TemplateObjectDataString@objectdata_counterparty_name')"/>");
		arrColumn["TemplateObjectDataNumber@counterparty_nb"] = new Array("Number", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_TemplateObjectDataNumber@counterparty_nb')"/>");
		arrColumn["ObjectDataString@purchase_order"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_purchase_order')"/>");
				
		//Linked License Columns
		arrColumn["ProductLicenseLink@ls_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ProductLicenseLink@ls_amt')"/>");
		arrColumn["ProductLicenseLink@ls_number"] = new Array("Number", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ProductLicenseLink@ls_number')"/>");
		arrColumn["ProductLicenseLink@ls_os_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ProductLicenseLink@ls_os_amt')"/>");
		arrColumn["ProductLicenseLink@converted_os_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ProductLicenseLink@converted_os_amt')"/>");
		arrColumn["ProductLicenseLink@allow_overdraw"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ProductLicenseLink@allow_overdraw')"/>");
		arrColumn["ProductLicenseLink@License@ls_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ProductLicenseLink@License@ls_cur_code')"/>", "Currency");
		arrColumn["ProductLicenseLink@License@valid_to_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ProductLicenseLink@License@valid_to_date')"/>");
		arrColumn["ProductLicenseLink@License@beneficiary_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ProductLicenseLink@License@beneficiary_name')"/>");	
		arrColumn["ProductLicenseLink@License@LicenseDefinition@allow_multi_ls"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ProductLicenseLink@License@LicenseDefinition@allow_multi_ls')"/>");
		
		arrColumn["ProductLicenseLink@LicenseMaster@ls_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ProductLicenseLink@License@ls_cur_code')"/>", "Currency");
		arrColumn["ProductLicenseLink@LicenseMaster@valid_to_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ProductLicenseLink@License@valid_to_date')"/>");
		arrColumn["ProductLicenseLink@LicenseMaster@beneficiary_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ProductLicenseLink@License@beneficiary_name')"/>");	
		arrColumn["ProductLicenseLink@LicenseMaster@LicenseDefinition@allow_multi_ls"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ProductLicenseLink@License@LicenseDefinition@allow_multi_ls')"/>");	
		
		
		//Template BG
		arrColumn["TemplateIssuedUndertaking@template_description"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_TemplateIssuedUndertaking@template_description')"/>");
		
		arrColumn["CrossReference@ref_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_PARENT_REFERENCE')"/>");									
					
    	// Audit columns
    	arrColumn["date_time"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_date_time')"/>");
		arrColumn["action_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_action_code')"/>");
		arrColumn["action_code_derived"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_action_code_derived')"/>");
		arrColumn["result"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_result')"/>");
		arrColumn["AuditItem@context"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_context')"/>");
		arrColumn["User@login_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_User@login_id')"/>");
		arrColumn["User@first_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_User@first_name')"/>");
		arrColumn["User@last_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_User@last_name')"/>");
		arrColumn["Company@abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Company@abbv_name')"/>");
		arrColumn["Company@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Company@name')"/>");
		arrColumn["ip_addr"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'AUDIT_IPADDRESS')"/>");
   		 <!-- counterparty columns -->
		arrColumn["Counterparty@counterparty_act_no"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_counterparty_act_no')"/>");
		arrColumn["Counterparty@counterparty_reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_counterparty_reference')"/>");
		arrColumn["Counterparty@counterparty_address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_counterparty_address_line_1')"/>");
		arrColumn["Counterparty@counterparty_address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_counterparty_address_line_2')"/>");
		arrColumn["Counterparty@counterparty_country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_counterparty_country')"/>");
		arrColumn["Counterparty@counterparty_abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_counterparty_abbv_name')"/>");
		arrColumn["Counterparty@counterparty_act_iso_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_counterparty_act_iso_code')"/>");
		arrColumn["Counterparty@counterparty_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_counterparty_name')"/>");
		arrColumn["Counterparty@counterparty_dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_counterparty_dom')"/>");
		arrColumn["Counterparty@counterparty_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_counterparty_amt')"/>");
		arrColumn["Counterparty@counterparty_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_counterparty_cur_code')"/>");
		arrColumn["Counterparty@cpty_bank_swift_bic_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cpty_bank_swift_bic_code')"/>");
		arrColumn["Counterparty@cpty_bank_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cpty_bank_code')"/>");
		arrColumn["Counterparty@cpty_bank_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cpty_bank_name')"/>");
		arrColumn["Counterparty@cpty_bank_address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cpty_bank_address_line_1')"/>");
		arrColumn["Counterparty@cpty_bank_address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cpty_bank_address_line_2')"/>");
		arrColumn["Counterparty@cpty_bank_dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cpty_bank_dom')"/>");
		arrColumn["Counterparty@cpty_branch_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cpty_branch_code')"/>");
		arrColumn["Counterparty@cpty_branch_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cpty_branch_name')"/>");
		arrColumn["Counterparty@cpty_branch_address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cpty_branch_address_line_1')"/>");
		arrColumn["Counterparty@cpty_branch_address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cpty_branch_address_line_2')"/>");

		// Purchase Order columns
		arrColumn["link_ref_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_link_ref_id')"/>");
		arrColumn["issuer_ref_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_issuer_ref_id')"/>");
 		arrColumn["issuer_ref_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_invoice_ref')"/>");
		arrColumn["buyer_abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_buyer_abbv_name')"/>");
		arrColumn["buyer_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_buyer_name')"/>");
		arrColumn["buyer_bei"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_buyer_bei')"/>");
		arrColumn["buyer_bank_bic"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_buyer_bank_bic')"/>");
		arrColumn["buyer_street_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_buyer_street_name')"/>");
		arrColumn["buyer_post_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_buyer_post_code')"/>");
		arrColumn["buyer_town_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_buyer_town_name')"/>");
		arrColumn["buyer_country_sub_div"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_buyer_country_sub_div')"/>");
		arrColumn["buyer_country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_buyer_country')"/>");
		arrColumn["buyer_reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_buyer_reference')"/>");
		arrColumn["seller_abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_seller_abbv_name')"/>");
		arrColumn["seller_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_seller_name')"/>");
		arrColumn["seller_bei"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_seller_bei')"/>");
		arrColumn["seller_bank_bic"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_seller_bank_bic')"/>");
		arrColumn["seller_street_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_seller_street_name')"/>");
		arrColumn["seller_post_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_seller_post_code')"/>");
		arrColumn["seller_town_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_seller_town_name')"/>");
		arrColumn["seller_country_sub_div"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_seller_country_sub_div')"/>");
		arrColumn["seller_country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_seller_country')"/>");
		arrColumn["seller_reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_seller_reference')"/>");
		arrColumn["bill_to_abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bill_to_abbv_name')"/>");
		arrColumn["bill_to_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bill_to_name')"/>");
		arrColumn["bill_to_bei"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bill_to_bei')"/>");
		arrColumn["bill_to_street_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bill_to_street_name')"/>");
		arrColumn["bill_to_post_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bill_to_post_code')"/>");
		arrColumn["bill_to_town_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bill_to_town_name')"/>");
		arrColumn["bill_to_country_sub_div"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bill_to_country_sub_div')"/>");
		arrColumn["bill_to_country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bill_to_country')"/>");
		arrColumn["ship_to_abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ship_to_abbv_name')"/>");
		arrColumn["ship_to_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ship_to_name')"/>");
		arrColumn["ship_to_bei"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ship_to_bei')"/>");
		arrColumn["ship_to_street_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ship_to_street_name')"/>");
		arrColumn["ship_to_post_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ship_to_post_code')"/>");
		arrColumn["ship_to_town_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ship_to_town_name')"/>");
		arrColumn["ship_to_country_sub_div"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ship_to_country_sub_div')"/>");
		arrColumn["ship_to_country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ship_to_country')"/>");
		arrColumn["consgn_abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_consgn_abbv_name')"/>");
		arrColumn["consgn_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_consgn_name')"/>");
		arrColumn["consgn_bei"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_consgn_bei')"/>");
		arrColumn["consgn_street_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_consgn_street_name')"/>");
		arrColumn["consgn_post_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_consgn_post_code')"/>");
		arrColumn["consgn_town_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_consgn_town_name')"/>");
		arrColumn["consgn_country_sub_div"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_consgn_country_sub_div')"/>");
		arrColumn["consgn_country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_consgn_country')"/>");
		arrColumn["goods_desc"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_goods_desc')"/>");
		arrColumn["part_ship"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_part_ship')"/>");
		arrColumn["tran_ship"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tran_ship')"/>");
		arrColumn["last_ship_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_last_ship_date')"/>");
		arrColumn["nb_mismatch"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_nb_mismatch')"/>");
		arrColumn["full_match"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_full_match')"/>");
		arrColumn["total_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_total_amt')"/>");
		arrColumn["total_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_total_cur_code')"/>");
		arrColumn["total_net_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_total_net_amt')"/>");
		arrColumn["total_net_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_total_net_cur_code')"/>");
		arrColumn["order_total_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_order_total_amt')"/>");
		arrColumn["order_total_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_order_total_cur_code')"/>");
		arrColumn["order_total_net_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_order_total_net_amt')"/>");
		arrColumn["order_total_net_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_order_total_net_cur_code')"/>");
		arrColumn["accpt_total_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_accpt_total_amt')"/>");
		arrColumn["accpt_total_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_accpt_total_cur_code')"/>");
		arrColumn["accpt_total_net_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_accpt_total_net_amt')"/>");
		arrColumn["accpt_total_net_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_accpt_total_net_cur_code')"/>");
		arrColumn["liab_total_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_liab_total_amt')"/>");
		arrColumn["liab_total_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_liab_total_cur_code')"/>");
		arrColumn["liab_total_net_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_liab_total_net_amt')"/>");
		arrColumn["liab_total_net_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_liab_total_net_cur_code')"/>");
		arrColumn["fin_inst_bic"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_fin_inst_bic')"/>");
		arrColumn["fin_inst_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_fin_inst_name')"/>");
		arrColumn["fin_inst_street_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_fin_inst_street_name')"/>");
		arrColumn["fin_inst_post_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_fin_inst_post_code')"/>");
		arrColumn["fin_inst_town_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_fin_inst_town_name')"/>");
		arrColumn["fin_inst_country_sub_div"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_fin_inst_country_sub_div')"/>");
		arrColumn["fin_inst_country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_fin_inst_country')"/>");
		arrColumn["seller_account_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_seller_account_name')"/>");
		arrColumn["seller_account_iban"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_seller_account_iban')"/>");
		arrColumn["seller_account_bban"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_seller_account_bban')"/>");
		arrColumn["seller_account_upic"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_seller_account_upic')"/>");
		arrColumn["seller_account_dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_seller_account_dom')"/>");
		arrColumn["seller_account_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_seller_account_id')"/>");
		arrColumn["reqrd_commercial_dataset"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_reqrd_commercial_dataset')"/>");
		arrColumn["reqrd_transport_dataset"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_reqrd_transport_dataset')"/>");
		arrColumn["last_match_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_last_match_date')"/>");
		//arrColumn["submitr_bic"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_submitr_bic')"/>");
		//arrColumn["data_set_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_data_set_id')"/>");
		arrColumn["freight_charges_type"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_freight_charges_type')"/>");
		//arrColumn["version"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_version')"/>");
		arrColumn["line_item_number"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_line_item_number')"/>");
		arrColumn["po_ref_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_po_ref_id')"/>");
		arrColumn["qty_unit_measr_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_qty_unit_measr_code')"/>");
		arrColumn["qty_other_unit_measr"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_qty_other_unit_measr')"/>");
		arrColumn["qty_val"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_qty_val')"/>");
		arrColumn["qty_factor"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_qty_factor')"/>");
		arrColumn["qty_tol_pstv_pct"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_qty_tol_pstv_pct')"/>");
		arrColumn["qty_tol_neg_pct"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_qty_tol_neg_pct')"/>");
		arrColumn["price_unit_measr_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_price_unit_measr_code')"/>");
		arrColumn["price_other_unit_measr"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_price_other_unit_measr')"/>");
		arrColumn["price_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_price_amt')"/>");
		arrColumn["price_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_price_cur_code')"/>");
		arrColumn["price_factor"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_price_factor')"/>");
		arrColumn["price_tol_pstv_pct"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_price_tol_pstv_pct')"/>");
		arrColumn["price_tol_neg_pct"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_price_tol_neg_pct')"/>");
		arrColumn["product_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_product_name')"/>");
		arrColumn["product_orgn"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_product_orgn')"/>");
		
		//New Invoice columns
		arrColumn["adjustment_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_adjustment_cur_code')"/>");
		arrColumn["adjustment_direction"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_adjustment_direction')"/>");
		arrColumn["charges_repayment_amt"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_charges_repayment_amt')"/>");
		arrColumn["charges_repayment_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_charges_repayment_cur_code')"/>");
		arrColumn["face_total_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_face_total_cur_code')"/>");
		arrColumn["finance_repayment_action"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_finance_repayment_action')"/>");
		arrColumn["finance_repayment_amt"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_finance_repayment_amt')"/>");
		arrColumn["finance_repayment_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_finance_repayment_cur_code')"/>");
		arrColumn["finance_repayment_eligible"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_finance_repayment_eligible')"/>");
		arrColumn["finance_requested_amt"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_finance_requested_amt')"/>");
		arrColumn["finance_requested_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_finance_requested_cur_code')"/>");
		arrColumn["fin_date"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_fin_date')"/>");
		arrColumn["fin_due_date"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_fin_due_date')"/>");
		arrColumn["interest_repayment_amt"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_interest_repayment_amt')"/>");
		arrColumn["interest_repayment_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_interest_repayment_cur_code')"/>");
		arrColumn["outstanding_repayment_amt"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_outstanding_repayment_amt')"/>");
		arrColumn["outstanding_repayment_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_outstanding_repayment_cur_code')"/>");		
		arrColumn["repay_date"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_repay_date')"/>");
		arrColumn["total_repaid_amt"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_total_repaid_amt')"/>");
		arrColumn["total_repaid_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_total_repaid_cur_code')"/>");
		arrColumn["total_adjustments"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_total_adjustments')"/>");
		arrColumn["inv_eligible_amt"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_inv_eligible_amt')"/>");
		arrColumn["inv_eligible_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_inv_eligible_cur_code')"/>");
		arrColumn["inv_eligible_pct"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_inv_eligible_pct')"/>");
		arrColumn["bulk_ref_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bulk_ref_id')"/>");
		arrColumn["bulk_tnx_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bulk_tnx_id')"/>");
		arrColumn["finance_amt"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_finance_amt')"/>");
		arrColumn["finance_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_finance_cur_code')"/>");
		arrColumn["finance_requested_flag"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_finance_requested_flag')"/>");
        // IP- Settlement - Collections
        arrColumn["settlement_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_settlement_amt')"/>");
		arrColumn["settlement_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_settlement_cur_code')"/>");
		arrColumn["settlement_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_settlement_date')"/>");
		arrColumn["settlement_percentage"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_settlement_percentage')"/>");
		arrColumn["collection_req_flag"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_collection_req_flag')"/>");
        //CREDIT NOTE Columns
        arrColumn["cn_reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cn_reference')"/>");
        arrColumn["cn_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cn_amt')"/>");
        arrColumn["cn_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cn_cur_code')"/>");
        arrColumn["tnx_val_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tnx_val_date')"/>");
        // credit note Invoices
        arrColumn["credit_note_invoice@invoice_ref_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_credit_note_invoice@invoice_ref_id')"/>");
        arrColumn["credit_note_invoice@invoice_reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_credit_note_invoice@invoice_reference')"/>");
        arrColumn["credit_note_invoice@invoice_currency"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_credit_note_invoice@invoice_currency')"/>");
        arrColumn["credit_note_invoice@invoice_amount"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_credit_note_invoice@invoice_amount')"/>");
        arrColumn["credit_note_invoice@invoice_settlement_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_credit_note_invoice@invoice_settlement_amt')"/>");
        
		arrColumn["ObjectDataString@mur_codes_sent"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ObjectDataString@mur_codes_sent')"/>");
		arrColumn["ObjectDataString@mur_codes_ack"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ObjectDataString@mur_codes_ack')"/>");	
		arrColumn["ObjectDataString@mur_codes_nak"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ObjectDataString@mur_codes_nak')"/>");
		arrColumn["ObjectDataString@delivery_notification"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ObjectDataString@delivery_notification')"/>");

		// Cash columns
		arrColumn["fx_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_fx_cur_code')"/>");
		arrColumn["fx_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_fx_amt')"/>");
		arrColumn["near_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_near_amt')"/>");
		arrColumn["fx_liab_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_fx_liab_amt')"/>");
		arrColumn["fx_type"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_fx_type')"/>");
		arrColumn["counter_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_counter_cur_code')"/>");
		arrColumn["counter_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_counter_amt')"/>");
		arrColumn["near_counter_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_near_counter_amt')"/>");
		arrColumn["rate"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_rate')"/>");
		arrColumn["near_rate"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_near_rate')"/>");
		arrColumn["contract_type"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_contract_type')"/>");
		arrColumn["trade_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_trade_id')"/>");
		arrColumn["near_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_near_date')"/>");
		arrColumn["option_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_option_date')"/>");
		
		// Loan columns
		arrColumn["borrower_abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_borrower_abbv_name')"/>");
		arrColumn["borrower_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_borrower_name')"/>");
		arrColumn["borrower_address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_borrower_address_line_1')"/>");
		arrColumn["borrower_address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_borrower_address_line_2')"/>");
		arrColumn["borrower_dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_borrower_dom')"/>");
		//arrColumn["borrower_country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_borrower_country')"/>");
		arrColumn["borrower_reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_borrower_reference')"/>");
		arrColumn["fcn"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_fcn')"/>");
		arrColumn["ln_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ln_amt')"/>");
		arrColumn["ln_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ln_cur_code')"/>");		
		arrColumn["ln_liab_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ln_liab_amt')"/>");
		arrColumn["ln_maturity_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ln_maturity_date')"/>");		
		arrColumn["pricing_option"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_pricing_option')"/>");
		arrColumn["repricing_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_repricing_date')"/>");
		arrColumn["repricing_frequency"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_repricing_frequency')"/>");		
		arrColumn["risk_type"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_risk_type')"/>");
		arrColumn["effective_date"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_effective_date')"/>");
		arrColumn["bo_ref_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bo_ref_id')"/>");

		// Term Deposit columns
		arrColumn["td_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_td_cur_code')"/>");
		arrColumn["td_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_td_amt')"/>");
		arrColumn["td_liab_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_td_liab_amt')"/>");
		arrColumn["td_type"] = new Array("AvailableTDType", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_td_type')"/>");
		arrColumn["interest"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_interest')"/>");
		arrColumn["total_with_interest"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_total_with_interest')"/>");
		arrColumn["interest_capitalisation"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_interest_capitalisation')"/>");
		arrColumn["la_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_la_cur_code')"/>");
		arrColumn["la_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_la_amt')"/>");
		arrColumn["la_liab_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_la_liab_amt')"/>");
		arrColumn["la_type"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_la_type')"/>");
		arrColumn["ObjectDataString@maturity_instruction_name"] = new Array("AvailableTDInstructionsType", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_maturity_instruction')"/>");
		arrColumn["value_date_term_number"] = new Array("AvailableTDTenorNumber", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_value_date_term_number')"/>");
		arrColumn["value_date_term_code"] = new Array("AvailableTDTenorCode", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_value_date_term_code')"/>");
		
		//Bulk columns
		arrColumn["action_req_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_action_req_code')"/>");
		arrColumn["applicant_act_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_applicant_act_cur_code')"/>");
		arrColumn["applicant_act_desc"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_applicant_act_desc')"/>");
		arrColumn["applicant_act_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_applicant_act_name')"/>");
		arrColumn["record_number"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_record_number')"/>");
		arrColumn["description"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_description')"/>");
		arrColumn["child_product_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_child_product_code')"/>");
		arrColumn["child_sub_product_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_child_sub_product_code')"/>");
		arrColumn["bk_highest_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bk_highest_amt')"/>");
		arrColumn["bk_total_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bk_total_amt')"/>");
		arrColumn["bk_type"] = new Array("AvailableBulkType", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bk_type')"/>");
		arrColumn["ObjectDataString@payroll_type"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_payroll_type')"/>");
		arrColumn["bulk_ref_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bulk_ref_id')"/>");
		arrColumn["template_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_template_id')"/>");
		arrColumn["applicant_abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_applicant_abbv_name')"/>");
		arrColumn["upload_file_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_upload_file_id')"/>");
		arrColumn["value_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_value_date')"/>");
		arrColumn["batch_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_batch_id')"/>");
		arrColumn["bulk_tnx_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bulk_tnx_id')"/>");
		//New Bulk columns		
		arrColumn["bk_fin_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bk_fin_amt')"/>");
		arrColumn["bk_fin_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bk_fin_cur_code')"/>");
		arrColumn["child_product_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_child_product_code')"/>");
		arrColumn["bk_repay_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bk_repay_date')"/>");
		arrColumn["bk_repaid_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bk_repaid_amt')"/>");
		arrColumn["bk_repaid_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bk_repaid_cur_code')"/>");
				
		// Account Statement Line columns
		//arrColumn["line_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ACCOUNT_STATEMENT_LINE_ID')"/>");
		arrColumn["post_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ACCOUNT_STATEMENT_LINE_POST_DATE')"/>");
		arrColumn["type"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ACCOUNT_STATEMENT_LINE_TYPE')"/>");
		arrColumn["entry_type"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ACCOUNT_STATEMENT_LINE_ENTRY_TYPE')"/>");
		arrColumn["description"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ACCOUNT_STATEMENT_LINE_DESCRIPTION')"/>");
		arrColumn["runbal_booked"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ACCOUNT_STATEMENT_LINE_RUNBAL_BOOKED')"/>");
		arrColumn["runbal_cleared"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ACCOUNT_STATEMENT_LINE_RUNBAL_CLEARED')"/>");
		//arrColumn["Statement@statement_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ACCOUNT_STATEMENT_ID')"/>");
		arrColumn["Statement@type"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ACCOUNT_STATEMENT_TYPE')"/>");
		arrColumn["Statement@reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ACCOUNT_STATEMENT_REF')"/>");
		arrColumn["Statement@description"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ACCOUNT_STATEMENT_DESC')"/>");
		arrColumn["reference_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ACCOUNT_STATEMENT_REFERENCE_1')"/>");
		arrColumn["reference_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ACCOUNT_STATEMENT_REFERENCE_2')"/>");
		arrColumn["reference_3"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ACCOUNT_STATEMENT_REFERENCE_3')"/>");
		arrColumn["reference_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ACCOUNT_STATEMENT_REFERENCE_4')"/>");
		arrColumn["reference_5"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ACCOUNT_STATEMENT_REFERENCE_5')"/>");
		arrColumn["deposit"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DEPOSIT')"/>");
		arrColumn["withdrawal"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_WITHDRAWAL')"/>");
        arrColumn["Statement@Account@account_no"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ACCOUNT_NO')"/>");
		arrColumn["bo_ref_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bo_ref_id1')"/>");
		
		// Account Statement columns
		arrColumn["account@account_no"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ACCOUNT_NO')"/>");
		arrColumn["line@value_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_value_date')"/>");
		arrColumn["line@cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cur_code')"/>", "Currency");
		arrColumn["line@amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_amt')"/>");
		arrColumn["line@type"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ACCOUNT_STATEMENT_LINE_TYPE')"/>");
		arrColumn["line@cust_ref_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cust_ref_id')"/>");
		arrColumn["line@bo_ref_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bo_ref_id')"/>");
		arrColumn["line@entry_type"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ACCOUNT_STATEMENT_LINE_ENTRY_TYPE')"/>");
		arrColumn["line@description"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ACCOUNT_STATEMENT_LINE_DESCRIPTION')"/>");
		arrColumn["line@runbal_booked"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ACCOUNT_STATEMENT_LINE_RUNBAL_BOOKED')"/>");
		arrColumn["line@runbal_cleared"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ACCOUNT_STATEMENT_LINE_RUNBAL_CLEARED')"/>");
		arrColumn["line@post_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ACCOUNT_STATEMENT_LINE_POST_DATE')"/>");
		arrColumn["line@deposit"] = new Array("Amount", "Deposit");
		arrColumn["line@withdrawal"] = new Array("Amount", "Withdrawl");
		arrColumn["line@entity"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_entity')"/>");

		
		// Sweep columns
		arrColumn["concentration_account_no"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SP_CONCENTRATIION_ACCT')"/>");
		arrColumn["concentration_account_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SP_CONCENTRATIION_CUR_CODE')"/>");
		arrColumn["sweeping_description"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SP_DESCRIPTION')"/>");
		arrColumn["sweep_method"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SP_METHOD')"/>");
		arrColumn["start_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SP_START_DATE')"/>");
		arrColumn["end_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SP_END_DATE')"/>");
		arrColumn["ceiling_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SP_CEILING_AMT')"/>");
		arrColumn["ceiling_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SP_CEILING_CUR_CODE')"/>");
		arrColumn["floor_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SP_FLOOR_AMT')"/>");
		arrColumn["floor_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_SP_FLOOR_CUR_CODE')"/>");
		arrColumn["ObjectDataString@sub_product_code_text"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ObjectDataString@sub_product_code_text')"/>");
		
		arrColumn["ObjectDataDate@extend_pay_date"]    = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_extend_pay_date')"/>");
		arrColumn["ObjectDataDate@latest_date_reply"]    = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_latest_date_reply')"/>");	
		// Attchment columns
		arrColumn["Attachment@title"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Attachment@title')"/>");
		arrColumn["Attachment@description"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Attachment@description')"/>");
		arrColumn["Attachment@file_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Attachment@file_name')"/>");
		arrColumn["Attachment@type"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Attachment@type')"/>");
		arrColumn["Attachment@status"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Attachment@status')"/>");
		arrColumn["Attachment@file_size"] = new Array("Number", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Attachment@file_size')"/>");
		// Issued Stand by LC type columns
		arrColumn["product_type_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'STANDBY_ISSUED_TYPE')"/>");
		arrColumn["stand_by_lc_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'STANDBY_ISSUED_ID')"/>");
		arrColumn["standby_rule_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'RULE_APPLICABLE')"/>");
		arrColumn["final_expiry_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'RENEWAL_FINAL_EXPIRY_DATE')"/>");
		arrColumn["projected_expiry_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'RENEWAL_PROJECTED_EXPIRY_DATE')"/>");
		
		arrColumn["abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_abbv_name')"/>");
		arrColumn["actv_flag"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ACTV_FLAG')"/>");
		arrColumn["address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ADDRESS_LINE_1')"/>");
		arrColumn["address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ADDRESS_LINE_2')"/>");
		arrColumn["base_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_BASE_CUR_CODE')"/>");
		arrColumn["company_group"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COMPANY_GROUP')"/>");
		arrColumn["country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COUNTRY')"/>");
		arrColumn["dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_DOM')"/>");
		arrColumn["iso_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ISO_CODE')"/>");
		arrColumn["language"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LANGUAGE')"/>");
		arrColumn["owner_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_OWNER_ID')"/>");
		arrColumn["phone"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_PHONE')"/>");
		arrColumn["rolename"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ROLENAME')"/>");
		arrColumn["permission"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_permission')"/>");
		arrColumn["role_description"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_role_description')"/>");
		arrColumn["EntityRolePermission@entity_abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EntityRolePermission@entity_abbv_name')"/>");
		arrColumn["EntityRolePermission@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EntityRolePermission@ADDRESS_LINE_1')"/>");
		arrColumn["EntityRolePermission@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EntityRolePermission@ADDRESS_LINE_2')"/>");
		arrColumn["EntityRolePermission@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EntityRolePermission@DOM')"/>");
		arrColumn["EntityRolePermission@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EntityRolePermission@COUNTRY')"/>");
		arrColumn["EntityRolePermission@bei"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EntityRolePermission@BEI')"/>");
		arrColumn["EntityRolePermission@post_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EntityRolePermission@POST_CODE')"/>");
		arrColumn["EntityRolePermission@town_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EntityRolePermission@TOWN_NAME')"/>");
		arrColumn["EntityRolePermission@country_sub_div"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EntityRolePermission@COUNTRY_SUB_DIV')"/>");
		arrColumn["EntityRolePermission@crm_email"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EntityRolePermission@CRM_EMAIL')"/>");
		arrColumn["UserRolePermission@actv_flag"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@ACTV_FLAG')"/>");
		arrColumn["UserRolePermission@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@ADDRESS_LINE_1')"/>");
		arrColumn["UserRolePermission@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@ADDRESS_LINE_2')"/>");
		arrColumn["UserRolePermission@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@COUNTRY')"/>");
		arrColumn["UserRolePermission@cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@CUR_CODE')"/>");
		arrColumn["UserRolePermission@email"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@EMAIL')"/>");
		arrColumn["UserRolePermission@pending_trans_notify"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@PENDING_TRANS_NOTIFY')"/>");
		arrColumn["UserRolePermission@language"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@LANGUAGE')"/>");
		arrColumn["UserRolePermission@login_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@LOGIN_ID')"/>");
		arrColumn["UserRolePermission@phone"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@PHONE')"/>");
		arrColumn["UserRolePermission@time_zone"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@TIME_ZONE')"/>");
		arrColumn["UserRolePermission@country_sub_div"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@COUNTRY_SUB_DIV')"/>");
		arrColumn["UserRolePermission@county"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@COUNTY')"/>");
		arrColumn["UserRolePermission@country_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@COUNTRY_NAME')"/>");
		arrColumn["UserRolePermission@first_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@first_name')"/>");
		arrColumn["UserRolePermission@last_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@last_name')"/>");
		arrColumn["LinkedBank@bank_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LinkedBank@bank_name')"/>");
		arrColumn["finance_offer_flag"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_fin_offer_flag')"/>");
		
		
		//Company profile columns
		arrColumn["name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_company_name')"/>");
		arrColumn["actv_flag"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_ACTV_FLAG')"/>");	
		arrColumn["contact_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_contact_name')"/>");
		arrColumn["email"] =  new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@email')"/>");
		arrColumn["fax"] =  new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@fax')"/>");
		arrColumn["telex"] =  new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@telex')"/>");
		arrColumn["authorize_own_transaction"] =  new Array("AvailableBooleanStrings", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@authorize_own_transaction')"/>");
		arrColumn["contract_reference"] =  new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_contract_ref')"/>");
		arrColumn["NewsChannel@channel_name"] =  new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_internal_channel')"/>");
		arrColumn["dual_control"] =  new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@dualcontrol')"/>");
		arrColumn["web_address"] =  new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@webaddress')"/>");
		arrColumn["bei"] =  new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@bei')"/>");
		arrColumn["sgi"] =  new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@sgi')"/>");
		arrColumn["bban"] =  new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@bban')"/>");
		arrColumn["street_name"] =  new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@street_name')"/>");
		arrColumn["post_code"] =  new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@post_code')"/>");
		arrColumn["town_name"] =  new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@town_name')"/>");
		arrColumn["country_sub_div"] =  new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@country_sub_div')"/>");
		arrColumn["crm_email"] =  new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@crm_email')"/>");
		arrColumn["country_name"] =  new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@country_name')"/>");
		arrColumn["CustomerReference@reference"] =  new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@reference')"/>");
		arrColumn["CustomerReference@description"] =  new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@description')"/>");
		arrColumn["CustomerAccount@Account@account_no"] =  new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@CustomerAccount@Account@account_no')"/>"); 
		arrColumn["CustomerAccount@Account@acct_name"] =  new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@CustomerAccount@Account@acct_name')"/>"); 
		arrColumn["CustomerAccount@Account@description"] =  new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@CustomerAccount@Account@description')"/>");   	
		arrColumn["legal_id_no"] =  new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@legal_id_no')"/>");
		arrColumn["legal_id_type"] =  new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@legal_id_type')"/>");
		arrColumn["country_legalid"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@country_legalid')"/>");
		arrColumn["check_duplicate_cust_ref"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@check_duplicate_cust_ref')"/>");
		arrColumn["bulk_authorize_limit"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@bulk_authorize_limit')"/>");
		arrColumn["check_file_hash_value"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@check_file_hash_value')"/>");
		arrColumn["merge_demerge_allowed"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@merge_demerge_allowed')"/>");
		arrColumn["check_duplicate_file"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@check_duplicate_file')"/>");
		arrColumn["reject_file_on_error"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@reject_file_on_error')"/>");
		arrColumn["auto_fwd_date"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@auto_fwd_date')"/>");
		arrColumn["bulk_draft_on_error"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@bulk_draft_on_error')"/>");
		arrColumn["file_encryption_method"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CompanyProfile@file_encryption_method')"/>");
		
		//User profile columns
        arrColumn["User@actv_flag"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@ACTV_FLAG')"/>");
		arrColumn["User@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@ADDRESS_LINE_1')"/>");
		arrColumn["User@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@ADDRESS_LINE_2')"/>");
		arrColumn["User@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@COUNTRY')"/>");
		arrColumn["User@cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@CUR_CODE')"/>");
		arrColumn["User@email"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@EMAIL')"/>");
		arrColumn["User@pending_trans_notify"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@PENDING_TRANS_NOTIFY')"/>");
		arrColumn["User@language"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@LANGUAGE')"/>");
		arrColumn["User@login_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@LOGIN_ID')"/>");
		arrColumn["User@phone"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@PHONE')"/>");
		arrColumn["User@time_zone"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@TIME_ZONE')"/>");
		arrColumn["User@country_sub_div"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@COUNTRY_SUB_DIV')"/>");
		arrColumn["User@county"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@COUNTY')"/>");
		arrColumn["User@country_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@COUNTRY_NAME')"/>");
		arrColumn["User@first_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@first_name')"/>");
		arrColumn["User@last_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserRolePermission@last_name')"/>");
		arrColumn["User@employee_no"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_User@employee_no')"/>");
		arrColumn["User@employee_department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_User@employee_department')"/>");
		arrColumn["User@fax"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_User@FAX')"/>");
		arrColumn["User@pending_trans_notify"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_User@pending_trans_notify')"/>");
		arrColumn["User@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_User@dom')"/>");
		arrColumn["User@company_abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_User@company_abbv_name')"/>");
		arrColumn["UserGroupRole@Role@rolename"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserGroupRole@Role@rolename')"/>");
		arrColumn["UserGroupRole@limit_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserGroupRole@limit_amt')"/>");
		arrColumn["User@legal_country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_User@legal_country')"/>");
		arrColumn["User@legal_no"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_User@legal_no')"/>");
		arrColumn["User@legal_type"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_User@legal_type')"/>");
		arrColumn["User@reauth_mode"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_User@reauth_mode')"/>");
		arrColumn["UserEntity@default_entity"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserEntity@default_entity')"/>");
		arrColumn["UserGroupRole@limit_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_UserGroupRole@limit_cur_code')"/>");
		
		//Entity Columns
		arrColumn["Entity@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_Entity@name')"/>");
		arrColumn["Entity@abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EntityRolePermission@entity_abbv_name')"/>");
		arrColumn["Entity@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EntityRolePermission@ADDRESS_LINE_1')"/>");
		arrColumn["Entity@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EntityRolePermission@ADDRESS_LINE_2')"/>");
		arrColumn["Entity@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EntityRolePermission@DOM')"/>");
		arrColumn["Entity@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EntityRolePermission@COUNTRY')"/>");
		arrColumn["Entity@bei"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EntityRolePermission@BEI')"/>");
		arrColumn["Entity@post_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EntityRolePermission@POST_CODE')"/>");
		arrColumn["Entity@town_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EntityRolePermission@TOWN_NAME')"/>");
		arrColumn["Entity@country_sub_div"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EntityRolePermission@COUNTRY_SUB_DIV')"/>");
		arrColumn["Entity@ObjectDataString@authorize_own_transaction"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_Entity@authorize_own_transaction')"/>");
		arrColumn["Entity@crm_email"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_EntityRolePermission@CRM_EMAIL')"/>");
		arrColumn["Entity@EntityReference@reference"] =  new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_Entity@reference')"/>");
		arrColumn["Entity@EntityReference@description"] =  new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_Entity@description')"/>");
		arrColumn["Entity@company_abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_Entity@company_abbv_name')"/>");
		arrColumn["Entity@ObjectDataString@legal_id_type"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_Entity@legal_id_type')"/>");
		arrColumn["Entity@ObjectDataString@legal_id_no"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_Entity@legal_id_no')"/>");
		arrColumn["Entity@ObjectDataString@country_legalid"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_Entity@country_legalid')"/>");
		arrColumn["Entity@street_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_Entity@street_name')"/>");
		arrColumn["Entity@address_line_3"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_Entity@ADDRESS_LINE_3')"/>");
		arrColumn["Entity@address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_Entity@ADDRESS_LINE_4')"/>");
 		arrColumn["Entity@ObjectDataString@alternative_address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_Entity@alternative_address_line_1')"/>");
		arrColumn["Entity@ObjectDataString@alternative_address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_Entity@alternative_address_line_2')"/>");
		arrColumn["Entity@ObjectDataString@alternative_address_line_3"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_Entity@alternative_address_line_3')"/>");
		arrColumn["Entity@ObjectDataString@alternative_address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_Entity@alternative_address_line_4')"/>");
		arrColumn["Entity@ObjectDataString@check_duplicate_cust_ref"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_Entity@check_duplicate_cust_ref')"/>");
		arrColumn["Entity@ObjectDataString@bulk_authorize_limit"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_Entity@bulk_authorize_limit')"/>");
		arrColumn["Entity@ObjectDataString@check_file_hash_value"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_Entity@check_file_hash_value')"/>");
		arrColumn["Entity@ObjectDataString@merge_demerge_allowed"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_Entity@merge_demerge_allowed')"/>");
		arrColumn["Entity@ObjectDataString@check_duplicate_file"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_Entity@check_duplicate_file')"/>");
		arrColumn["Entity@ObjectDataString@enable_additional_role"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_Entity@enable_additional_role')"/>");
		arrColumn["Entity@ObjectDataString@reject_file_on_error"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_Entity@reject_file_on_error')"/>");
		arrColumn["Entity@ObjectDataString@auto_fwd_date"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_Entity@auto_fwd_date')"/>");
		arrColumn["Entity@ObjectDataString@bulk_draft_on_error"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_Entity@bulk_draft_on_error')"/>");
		arrColumn["Entity@ObjectDataString@file_encryption_method"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_Entity@file_encryption_method')"/>");
		arrColumn["Entity@ObjectDataString@charging_account"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_Entity@charging_account')"/>");
		arrColumn["Entity@contact_person"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_Entity@contact_person')"/>");
		arrColumn["Entity@phone"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_Entity@phone')"/>");
		
		//Facility Limit Columns
		arrColumn["facility_reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_facility_reference')"/>");
		arrColumn["company_abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_abbv_name')"/>");
		arrColumn["bank_abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_bank_abbv_name')"/>");
		arrColumn["facility_description"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'FACILITY_DESCRIPTION')"/>");
		arrColumn["facility_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'FACILITY_AMT')"/>");
		arrColumn["utilised_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_utilised_amt')"/>");
		arrColumn["outstanding_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_outstanding_amt')"/>");
		arrColumn["review_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_review_date')"/>");
		arrColumn["facility_pricing_details"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_facility_facility_pricing_details')"/>");
		arrColumn["bo_reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_facility_bo_reference')"/>");
		arrColumn["facility_status"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_facility_status')"/>");
		arrColumn["facility_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_facility_cur_code')"/>");
		arrColumn["FacilityEntity@entity_abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FACILITY_ENTITY')"/>");
		
		arrColumn["LimitMaster@limit_reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_limit_reference')"/>");
		arrColumn["LimitMaster@limit_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_limit_cur_code')"/>");
		arrColumn["LimitMaster@limit_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_limit_amt')"/>");
		arrColumn["LimitMaster@utilised_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_utilised_amt')"/>");
		arrColumn["LimitMaster@outstanding_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_LIMIT_OUTSTANDING')"/>");
		arrColumn["LimitMaster@review_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LIMIT_review_date')"/>");
		arrColumn["LimitMaster@limit_pricing_details"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_limit_pricing_details')"/>");
		arrColumn["LimitMaster@product_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_LIMIT_PRODUCT_HEADER')"/>");
		arrColumn["LimitMaster@sub_product_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_LIMIT_SUB_PRODUCT_HEADER')"/>");
		arrColumn["LimitMaster@product_type_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_product_type_code')"/>");
		arrColumn["LimitMaster@product_template"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_LIMIT_PRODUCT_TEMPLATE')"/>");
		arrColumn["LimitMaster@counterparty"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LIMIT_counterparty')"/>");
		arrColumn["LimitMaster@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LIMIT_country')"/>");
		arrColumn["LimitMaster@status"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_FACILITY_LIMIT_STATUS')"/>");

		arrColumn["LimitMaster@LimitEntity@entity_abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_LIMIT_ENTITY')"/>");
		
		arrColumn["sub_product_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_sub_product_code')"/>");
		arrColumn["original_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_original_amt')"/>");
		arrColumn["original_counter_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_original_counter_amt')"/>");
		arrColumn["applicant_act_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_applicant_act_name')"/>");
		arrColumn["applicant_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_applicant_name')"/>");

		arrColumn["applicant_act_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_applicant_act_cur_code')"/>");
		arrColumn["applicant_act_description"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_applicant_act_description')"/>");
		
		//CREDIT NOTE Columns
 	    arrColumn["cn_reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cn_reference')"/>");
 		arrColumn["cn_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cn_amt')"/>");
 	    arrColumn["cn_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cn_cur_code')"/>");
 	    arrColumn["tnx_val_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tnx_val_date')"/>");
 	    arrColumn["credit_note_invoice@invoice_ref_id"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_credit_note_invoice@invoice_ref_id')"/>");
        arrColumn["credit_note_invoice@invoice_reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_credit_note_invoice@invoice_reference')"/>");
        arrColumn["credit_note_invoice@invoice_currency"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_credit_note_invoice@invoice_currency')"/>");
        arrColumn["credit_note_invoice@invoice_amount"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_credit_note_invoice@invoice_amount')"/>");
 		arrColumn["credit_note_invoice@invoice_settlement_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_credit_note_invoice@invoice_settlement_amt')"/>");
 		       
		arrColumn["inc_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_inc_amt')"/>");
		arrColumn["dec_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_dec_amt')"/>");
		arrColumn["org_lc_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_org_lc_amt')"/>");
		<!-- MPS-41651  Available Amount -->
		<xsl:if test="defaultresource:getResource('AVAILABLE_AMOUNT_ENABLED') = 'true'">
		arrColumn["bg_available_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bg_available_amt')"/>");
		arrColumn["lc_available_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_lc_available_amt')"/>");
		</xsl:if>
		arrColumn["fin_outstanding_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_fin_outstanding_amt')"/>");
		arrColumn["ic_outstanding_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ic_outstanding_amt')"/>");
		arrColumn["ec_outstanding_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ec_outstanding_amt')"/>");
		arrColumn["applicable_rules"]  = new Array("arrValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'RULE_APPLICABLE')"/>");
		arrColumn["applicable_rules_text"]  = new Array("arrValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'RULE_APPLICABLE_TEXT')"/>");
		<!-- Swift 2020 IU Columns -->
		<xsl:choose>	
		<xsl:when test="$swift2019Enabled">
			arrColumn["bg_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Undertaking_amt')"/>");
		<xsl:if test="defaultresource:getResource('AVAILABLE_AMOUNT_ENABLED') = 'true'">
			arrColumn["bg_available_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Undertaking_available_amt')"/>");
			</xsl:if>
			arrColumn["bg_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Undertaking_cur_code')"/>");
			
			arrColumn["bg_release_flag"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Undertaking_release_flag')"/>");
			arrColumn["bg_rule"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Undertaking_rule')"/>");
			arrColumn["bg_rule_other"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Undertaking_rule_other')"/>");
			arrColumn["bg_text_type_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Undertaking_text_type_code')"/>");
			arrColumn["bg_text_type_details"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Undertaking_text_type_details')"/>");
			arrColumn["bg_type_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Undertaking_type_code')"/>");
			arrColumn["bg_type_details"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Undertaking_type_details')"/>");
			arrColumn["contact_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bene_contact_name')"/>");
			arrColumn["contact_address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bene_contact_address_line_1')"/>");
			arrColumn["contact_address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bene_contact_address_line_2')"/>");
			arrColumn["contact_dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bene_contact_dom')"/>");
			arrColumn["contact_country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bene_contact_country')"/>");
			arrColumn["contact_address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bene_contact_address_line_4')"/>");
			arrColumn["RecipientBank@iso_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RecipientBank@identifier')"/>");
			arrColumn["bg_outstanding_amt"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Undertaking_outstanding_amt')"/>");
			arrColumn["bg_liab_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Undertaking_liab_amt')"/>");
		</xsl:when>
		<xsl:otherwise>
			arrColumn["bg_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bg_amt')"/>");
			
		<xsl:if test="defaultresource:getResource('AVAILABLE_AMOUNT_ENABLED') = 'true'">
			arrColumn["bg_available_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bg_available_amt')"/>");
			</xsl:if>
			arrColumn["bg_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bg_cur_code')"/>", "Currency");
			arrColumn["bg_liab_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bg_liab_amt')"/>");
			arrColumn["bg_release_flag"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bg_release_flag')"/>");
			arrColumn["bg_rule"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bg_rule')"/>");
			arrColumn["bg_rule_other"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bg_rule_other')"/>");
			arrColumn["bg_text_type_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bg_text_type_code')"/>");
			arrColumn["bg_text_type_details"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bg_text_type_details')"/>");
			arrColumn["bg_type_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bg_type_code')"/>");
			arrColumn["bg_type_details"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bg_type_details')"/>");
			arrColumn["contact_address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_contact_address_line_1')"/>");
			arrColumn["contact_address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_contact_address_line_2')"/>");
			arrColumn["contact_dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_contact_dom')"/>");
			arrColumn["contact_country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_contact_country')"/>");
			arrColumn["contact_address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_contact_address_line_4')"/>");
			arrColumn["RecipientBank@iso_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RecipientBank@iso_code')"/>");
			arrColumn["bg_outstanding_amt"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bg_outstanding_amt')"/>");
		</xsl:otherwise>
		</xsl:choose>
		
		arrColumn["AdviseThruBank@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdviseThruBank@name')"/>");
		arrColumn["AdviseThruBank@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdviseThruBank@address_line_1')"/>");
		arrColumn["AdviseThruBank@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdviseThruBank@address_line_2')"/>");
		arrColumn["AdviseThruBank@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdviseThruBank@dom')"/>");
		arrColumn["AdviseThruBank@address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdviseThruBank@address_line_4')"/>");
		
		arrColumn["UIAdviseThruBank@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_UIAdviseThruBank@name')"/>");
		arrColumn["UIAdviseThruBank@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_UIAdviseThruBank@address_line_1')"/>");
		arrColumn["UIAdviseThruBank@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_UIAdviseThruBank@address_line_2')"/>");
		arrColumn["UIAdviseThruBank@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_UIAdviseThruBank@dom')"/>");
		arrColumn["UIAdviseThruBank@address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_UIAdviseThruBank@address_line_4')"/>");
		
		arrColumn["ProcessingBank@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ProcessingBank@name')"/>");
		arrColumn["ProcessingBank@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ProcessingBank@address_line_1')"/>");
		arrColumn["ProcessingBank@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ProcessingBank@address_line_2')"/>");
		arrColumn["ProcessingBank@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ProcessingBank@dom')"/>");
		arrColumn["ProcessingBank@address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ProcessingBank@address_line_4')"/>");
		
		<xsl:if test="$swift2023Enabled">
		arrColumn["LocalAdviseThruBank@abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@abbv_name')"/>");
		arrColumn["LocalAdviseThruBank@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@name')"/>");
		arrColumn["LocalAdviseThruBank@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@address_line_1')"/>");
		arrColumn["LocalAdviseThruBank@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@address_line_2')"/>");
		arrColumn["LocalAdviseThruBank@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@dom')"/>");
		arrColumn["LocalAdviseThruBank@reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@reference')"/>");
		arrColumn["LocalAdviseThruBank@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@country')"/>");
		arrColumn["LocalAdviseThruBank@address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@address_line_4')"/>");
		arrColumn["LocalAdviseThruBank@iso_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@iso_code')"/>");
		
		
		</xsl:if>
		
		<xsl:if test="$swift2019Enabled">
			arrColumn["additional_cust_ref"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_iu_additional_cust_ref')"/>");
			arrColumn["purpose"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Undertaking_purpose')"/>");
			arrColumn["approx_expiry_date"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Undertaking_approx_exp_date')"/>");
			arrColumn["bei_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Undertaking_bei_CODE')"/>");
			arrColumn["bg_conf_instructions"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Undertaking_confirmation_instructions')"/>");
			arrColumn["bg_govern_country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Undertaking_governing_law_country')"/>");
			arrColumn["bg_govern_text"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Undertaking_governing_law_text')"/>");
		</xsl:if>
		
		<xsl:if test="$swift2023Enabled">
		arrColumn["bg_govern_country_subdiv"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Undertaking_bg_govern_country_subdiv')"/>");
		arrColumn["cu_govern_country_subdiv"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Undertaking_cu_govern_country_subdiv')"/>");
		arrColumn["lc_govern_country_subdiv"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Undertaking_lc_govern_country_subdiv')"/>");			
		</xsl:if>
		
		arrColumn["ApplicantAddress@department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ApplicantAddress@department')"/>");
		arrColumn["ApplicantAddress@sub_department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ApplicantAddress@sub_department')"/>");
		arrColumn["ApplicantAddress@street_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ApplicantAddress@street_name')"/>");
		arrColumn["ApplicantAddress@building_number"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ApplicantAddress@building_number')"/>");
		arrColumn["ApplicantAddress@building_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ApplicantAddress@building_name')"/>");
		arrColumn["ApplicantAddress@floor"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ApplicantAddress@floor')"/>");
		arrColumn["ApplicantAddress@post_box"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ApplicantAddress@post_box')"/>");
		arrColumn["ApplicantAddress@room"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ApplicantAddress@room')"/>");
		arrColumn["ApplicantAddress@post_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ApplicantAddress@post_code')"/>");
		arrColumn["ApplicantAddress@town_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ApplicantAddress@town_name')"/>");
		arrColumn["ApplicantAddress@town_location_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ApplicantAddress@town_location_name')"/>");
		arrColumn["ApplicantAddress@district_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ApplicantAddress@district_name')"/>");
		arrColumn["ApplicantAddress@country_sub_division"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ApplicantAddress@country_sub_division')"/>");
		arrColumn["ApplicantAddress@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ApplicantAddress@country')"/>");
		arrColumn["applicant_lei"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_applicant_lei')"/>");
		
		
		arrColumn["AltApplicantAddress@department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AltApplicantAddress@department')"/>");
		arrColumn["AltApplicantAddress@sub_department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AltApplicantAddress@sub_department')"/>");
		arrColumn["AltApplicantAddress@street_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AltApplicantAddress@street_name')"/>");
		arrColumn["AltApplicantAddress@building_number"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AltApplicantAddress@building_number')"/>");
		arrColumn["AltApplicantAddress@building_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AltApplicantAddress@building_name')"/>");
		arrColumn["AltApplicantAddress@floor"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AltApplicantAddress@floor')"/>");
		arrColumn["AltApplicantAddress@post_box"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AltApplicantAddress@post_box')"/>");
		arrColumn["AltApplicantAddress@room"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AltApplicantAddress@room')"/>");
		arrColumn["AltApplicantAddress@post_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AltApplicantAddress@post_code')"/>");
		arrColumn["AltApplicantAddress@town_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AltApplicantAddress@town_name')"/>");
		arrColumn["AltApplicantAddress@town_location_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AltApplicantAddress@town_location_name')"/>");
		arrColumn["AltApplicantAddress@district_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AltApplicantAddress@district_name')"/>");
		arrColumn["AltApplicantAddress@country_sub_division"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AltApplicantAddress@country_sub_division')"/>");
		arrColumn["AltApplicantAddress@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AltApplicantAddress@country')"/>");
		arrColumn["alt_applicant_lei"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_alt_applicant_lei')"/>");
		
		arrColumn["BeneficiaryAddress@department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_BeneficiaryAddress@department')"/>");
		arrColumn["BeneficiaryAddress@sub_department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_BeneficiaryAddress@sub_department')"/>");
		arrColumn["BeneficiaryAddress@street_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_BeneficiaryAddress@street_name')"/>");
		arrColumn["BeneficiaryAddress@building_number"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_BeneficiaryAddress@building_number')"/>");
		arrColumn["BeneficiaryAddress@building_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_BeneficiaryAddress@building_name')"/>");
		arrColumn["BeneficiaryAddress@floor"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_BeneficiaryAddress@floor')"/>");
		arrColumn["BeneficiaryAddress@post_box"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_BeneficiaryAddress@post_box')"/>");
		arrColumn["BeneficiaryAddress@room"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_BeneficiaryAddress@room')"/>");
		arrColumn["BeneficiaryAddress@post_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_BeneficiaryAddress@post_code')"/>");
		arrColumn["BeneficiaryAddress@town_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_BeneficiaryAddress@town_name')"/>");
		arrColumn["BeneficiaryAddress@town_location_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_BeneficiaryAddress@town_location_name')"/>");
		arrColumn["BeneficiaryAddress@district_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_BeneficiaryAddress@district_name')"/>");
		arrColumn["BeneficiaryAddress@country_sub_division"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_BeneficiaryAddress@country_sub_division')"/>");
		arrColumn["BeneficiaryAddress@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_BeneficiaryAddress@country')"/>");
		arrColumn["beneficiary_lei"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_beneficiary_lei')"/>");
		
		arrColumn["IssuingBank@department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_IssuingBank@department')"/>");
		arrColumn["IssuingBank@sub_department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_IssuingBank@sub_department')"/>");
		arrColumn["IssuingBank@street_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_IssuingBank@street_name')"/>");
		arrColumn["IssuingBank@building_number"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_IssuingBank@building_number')"/>");
		arrColumn["IssuingBank@building_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_IssuingBank@building_name')"/>");
		arrColumn["IssuingBank@floor"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_IssuingBank@floor')"/>");
		arrColumn["IssuingBank@post_box"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_IssuingBank@post_box')"/>");
		arrColumn["IssuingBank@room"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_IssuingBank@room')"/>");
		arrColumn["IssuingBank@post_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_IssuingBank@post_code')"/>");
		arrColumn["IssuingBank@town_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_IssuingBank@town_name')"/>");
		arrColumn["IssuingBank@town_location_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_IssuingBank@town_location_name')"/>");
		arrColumn["IssuingBank@district_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_IssuingBank@district_name')"/>");
		arrColumn["IssuingBank@country_sub_division"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_IssuingBank@country_sub_division')"/>");
		arrColumn["IssuingBank@lei_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_IssuingBank@lei_code')"/>");
		
		arrColumn["AdvisingBank@department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdvisingBank@department')"/>");
		arrColumn["AdvisingBank@sub_department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdvisingBank@sub_department')"/>");
		arrColumn["AdvisingBank@street_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdvisingBank@street_name')"/>");
		arrColumn["AdvisingBank@building_number"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdvisingBank@building_number')"/>");
		arrColumn["AdvisingBank@building_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdvisingBank@building_name')"/>");
		arrColumn["AdvisingBank@floor"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdvisingBank@floor')"/>");
		arrColumn["AdvisingBank@post_box"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdvisingBank@post_box')"/>");
		arrColumn["AdvisingBank@room"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdvisingBank@room')"/>");
		arrColumn["AdvisingBank@post_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdvisingBank@post_code')"/>");
		arrColumn["AdvisingBank@town_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdvisingBank@town_name')"/>");
		arrColumn["AdvisingBank@town_location_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdvisingBank@town_location_name')"/>");
		arrColumn["AdvisingBank@district_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdvisingBank@district_name')"/>");
		arrColumn["AdvisingBank@country_sub_division"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdvisingBank@country_sub_division')"/>");
		arrColumn["AdvisingBank@lei_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdvisingBank@lei_code')"/>");
		
		arrColumn["AdviseThruBank@department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdviseThruBank@department')"/>");
		arrColumn["AdviseThruBank@sub_department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdviseThruBank@sub_department')"/>");
		arrColumn["AdviseThruBank@street_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdviseThruBank@street_name')"/>");
		arrColumn["AdviseThruBank@building_number"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdviseThruBank@building_number')"/>");
		arrColumn["AdviseThruBank@building_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdviseThruBank@building_name')"/>");
		arrColumn["AdviseThruBank@floor"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdviseThruBank@floor')"/>");
		arrColumn["AdviseThruBank@post_box"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdviseThruBank@post_box')"/>");
		arrColumn["AdviseThruBank@room"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdviseThruBank@room')"/>");
		arrColumn["AdviseThruBank@post_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdviseThruBank@post_code')"/>");
		arrColumn["AdviseThruBank@town_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdviseThruBank@town_name')"/>");
		arrColumn["AdviseThruBank@town_location_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdviseThruBank@town_location_name')"/>");
		arrColumn["AdviseThruBank@district_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdviseThruBank@district_name')"/>");
		arrColumn["AdviseThruBank@country_sub_division"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdviseThruBank@country_sub_division')"/>");
		arrColumn["AdviseThruBank@lei_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdviseThruBank@lei_code')"/>");
		
		arrColumn["UIAdviseThruBank@department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_UIAdviseThruBank@department')"/>");
		arrColumn["UIAdviseThruBank@sub_department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_UIAdviseThruBank@sub_department')"/>");
		arrColumn["UIAdviseThruBank@street_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_UIAdviseThruBank@street_name')"/>");
		arrColumn["UIAdviseThruBank@building_number"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_UIAdviseThruBank@building_number')"/>");
		arrColumn["UIAdviseThruBank@building_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_UIAdviseThruBank@building_name')"/>");
		arrColumn["UIAdviseThruBank@floor"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_UIAdviseThruBank@floor')"/>");
		arrColumn["UIAdviseThruBank@post_box"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_UIAdviseThruBank@post_box')"/>");
		arrColumn["UIAdviseThruBank@room"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_UIAdviseThruBank@room')"/>");
		arrColumn["UIAdviseThruBank@post_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_UIAdviseThruBank@post_code')"/>");
		arrColumn["UIAdviseThruBank@town_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_UIAdviseThruBank@town_name')"/>");
		arrColumn["UIAdviseThruBank@town_location_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_UIAdviseThruBank@town_location_name')"/>");
		arrColumn["UIAdviseThruBank@district_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_UIAdviseThruBank@district_name')"/>");
		arrColumn["UIAdviseThruBank@country_sub_division"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_UIAdviseThruBank@country_sub_division')"/>");
		arrColumn["UIAdviseThruBank@lei_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_UIAdviseThruBank@lei_code')"/>");

		arrColumn["CreditAvailableWithBank@department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CreditAvailableWithBank@department')"/>");
		arrColumn["CreditAvailableWithBank@sub_department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CreditAvailableWithBank@sub_department')"/>");
		arrColumn["CreditAvailableWithBank@street_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CreditAvailableWithBank@street_name')"/>");
		arrColumn["CreditAvailableWithBank@building_number"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CreditAvailableWithBank@building_number')"/>");
		arrColumn["CreditAvailableWithBank@building_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CreditAvailableWithBank@building_name')"/>");
		arrColumn["CreditAvailableWithBank@floor"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CreditAvailableWithBank@floor')"/>");
		arrColumn["CreditAvailableWithBank@post_box"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CreditAvailableWithBank@post_box')"/>");
		arrColumn["CreditAvailableWithBank@room"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CreditAvailableWithBank@room')"/>");
		arrColumn["CreditAvailableWithBank@post_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CreditAvailableWithBank@post_code')"/>");
		arrColumn["CreditAvailableWithBank@town_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CreditAvailableWithBank@town_name')"/>");
		arrColumn["CreditAvailableWithBank@town_location_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CreditAvailableWithBank@town_location_name')"/>");
		arrColumn["CreditAvailableWithBank@district_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CreditAvailableWithBank@district_name')"/>");
		arrColumn["CreditAvailableWithBank@country_sub_division"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CreditAvailableWithBank@country_sub_division')"/>");
		arrColumn["CreditAvailableWithBank@lei_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CreditAvailableWithBank@lei_code')"/>");
		
	    arrColumn["CUCreditAvailableWithBank@department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUCreditAvailableWithBank@department')"/>");
		arrColumn["CUCreditAvailableWithBank@sub_department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUCreditAvailableWithBank@sub_department')"/>");
		arrColumn["CUCreditAvailableWithBank@street_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUCreditAvailableWithBank@street_name')"/>");
		arrColumn["CUCreditAvailableWithBank@building_number"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUCreditAvailableWithBank@building_number')"/>");
		arrColumn["CUCreditAvailableWithBank@building_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUCreditAvailableWithBank@building_name')"/>");
		arrColumn["CUCreditAvailableWithBank@floor"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUCreditAvailableWithBank@floor')"/>");
		arrColumn["CUCreditAvailableWithBank@post_box"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUCreditAvailableWithBank@post_box')"/>");
		arrColumn["CUCreditAvailableWithBank@room"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUCreditAvailableWithBank@room')"/>");
		arrColumn["CUCreditAvailableWithBank@post_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUCreditAvailableWithBank@post_code')"/>");
		arrColumn["CUCreditAvailableWithBank@town_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUCreditAvailableWithBank@town_name')"/>");
		arrColumn["CUCreditAvailableWithBank@town_location_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUCreditAvailableWithBank@town_location_name')"/>");
		arrColumn["CUCreditAvailableWithBank@district_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUCreditAvailableWithBank@district_name')"/>");
		arrColumn["CUCreditAvailableWithBank@country_sub_division"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUCreditAvailableWithBank@country_sub_division')"/>");
		arrColumn["CUCreditAvailableWithBank@lei_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUCreditAvailableWithBank@lei_code')"/>");
		
		arrColumn["DraweeDetailsBank@department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeDetailsBank@department')"/>");
		arrColumn["DraweeDetailsBank@sub_department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeDetailsBank@sub_department')"/>");
		arrColumn["DraweeDetailsBank@street_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeDetailsBank@street_name')"/>");
		arrColumn["DraweeDetailsBank@building_number"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeDetailsBank@building_number')"/>");
		arrColumn["DraweeDetailsBank@building_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeDetailsBank@building_name')"/>");
		arrColumn["DraweeDetailsBank@floor"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeDetailsBank@floor')"/>");
		arrColumn["DraweeDetailsBank@post_box"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeDetailsBank@post_box')"/>");
		arrColumn["DraweeDetailsBank@room"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeDetailsBank@room')"/>");
		arrColumn["DraweeDetailsBank@post_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeDetailsBank@post_code')"/>");
		arrColumn["DraweeDetailsBank@town_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeDetailsBank@town_name')"/>");
		arrColumn["DraweeDetailsBank@town_location_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeDetailsBank@town_location_name')"/>");
		arrColumn["DraweeDetailsBank@district_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeDetailsBank@district_name')"/>");
		arrColumn["DraweeDetailsBank@country_sub_division"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeDetailsBank@country_sub_division')"/>");		
		arrColumn["DraweeDetailsBank@lei_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeDetailsBank@lei_code')"/>");
		
		
		arrColumn["SecondBeneficiary@department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_SecondBeneficiary@department')"/>");
		arrColumn["SecondBeneficiary@sub_department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_SecondBeneficiary@sub_department')"/>");
		arrColumn["SecondBeneficiary@street_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_SecondBeneficiary@street_name')"/>");
		arrColumn["SecondBeneficiary@building_number"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_SecondBeneficiary@building_number')"/>");
		arrColumn["SecondBeneficiary@building_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_SecondBeneficiary@building_name')"/>");
		arrColumn["SecondBeneficiary@floor"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_SecondBeneficiary@floor')"/>");
		arrColumn["SecondBeneficiary@post_box"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_SecondBeneficiary@post_box')"/>");
		arrColumn["SecondBeneficiary@room"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_SecondBeneficiary@room')"/>");
		arrColumn["SecondBeneficiary@post_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_SecondBeneficiary@post_code')"/>");
		arrColumn["SecondBeneficiary@town_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_SecondBeneficiary@town_name')"/>");
		arrColumn["SecondBeneficiary@town_location_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_SecondBeneficiary@town_location_name')"/>");
		arrColumn["SecondBeneficiary@district_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_SecondBeneficiary@district_name')"/>");
		arrColumn["SecondBeneficiary@country_sub_division"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_SecondBeneficiary@country_sub_division')"/>");		
		arrColumn["SecondBeneficiary@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_SecondBeneficiary@country')"/>");		
		arrColumn["sec_beneficiary_lei"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_sec_beneficiary_lei')"/>");
		
		arrColumn["ConfirmingBank@department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ConfirmingBank@department')"/>");
		arrColumn["ConfirmingBank@sub_department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ConfirmingBank@sub_department')"/>");
		arrColumn["ConfirmingBank@street_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ConfirmingBank@street_name')"/>");
		arrColumn["ConfirmingBank@building_number"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ConfirmingBank@building_number')"/>");
		arrColumn["ConfirmingBank@building_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ConfirmingBank@building_name')"/>");
		arrColumn["ConfirmingBank@floor"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ConfirmingBank@floor')"/>");
		arrColumn["ConfirmingBank@post_box"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ConfirmingBank@post_box')"/>");
		arrColumn["ConfirmingBank@room"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ConfirmingBank@room')"/>");
		arrColumn["ConfirmingBank@post_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ConfirmingBank@post_code')"/>");
		arrColumn["ConfirmingBank@town_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ConfirmingBank@town_name')"/>");
		arrColumn["ConfirmingBank@town_location_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ConfirmingBank@town_location_name')"/>");
		arrColumn["ConfirmingBank@district_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ConfirmingBank@district_name')"/>");
		arrColumn["ConfirmingBank@country_sub_division"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ConfirmingBank@country_sub_division')"/>");		
		arrColumn["ConfirmingBank@lei_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ConfirmingBank@lei_code')"/>");
		
		arrColumn["LocalAdviseThruBank@department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@department')"/>");
		arrColumn["LocalAdviseThruBank@sub_department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@sub_department')"/>");
		arrColumn["LocalAdviseThruBank@street_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@street_name')"/>");
		arrColumn["LocalAdviseThruBank@building_number"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@building_number')"/>");
		arrColumn["LocalAdviseThruBank@building_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@building_name')"/>");
		arrColumn["LocalAdviseThruBank@floor"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@floor')"/>");
		arrColumn["LocalAdviseThruBank@post_box"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@post_box')"/>");
		arrColumn["LocalAdviseThruBank@room"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@room')"/>");
		arrColumn["LocalAdviseThruBank@post_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@post_code')"/>");
		arrColumn["LocalAdviseThruBank@town_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@town_name')"/>");
		arrColumn["LocalAdviseThruBank@town_location_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@town_location_name')"/>");
		arrColumn["LocalAdviseThruBank@district_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@district_name')"/>");
		arrColumn["LocalAdviseThruBank@country_sub_division"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@country_sub_division')"/>");		
		arrColumn["LocalAdviseThruBank@lei_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_LocalAdviseThruBank@lei_code')"/>");
		
		arrColumn["CUBeneProductPartyDetails@department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUBeneProductPartyDetails@department')"/>");
		arrColumn["CUBeneProductPartyDetails@sub_department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUBeneProductPartyDetails@sub_department')"/>");
		arrColumn["CUBeneProductPartyDetails@street_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUBeneProductPartyDetails@street_name')"/>");
		arrColumn["CUBeneProductPartyDetails@building_number"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUBeneProductPartyDetails@building_number')"/>");
		arrColumn["CUBeneProductPartyDetails@building_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUBeneProductPartyDetails@building_name')"/>");
		arrColumn["CUBeneProductPartyDetails@floor"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUBeneProductPartyDetails@floor')"/>");
		arrColumn["CUBeneProductPartyDetails@post_box"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUBeneProductPartyDetails@post_box')"/>");
		arrColumn["CUBeneProductPartyDetails@room"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUBeneProductPartyDetails@room')"/>");
		arrColumn["CUBeneProductPartyDetails@post_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUBeneProductPartyDetails@post_code')"/>");
		arrColumn["CUBeneProductPartyDetails@town_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUBeneProductPartyDetails@town_name')"/>");
		arrColumn["CUBeneProductPartyDetails@town_location_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUBeneProductPartyDetails@town_location_name')"/>");
		arrColumn["CUBeneProductPartyDetails@district_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUBeneProductPartyDetails@district_name')"/>");
		arrColumn["CUBeneProductPartyDetails@country_sub_division"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUBeneProductPartyDetails@country_sub_division')"/>");		
		arrColumn["CUBeneProductPartyDetails@lei_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUBeneProductPartyDetails@lei_code')"/>");
		
		arrColumn["AccountWithBank@department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AccountWithBank@department')"/>");
		arrColumn["AccountWithBank@sub_department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AccountWithBank@sub_department')"/>");
		arrColumn["AccountWithBank@street_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AccountWithBank@street_name')"/>");
		arrColumn["AccountWithBank@building_number"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AccountWithBank@building_number')"/>");
		arrColumn["AccountWithBank@building_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AccountWithBank@building_name')"/>");
		arrColumn["AccountWithBank@floor"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AccountWithBank@floor')"/>");
		arrColumn["AccountWithBank@post_box"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AccountWithBank@post_box')"/>");
		arrColumn["AccountWithBank@room"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AccountWithBank@room')"/>");
		arrColumn["AccountWithBank@post_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AccountWithBank@post_code')"/>");
		arrColumn["AccountWithBank@town_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AccountWithBank@town_name')"/>");
		arrColumn["AccountWithBank@town_location_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AccountWithBank@town_location_name')"/>");
		arrColumn["AccountWithBank@district_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AccountWithBank@district_name')"/>");
		arrColumn["AccountWithBank@country_sub_division"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AccountWithBank@country_sub_division')"/>");
		arrColumn["AccountWithBank@lei_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AccountWithBank@lei_code')"/>");
		
		arrColumn["PayThroughBank@department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PayThroughBank@department')"/>");
		arrColumn["PayThroughBank@sub_department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PayThroughBank@sub_department')"/>");
		arrColumn["PayThroughBank@street_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PayThroughBank@street_name')"/>");
		arrColumn["PayThroughBank@building_number"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PayThroughBank@building_number')"/>");
		arrColumn["PayThroughBank@building_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PayThroughBank@building_name')"/>");
		arrColumn["PayThroughBank@floor"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PayThroughBank@floor')"/>");
		arrColumn["PayThroughBank@post_box"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PayThroughBank@post_box')"/>");
		arrColumn["PayThroughBank@room"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PayThroughBank@room')"/>");
		arrColumn["PayThroughBank@post_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PayThroughBank@post_code')"/>");
		arrColumn["PayThroughBank@town_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PayThroughBank@town_name')"/>");
		arrColumn["PayThroughBank@town_location_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PayThroughBank@town_location_name')"/>");
		arrColumn["PayThroughBank@district_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PayThroughBank@district_name')"/>");
		arrColumn["PayThroughBank@country_sub_division"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PayThroughBank@country_sub_division')"/>");		
		arrColumn["PayThroughBank@lei_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PayThroughBank@lei_code')"/>");
		
		arrColumn["DrawerAddress@department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DrawerAddress@department')"/>");
		arrColumn["DrawerAddress@sub_department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DrawerAddress@sub_department')"/>");
		arrColumn["DrawerAddress@street_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DrawerAddress@street_name')"/>");
		arrColumn["DrawerAddress@building_number"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DrawerAddress@building_number')"/>");
		arrColumn["DrawerAddress@building_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DrawerAddress@building_name')"/>");
		arrColumn["DrawerAddress@floor"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DrawerAddress@floor')"/>");
		arrColumn["DrawerAddress@post_box"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DrawerAddress@post_box')"/>");
		arrColumn["DrawerAddress@room"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DrawerAddress@room')"/>");
		arrColumn["DrawerAddress@post_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DrawerAddress@post_code')"/>");
		arrColumn["DrawerAddress@town_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DrawerAddress@town_name')"/>");
		arrColumn["DrawerAddress@town_location_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DrawerAddress@town_location_name')"/>");
		arrColumn["DrawerAddress@district_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DrawerAddress@district_name')"/>");
		arrColumn["DrawerAddress@country_sub_division"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DrawerAddress@country_sub_division')"/>");
		arrColumn["DrawerAddress@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DrawerAddress@country')"/>");
		arrColumn["DrawerAddress_lei"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DrawerAddress_lei')"/>");
		
		arrColumn["DraweeAddress@department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeAddress@department')"/>");
		arrColumn["DraweeAddress@sub_department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeAddress@sub_department')"/>");
		arrColumn["DraweeAddress@street_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeAddress@street_name')"/>");
		arrColumn["DraweeAddress@building_number"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeAddress@building_number')"/>");
		arrColumn["DraweeAddress@building_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeAddress@building_name')"/>");
		arrColumn["DraweeAddress@floor"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeAddress@floor')"/>");
		arrColumn["DraweeAddress@post_box"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeAddress@post_box')"/>");
		arrColumn["DraweeAddress@room"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeAddress@room')"/>");
		arrColumn["DraweeAddress@post_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeAddress@post_code')"/>");
		arrColumn["DraweeAddress@town_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeAddress@town_name')"/>");
		arrColumn["DraweeAddress@town_location_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeAddress@town_location_name')"/>");
		arrColumn["DraweeAddress@district_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeAddress@district_name')"/>");
		arrColumn["DraweeAddress@country_sub_division"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeAddress@country_sub_division')"/>");		
		arrColumn["DraweeAddress@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeAddress@country')"/>");		
		arrColumn["DraweeAddress_lei"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_DraweeAddress_lei')"/>");
		
		arrColumn["RemittingBank@department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RemittingBank@department')"/>");
		arrColumn["RemittingBank@sub_department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RemittingBank@sub_department')"/>");
		arrColumn["RemittingBank@street_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RemittingBank@street_name')"/>");
		arrColumn["RemittingBank@building_number"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RemittingBank@building_number')"/>");
		arrColumn["RemittingBank@building_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RemittingBank@building_name')"/>");
		arrColumn["RemittingBank@floor"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RemittingBank@floor')"/>");
		arrColumn["RemittingBank@post_box"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RemittingBank@post_box')"/>");
		arrColumn["RemittingBank@room"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RemittingBank@room')"/>");
		arrColumn["RemittingBank@post_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RemittingBank@post_code')"/>");
		arrColumn["RemittingBank@town_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RemittingBank@town_name')"/>");
		arrColumn["RemittingBank@town_location_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RemittingBank@town_location_name')"/>");
		arrColumn["RemittingBank@district_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RemittingBank@district_name')"/>");
		arrColumn["RemittingBank@country_sub_division"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RemittingBank@country_sub_division')"/>");		
		arrColumn["RemittingBank@lei_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RemittingBank@lei_code')"/>");
		
		arrColumn["PresentingBank@department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PresentingBank@department')"/>");
		arrColumn["PresentingBank@sub_department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PresentingBank@sub_department')"/>");
		arrColumn["PresentingBank@street_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PresentingBank@street_name')"/>");
		arrColumn["PresentingBank@building_number"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PresentingBank@building_number')"/>");
		arrColumn["PresentingBank@building_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PresentingBank@building_name')"/>");
		arrColumn["PresentingBank@floor"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PresentingBank@floor')"/>");
		arrColumn["PresentingBank@post_box"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PresentingBank@post_box')"/>");
		arrColumn["PresentingBank@room"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PresentingBank@room')"/>");
		arrColumn["PresentingBank@post_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PresentingBank@post_code')"/>");
		arrColumn["PresentingBank@town_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PresentingBank@town_name')"/>");
		arrColumn["PresentingBank@town_location_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PresentingBank@town_location_name')"/>");
		arrColumn["PresentingBank@district_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PresentingBank@district_name')"/>");
		arrColumn["PresentingBank@country_sub_division"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PresentingBank@country_sub_division')"/>");		
		arrColumn["PresentingBank@lei_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_PresentingBank@lei_code')"/>");
		
		arrColumn["CollectingBank@department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CollectingBank@department')"/>");
		arrColumn["CollectingBank@sub_department"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CollectingBank@sub_department')"/>");
		arrColumn["CollectingBank@street_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CollectingBank@street_name')"/>");
		arrColumn["CollectingBank@building_number"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CollectingBank@building_number')"/>");
		arrColumn["CollectingBank@building_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CollectingBank@building_name')"/>");
		arrColumn["CollectingBank@floor"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CollectingBank@floor')"/>");
		arrColumn["CollectingBank@post_box"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CollectingBank@post_box')"/>");
		arrColumn["CollectingBank@room"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CollectingBank@room')"/>");
		arrColumn["CollectingBank@post_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CollectingBank@post_code')"/>");
		arrColumn["CollectingBank@town_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CollectingBank@town_name')"/>");
		arrColumn["CollectingBank@town_location_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CollectingBank@town_location_name')"/>");
		arrColumn["CollectingBank@district_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CollectingBank@district_name')"/>");
		arrColumn["CollectingBank@country_sub_division"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CollectingBank@country_sub_division')"/>");		
		arrColumn["CollectingBank@lei_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CollectingBank@lei_code')"/>");
	
		
		arrColumn["bg_transfer_indicator"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_transfer_indicator')"/>");
		
		<xsl:if test="$swift2019Enabled">
			arrColumn["bg_demand_indicator"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Undertaking_demand_indicator')"/>");
			arrColumn["bg_special_terms"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Undertaking_special_terms')"/>");
			arrColumn["send_attachments_by"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_iu_send_attachments_by')"/>");
			arrColumn["cu_effective_date_type_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_effective_date')"/>");
			arrColumn["cu_exp_date_type_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_expiry_type')"/>");
			arrColumn["cu_exp_date"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_expiry_date')"/>");
			arrColumn["cu_effective_date_type_details"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_expiry_date_details')"/>");
			arrColumn["cu_beneficiary_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_bene_name')"/>");
			arrColumn["cu_bei_Code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_bene_bic_code')"/>");
			arrColumn["cu_beneficiary_address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_bene_address_line_1')"/>");
			arrColumn["cu_beneficiary_address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_bene_address_line_2')"/>");
			arrColumn["cu_beneficiary_dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_bene_dom')"/>");
			arrColumn["cu_beneficiary_address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_bene_address_line_4')"/>");
			arrColumn["cu_beneficiary_country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUBeneProductPartyDetails@country')"/>");
			arrColumn["cu_contact_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_contact_name')"/>");
			arrColumn["cu_contact_address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_contact_addr_1')"/>");
			arrColumn["cu_contact_address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_contact_addr_2')"/>");
			arrColumn["cu_contact_dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_contact_addr_3')"/>");
			arrColumn["cu_contact_address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_contact_addr_4')"/>");
			arrColumn["cu_sub_product_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_form_of_undertaking')"/>");
			arrColumn["cu_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_undertaking_curr')"/>");
			arrColumn["cu_amt"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_undertaking_amt')"/>");
			arrColumn["cu_tolerance_positive_pct"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_undertaking_amt_tolerance_pos')"/>");
			arrColumn["cu_tolerance_negative_pct"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_undertaking_amt_tolerance_neg')"/>");
			arrColumn["cu_consortium"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_consortium')"/>");
			arrColumn["cu_net_exposure_amt"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_net_exposure_amt')"/>");
			arrColumn["cu_net_exposure_cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_net_exposure_curr')"/>");
			arrColumn["cu_renew_flag"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_renew_flag')"/>");
			arrColumn["cu_renew_on_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_renew_on')"/>");
			arrColumn["cu_renewal_calendar_date"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_renew_on_date')"/>");
			arrColumn["cu_renew_for_nb"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_renew_for')"/>");
			arrColumn["cu_renew_for_period"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_renew_period')"/>");
			arrColumn["cu_advise_renewal_flag"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_advise_renewal_flag')"/>");
			arrColumn["cu_advise_renewal_days_nb"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_advise_days_notice')"/>");
			arrColumn["cu_rolling_renewal_flag"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_rolling_renewal')"/>");
			arrColumn["cu_rolling_renew_on_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_rolling_renew_on')"/>");
			arrColumn["cu_rolling_renew_for_period"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_frequency_months')"/>");
			arrColumn["cu_rolling_day_in_month"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_days_in_months')"/>");
			arrColumn["cu_rolling_renew_for_nb"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_frequency_days')"/>");
			arrColumn["cu_rolling_cancellation_days"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_cancellation_days_notice')"/>");
			arrColumn["cu_renew_amt_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_renewal_amt')"/>");
			arrColumn["cu_final_expiry_date"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_renewal_final_exp_rate')"/>");
			arrColumn["cu_rolling_renewal_nb"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_numb_of_renewals')"/>");
			arrColumn["cu_type_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_type_of_undertaking')"/>");
			arrColumn["cu_rule"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_rules_applicable')"/>");
			arrColumn["cu_rule_other"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_rules_applicable_text')"/>");
			arrColumn["cu_govern_country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_governing_law_country')"/>");
			arrColumn["cu_govern_text"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_governing_law_text')"/>");
			arrColumn["cu_text_language"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_text_lang')"/>");
			arrColumn["cu_text_language_other"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_text_lang_other')"/>");
			arrColumn["cu_approx_expiry_date"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_approx_exp_date')"/>");
			arrColumn["cu_consortium_details"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_consortium_details')"/>");
			
		</xsl:if>
		
		arrColumn["applicant_address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_applicant_address_line_4')"/>");
		arrColumn["alt_applicant_address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_alt_applicant_address_line_4')"/>");
		arrColumn["beneficiary_address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_beneficiary_address_line_4')"/>");
		arrColumn["adv_send_mode_text"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_adv_send_mode_text')"/>");
		arrColumn["applicant_contact_number"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_applicant_contact_number')"/>");
		arrColumn["applicant_email"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_applicant_email')"/>");
		arrColumn["sec_beneficiary_abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_XSL_REPORT_COL_sec_beneficiary_abbv_name')"/>");		
		arrColumn["notify_amendment_flag"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_XSL_REPORT_COL_notify_amendment_flag')"/>");	
		
		<xsl:if test="$swift2019Enabled">
			arrColumn["CURecipientBank@abbv_name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_recipient_name')"/>");
			arrColumn["CURecipientBank@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_recipient_addr_line_1')"/>");
			arrColumn["CURecipientBank@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_recipient_addr_line_2')"/>");
			arrColumn["CURecipientBank@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_recipient_dom')"/>");
			arrColumn["CURecipientBank@address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_recipient_addr_line_4')"/>");
			arrColumn["CURecipientBank@iso_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_recipient_bic_code')"/>");
			arrColumn["CURecipientBank@reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_reference')"/>");
			arrColumn["CUBeneProductPartyDetails@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUBeneProductPartyDetails@name')"/>");
			arrColumn["CUBeneProductPartyDetails@bei_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_bene_bic_code')"/>");
			arrColumn["CUBeneProductPartyDetails@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_bene_address_line_1')"/>");
			arrColumn["CUBeneProductPartyDetails@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_bene_address_line_2')"/>");
			arrColumn["CUBeneProductPartyDetails@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_bene_dom')"/>");
			arrColumn["CUBeneProductPartyDetails@address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_bene_address_line_4')"/>");
			arrColumn["CUBeneProductPartyDetails@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUBeneProductPartyDetails@country')"/>");
			
			arrColumn["CUContactProductPartyDetails@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_contact_name')"/>");
			arrColumn["CUContactProductPartyDetails@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_contact_addr_1')"/>");
			arrColumn["CUContactProductPartyDetails@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_contact_addr_2')"/>");
			arrColumn["CUContactProductPartyDetails@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_contact_addr_3')"/>");
			arrColumn["CUContactProductPartyDetails@address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_contact_addr_4')"/>");
			arrColumn["CUContactProductPartyDetails@country"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_contact_country')"/>");
			arrColumn["cu_demand_indicator"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_demand_indicator')"/>");
			arrColumn["cu_transfer_indicator"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_transfer_indicator')"/>");
			arrColumn["cu_text_type_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_text_type_code')"/>");
			arrColumn["cu_text_type_details"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_text_type_details')"/>");
			arrColumn["adv_send_mode_text"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_adv_send_mode_text')"/>");
			arrColumn["delv_org_undertaking"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_del_original_undertaking')"/>");
			arrColumn["delv_org_undertaking_text"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_del_original_undertaking_text')"/>");
		</xsl:if>
		
		arrColumn["IssuingBank@iso_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_IssuingBank@iso_code')"/>");
		arrColumn["AdvisingBank@iso_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdvisingBank@iso_code')"/>");
		arrColumn["ConfirmingBank@iso_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ConfirmingBank@iso_code')"/>");
		arrColumn["AdviseThruBank@iso_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdviseThruBank@iso_code')"/>");
		arrColumn["UIAdviseThruBank@iso_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_UIAdviseThruBank@iso_code')"/>");
		arrColumn["ProcessingBank@iso_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_ProcessingBank@iso_code')"/>");
				
		<xsl:if test="$swift2019Enabled">
			arrColumn["IssuedUndertaking@sub_product_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_IssuedUndertaking@form_of_undertaking')"/>");
			arrColumn["IssuingBankIU@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_IssuingBankIU@dom')"/>");
			arrColumn["AdvisingBankIU@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_AdvisingBankIU@dom')"/>");
			arrColumn["RecipientBankIU@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_RecipientBankIU@dom')"/>");
			arrColumn["IssuedUndertaking@alt_applicant_dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_IssuedUndertaking@alt_applicant_dom')"/>");
			arrColumn["lead_bank_flag"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_lead_bank_flag')"/>");
			arrColumn["cu_conf_instructions"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_conf_instructions')"/>");
					
			arrColumn["tolerance_positive_pct"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Undertaking_amt_tolerance_pos')"/>");
			arrColumn["tolerance_negative_pct"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Undertaking_amt_tolerance_neg')"/>");
			arrColumn["extended_date"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_EXTENDED_DATE')"/>");
			arrColumn["extended_date_local"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_EXTENDED_DATE_LOCAL')"/>");
			
			arrColumn["Variation@advise_flag"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Variation@advise_flag')"/>");
			arrColumn["Variation@advise_reduction_days"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Variation@advise_reduction_days')"/>");
			arrColumn["Variation@amount"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Variation@amount')"/>");
			arrColumn["Variation@cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Variation@cur_code')"/>");
			arrColumn["Variation@day_in_month"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Variation@day_in_month')"/>");
			arrColumn["Variation@first_date"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Variation@first_date')"/>");
			arrColumn["Variation@frequency"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Variation@frequency')"/>");
			arrColumn["Variation@maximum_nb_days"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Variation@maximum_nb_days')"/>");
			arrColumn["Variation@operation"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Variation@operation')"/>");
			arrColumn["Variation@percentage"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Variation@percent')"/>");
			arrColumn["Variation@period"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Variation@period')"/>");
			arrColumn["Variation@section_type"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Variation@section_type')"/>");
			arrColumn["Variation@type"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Variation@type')"/>");
			
			arrColumn["CuVariation@advise_flag"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CuVariation@advise_flag')"/>");
			arrColumn["CuVariation@advise_reduction_days"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CuVariation@advise_reduction_days')"/>");
			arrColumn["CuVariation@amount"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CuVariation@amount')"/>");
			arrColumn["CuVariation@cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CuVariation@cur_code')"/>");
			arrColumn["CuVariation@day_in_month"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CuVariation@day_in_month')"/>");
			arrColumn["CuVariation@first_date"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CuVariation@first_date')"/>");
			arrColumn["CuVariation@frequency"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CuVariation@frequency')"/>");
			arrColumn["CuVariation@maximum_nb_days"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CuVariation@maximum_nb_days')"/>");
			arrColumn["CuVariation@percentage"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CuVariation@percent')"/>");
			arrColumn["CuVariation@period"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CuVariation@period')"/>");
			arrColumn["CuVariation@type"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CuVariation@type')"/>");
			
			arrColumn["RuVariation@advise_flag"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Variation@advise_flag')"/>");
			arrColumn["RuVariation@advise_reduction_days"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Variation@advise_reduction_days')"/>");
			arrColumn["RuVariation@amount"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Variation@amount')"/>");
			arrColumn["RuVariation@cur_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Variation@cur_code')"/>");
			arrColumn["RuVariation@day_in_month"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Variation@day_in_month')"/>");
			arrColumn["RuVariation@first_date"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Variation@first_date')"/>");
			arrColumn["RuVariation@frequency"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Variation@frequency')"/>");
			arrColumn["RuVariation@maximum_nb_days"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Variation@maximum_nb_days')"/>");
			arrColumn["RuVariation@operation"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Variation@operation')"/>");
			arrColumn["RuVariation@percentage"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Variation@percent')"/>");
			arrColumn["RuVariation@period"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Variation@period')"/>");
			arrColumn["RuVariation@section_type"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Variation@section_type')"/>");
			arrColumn["RuVariation@type"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Variation@type')"/>");
			
			arrColumn["renewal_type"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_renewal_type')"/>");
			arrColumn["cu_renewal_type"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_renewal_type')"/>");
			arrColumn["bg_tolerance_positive_pct"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bg_tolerance_positive_pct')"/>");
			arrColumn["bg_tolerance_negative_pct"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_bg_tolerance_negative_pct')"/>");
			arrColumn["part_ship"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_part_ship')"/>");
			arrColumn["tran_ship"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_tran_ship')"/>");
			arrColumn["cu_cr_avl_by_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_cr_avl_by_code')"/>");
			
			arrColumn["CreditAvailableWithBank@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CreditAvaialbleWithBank@name')"/>");
			arrColumn["CreditAvailableWithBank@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CreditAvaialbleWithBank@address_line_1')"/>");
			arrColumn["CreditAvailableWithBank@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CreditAvaialbleWithBank@address_line_2')"/>");
			arrColumn["CreditAvailableWithBank@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CreditAvaialbleWithBank@dom')"/>");
			arrColumn["CreditAvailableWithBank@address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CreditAvaialbleWithBank@address_line_4')"/>");
			arrColumn["CreditAvailableWithBank@iso_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CreditAvaialbleWithBank@iso_code')"/>");
			
			arrColumn["CUCreditAvailableWithBank@name"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUCreditAvaialbleWithBank@name')"/>");
			arrColumn["CUCreditAvailableWithBank@address_line_1"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUCreditAvaialbleWithBank@address_line_1')"/>");
			arrColumn["CUCreditAvailableWithBank@address_line_2"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUCreditAvaialbleWithBank@address_line_2')"/>");
			arrColumn["CUCreditAvailableWithBank@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUCreditAvaialbleWithBank@dom')"/>");
			arrColumn["CUCreditAvailableWithBank@address_line_4"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUCreditAvaialbleWithBank@address_line_4')"/>");
			arrColumn["CUCreditAvailableWithBank@iso_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CUCreditAvaialbleWithBank@iso_code')"/>");
			arrColumn["CreditAvailableWithBank@type"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_CreditAvaialbleWithBank@type')"/>");
			
			arrColumn["maturity_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_maturity_date')"/>");
			arrColumn["latest_response_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_latest_response_date')"/>");
			arrColumn["advise_date"] = new Array("Date", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_advise_date')"/>");
			arrColumn["issuing_bank_reference"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_issuing_bank_reference')"/>");
			arrColumn["action_req_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_action_req_code')"/>");
			arrColumn["cu_liab_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_liab_amt')"/>");
						
		<xsl:if test="defaultresource:getResource('AVAILABLE_AMOUNT_ENABLED') = 'true'">
			arrColumn["cu_available_amt"] = new Array("Amount", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_availabe_amt')"/>");
			</xsl:if>
		</xsl:if>
		<xsl:choose>	
			<xsl:when test="$swift2019Enabled">
			arrColumn["ReceivedUndertaking@sub_product_code"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_Form_of_undertaking')"/>");
			arrColumn["IssuingBank@dom"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_IssuingBank@AddressLine3')"/>");
			arrColumn["conf_chrg_brn_by_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_iu_conf_chrg_brn_by_code')"/>");
			arrColumn["open_chrg_brn_by_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_iu_open_chrg_brn_by_code')"/>");
			arrColumn["corr_chrg_brn_by_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_iu_corr_chrg_brn_by_code')"/>");
			arrColumn["cu_open_chrg_brn_by_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_open_chrg_brn_by_code')"/>");
			arrColumn["cu_conf_chrg_brn_by_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_conf_chrg_brn_by_code')"/>");
			arrColumn["cu_corr_chrg_brn_by_code"] = new Array("ValuesSet", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_cu_corr_chrg_brn_by_code')"/>");	
			arrColumn["contract_ref"] = new Array("String", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_contract_type')"/>");
			</xsl:when>
		</xsl:choose>
		arrColumn["amd_req_no"] = new Array("Number", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_COL_amd_req_no')"/>");
		<xsl:call-template name="Client_Columns_Definitions"/>
	<!--
		//
		// Definition of set of values
		//

		arrValuesSet["bene_type_code"] = new Array(
										["01", "<xsl:value-of select="localization:getGTPString($language, 'XSL_PARTIESDETAILS_TYPE_01_SHIPPER')"/>"],
										["02", "<xsl:value-of select="localization:getGTPString($language, 'XSL_PARTIESDETAILS_TYPE_02_BUYER')"/>"],
										["03", "<xsl:value-of select="localization:getGTPString($language, 'XSL_PARTIESDETAILS_TYPE_99_OTHER')"/>"]);

		-->
		
		
		arrValuesSet["Charge@chrg_code"] = new Array(
										["ISSFEE", "<xsl:value-of select="localization:getDecode($language, 'N006', 'ISSFEE')"/>"],
										["COMMISSION", "<xsl:value-of select="localization:getDecode($language, 'N006', 'COMMISSION')"/>"],
										//["POSTAGE", "<xsl:value-of select="localization:getDecode($language, 'N006', 'POSTAGE')"/>"],
										["OTHER", "<xsl:value-of select="localization:getDecode($language, 'N006', 'OTHER')"/>"]);
		arrValuesSet["value_date_term_code"] = new Array(
										["D", "<xsl:value-of select="localization:getDecode($language, 'N413', 'D')"/>"],
										["W", "<xsl:value-of select="localization:getDecode($language, 'N413', 'W')"/>"],
										["M", "<xsl:value-of select="localization:getDecode($language, 'N413', 'M')"/>"],
										["Y", "<xsl:value-of select="localization:getDecode($language, 'N413', 'Y')"/>"]);
		arrValuesSet["value_date_term_number"] = new Array(
										["1", "<xsl:value-of select="1"/>"],
										["2", "<xsl:value-of select="2"/>"],
										["3", "<xsl:value-of select="3"/>"],
										["4", "<xsl:value-of select="4"/>"],
										["5", "<xsl:value-of select="5"/>"],
										["6", "<xsl:value-of select="6"/>"],
										["7", "<xsl:value-of select="7"/>"],
										["8", "<xsl:value-of select="8"/>"],
										["9", "<xsl:value-of select="9"/>"],
										["10", "<xsl:value-of select="10"/>"],
										["11", "<xsl:value-of select="11"/>"],
										["12", "<xsl:value-of select="12"/>"]);
		
		
		arrValuesSet["Charge@status"] = new Array(
										["01", "<xsl:value-of select="localization:getDecode($language, 'N057', '01')"/>"],
										["02", "<xsl:value-of select="localization:getDecode($language, 'N057', '02')"/>"],
										["03", "<xsl:value-of select="localization:getDecode($language, 'N057', '03')"/>"],
										["99", "<xsl:value-of select="localization:getDecode($language, 'N057', '99')"/>"]);
										
		arrValuesSet["AllowanceTaxMaster@type"] = new Array(
										["COAX", "<xsl:value-of select="localization:getDecode($language, 'N210', 'COAX')"/>"],
										["CUST", "<xsl:value-of select="localization:getDecode($language, 'N210', 'CUST')"/>"],
										["NATI", "<xsl:value-of select="localization:getDecode($language, 'N210', 'NATI')"/>"],
										["PROV", "<xsl:value-of select="localization:getDecode($language, 'N210', 'PROV')"/>"],
										["STAM", "<xsl:value-of select="localization:getDecode($language, 'N210', 'STAM')"/>"],
										["STAT", "<xsl:value-of select="localization:getDecode($language, 'N210', 'STAT')"/>"],
										["VATA", "<xsl:value-of select="localization:getDecode($language, 'N210', 'VATA')"/>"],
										["WITH", "<xsl:value-of select="localization:getDecode($language, 'N210', 'WITH')"/>"]);
																				
		 arrValuesSet["AllowanceTax@type"] = new Array(
										["COAX", "<xsl:value-of select="localization:getDecode($language, 'N210', 'COAX')"/>"],
										["CUST", "<xsl:value-of select="localization:getDecode($language, 'N210', 'CUST')"/>"],
										["NATI", "<xsl:value-of select="localization:getDecode($language, 'N210', 'NATI')"/>"],
										["PROV", "<xsl:value-of select="localization:getDecode($language, 'N210', 'PROV')"/>"],
										["STAM", "<xsl:value-of select="localization:getDecode($language, 'N210', 'STAM')"/>"],
										["STAT", "<xsl:value-of select="localization:getDecode($language, 'N210', 'STAT')"/>"],
										["VATA", "<xsl:value-of select="localization:getDecode($language, 'N210', 'VATA')"/>"],
										["WITH", "<xsl:value-of select="localization:getDecode($language, 'N210', 'WITH')"/>"]);
										
		arrValuesSet["Document@code"] = new Array(

										["01", "<xsl:value-of select="localization:getDecode($language, 'C064', '01')"/>"],
										["02", "<xsl:value-of select="localization:getDecode($language, 'C064', '02')"/>"],
										["03", "<xsl:value-of select="localization:getDecode($language, 'C064', '03')"/>"],
										["04", "<xsl:value-of select="localization:getDecode($language, 'C064', '04')"/>"],
										["05", "<xsl:value-of select="localization:getDecode($language, 'C064', '05')"/>"],
										["06", "<xsl:value-of select="localization:getDecode($language, 'C064', '06')"/>"],
										["07", "<xsl:value-of select="localization:getDecode($language, 'C064', '07')"/>"],
										["08", "<xsl:value-of select="localization:getDecode($language, 'C064', '08')"/>"],
										["09", "<xsl:value-of select="localization:getDecode($language, 'C064', '09')"/>"],
										["10", "<xsl:value-of select="localization:getDecode($language, 'C064', '10')"/>"],
										["11", "<xsl:value-of select="localization:getDecode($language, 'C064', '11')"/>"],
										["12", "<xsl:value-of select="localization:getDecode($language, 'C064', '12')"/>"],
										["13", "<xsl:value-of select="localization:getDecode($language, 'C064', '13')"/>"],
										["14", "<xsl:value-of select="localization:getDecode($language, 'C064', '14')"/>"],
										["15", "<xsl:value-of select="localization:getDecode($language, 'C064', '15')"/>"],
										["99", "<xsl:value-of select="localization:getDecode($language, 'C064', '99')"/>"]);

		arrValuesSet["result"] = new Array(
        					            ["Y", "<xsl:value-of select="localization:getDecode($language, 'N019', 'Y')"/>"],
										["N", "<xsl:value-of select="localization:getDecode($language, 'N019', 'N')"/>"],
										["E", "<xsl:value-of select="localization:getDecode($language, 'N019', 'E')"/>"]);
		
		arrValuesSet["fx_type"] = new Array(
        					            ["SPOT", "<xsl:value-of select="localization:getDecode($language, 'N410', 'SPOT')"/>"],
        					            ["FORWARD", "<xsl:value-of select="localization:getDecode($language, 'N410', 'FORWARD')"/>"],
										["SWAP", "<xsl:value-of select="localization:getDecode($language, 'N410', 'SWAP')"/>"],
										["DELIVERY_OPTION", "<xsl:value-of select="localization:getDecode($language, 'N410', 'DELIVERY_OPTION')"/>"]);

		arrValuesSet["contact_type"] = new Array(
        					            ["01", "<xsl:value-of select="localization:getDecode($language, 'N411', '01')"/>"],
										["02", "<xsl:value-of select="localization:getDecode($language, 'N411', '02')"/>"],
										["03", "<xsl:value-of select="localization:getDecode($language, 'N411', '03')"/>"]);

		arrValuesSet["la_type"] = new Array(
        					            ["LOAN", "<xsl:value-of select="localization:getDecode($language, 'N415', 'LOAN')"/>"]);
		
		arrValuesSet["sweep_method"] = new Array(
        					            ["DEFICIT", "<xsl:value-of select="localization:getDecode($language, 'N418', 'DEFICIT')"/>"],
        					            ["SURPLUS", "<xsl:value-of select="localization:getDecode($language, 'N418', 'SURPLUS')"/>"],
										["DEFICIT_AND_SURPLUS", "<xsl:value-of select="localization:getDecode($language, 'N418', 'DEFICIT_AND_SURPLUS')"/>"]);
		
		arrValuesSet["Attachment@type"] = new Array(
										["01", "<xsl:value-of select="localization:getDecode($language, 'N011', '01')"/>"],
										["02", "<xsl:value-of select="localization:getDecode($language, 'N011', '02')"/>"],
										["03", "<xsl:value-of select="localization:getDecode($language, 'N011', '03')"/>"],
										["04", "<xsl:value-of select="localization:getDecode($language, 'N011', '04')"/>"],
										["05", "<xsl:value-of select="localization:getDecode($language, 'N011', '05')"/>"],
										["06", "<xsl:value-of select="localization:getDecode($language, 'N011', '06')"/>"]);
										
		arrValuesSet["Attachment@status"] = new Array(
										["01", "<xsl:value-of select="localization:getDecode($language, 'N804', '01')"/>"],
										["02", "<xsl:value-of select="localization:getDecode($language, 'N804', '02')"/>"],
										["03", "<xsl:value-of select="localization:getDecode($language, 'N804', '03')"/>"],
										["04", "<xsl:value-of select="localization:getDecode($language, 'N804', '04')"/>"],
										["05", "<xsl:value-of select="localization:getDecode($language, 'N804', '05')"/>"],
										["06", "<xsl:value-of select="localization:getDecode($language, 'N804', '06')"/>"]);
										
		arrValuesSet["finance_offer_flag"] = new Array(
										["Y", "<xsl:value-of select="localization:getDecode($language, 'N034', 'YES')"/>"],
										["N", "<xsl:value-of select="localization:getDecode($language, 'N034', 'NO')"/>"]);
																											
		arrValuesSet["UserRolePermission@pending_trans_notify"] = new Array(
										["Y", "<xsl:value-of select="localization:getDecode($language, 'N034', 'YES')"/>"],
										["N", "<xsl:value-of select="localization:getDecode($language, 'N034', 'NO')"/>"]);
										
		arrValuesSet["applicable_rules"] = new Array(
										["01", "<xsl:value-of select="localization:getDecode($language, 'N065', '01')"/>"],
										["02", "<xsl:value-of select="localization:getDecode($language, 'N065', '02')"/>"],
										["03", "<xsl:value-of select="localization:getDecode($language, 'N065', '03')"/>"],
										["04", "<xsl:value-of select="localization:getDecode($language, 'N065', '04')"/>"],
										["05", "<xsl:value-of select="localization:getDecode($language, 'N065', '05')"/>"],
										["09", "<xsl:value-of select="localization:getDecode($language, 'N065', '09')"/>"],
										["99", "<xsl:value-of select="localization:getDecode($language, 'N065', '99')"/>"]);
										
		arrValuesSet["authorize_own_transaction"] = new Array(
										["", "<xsl:value-of select="localization:getDecode($language, 'N034', '')"/>"],
										["Y", "<xsl:value-of select="localization:getDecode($language, 'N034', 'YES')"/>"],
										["N", "<xsl:value-of select="localization:getDecode($language, 'N034', 'NO')"/>"]);
										
		arrValuesSet["ObjectDataString@clearing_code"] = new Array(
										["NEFT", "<xsl:value-of select="localization:getDecode($language, 'N503', '02')"/>"],
										["RTGS", "<xsl:value-of select="localization:getDecode($language, 'N503', '04')"/>"]);
		
		arrValuesSet["ObjectDataString@recurring_payment_enabled"] = new Array(
										["Y", "<xsl:value-of select="localization:getDecode($language, 'N034', 'YES')"/>"],
										["N", "<xsl:value-of select="localization:getDecode($language, 'N034', 'NO')"/>"]);																			

		arrValuesSet["ship_period"] = new Array(
										["01", "<xsl:value-of select="localization:getDecode($language, 'N063', '01')"/>"],
										["02", "<xsl:value-of select="localization:getDecode($language, 'N063', '02')"/>"],
										["03", "<xsl:value-of select="localization:getDecode($language, 'N063', '03')"/>"]);
										
		arrValuesSet["advise_mode_code"] = new Array(
										["01", "<xsl:value-of select="localization:getDecode($language, 'N103', '01')"/>"],
										["02", "<xsl:value-of select="localization:getDecode($language, 'N103', '02')"/>"]);

		arrValuesSet["ObjectDataString@repayment_mode"] = new Array(
										["01", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPAYMENT_PRINCIPAL')"/>"],
										["02", "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPAYMENT_PRINCIPAL_INTEREST')"/>"]);
											
		arrValuesSet["paymenttenor@tenor_type"] = new Array(
										["01", "<xsl:value-of select="localization:getDecode($language, 'C095', '01')"/>"],
										["02", "<xsl:value-of select="localization:getDecode($language, 'C095', '02')"/>"],
										["03", "<xsl:value-of select="localization:getDecode($language, 'C095', '03')"/>"]);
											
		arrValuesSet["paymenttenor@tenor_days_type_sight"] = new Array(
								["A", "<xsl:value-of select="localization:getDecode($language, 'C053', 'A')"/>"],
								["I", "<xsl:value-of select="localization:getDecode($language, 'C053', 'I')"/>"],
								["E", "<xsl:value-of select="localization:getDecode($language, 'C053', 'E')"/>"],
								["S", "<xsl:value-of select="localization:getDecode($language, 'C053', 'S')"/>"],
								["L", "<xsl:value-of select="localization:getDecode($language, 'C053', 'L')"/>"],
								["P", "<xsl:value-of select="localization:getDecode($language, 'C053', 'P')"/>"],
								["G", "<xsl:value-of select="localization:getDecode($language, 'C053', 'G')"/>"],
								["O", "<xsl:value-of select="localization:getDecode($language, 'C053', 'O')"/>"]);	
								
		arrValuesSet["paymenttenor@tenor_period"] = new Array(
								["D", "<xsl:value-of select="localization:getDecode($language, 'C067', 'D')"/>"],
								["M", "<xsl:value-of select="localization:getDecode($language, 'C067', 'M')"/>"],
								["W", "<xsl:value-of select="localization:getDecode($language, 'C067', 'W')"/>"],
								["Y", "<xsl:value-of select="localization:getDecode($language, 'C067', 'Y')"/>"]);
	
		arrValuesSet["paymenttenor@tenor_from_after"] = new Array(
								["A", "<xsl:value-of select="localization:getDecode($language, 'C052', 'A')"/>"],
								["I", "<xsl:value-of select="localization:getDecode($language, 'C052', 'F')"/>"],
								["E", "<xsl:value-of select="localization:getDecode($language, 'C052', 'E')"/>"]);																			
	 																
		arrValuesSet["paymenttenor@tenor_days_type"] = new Array(
								["A", "<xsl:value-of select="localization:getDecode($language, 'C053', 'A')"/>"],
								["I", "<xsl:value-of select="localization:getDecode($language, 'C053', 'I')"/>"],
								["E", "<xsl:value-of select="localization:getDecode($language, 'C053', 'E')"/>"],
								["S", "<xsl:value-of select="localization:getDecode($language, 'C053', 'S')"/>"],
								["L", "<xsl:value-of select="localization:getDecode($language, 'C053', 'L')"/>"],
								["P", "<xsl:value-of select="localization:getDecode($language, 'C053', 'P')"/>"],
								["G", "<xsl:value-of select="localization:getDecode($language, 'C053', 'G')"/>"],
								["O", "<xsl:value-of select="localization:getDecode($language, 'C053', 'O')"/>"]);
								
		arrValuesSet["paymenttenor@status"] = new Array(
								["01", "<xsl:value-of select="localization:getDecode($language, 'C104', '01')"/>"],
								["02", "<xsl:value-of select="localization:getDecode($language, 'C104', '02')"/>"],
								["03", "<xsl:value-of select="localization:getDecode($language, 'C104', '03')"/>"],
								["04", "<xsl:value-of select="localization:getDecode($language, 'C104', '04')"/>"],
								["05", "<xsl:value-of select="localization:getDecode($language, 'C104', '05')"/>"]);										

		//
		// Definition of aggregate operators
		//
		aggregateOperators = {
			sum: "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_AGGREGATE_sum')"/>",
			count: "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_AGGREGATE_count')"/>",
			average: "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_AGGREGATE_average')"/>",
			minimum: "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_AGGREGATE_minimum')"/>",
			maximum: "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_AGGREGATE_maximum')"/>",
			variance: "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_AGGREGATE_variance')"/>",
			stdDeviation: "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_AGGREGATE_stdDeviation')"/>"
		};

		//
		// Definition of criteria operators
		//
		criteriaOperators = {
			different: "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CRITERIUM_different')"/>",
			equal: "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CRITERIUM_equal')"/>",
			infOrEqual: "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CRITERIUM_infOrEqual')"/>",
			supOrEqual: "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CRITERIUM_supOrEqual')"/>",
			inferior: "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CRITERIUM_inferior')"/>",
			superior: "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CRITERIUM_superior')"/>",
			like: "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CRITERIUM_like')"/>",
			notLike: "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CRITERIUM_notLike')"/>",
			isNull: "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CRITERIUM_isNull')"/>",
			isNotNull: "<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORT_CRITERIUM_isNotNull')"/>"
		};
 		 
  		<xsl:call-template name="arr_values_set"><xsl:with-param name="isTemplate"><xsl:value-of select="$isTemplate"/></xsl:with-param></xsl:call-template>
  		
  </xsl:template>
  
	<!--  -->
  <xsl:template name="arr_values_set">
  	<xsl:param name="isTemplate"/>
  	<xsl:variable name="fields_values" select="business_codes:getNodeValues()"/>
  	<xsl:apply-templates select="$fields_values/code"><xsl:with-param name="isTemplate"><xsl:value-of select="$isTemplate"/></xsl:with-param></xsl:apply-templates>
  </xsl:template>
  
  <!-- Place holder for Client Customisation -->
  <xsl:template name="Client_Columns_Definitions"/>
 	
  <xsl:template match="code">
  	<xsl:param name="isTemplate"/>
  	<xsl:choose>
  		<xsl:when test="@field='tnx_stat_code' and not(security:isBank($rundata) and $isTemplate!='true')">
	  		arrValuesSet["tnx_stat_code"] = new Array(
	  		["01", "<xsl:value-of select="localization:getGTPString($language, 'XSL_TNXSTATCODE_01_INCOMPLETE')"/>"],
			["02", "<xsl:value-of select="localization:getGTPString($language, 'XSL_TNXSTATCODE_02_UNCONTROLLED')"/>"],
			["04", "<xsl:value-of select="localization:getGTPString($language, 'XSL_TNXSTATCODE_04_ACKNOWLEDGED')"/>"]);
	  	</xsl:when>
	  	<xsl:when test="@field='tnx_stat_code' and security:isBank($rundata) and $isTemplate!='true'">
		  arrValuesSet["tnx_stat_code"] = new Array(
		  	["01", "<xsl:value-of select="localization:getGTPString($language, 'XSL_TNXSTATCODE_01_INCOMPLETE')"/>"],
		  	["02", "<xsl:value-of select="localization:getGTPString($language, 'XSL_TNXSTATCODE_02_UNCONTROLLED')"/>"],
		  	["03", "<xsl:value-of select="localization:getGTPString($language, 'XSL_TNXSTATCODE_03_CONTROLLED')"/>"],
		  	["04", "<xsl:value-of select="localization:getGTPString($language, 'XSL_TNXSTATCODE_04_ACKNOWLEDGED')"/>"],
			["05", "<xsl:value-of select="localization:getGTPString($language, 'XSL_TNXSTATCODE_05_INCOMPLETE_BANK')"/>"],
			["06", "<xsl:value-of select="localization:getGTPString($language, 'XSL_TNXSTATCODE_06_UNCONTROLLED_BANK')"/>"]);
		 </xsl:when>
		 <xsl:when test="@field='bg_type_code' and $isTemplate!='true'">
		  arrValuesSet["bg_type_code"] = new Array(

										["01", "<xsl:value-of select="localization:getDecode($language, 'C011', '01')"/>"],
										["02", "<xsl:value-of select="localization:getDecode($language, 'C011', '02')"/>"],
										["03", "<xsl:value-of select="localization:getDecode($language, 'C011', '03')"/>"],
										["04", "<xsl:value-of select="localization:getDecode($language, 'C011', '04')"/>"],
										["05", "<xsl:value-of select="localization:getDecode($language, 'C011', '05')"/>"],
										["06", "<xsl:value-of select="localization:getDecode($language, 'C011', '06')"/>"],
										["07", "<xsl:value-of select="localization:getDecode($language, 'C011', '07')"/>"],
										["08", "<xsl:value-of select="localization:getDecode($language, 'C011', '08')"/>"],
										["09", "<xsl:value-of select="localization:getDecode($language, 'C011', '09')"/>"],
										["10", "<xsl:value-of select="localization:getDecode($language, 'C011', '10')"/>"],
										["11", "<xsl:value-of select="localization:getDecode($language, 'C011', '11')"/>"],
										["12", "<xsl:value-of select="localization:getDecode($language, 'C011', '12')"/>"],
										["13", "<xsl:value-of select="localization:getDecode($language, 'C011', '13')"/>"],
										["14", "<xsl:value-of select="localization:getDecode($language, 'C011', '14')"/>"],
										["15", "<xsl:value-of select="localization:getDecode($language, 'C011', '15')"/>"],
										["16", "<xsl:value-of select="localization:getDecode($language, 'C011', '16')"/>"],
										["99", "<xsl:value-of select="localization:getDecode($language, 'C011', '99')"/>"]);
		
		 </xsl:when>
		 <xsl:when test="@field='bg_rule' and $isTemplate!='true'">
		  arrValuesSet["bg_rule"] = new Array(

										["01", "<xsl:value-of select="localization:getDecode($language, 'C013', '01')"/>"],
										["02", "<xsl:value-of select="localization:getDecode($language, 'C013', '02')"/>"],
										["03", "<xsl:value-of select="localization:getDecode($language, 'C013', '03')"/>"],
										["04", "<xsl:value-of select="localization:getDecode($language, 'C013', '04')"/>"],
										["05", "<xsl:value-of select="localization:getDecode($language, 'C013', '05')"/>"],
										["06", "<xsl:value-of select="localization:getDecode($language, 'C013', '06')"/>"],
										["07", "<xsl:value-of select="localization:getDecode($language, 'C013', '07')"/>"],
										["08", "<xsl:value-of select="localization:getDecode($language, 'C013', '08')"/>"],
										["09", "<xsl:value-of select="localization:getDecode($language, 'C013', '09')"/>"],
										["99", "<xsl:value-of select="localization:getDecode($language, 'C013', '99')"/>"]);
		
		 </xsl:when>
		<xsl:when test="@field='td_type' and $isTemplate!='true'">
		<!-- Deposit type -->
		   	<xsl:variable name="td_type_list" select="utils:getReportDesignerTDtypeListXML($rundata,$language)"/>
			   	arrValuesSet["td_type"]	= new Array(
			 	 <xsl:apply-templates select="$td_type_list/value">
	  			<xsl:with-param name="code">N414</xsl:with-param>
	  	  	</xsl:apply-templates>);
	  	  	<!-- Maturity Instructions -->
	  	  	<xsl:variable name="instruction_list" select="utils:getReportDesignerTDInstructionListXML($rundata,$language)"/>
			   	arrValuesSet["ObjectDataString@maturity_instruction_name"]	= new Array(
			 	 <xsl:apply-templates select="$instruction_list/value">
		  			<xsl:with-param name="code">N414</xsl:with-param>
	  	  	</xsl:apply-templates>);
		</xsl:when>
		
		<xsl:when test="@field='sub_product_code' and $isTemplate!='true'">
		   	<xsl:variable name="product_sub_product_list" select="utils:getReportDesignerSubProductCodeXML($rundata,$language)"/>
		   	arrValuesSetProduct["sub_product_code"] = [];
		  	<xsl:apply-templates select="$product_sub_product_list/sub_product_codes"/>
			
			<!-- 'All' is for Multi-product -->
			arrValuesSetProduct["sub_product_code"]["All"]	= new Array(
		 	 <xsl:apply-templates select="$product_sub_product_list/sub_product_codes[@product != 'SE']/value">
	  			<xsl:with-param name="code">N047</xsl:with-param>
	  	  	</xsl:apply-templates>);
		</xsl:when>
		
		
	    <xsl:otherwise>
	  	arrValuesSet["<xsl:value-of select="@field"/>"] = new Array(<xsl:apply-templates select="value">
	  	<xsl:with-param name="code"><xsl:value-of select="@prefix"/></xsl:with-param>
	  	</xsl:apply-templates>);
	  </xsl:otherwise>	
	</xsl:choose>
  </xsl:template>
  
  <xsl:template match="value">
    
  	<xsl:param name="code"/>
  	<xsl:variable name="value" select="."/>
  	["<xsl:value-of select="$value"/>", "<xsl:value-of select="localization:getDecode($language, $code, $value)"/>"]<xsl:if test="position() != last()">,</xsl:if>
  </xsl:template>
  
  <xsl:template match = "sub_product_codes">
			<xsl:if test="count(value)!=0">
					arrValuesSetProduct["sub_product_code"]["<xsl:value-of select="@product"/>"]	= new Array(
		 	 <xsl:apply-templates select="value">
	  			<xsl:with-param name="code">N047</xsl:with-param>
	  	  	</xsl:apply-templates>);
		</xsl:if>
	</xsl:template>
  
  <xsl:template match="listdef" mode="init">
			
			<xsl:choose>
				<xsl:when test="count(candidate) = 0">
					var candidate = '';
				</xsl:when>
				<xsl:when test="count(candidate) = 1 and multiProduct = 'N'"> <!-- not if multiproduct report! -->
					var candidate = '<xsl:value-of select="candidate/@name"/>';
				</xsl:when>
				<xsl:when test="count(candidate) > 1 or multiProduct = 'Y'">
					<xsl:if test="candidate[1][@name = 'LCTnx'] or candidate[1][@name = 'LSTnx'] or candidate[1][@name = 'SETnx'] or candidate[1][@name = 'ELTnx'] or candidate[1][@name = 'SITnx'] or candidate[1][@name = 'SRTnx'] or candidate[1][@name = 'SGTnx'] or candidate[1][@name = 'TFTnx'] or candidate[1][@name = 'BGTnx'] or candidate[1][@name = 'BRTnx'] or candidate[1][@name = 'BKTnx'] or candidate[1][@name = 'ECTnx'] or candidate[1][@name = 'ICTnx'] or candidate[1][@name = 'IRTnx'] or candidate[1][@name = 'FTTnx'] or candidate[1][@name = 'LITnx'] or candidate[1][@name = 'POTnx'] or candidate[1][@name = 'IOTnx'] or candidate[1][@name = 'EATnx'] or candidate[1][@name = 'INTnx'] or candidate[1][@name = 'IPTnx'] or candidate[1][@name = 'SOTnx'] or candidate[1][@name = 'LTTnx'] or candidate[1][@name = 'FXTnx'] or candidate[1][@name = 'TDTnx'] or candidate[1][@name = 'CNTnx'] or candidate[1][@name = 'CRTnx']">
						var candidate = 'AllTnx';
					</xsl:if>
					<xsl:if test="candidate[1][@name = 'LC'] or candidate[1][@name = 'LS'] or candidate[1][@name = 'SE'] or candidate[1][@name = 'EL'] or candidate[1][@name = 'SI'] or candidate[1][@name = 'SR'] or candidate[1][@name = 'SG'] or candidate[1][@name = 'TF'] or candidate[1][@name = 'BG'] or candidate[1][@name = 'BR'] or candidate[1][@name = 'BK'] or candidate[1][@name = 'EC'] or candidate[1][@name = 'IC'] or candidate[1][@name = 'IR'] or candidate[1][@name = 'FT'] or candidate[1][@name = 'LI'] or candidate[1][@name = 'PO'] or candidate[1][@name = 'IO'] or candidate[1][@name = 'EA'] or candidate[1][@name = 'IN']  or candidate[1][@name = 'IP'] or candidate[1][@name = 'SO'] or candidate[1][@name = 'LT'] or candidate[1][@name = 'FX'] or candidate[1][@name = 'TD'] or candidate[1][@name = 'CN'] or candidate[1][@name = 'CR']">
						var candidate = 'AllMaster';
					</xsl:if>
					<xsl:if test="candidate[1][@name = 'LCTemplate'] or candidate[1][@name = 'LSTemplate'] or  candidate[1][@name = 'SETemplate'] or candidate[1][@name = 'SITemplate'] or candidate[1][@name = 'BGTemplate'] or candidate[1][@name = 'ECTemplate'] or candidate[1][@name = 'FTTemplate'] or candidate[1][@name = 'CNTemplate'] or candidate[1][@name = 'CRTemplate']">
						var candidate = 'AllTemplate';
					</xsl:if>
				</xsl:when>
			</xsl:choose>
			
			<xsl:call-template name="candidate-initialization"/>
			
</xsl:template>

		
	<!--*****************************************************-->
	<!-- Product columns based on the user's authorisations *-->
	<!--*****************************************************-->
	<xsl:template name="Products_Columns_Candidates">
	 <script>
	   initialiseProductArrays = function(/*String*/ productCode){
	    switch(productCode) {
		    <xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'LC')">
		     case 'lc':
			  <xsl:call-template name="LC_Columns"/>
			  <xsl:call-template name="LCTnx_Columns"/>
			  break;
			 
			 <xsl:if test="security:isCustomer($rundata) or $isTemplate='true'">
			  case 'lc_template':
			   <xsl:call-template name="LCTemplate_Columns"/>
			   break;
			 </xsl:if>
		    </xsl:if>
		    
		    
		    <xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'LS')">
		     case 'ls':
			  <xsl:call-template name="LS_Columns"/>
			  <xsl:call-template name="LSTnx_Columns"/>
			  break;
			 
			 <xsl:if test="security:isCustomer($rundata) or $isTemplate='true'">
			  case 'ls_template':
			   <xsl:call-template name="LSTemplate_Columns"/>
			   break;
			 </xsl:if>
		    </xsl:if>
		    
		    <xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'SE')">
		     case 'se':
			  <xsl:call-template name="SE_Columns"/>
			  <xsl:call-template name="SETnx_Columns"/>
			  break;
			 
			 <xsl:if test="security:isCustomer($rundata) or $isTemplate='true'">
			  case 'se_template':
			   <xsl:call-template name="SETemplate_Columns"/>
			   break;
			 </xsl:if>
		    </xsl:if>
		    
		    <xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'EL')">
		     case 'el':
			  <xsl:call-template name="EL_Columns"/>
			  <xsl:call-template name="ELTnx_Columns"/>
			  break; 
		    </xsl:if>
		    
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'SG')">
			 case 'sg':
			  <xsl:call-template name="SG_Columns"/>
			  <xsl:call-template name="SGTnx_Columns"/>
			  break;
		    </xsl:if>
		    
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'BG')">
			 case 'bg':
			  <xsl:call-template name="BG_Columns"/>
			  <xsl:call-template name="BGTnx_Columns"/>
			  break;
			  
			  <xsl:if test="security:isCustomer($rundata) or $isTemplate='true'">
			  case 'bg_template':
			   <xsl:call-template name="BGTemplate_Columns"/>
			   break;
			  </xsl:if>
		    </xsl:if>
		    
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'BR')">
			 case 'br':
			  <xsl:call-template name="BR_Columns"/>
			  <xsl:call-template name="BRTnx_Columns"/>
			  break;
		    </xsl:if>
		    
		    <xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'BK')">
			 case 'bk':
			  <xsl:call-template name="BK_Columns"/>
			  <xsl:call-template name="BKTnx_Columns"/>
			  break;
		    </xsl:if>

		    <xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'TF')">
		     case 'tf':
			  <xsl:call-template name="TF_Columns"/>
			  <xsl:call-template name="TFTnx_Columns"/>
			  break;
		    </xsl:if>
		    
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'EC')">
			 case 'ec':
			  <xsl:call-template name="EC_Columns"/>
			  <xsl:call-template name="ECTnx_Columns"/>
			  break;
			  
			  <xsl:if test="security:isCustomer($rundata) or $isTemplate='true'">
			  case 'ec_template':
			   <xsl:call-template name="ECTemplate_Columns"/>
			   break;
			  </xsl:if>
		    </xsl:if>
		    
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'IC')">
			 case 'ic':
			  <xsl:call-template name="IC_Columns"/>
			  <xsl:call-template name="ICTnx_Columns"/>
			  break;
		    </xsl:if>
		    
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'IR')">
			 case 'ir':
			  <xsl:call-template name="IR_Columns"/>
			  <xsl:call-template name="IRTnx_Columns"/>
			  break;
		    </xsl:if>
		    
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'FT')">
			 case 'ft':
			  <xsl:call-template name="FT_Columns"/>
			  <xsl:call-template name="FTTnx_Columns"/>
			  break;
			  
			  <xsl:if test="security:isCustomer($rundata) or $isTemplate='true'">
			  case 'ft_template':
			   <xsl:call-template name="FTTemplate_Columns"/>
			   break;
			  </xsl:if>
			</xsl:if>
			
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'SI')">
			 case 'si':
			  <xsl:call-template name="SI_Columns"/>
			  <xsl:call-template name="SITnx_Columns"/>
			  break;
			  
			  <xsl:if test="security:isCustomer($rundata) or $isTemplate='true'">
			  case 'si_template':
			   <xsl:call-template name="SITemplate_Columns"/>
			   break;
			  </xsl:if>
			</xsl:if>
			
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'SR')">
			 case 'sr':
			  <xsl:call-template name="SR_Columns"/>
			  <xsl:call-template name="SRTnx_Columns"/>
			  break;
		    </xsl:if>
		    
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'LI')">
			 case 'li':
			  <xsl:call-template name="LI_Columns"/>
			  <xsl:call-template name="LITnx_Columns"/>
			  break;
			</xsl:if>
		
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'PO')">
			 case 'po':
			  <xsl:call-template name="PO_Columns"/>
			  <xsl:call-template name="POTnx_Columns"/>
			  break;
			  
			  <xsl:if test="security:isCustomer($rundata) or $isTemplate='true'">
			  case 'po_template':
			   <xsl:call-template name="POTemplate_Columns"/>
			   break;
			  </xsl:if>
			</xsl:if>
			
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'IO')">
			 case 'io':
			  <xsl:call-template name="IO_Columns"/>
			  <xsl:call-template name="IOTnx_Columns"/>
			  break;
			</xsl:if>
			
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'EA')">
			 case 'ea':
			  <xsl:call-template name="EA_Columns"/>
			  <xsl:call-template name="EATnx_Columns"/>
			  break;
			</xsl:if>
			
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'IN')">
			 case 'in':
			  <xsl:call-template name="IN_Columns"/>
			  <xsl:call-template name="INTnx_Columns"/>
			  break;
			</xsl:if>
			
			
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'IP')">
			 case 'ip':
			  <xsl:call-template name="IP_Columns"/>
			  <xsl:call-template name="IPTnx_Columns"/>
			  break;
			  </xsl:if>
			
			
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'SO')">
			 case 'so':
			  <xsl:call-template name="SO_Columns"/>
			  <xsl:call-template name="SOTnx_Columns"/>
			  break;
			</xsl:if>

			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'TU')">
			 case 'tu':
			   <xsl:call-template name="TU_Columns"/>
			   <xsl:call-template name="TUTnx_Columns"/>
			   break;
			</xsl:if>
			
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'BN')">
			 case 'bn':
			  <xsl:call-template name="BN_Columns"/>
			  break;	
			</xsl:if>
			
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'FX')">
			 case 'fx':
			  <xsl:call-template name="FX_Columns"/>
			  <xsl:call-template name="FXTnx_Columns"/>
			  break;
			</xsl:if>
			
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'LN')">
			 case 'ln':
			  <xsl:call-template name="LN_Columns"/>
			  <xsl:call-template name="LNTnx_Columns"/>
			  break;
			</xsl:if>
			
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'TD')">
			 case 'td':
			  <xsl:call-template name="TD_Columns"/>
			  <xsl:call-template name="TDTnx_Columns"/>
			  break;
			</xsl:if>
			
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'LA')">
			 case 'la':
			  <xsl:call-template name="LA_Columns"/>
			  <xsl:call-template name="LATnx_Columns"/>
			  break;
			</xsl:if>
			
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'SP')">
			 case 'sp':
			  <xsl:call-template name="SP_Columns"/>
			  <xsl:call-template name="SPTnx_Columns"/>
			  break;
			</xsl:if>
			
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'CN')">
			 case 'cn':
			  <xsl:call-template name="CN_Columns"/>
			  <xsl:call-template name="CNTnx_Columns"/>
			  break;
			  <xsl:if test="security:isCustomer($rundata) or $isTemplate='true'">
			  case 'cn_template':
			   <xsl:call-template name="CNTemplate_Columns"/>
			   break;
			  </xsl:if>
			</xsl:if>
			
			<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'CR')">
			 case 'cr':
			  <xsl:call-template name="CR_Columns"/>
			  <xsl:call-template name="CRTnx_Columns"/>
			  break;
			   <xsl:if test="security:isCustomer($rundata) or $isTemplate='true'">
			  case 'cr_template':
			   <xsl:call-template name="CRTemplate_Columns"/>
			   break;
			  </xsl:if>
			</xsl:if> 
			
			default:
			 break;
		}
		
		<xsl:if test="securityCheck:hasCompanyProductPermission($rundata,'PO') or securityCheck:hasCompanyProductPermission($rundata,'SO') or securityCheck:hasCompanyProductPermission($rundata,'IN') or securityCheck:hasCompanyProductPermission($rundata,'IO') or securityCheck:hasCompanyProductPermission($rundata,'EA')">
		 if(productCode == 'po' || productCode == 'so' || productCode == 'in' || productCode == 'io' || productCode == 'ea') {
		   <xsl:call-template name="LT_Columns"/>
		   <xsl:call-template name="LTTnx_Columns"/>
		 }
		 <xsl:if test="security:isCustomer($rundata) or $isTemplate='true'">
		  if(productCode == 'po_template' || productCode == 'so_template' || productCode == 'in_template') {
		   <xsl:call-template name="LTTemplate_Columns"/>
		  }
		 </xsl:if>
		</xsl:if>
	};
	 </script>
	</xsl:template>
	
	<xsl:template name="product-arraylist-initialisation">		
		var arrProductColumn = [];
		
		var arrCandidateName = [];
			
		var arrColumn = [];
		var arrValuesSet = [];
		var arrCandidate = [];
		var arrComputedFieldId = [];
		var arrValuesSetProduct = [];
		
		
		<!-- Register custom ConstrainedParameter type  -->
		
		var arrConstrainedParameterType = new Array("AvailableMasterProducts", "AvaliableSubProductType", "ValuesSet",
										"AvaliableProductStatus","AvaliableTransactionStatus","AvailableSubTransactionStatus",
										"AvailableTransactionType","AvailableFundTransferType","AvailableBulkType","AvailableTDType", 
										"AvailableBooleanStrings","AvailableChargeCode","AvailableClearingCode","AvailableMultiShipmentCode",
										"AvailableTDInstructionsType","AvailableTDTenorNumber","AvailableTDTenorCode","AvailableCreditCode");
		
		arrProductColumn["EC"] = [];
		arrProductColumn["ECTnx"] = [];
		arrProductColumn["AccountStatementLine"] = [];
		arrProductColumn["AccountStatement"] = [];
		arrProductColumn["AllMaster"] = [];
		arrProductColumn["AllTnx"] = [];
		arrProductColumn["AllTemplate"] = [];
		arrProductColumn["Audit"] = [];
		arrProductColumn["BG"] = [];
		arrProductColumn["BGTnx"] = [];
		arrProductColumn["BGTemplate"] = [];
		arrProductColumn["BR"] = [];
		arrProductColumn["BRTnx"] = [];
		arrProductColumn["BN"] = [];
		arrProductColumn["ECTemplate"] = [];
		arrProductColumn["EL"] = [];
		arrProductColumn["ELTnx"] = [];
		arrProductColumn["FT"] = [];
		arrProductColumn["FTTnx"] = [];
		arrProductColumn["FTTemplate"] = [];
		arrProductColumn["FX"] = [];
		arrProductColumn["FXTnx"] = [];
		arrProductColumn["IC"] = [];
		arrProductColumn["ICTnx"] = [];
		arrProductColumn["IN"] = [];
		arrProductColumn["INTnx"] = [];
		arrProductColumn["IO"] = [];
		arrProductColumn["IOTnx"] = [];
		arrProductColumn["IP"] = [];
		arrProductColumn["IPTnx"] = [];
		arrProductColumn["IPTemplate"] = [];
		arrProductColumn["IR"] = [];
		arrProductColumn["IRTnx"] = [];
		arrProductColumn["LA"] = [];
		arrProductColumn["LATnx"] = [];
		arrProductColumn["LC"] = [];
		arrProductColumn["LCTnx"] = [];
		arrProductColumn["LCTemplate"] = [];
		
		arrProductColumn["LS"] = [];
		arrProductColumn["LSTnx"] = [];
		arrProductColumn["LSTemplate"] = [];
		
		arrProductColumn["LI"] = [];
		arrProductColumn["LITnx"] = [];
		arrProductColumn["LN"] = [];
		arrProductColumn["LNTnx"] = [];
		arrProductColumn["LT"] = [];
		arrProductColumn["LTTnx"] = [];
		arrProductColumn["LTTemplate"] = [];
		arrProductColumn["PO"] = [];
		arrProductColumn["POTnx"] = [];
		arrProductColumn["POTemplate"] = [];
		arrProductColumn["RI"] = [];
		arrProductColumn["RITnx"] = [];
		arrProductColumn["SE"] = [];
		arrProductColumn["SETnx"] = [];
		arrProductColumn["SG"] = [];
		arrProductColumn["SGTnx"] = [];
		arrProductColumn["SI"] = [];
		arrProductColumn["SITnx"] = [];
		arrProductColumn["SITemplate"] = [];
		arrProductColumn["SO"] = [];
		arrProductColumn["SOTnx"] = [];
		arrProductColumn["SP"] = [];
		arrProductColumn["SPTnx"] = [];
		arrProductColumn["SR"] = [];
		arrProductColumn["SRTnx"] = [];
		arrProductColumn["TD"] = [];
		arrProductColumn["TDTnx"] = [];
		arrProductColumn["TF"] = [];
		arrProductColumn["TFTnx"] = [];
		arrProductColumn["FA"] = [];
		arrProductColumn["FATnx"] = [];
		arrProductColumn["TU"] = [];
		arrProductColumn["TUTnx"] = [];
		arrProductColumn["EA"] = [];
		arrProductColumn["EATnx"] = [];
		arrProductColumn["BK"] = [];
		arrProductColumn["BKTnx"] = [];
		arrProductColumn["CN"] = [];
		arrProductColumn["CNTnx"] = [];
		arrProductColumn["CNTemplate"] = [];
		arrProductColumn["CR"] = [];
		arrProductColumn["CRTnx"] = [];
		arrProductColumn["CRTemplate"] = [];
	
		<!-- Criteria columns initialization -->
		
		var arrProductCriteriaColumn = [];
		
			arrProductCriteriaColumn["EC"] = [];
		arrProductCriteriaColumn["ECTnx"] = [];
		arrProductCriteriaColumn["AccountStatementLine"] = [];
		arrProductCriteriaColumn["AllMaster"] = [];
		arrProductCriteriaColumn["AllTnx"] = [];
		arrProductCriteriaColumn["AllTemplate"] = [];
		arrProductCriteriaColumn["Audit"] = [];
		arrProductCriteriaColumn["BG"] = [];
		arrProductCriteriaColumn["BGTnx"] = [];
		arrProductCriteriaColumn["BGTemplate"] = [];
		arrProductCriteriaColumn["BR"] = [];
		arrProductCriteriaColumn["BRTnx"] = [];
		arrProductCriteriaColumn["BN"] = [];
		arrProductCriteriaColumn["ECTemplate"] = [];
		arrProductCriteriaColumn["EL"] = [];
		arrProductCriteriaColumn["ELTnx"] = [];
		arrProductCriteriaColumn["FT"] = [];
		arrProductCriteriaColumn["FTTnx"] = [];
		arrProductCriteriaColumn["FTTemplate"] = [];
		arrProductCriteriaColumn["FX"] = [];
		arrProductCriteriaColumn["FXTnx"] = [];
		arrProductCriteriaColumn["IC"] = [];
		arrProductCriteriaColumn["ICTnx"] = [];
		arrProductCriteriaColumn["IN"] = [];
		arrProductCriteriaColumn["INTnx"] = [];
		arrProductCriteriaColumn["IO"] = [];
		arrProductCriteriaColumn["IOTnx"] = [];
		arrProductCriteriaColumn["IP"] = [];
		arrProductCriteriaColumn["IPTnx"] = [];
		arrProductCriteriaColumn["IPTemplate"] = [];
		arrProductCriteriaColumn["IR"] = [];
		arrProductCriteriaColumn["IRTnx"] = [];
		arrProductCriteriaColumn["LA"] = [];
		arrProductCriteriaColumn["LATnx"] = [];
		arrProductCriteriaColumn["LC"] = [];
		arrProductCriteriaColumn["LCTnx"] = [];
		arrProductCriteriaColumn["LCTemplate"] = [];
		
		arrProductCriteriaColumn["LS"] = [];
		arrProductCriteriaColumn["LSTnx"] = [];
		arrProductCriteriaColumn["LSTemplate"] = [];
		
		arrProductCriteriaColumn["LI"] = [];
		arrProductCriteriaColumn["LITnx"] = [];
		arrProductCriteriaColumn["LN"] = [];
		arrProductCriteriaColumn["LNTnx"] = [];
		arrProductCriteriaColumn["LT"] = [];
		arrProductCriteriaColumn["LTTnx"] = [];
		arrProductCriteriaColumn["LTTemplate"] = [];
		arrProductCriteriaColumn["PO"] = [];
		arrProductCriteriaColumn["POTnx"] = [];
		arrProductCriteriaColumn["POTemplate"] = [];
		arrProductCriteriaColumn["RI"] = [];
		arrProductCriteriaColumn["RITnx"] = [];
		arrProductCriteriaColumn["SE"] = [];
		arrProductCriteriaColumn["SETnx"] = [];
		arrProductCriteriaColumn["SG"] = [];
		arrProductCriteriaColumn["SGTnx"] = [];
		arrProductCriteriaColumn["SI"] = [];
		arrProductCriteriaColumn["SITnx"] = [];
		arrProductCriteriaColumn["SITemplate"] = [];
		arrProductCriteriaColumn["SO"] = [];
		arrProductCriteriaColumn["SOTnx"] = [];
		arrProductCriteriaColumn["SP"] = [];
		arrProductCriteriaColumn["SPTnx"] = [];
		arrProductCriteriaColumn["SR"] = [];
		arrProductCriteriaColumn["SRTnx"] = [];
		arrProductCriteriaColumn["TD"] = [];
		arrProductCriteriaColumn["TDTnx"] = [];
		arrProductCriteriaColumn["TF"] = [];
		arrProductCriteriaColumn["TFTnx"] = [];
		arrProductCriteriaColumn["FA"] = [];
		arrProductCriteriaColumn["FATnx"] = [];
		arrProductCriteriaColumn["TU"] = [];
		arrProductCriteriaColumn["TUTnx"] = [];
		arrProductCriteriaColumn["BK"] = [];
		arrProductCriteriaColumn["BKTnx"] = [];
		
		
		<!-- Order column array initialization  -->
		
		var arrProductOrderColumn = [];
		
				arrProductOrderColumn["EC"] = [];
		arrProductOrderColumn["ECTnx"] = [];
		arrProductOrderColumn["AccountStatementLine"] = [];
		arrProductOrderColumn["AllMaster"] = [];
		arrProductOrderColumn["AllTnx"] = [];
		arrProductOrderColumn["AllTemplate"] = [];
		arrProductOrderColumn["Audit"] = [];
		arrProductOrderColumn["BG"] = [];
		arrProductOrderColumn["BGTnx"] = [];
		arrProductOrderColumn["BGTemplate"] = [];
		arrProductOrderColumn["BR"] = [];
		arrProductOrderColumn["BRTnx"] = [];
		arrProductOrderColumn["BN"] = [];
		arrProductOrderColumn["ECTemplate"] = [];
		arrProductOrderColumn["EL"] = [];
		arrProductOrderColumn["ELTnx"] = [];
		arrProductOrderColumn["FT"] = [];
		arrProductOrderColumn["FTTnx"] = [];
		arrProductOrderColumn["FTTemplate"] = [];
		arrProductOrderColumn["FX"] = [];
		arrProductOrderColumn["FXTnx"] = [];
		arrProductOrderColumn["IC"] = [];
		arrProductOrderColumn["ICTnx"] = [];
		arrProductOrderColumn["IN"] = [];
		arrProductOrderColumn["INTnx"] = [];
		arrProductOrderColumn["IO"] = [];
		arrProductOrderColumn["IOTnx"] = [];
		arrProductOrderColumn["IP"] = [];
		arrProductOrderColumn["IPTnx"] = [];
		arrProductOrderColumn["IPTemplate"] = [];
		arrProductOrderColumn["IR"] = [];
		arrProductOrderColumn["IRTnx"] = [];
		arrProductOrderColumn["LA"] = [];
		arrProductOrderColumn["LATnx"] = [];
		arrProductOrderColumn["LC"] = [];
		arrProductOrderColumn["LCTnx"] = [];
		arrProductOrderColumn["LCTemplate"] = [];
		
		arrProductOrderColumn["LS"] = [];
		arrProductOrderColumn["LSTnx"] = [];
		arrProductOrderColumn["LSTemplate"] = [];
		
		arrProductOrderColumn["LI"] = [];
		arrProductOrderColumn["LITnx"] = [];
		arrProductOrderColumn["LN"] = [];
		arrProductOrderColumn["LNTnx"] = [];
		arrProductOrderColumn["LT"] = [];
		arrProductOrderColumn["LTTnx"] = [];
		arrProductOrderColumn["LTTemplate"] = [];
		arrProductOrderColumn["PO"] = [];
		arrProductOrderColumn["POTnx"] = [];
		arrProductOrderColumn["POTemplate"] = [];
		arrProductOrderColumn["RI"] = [];
		arrProductOrderColumn["RITnx"] = [];
		arrProductOrderColumn["SE"] = [];
		arrProductOrderColumn["SETnx"] = [];
		arrProductOrderColumn["SG"] = [];
		arrProductOrderColumn["SGTnx"] = [];
		arrProductOrderColumn["SI"] = [];
		arrProductOrderColumn["SITnx"] = [];
		arrProductOrderColumn["SITemplate"] = [];
		arrProductOrderColumn["SO"] = [];
		arrProductOrderColumn["SOTnx"] = [];
		arrProductOrderColumn["SP"] = [];
		arrProductOrderColumn["SPTnx"] = [];
		arrProductOrderColumn["SR"] = [];
		arrProductOrderColumn["SRTnx"] = [];
		arrProductOrderColumn["TD"] = [];
		arrProductOrderColumn["TDTnx"] = [];
		arrProductOrderColumn["TF"] = [];
		arrProductOrderColumn["TFTnx"] = [];
		arrProductOrderColumn["FA"] = [];
		arrProductOrderColumn["FATnx"] = [];
		arrProductOrderColumn["TU"] = [];
		arrProductOrderColumn["TUTnx"] = [];
		arrProductOrderColumn["BK"] = [];
		arrProductOrderColumn["BKTnx"] = [];
		
		<!-- Grouping column array initialization -->

		var arrProductGroupColumn = [];
		
				arrProductGroupColumn["EC"] = [];
		arrProductGroupColumn["ECTnx"] = [];
		arrProductGroupColumn["AccountStatementLine"] = [];
		arrProductGroupColumn["AllMaster"] = [];
		arrProductGroupColumn["AllTnx"] = [];
		arrProductGroupColumn["AllTemplate"] = [];
		arrProductGroupColumn["Audit"] = [];
		arrProductGroupColumn["BG"] = [];
		arrProductGroupColumn["BGTnx"] = [];
		arrProductGroupColumn["BGTemplate"] = [];
		arrProductGroupColumn["BR"] = [];
		arrProductGroupColumn["BRTnx"] = [];
		arrProductGroupColumn["BN"] = [];
		arrProductGroupColumn["ECTemplate"] = [];
		arrProductGroupColumn["EL"] = [];
		arrProductGroupColumn["ELTnx"] = [];
		arrProductGroupColumn["FT"] = [];
		arrProductGroupColumn["FTTnx"] = [];
		arrProductGroupColumn["FTTemplate"] = [];
		arrProductGroupColumn["FX"] = [];
		arrProductGroupColumn["FXTnx"] = [];
		arrProductGroupColumn["IC"] = [];
		arrProductGroupColumn["ICTnx"] = [];
		arrProductGroupColumn["IN"] = [];
		arrProductGroupColumn["INTnx"] = [];
		arrProductGroupColumn["IO"] = [];
		arrProductGroupColumn["IOTnx"] = [];
		arrProductGroupColumn["IP"] = [];
		arrProductGroupColumn["IPTnx"] = [];
		arrProductGroupColumn["IPTemplate"] = [];
		arrProductGroupColumn["IR"] = [];
		arrProductGroupColumn["IRTnx"] = [];
		arrProductGroupColumn["LA"] = [];
		arrProductGroupColumn["LATnx"] = [];
		arrProductGroupColumn["LC"] = [];
		arrProductGroupColumn["LCTnx"] = [];
		arrProductGroupColumn["LCTemplate"] = [];
		
		arrProductGroupColumn["LS"] = [];
		arrProductGroupColumn["LSTnx"] = [];
		arrProductGroupColumn["LSTemplate"] = [];
		
		arrProductGroupColumn["LI"] = [];
		arrProductGroupColumn["LITnx"] = [];
		arrProductGroupColumn["LN"] = [];
		arrProductGroupColumn["LNTnx"] = [];
		arrProductGroupColumn["LT"] = [];
		arrProductGroupColumn["LTTnx"] = [];
		arrProductGroupColumn["LTTemplate"] = [];
		arrProductGroupColumn["PO"] = [];
		arrProductGroupColumn["POTnx"] = [];
		arrProductGroupColumn["POTemplate"] = [];
		arrProductGroupColumn["RI"] = [];
		arrProductGroupColumn["RITnx"] = [];
		arrProductGroupColumn["SE"] = [];
		arrProductGroupColumn["SETnx"] = [];
		arrProductGroupColumn["SG"] = [];
		arrProductGroupColumn["SGTnx"] = [];
		arrProductGroupColumn["SI"] = [];
		arrProductGroupColumn["SITnx"] = [];
		arrProductGroupColumn["SITemplate"] = [];
		arrProductGroupColumn["SO"] = [];
		arrProductGroupColumn["SOTnx"] = [];
		arrProductGroupColumn["SP"] = [];
		arrProductGroupColumn["SPTnx"] = [];
		arrProductGroupColumn["SR"] = [];
		arrProductGroupColumn["SRTnx"] = [];
		arrProductGroupColumn["TD"] = [];
		arrProductGroupColumn["TDTnx"] = [];
		arrProductGroupColumn["TF"] = [];
		arrProductGroupColumn["TFTnx"] = [];
		arrProductGroupColumn["FA"] = [];
		arrProductGroupColumn["FATnx"] = [];
		arrProductGroupColumn["TU"] = [];
		arrProductGroupColumn["TUTnx"] = [];
		arrProductGroupColumn["BK"] = [];
		arrProductGroupColumn["BKTnx"] = [];
		
		var arrProductChartXAxisColumn = [];
		
				arrProductChartXAxisColumn["EC"] = [];
		arrProductChartXAxisColumn["ECTnx"] = [];
		arrProductChartXAxisColumn["AccountStatementLine"] = [];
		arrProductChartXAxisColumn["AllMaster"] = [];
		arrProductChartXAxisColumn["AllTnx"] = [];
		arrProductChartXAxisColumn["AllTemplate"] = [];
		arrProductChartXAxisColumn["Audit"] = [];
		arrProductChartXAxisColumn["BG"] = [];
		arrProductChartXAxisColumn["BGTnx"] = [];
		arrProductChartXAxisColumn["BGTemplate"] = [];
		arrProductChartXAxisColumn["BR"] = [];
		arrProductChartXAxisColumn["BRTnx"] = [];
		arrProductChartXAxisColumn["BN"] = [];
		arrProductChartXAxisColumn["ECTemplate"] = [];
		arrProductChartXAxisColumn["EL"] = [];
		arrProductChartXAxisColumn["ELTnx"] = [];
		arrProductChartXAxisColumn["FT"] = [];
		arrProductChartXAxisColumn["FTTnx"] = [];
		arrProductChartXAxisColumn["FTTemplate"] = [];
		arrProductChartXAxisColumn["FX"] = [];
		arrProductChartXAxisColumn["FXTnx"] = [];
		arrProductChartXAxisColumn["IC"] = [];
		arrProductChartXAxisColumn["ICTnx"] = [];
		arrProductChartXAxisColumn["IN"] = [];
		arrProductChartXAxisColumn["INTnx"] = [];
		arrProductChartXAxisColumn["IO"] = [];
		arrProductChartXAxisColumn["IOTnx"] = [];
		arrProductChartXAxisColumn["IP"] = [];
		arrProductChartXAxisColumn["IPTnx"] = [];
		arrProductChartXAxisColumn["IPTemplate"] = [];
		arrProductChartXAxisColumn["IR"] = [];
		arrProductChartXAxisColumn["IRTnx"] = [];
		arrProductChartXAxisColumn["LA"] = [];
		arrProductChartXAxisColumn["LATnx"] = [];
		arrProductChartXAxisColumn["LC"] = [];
		arrProductChartXAxisColumn["LCTnx"] = [];
		arrProductChartXAxisColumn["LCTemplate"] = [];
		
		arrProductChartXAxisColumn["LS"] = [];
		arrProductChartXAxisColumn["LSTnx"] = [];
		arrProductChartXAxisColumn["LSTemplate"] = [];
		
		arrProductChartXAxisColumn["LI"] = [];
		arrProductChartXAxisColumn["LITnx"] = [];
		arrProductChartXAxisColumn["LN"] = [];
		arrProductChartXAxisColumn["LNTnx"] = [];
		arrProductChartXAxisColumn["LT"] = [];
		arrProductChartXAxisColumn["LTTnx"] = [];
		arrProductChartXAxisColumn["LTTemplate"] = [];
		arrProductChartXAxisColumn["PO"] = [];
		arrProductChartXAxisColumn["POTnx"] = [];
		arrProductChartXAxisColumn["POTemplate"] = [];
		arrProductChartXAxisColumn["RI"] = [];
		arrProductChartXAxisColumn["RITnx"] = [];
		arrProductChartXAxisColumn["SE"] = [];
		arrProductChartXAxisColumn["SETnx"] = [];
		arrProductChartXAxisColumn["SG"] = [];
		arrProductChartXAxisColumn["SGTnx"] = [];
		arrProductChartXAxisColumn["SI"] = [];
		arrProductChartXAxisColumn["SITnx"] = [];
		arrProductChartXAxisColumn["SITemplate"] = [];
		arrProductChartXAxisColumn["SO"] = [];
		arrProductChartXAxisColumn["SOTnx"] = [];
		arrProductChartXAxisColumn["SP"] = [];
		arrProductChartXAxisColumn["SPTnx"] = [];
		arrProductChartXAxisColumn["SR"] = [];
		arrProductChartXAxisColumn["SRTnx"] = [];
		arrProductChartXAxisColumn["TD"] = [];
		arrProductChartXAxisColumn["TDTnx"] = [];
		arrProductChartXAxisColumn["TF"] = [];
		arrProductChartXAxisColumn["TFTnx"] = [];
		arrProductChartXAxisColumn["FA"] = [];
		arrProductChartXAxisColumn["FATnx"] = [];
		arrProductChartXAxisColumn["TU"] = [];
		arrProductChartXAxisColumn["TUTnx"] = [];
		arrProductChartXAxisColumn["BK"] = [];
		arrProductChartXAxisColumn["BKTnx"] = [];
		
		var arrProductAggregateColumn = [];
		
				arrProductAggregateColumn["EC"] = [];
		arrProductAggregateColumn["ECTnx"] = [];
		arrProductAggregateColumn["AccountStatementLine"] = [];
		arrProductAggregateColumn["AllMaster"] = [];
		arrProductAggregateColumn["AllTnx"] = [];
		arrProductAggregateColumn["AllTemplate"] = [];
		arrProductAggregateColumn["Audit"] = [];
		arrProductAggregateColumn["BG"] = [];
		arrProductAggregateColumn["BGTnx"] = [];
		arrProductAggregateColumn["BGTemplate"] = [];
		arrProductAggregateColumn["BR"] = [];
		arrProductAggregateColumn["BRTnx"] = [];
		arrProductAggregateColumn["BN"] = [];
		arrProductAggregateColumn["ECTemplate"] = [];
		arrProductAggregateColumn["EL"] = [];
		arrProductAggregateColumn["ELTnx"] = [];
		arrProductAggregateColumn["FT"] = [];
		arrProductAggregateColumn["FTTnx"] = [];
		arrProductAggregateColumn["FTTemplate"] = [];
		arrProductAggregateColumn["FX"] = [];
		arrProductAggregateColumn["FXTnx"] = [];
		arrProductAggregateColumn["IC"] = [];
		arrProductAggregateColumn["ICTnx"] = [];
		arrProductAggregateColumn["IN"] = [];
		arrProductAggregateColumn["INTnx"] = [];
		arrProductAggregateColumn["IO"] = [];
		arrProductAggregateColumn["IOTnx"] = [];
		arrProductAggregateColumn["IP"] = [];
		arrProductAggregateColumn["IPTnx"] = [];
		arrProductAggregateColumn["IPTemplate"] = [];
		arrProductAggregateColumn["IR"] = [];
		arrProductAggregateColumn["IRTnx"] = [];
		arrProductAggregateColumn["LA"] = [];
		arrProductAggregateColumn["LATnx"] = [];
		arrProductAggregateColumn["LC"] = [];
		arrProductAggregateColumn["LCTnx"] = [];
		arrProductAggregateColumn["LCTemplate"] = [];
		
		arrProductAggregateColumn["LS"] = [];
		arrProductAggregateColumn["LSTnx"] = [];
		arrProductAggregateColumn["LSTemplate"] = [];
		
		arrProductAggregateColumn["LI"] = [];
		arrProductAggregateColumn["LITnx"] = [];
		arrProductAggregateColumn["LN"] = [];
		arrProductAggregateColumn["LNTnx"] = [];
		arrProductAggregateColumn["LT"] = [];
		arrProductAggregateColumn["LTTnx"] = [];
		arrProductAggregateColumn["LTTemplate"] = [];
		arrProductAggregateColumn["PO"] = [];
		arrProductAggregateColumn["POTnx"] = [];
		arrProductAggregateColumn["POTemplate"] = [];
		arrProductAggregateColumn["RI"] = [];
		arrProductAggregateColumn["RITnx"] = [];
		arrProductAggregateColumn["SE"] = [];
		arrProductAggregateColumn["SETnx"] = [];
		arrProductAggregateColumn["SG"] = [];
		arrProductAggregateColumn["SGTnx"] = [];
		arrProductAggregateColumn["SI"] = [];
		arrProductAggregateColumn["SITnx"] = [];
		arrProductAggregateColumn["SITemplate"] = [];
		arrProductAggregateColumn["SO"] = [];
		arrProductAggregateColumn["SOTnx"] = [];
		arrProductAggregateColumn["SP"] = [];
		arrProductAggregateColumn["SPTnx"] = [];
		arrProductAggregateColumn["SR"] = [];
		arrProductAggregateColumn["SRTnx"] = [];
		arrProductAggregateColumn["TD"] = [];
		arrProductAggregateColumn["TDTnx"] = [];
		arrProductAggregateColumn["TF"] = [];
		arrProductAggregateColumn["TFTnx"] = [];
		arrProductAggregateColumn["FA"] = [];
		arrProductAggregateColumn["FATnx"] = [];
		arrProductAggregateColumn["TU"] = [];
		arrProductAggregateColumn["TUTnx"] = [];
		arrProductAggregateColumn["BK"] = [];
		arrProductAggregateColumn["BKTnx"] = [];		
	</xsl:template>
	
</xsl:stylesheet>