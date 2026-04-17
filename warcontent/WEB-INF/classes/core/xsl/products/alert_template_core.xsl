<?xml version="1.0" encoding="UTF-8" ?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
<!--
   Copyright (c) 2000-2001 NEOMAlogic (http://www.neomalogic.com),
   All Rights Reserved. 
-->
	<xsl:template match="/">
		<xsl:apply-templates/>
	</xsl:template>
	<!-- Process Alert Template-->
	<xsl:template match="template">
		<result>
			<com.misys.portal.alert.common.AlertTemplate>
				<!-- keys must be attributes -->
				<xsl:attribute name="template_alert_id"><xsl:value-of select="template_alert_id"/></xsl:attribute>

				<template_name>
					<xsl:value-of select="template_name"/>
				</template_name>
				<template_description>
					<xsl:value-of select="template_description"/>
				</template_description>
				<alert_type>
					<xsl:value-of select="alert_type"/>
				</alert_type>
				<channels>
					<xsl:choose>
						<xsl:when test="count(/template/channels) > 0">
							<xsl:for-each select="/template/channels">
								<xsl:value-of select="."/>
								<xsl:if test="not(position()=last())">,</xsl:if>
							</xsl:for-each>
						</xsl:when>
						<xsl:otherwise>
							<xsl:value-of select="channels"/>
						</xsl:otherwise>
					</xsl:choose>	
				</channels>
				<product_code>
					<xsl:choose>
						<xsl:when test="count(/template/product_code) > 0">
							<xsl:for-each select="/template/product_code">
								<xsl:value-of select="."/>
								<xsl:if test="not(position()=last())">,</xsl:if>
							</xsl:for-each>
						</xsl:when>
						<xsl:otherwise>
							<xsl:value-of select="product_code"/>
						</xsl:otherwise>
					</xsl:choose>	
				</product_code>
				<owner>
					<xsl:value-of select="owner"/>
				</owner>
				<alert_company_type>
					<xsl:value-of select="alert_company_type"/>
				</alert_company_type>
				<active_flag>
					<xsl:value-of select="active_flag"/>
				</active_flag>
				<default_flag>
					<xsl:value-of select="default_flag"/>
				</default_flag>
				<created_by>
					<xsl:value-of select="alert_created_by"/>
				</created_by>
				<created_timestamp>
					<xsl:value-of select="created_timestamp"/>
				</created_timestamp>
				<updated_by>
					<xsl:value-of select="alert_updated_by"/>
				</updated_by>
				<updated_timestamp>
					<xsl:value-of select="updated_timestamp"/>
				</updated_timestamp>
				<company_id>
					<xsl:value-of select="company_id"/>
				</company_id>
			</com.misys.portal.alert.common.AlertTemplate>
				<xsl:for-each select="//template_details">
					<xsl:call-template name="build-template-details">
					<xsl:with-param name="template_alert_id"><xsl:value-of select="//template_alert_id"/></xsl:with-param>
					<xsl:with-param name="language"><xsl:value-of select="//language"/></xsl:with-param>
					<xsl:with-param name="channels"><xsl:value-of select="//channels"/></xsl:with-param>
					</xsl:call-template>				
				</xsl:for-each>
			<com.misys.portal.alert.common.CompanyAlertTemplate>
				<xsl:attribute name="template_alert_id"><xsl:value-of select="template_alert_id"/></xsl:attribute>
				<xsl:for-each select="//company_alerts_template">
					<xsl:call-template name="build-company-alerts-template">
					<xsl:with-param name="company_id"><xsl:value-of select="//company_id"/></xsl:with-param>
					<xsl:with-param name="abbv_name"><xsl:value-of select="//abbv_name"/></xsl:with-param>
					</xsl:call-template>					
				</xsl:for-each>
			</com.misys.portal.alert.common.CompanyAlertTemplate>
		</result>
	</xsl:template>
<xsl:template name="build-template-details">
		<xsl:param name="template_alert_id"/>
		<xsl:param name="language"/>
		<xsl:param name="channels"/>
	<com.misys.portal.alert.common.AlertTemplateDetails>
					<xsl:attribute name="template_alert_id"><xsl:value-of select="template_alert_id"/></xsl:attribute>
				<language>
					<xsl:value-of select="language"/>
				</language>
				<channels>
					<xsl:value-of select="channels"/>
				</channels>
				<subject>
					<xsl:value-of select="subject"/>
				</subject>
				<body>
					<xsl:value-of select="body"/>
				</body>
				<signature>
					<xsl:value-of select="signature"/>
				</signature>
				<logo>
					<xsl:value-of select="logo"/>
				</logo>
		</com.misys.portal.alert.common.AlertTemplateDetails>
		</xsl:template>
	<xsl:template name="build-company-alerts-template">
		<xsl:param name="company_id"/>
		<xsl:param name="abbv_name"/>
		<com.misys.portal.alert.common.CompanyAlertTemplate>
				<company_id>
					<xsl:value-of select="company_id"/>
				</company_id>
				<company_abbv_name>
					<xsl:value-of select="company_abbv_name"/>
				</company_abbv_name>
				<entity_id>
					<xsl:value-of select="entity_id"/>
				</entity_id>
		</com.misys.portal.alert.common.CompanyAlertTemplate>
		</xsl:template>
		<xsl:template name="build-product-code">
		<product_code>
			<xsl:value-of select="product_code"/>
		</product_code>
		</xsl:template>
     </xsl:stylesheet>
