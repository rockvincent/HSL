<?xml version="1.0" encoding="ISO-8859-1"?>
<!DOCTYPE xsl:stylesheet [
	<!ENTITY nbsp "&#160;">
]>

<!-- Copyright (c) 2006-2013 Misys , All Rights Reserved -->
<xsl:stylesheet version="1.0"
	xmlns:xsl="http://www.w3.org/1999/XSL/Transform" 
	xmlns:fo="http://www.w3.org/1999/XSL/Format"
	xmlns:localization="xalan://com.misys.portal.common.localization.Localization"
	xmlns:defaultresource="xalan://com.misys.portal.common.resources.DefaultResourceProvider">
	<xsl:import href="../../../core/xsl/fo/fo_common.xsl" />
	<xsl:import href="../../../core/xsl/fo/fo_summary.xsl" />
	<xsl:param name="base_url" />
	<xsl:param name="systemDate" />
	<!-- Get the language code -->
	<xsl:param name="language" />
	<xsl:param name="rundata" />
	<xsl:include href="iu_content_fo.xsl" />
	<xsl:template match="/">
		<fo:root xmlns:fo="http://www.w3.org/1999/XSL/Format" font-family="{$pdfFont}" writing-mode="{$writingMode}">

			<xsl:call-template name="general-layout-master" />
			
			<!-- bookmark section -->
		    <fo:bookmark-tree>
		        <fo:bookmark internal-destination="gendetails">
		            <fo:bookmark-title><xsl:value-of
								select="localization:getGTPString($language, 'XSL_HEADER_GENERAL_DETAILS')" />
					</fo:bookmark-title>
		        </fo:bookmark>
		        <fo:bookmark internal-destination="amountdetails">
		            <fo:bookmark-title><xsl:value-of
								select="localization:getGTPString($language, 'XSL_HEADER_AMOUNT_DETAILS')" />
					</fo:bookmark-title>
		        </fo:bookmark>
		         <fo:bookmark internal-destination="renewaldetails">
			            <fo:bookmark-title><xsl:value-of
									select="localization:getGTPString($language, 'XSL_RENEWAL_DETAILS_LABEL')" />
						</fo:bookmark-title>
		        </fo:bookmark>
		        <fo:bookmark internal-destination="bankdetails">
		            <fo:bookmark-title><xsl:value-of
								select="localization:getGTPString($language, 'XSL_HEADER_BANK_DETAILS')" />
					</fo:bookmark-title>
		        </fo:bookmark>
		       
		        <fo:bookmark internal-destination="guaranteedetails">
		            <fo:bookmark-title><xsl:value-of
								select="localization:getGTPString($language, 'XSL_HEADER_UNDERTAKING_DETAILS')" />
					</fo:bookmark-title>
		        </fo:bookmark>
		        
		        <fo:bookmark internal-destination="contractdetails">
		            <fo:bookmark-title><xsl:value-of
								select="localization:getGTPString($language, 'XSL_HEADER_CONTRACT_DETAILS')" />
					</fo:bookmark-title>
		        </fo:bookmark>
		        <fo:bookmark internal-destination="undertakingShipmentdetails">
		            <fo:bookmark-title><xsl:value-of
								select="localization:getGTPString($language, 'XSL_HEADER_UNDERTAKING_SHIPMENT_DETAILS')" />
					</fo:bookmark-title>
				</fo:bookmark>	
				<xsl:if test="defaultresource:getResource('IS_COUNTER_UNDERTAKING_ENABLED') = 'true'">
		
				<fo:bookmark internal-destination="counterundertaking">
		            <fo:bookmark-title><xsl:value-of
								select="localization:getGTPString($language, 'XSL_HEADER_COUNTER_UNDERTAKING')" />
					</fo:bookmark-title>
				</fo:bookmark>
				<fo:bookmark internal-destination="counteramountdetails">
		            <fo:bookmark-title><xsl:value-of
								select="localization:getGTPString($language, 'XSL_HEADER_COUNTERUNDERTAKING_AMOUNT_DETAILS')" />
					</fo:bookmark-title>
				</fo:bookmark>		
				<fo:bookmark internal-destination="counterpaymentdetails">
		            <fo:bookmark-title><xsl:value-of
								select="localization:getGTPString($language, 'XSL_HEADER_COUNTER_PAYMENT_DETAILS')" />
					</fo:bookmark-title>
				</fo:bookmark>	
				<fo:bookmark internal-destination="counternarrativedetails">
		            <fo:bookmark-title><xsl:value-of
								select="localization:getGTPString($language, 'XSL_COUNTERUNDERTAKING_NARRATIVES')" />
					</fo:bookmark-title>
				</fo:bookmark>	
				<fo:bookmark internal-destination="counterrenewaldetails">
		            <fo:bookmark-title><xsl:value-of
								select="localization:getGTPString($language, 'XSL_COUNTERUNDERTAKING_RENEWAL_DETAILS')" />
					</fo:bookmark-title>
				</fo:bookmark>
				</xsl:if>
				<xsl:if test="defaultresource:getResource('SHOW_LICENSE_SECTION_FOR_TRADE_PRODUCTS') = 'true'">		
			        <fo:bookmark internal-destination="linkedlicensedetails">
			        	<fo:bookmark-title>
			        	<xsl:value-of
									select="localization:getGTPString($language, 'XSL_HEADER_LINKED_LICENSES')" />
			      		 </fo:bookmark-title>
			        </fo:bookmark>  
		        </xsl:if>
		    </fo:bookmark-tree>
		    
			<fo:page-sequence initial-page-number="1"
				master-reference="Section1-ps">
				<!-- Put the name of the bank on the left -->
				<fo:static-content text-align="center" flow-name="xsl-region-start">
					<fo:block font-size="8pt" text-align="center" color="#FFFFFF"
						font-weight="bold" font-family="{$pdfFont}">
						<xsl:value-of select="localization:getDecode($language, 'N001', 'IU')"/>
					</fo:block>
				</fo:static-content>

				<!--Apply bg_content_fo.xsl on bg_tnx_record-->
				<xsl:apply-templates select="child::*[1]" />
			</fo:page-sequence>
		</fo:root>
	</xsl:template>
</xsl:stylesheet>
