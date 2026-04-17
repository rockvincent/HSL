<?xml version="1.0"?>
<xsl:stylesheet version="1.0"
	xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
	xmlns:utils="xalan://com.misys.portal.common.tools.Utils"
	exclude-result-prefixes="utils">

	<xsl:template name="product-additional-fields">

		<xsl:if test="currency_grid_1">
			<additional_field name="currency_grid_1"
				type="string" scope="master" description="Currency">
				<xsl:value-of select="currency_grid_1" />
			</additional_field>
		</xsl:if>
		<xsl:if test="amt_grid_1">
			<additional_field name="amt_grid_1"
				type="string" scope="master" description="Amount">
				<xsl:value-of select="amt_grid_1" />
			</additional_field>
		</xsl:if>
		<xsl:if test="principal_act_grid_1">
			<additional_field name="principal_act_grid_1"
				type="string" scope="master" description="Account">
				<xsl:value-of select="principal_act_grid_1" />
			</additional_field>
		</xsl:if>
		<xsl:if test="currency_grid_2">
			<additional_field name="currency_grid_2"
				type="string" scope="master" description="Currency">
				<xsl:value-of select="currency_grid_2" />
			</additional_field>
		</xsl:if>
		<xsl:if test="amt_grid_2">
			<additional_field name="amt_grid_2"
				type="string" scope="master" description="Amount">
				<xsl:value-of select="amt_grid_2" />
			</additional_field>
		</xsl:if>
		<xsl:if test="principal_act_grid_2">
			<additional_field name="principal_act_grid_2"
				type="string" scope="master" description="Account">
				<xsl:value-of select="principal_act_grid_2" />
			</additional_field>
		</xsl:if>
		<xsl:if test="currency_grid_3">
			<additional_field name="currency_grid_3"
				type="string" scope="master" description="Currency">
				<xsl:value-of select="currency_grid_3" />
			</additional_field>
		</xsl:if>
		<xsl:if test="amt_grid_3">
			<additional_field name="amt_grid_3"
				type="string" scope="master" description="Amount">
				<xsl:value-of select="amt_grid_3" />
			</additional_field>
		</xsl:if>
		<xsl:if test="principal_act_grid_3">
			<additional_field name="principal_act_grid_3"
				type="string" scope="master" description="Account">
				<xsl:value-of select="principal_act_grid_3" />
			</additional_field>
		</xsl:if>
		

	</xsl:template>

</xsl:stylesheet>
