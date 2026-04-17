<?xml version="1.0" encoding="UTF-8" ?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
<!--
   Copyright (c) 2000-2001 NEOMAlogic (http://www.neomalogic.com),
   All Rights Reserved. 
-->
	<xsl:template match="/">
		<xsl:apply-templates/>
	</xsl:template>
	<xsl:template match="alert">
		<result>
			<com.misys.portal.alert.common.CompanyAlert>
					<xsl:attribute name="company_alert_id"><xsl:value-of select="company_alert_id"/></xsl:attribute>
				<company_alert_name>
					<xsl:value-of select="company_alert_name"/>
				</company_alert_name>
				<company_alert_description>
					<xsl:value-of select="company_alert_description"/>
				</company_alert_description>
				<alert_type>
					<xsl:value-of select="alert_type"/>
				</alert_type>
<!-- 				<alert_created_by>
					<xsl:value-of select="alert_created_by"/>
				</alert_created_by>
				<created_timestamp>
					<xsl:value-of select="created_timestamp"/>
				</created_timestamp> -->
<!-- 				<alert_updated_by>
					<xsl:value-of select="alert_updated_by"/>
				</alert_updated_by> -->
				<updated_timestamp>
					<xsl:value-of select="updated_timestamp"/>
				</updated_timestamp>
				<sub_product_code>
					<xsl:value-of select="sub_product_code"/>
				</sub_product_code>
				<company_id>
					<xsl:value-of select="company_id"/>
				</company_id>
				<event_type>
					<xsl:value-of select="event_type"/>
				</event_type>
				<amt>
					<xsl:value-of select="amt"/>
				</amt>
				<amt_curcode>
					<xsl:value-of select="amt_curcode"/>
				</amt_curcode>
				<amt_sign>
					<xsl:value-of select="amt_sign"/>
				</amt_sign>
				<offset_value>
					<xsl:value-of select="offset_value"/>
				</offset_value>
				<offset_sign>
					<xsl:value-of select="offset_sign"/>
				</offset_sign>
				<transaction_sub_status>
					<xsl:value-of select="transaction_sub_status"/>
				</transaction_sub_status>
				<date_type>
					<xsl:value-of select="date_type"/>
				</date_type>
				<entity>
					<xsl:value-of select="entity"/>
				</entity>
				<entity_abbv_name>
					<xsl:value-of select="entity_abbv_name"/>
				</entity_abbv_name>
				<product_status>
					<xsl:value-of select="product_status"/>
				</product_status>
				<language>
					<xsl:value-of select="//alert_languages/code"/>
				</language>
				<product_code>
					<xsl:choose>
						<xsl:when test="count(/alert/product_code) > 0">
							<xsl:for-each select="/alert/product_code">
								<xsl:value-of select="."/>
								<xsl:if test="not(position()=last())">,</xsl:if>
							</xsl:for-each>
						</xsl:when>
						<xsl:otherwise>
							<xsl:value-of select="product_code"/>
						</xsl:otherwise>
					</xsl:choose>
				</product_code>
				<channels>
					<xsl:choose>
						<xsl:when test="count(//alert_channels/channel) > 0">
							<xsl:for-each select="//alert_channels/channel">
								<xsl:value-of select="."/>
								<xsl:if test="not(position()=last())">,</xsl:if>
							</xsl:for-each>
						</xsl:when>
						<xsl:otherwise>
							<xsl:value-of select="//alert_channels/channel"/>
						</xsl:otherwise>
					</xsl:choose>
				</channels>
				<issuer_abbv_name>
					<xsl:value-of select="//alert_recipients/multiValue"/>
				</issuer_abbv_name>
				<alert_template_id>
					<xsl:value-of select="alert_template_id"/>
				</alert_template_id>
				<customer_abbv_name>
					<xsl:value-of select="customer_abbv_name"/>
				</customer_abbv_name>
			</com.misys.portal.alert.common.CompanyAlert>
<!-- 				<xsl:for-each select="//product_code">
					<xsl:call-template name="build-prod-code">
						<xsl:with-param name="company_alert_id"><xsl:value-of select="//company_alert_id"/></xsl:with-param>
						<xsl:with-param name="alert_key">prod_code</xsl:with-param>					
						<xsl:with-param name="alert_value"><xsl:value-of select="//product_code"/></xsl:with-param>
					</xsl:call-template>					
				</xsl:for-each> -->
				<xsl:for-each select="//product_codes">
					<xsl:call-template name="build-prod-code">
						<xsl:with-param name="companyAlertId"><xsl:value-of select="//company_alert_id"/></xsl:with-param>
						<xsl:with-param name="alertKey">PRODUCT_CODE</xsl:with-param>
						<xsl:with-param name="alertValue"><xsl:value-of select="multiValue"/></xsl:with-param>						
					</xsl:call-template>					
				</xsl:for-each>
				<xsl:for-each select="//alert_channels">
					<xsl:call-template name="build-key-value">
						<xsl:with-param name="companyAlertId"><xsl:value-of select="//company_alert_id"/></xsl:with-param>	
						<xsl:with-param name="alertKey">ALERT_CHANNEL</xsl:with-param>									
						<xsl:with-param name="alertValue"><xsl:value-of select="channel"/></xsl:with-param>
					</xsl:call-template>					
				</xsl:for-each>
				<xsl:for-each select="//alert_languages">
					<xsl:call-template name="build-key-value">
						<xsl:with-param name="companyAlertId"><xsl:value-of select="//alert_language"/></xsl:with-param>	
						<xsl:with-param name="alertKey">ALERT_LANGUAGE</xsl:with-param>													
						<xsl:with-param name="alertValue"><xsl:value-of select="code"/></xsl:with-param>
					</xsl:call-template>					
				</xsl:for-each>	
				<xsl:for-each select="//alert_recipients">
					<xsl:call-template name="build-key-value">
						<xsl:with-param name="companyAlertId"><xsl:value-of select="//company_alert_id"/></xsl:with-param>
						<xsl:with-param name="alertKey">ALERT_RECIPIENT</xsl:with-param>																		
						<xsl:with-param name="alertValue"><xsl:value-of select="multiValue"/></xsl:with-param>
					</xsl:call-template>					
				</xsl:for-each>
								<xsl:for-each select="//custom_recipients">
					<xsl:call-template name="build-key-value">
						<xsl:with-param name="companyAlertId"><xsl:value-of select="//company_alert_id"/></xsl:with-param>
						<xsl:with-param name="alertKey"><xsl:value-of select="key"/></xsl:with-param>																		
						<xsl:with-param name="alertValue"><xsl:value-of select="custom_recipient"/></xsl:with-param>
					</xsl:call-template>					
				</xsl:for-each>	
				<xsl:for-each select="//alert_customers">
					<xsl:call-template name="build-key-value">
						<xsl:with-param name="companyAlertId"><xsl:value-of select="//company_alert_id"/></xsl:with-param>	
						<xsl:with-param name="alertKey">CUSTOMER_ABBV_NAME</xsl:with-param>																						
						<xsl:with-param name="alertValue"><xsl:value-of select="customer_abbv_name"/></xsl:with-param>
					</xsl:call-template>					
				</xsl:for-each>	
				<xsl:for-each select="//alert_customers">
					<xsl:call-template name="build-key-value">
						<xsl:with-param name="companyAlertId"><xsl:value-of select="//company_alert_id"/></xsl:with-param>	
						<xsl:with-param name="alertKey">COMPANY_ID</xsl:with-param>																						
						<xsl:with-param name="alertValue"><xsl:value-of select="company_id"/></xsl:with-param>
					</xsl:call-template>					
				</xsl:for-each>	
			</result>
	</xsl:template>
	<xsl:template name="build-key-value">
		<xsl:param name="companyAlertId"/>
		<xsl:param name="alertKey"/>
		<xsl:param name="alertValue"/>
		<com.misys.portal.alert.common.CompanyAlertKeyValue>
<!-- 			<xsl:attribute name="company_alert_id"><xsl:value-of select="company_alert_id"/></xsl:attribute>
 -->			<company_alert_id>
					<xsl:value-of select="$companyAlertId"/>
				</company_alert_id>
				<alert_key>
					<xsl:value-of select="$alertKey"/>
				</alert_key>
				<alert_value>
					<xsl:value-of select="$alertValue"/>
				</alert_value>
		</com.misys.portal.alert.common.CompanyAlertKeyValue>
	</xsl:template>
	
		<xsl:template name="build-prod-code">
		<xsl:param name="companyAlertId"/>
		<xsl:param name="alertKey"/>
		<xsl:param name="alertValue"/>
		<com.misys.portal.alert.common.CompanyAlertKeyValue>
				<company_alert_id>
					<xsl:value-of select="$companyAlertId"/>
				</company_alert_id>
				<alert_key>
					<xsl:value-of select="$alertKey"/>
				</alert_key>
				<alert_value>
					<xsl:value-of select="$alertValue"/>
				</alert_value>
		</com.misys.portal.alert.common.CompanyAlertKeyValue>
	</xsl:template>
</xsl:stylesheet>