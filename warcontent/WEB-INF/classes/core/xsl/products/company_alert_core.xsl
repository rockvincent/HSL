<?xml version="1.0" encoding="UTF-8" ?>
<xsl:stylesheet version="1.0"
	xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
	<!-- Copyright (c) 2000-2001 NEOMAlogic (http://www.neomalogic.com), All 
		Rights Reserved. -->
	<xsl:template match="/">
		<xsl:apply-templates />
	</xsl:template>
	<!-- Process Alert Template -->
	<xsl:template match="alert">
		<result>
			<com.misys.portal.alert.common.CompanyAlert>
				<!-- keys must be attributes -->
				<xsl:attribute name="company_alert_id">
					<xsl:value-of select="company_alert_id" />
				</xsl:attribute>

				<company_alert_name>
					<xsl:value-of select="company_alert_name" />
				</company_alert_name>
				<company_alert_description>
					<xsl:value-of select="company_alert_description" />
				</company_alert_description>
				<brch_code>
					<xsl:value-of select="brch_code" />
				</brch_code>
				<alert_type>
					<xsl:value-of select="alert_type" />
				</alert_type>
				<xsl:for-each select="//product_code">
					<xsl:call-template name="build-product-code">
						<xsl:with-param name="product_code">
							<xsl:value-of select="product_code" />
						</xsl:with-param>
					</xsl:call-template>
				</xsl:for-each>
				<owner>
					<xsl:value-of select="owner" />
				</owner>
				<alert_company_type>
					<xsl:value-of select="alert_company_type" />
				</alert_company_type>
				<active_flag>
					<xsl:value-of select="active_flag" />
				</active_flag>
				<alert_created_by>
					<xsl:value-of select="alert_created_by" />
				</alert_created_by>
				<created_timestamp>
					<xsl:value-of select="created_timestamp" />
				</created_timestamp>
				<alert_updated_by>
					<xsl:value-of select="alert_updated_by" />
				</alert_updated_by>
				<updated_timestamp>
					<xsl:value-of select="updated_timestamp" />
				</updated_timestamp>
			</com.misys.portal.alert.common.CompanyAlert>
			<xsl:for-each select="//template_details">
				<xsl:call-template name="build-template-details">
					<xsl:with-param name="company_alert_id">
						<xsl:value-of select="//company_alert_id" />
					</xsl:with-param>
					<xsl:with-param name="language">
						<xsl:value-of select="//language" />
					</xsl:with-param>
					<xsl:with-param name="channels">
						<xsl:value-of select="//channels" />
					</xsl:with-param>
				</xsl:call-template>
			</xsl:for-each>
			<com.misys.portal.alert.common.CompanyAlert>
				<xsl:attribute name="company_alert_id"><xsl:value-of
					select="company_alert_id" /></xsl:attribute>
				<xsl:for-each select="//company_alerts_template">
					<xsl:call-template
						name="build-company-alerts-template">
						<xsl:with-param name="company_id">
							<xsl:value-of select="//company_id" />
						</xsl:with-param>
						<xsl:with-param name="abbv_name">
							<xsl:value-of select="//abbv_name" />
						</xsl:with-param>
					</xsl:call-template>
				</xsl:for-each>
			</com.misys.portal.alert.common.CompanyAlert>
		</result>
	</xsl:template>
</xsl:stylesheet>
