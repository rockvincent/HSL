<?xml version="1.0" encoding="UTF-8" ?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform" 
xmlns:defaultresource="xalan://com.misys.portal.common.resources.DefaultResourceProvider">
<!--
   Copyright (c) 2000-2001 NEOMAlogic (http://www.neomalogic.com),
   All Rights Reserved. 
-->
	<xsl:template match="/">
		<xsl:apply-templates/>
	</xsl:template>
	<!-- Process BANK-->
	<xsl:template match="static_bank">
		<result>
			<com.misys.portal.systemfeatures.common.StaticBank>
				<!-- keys must be attributes -->
				<xsl:attribute name="bank_id"><xsl:value-of select="bank_id"/></xsl:attribute>

				<brch_code>
					<xsl:value-of select="brch_code"/>
				</brch_code>
				<company_id>
					<xsl:value-of select="company_id"/>
				</company_id>
				<entity>
					<xsl:value-of select="entity"/>
				</entity>
				<abbv_name>
					<xsl:value-of select="abbv_name"/>
				</abbv_name>
				<name>
					<xsl:value-of select="name"/>
				</name>
				<address_line_1>
					<xsl:value-of select="address_line_1"/>
				</address_line_1>
				<address_line_2>
					<xsl:value-of select="address_line_2"/>
				</address_line_2>
				<dom>
					<xsl:value-of select="dom"/>
				</dom>
				<country>
					<xsl:value-of select="country"/>
				</country>
				<contact_name>
					<xsl:value-of select="contact_name"/>
				</contact_name>
				<phone>
					<xsl:value-of select="phone"/>
				</phone>
				<fax>
					<xsl:value-of select="fax"/>
				</fax>
				<telex>
					<xsl:value-of select="telex"/>
				</telex>
				<iso_code>
					<xsl:value-of select="iso_code"/>
				</iso_code>
				<reference>
					<xsl:value-of select="reference"/>
				</reference>
				<email>
					<xsl:value-of select="email"/>
				</email>
				<web_address>
					<xsl:value-of select="web_address"/>
				</web_address>	
				<xsl:if test="lei_code">
					<lei_code>
						<xsl:value-of select="lei_code"/>
					</lei_code>
				</xsl:if>
								
				<xsl:if test="country_sub_division">
					<country_sub_division>
						<xsl:value-of select="country_sub_division"/>
					</country_sub_division>
				</xsl:if>
				
				<xsl:if test="department">
					<department>
						<xsl:value-of select="department"/>
					</department>
				</xsl:if>
				<xsl:if test="sub_department">
					<sub_department>
						<xsl:value-of select="sub_department"/>
					</sub_department>
				</xsl:if>
				<xsl:if test="building_number">
					<building_number>
						<xsl:value-of select="building_number"/>
					</building_number>
				</xsl:if>
				
				<xsl:if test="building_name">
					<building_name>
						<xsl:value-of select="building_name"/>
					</building_name>
				</xsl:if>
				<xsl:if test="floor">
					<floor>
						<xsl:value-of select="floor"/>
					</floor>
				</xsl:if>
				<xsl:if test="post_box">
					<post_box>
						<xsl:value-of select="post_box"/>
					</post_box>
				</xsl:if>
				
				<xsl:if test="room">
					<room>
						<xsl:value-of select="room"/>
					</room>
				</xsl:if>
				<xsl:if test="town_location_name">
					<town_location_name>
						<xsl:value-of select="town_location_name"/>
					</town_location_name>
				</xsl:if>
				<xsl:if test="district_name">
					<district_name>
						<xsl:value-of select="district_name"/>
					</district_name>
				</xsl:if>
				<xsl:if test="street_name">
					<street_name>
						<xsl:value-of select="street_name"/>
					</street_name>
				</xsl:if>
				<xsl:if test="town_name">
					<town_name>
						<xsl:value-of select="town_name"/>
					</town_name>
				</xsl:if>
				<xsl:if test="post_code">
					<post_code>
						<xsl:value-of select="post_code"/>
					</post_code>
				</xsl:if>
				<xsl:if test="town_name">
					<town_name>
						<xsl:value-of select="town_name"/>
					</town_name>
				</xsl:if>
					
				
				
				
				
			
			
     <!-- Custom additional fields -->
     <xsl:call-template name="product-additional-fields"/>
     </com.misys.portal.systemfeatures.common.StaticBank>
		</result>
	</xsl:template>

     <xsl:template name="product-additional-fields"/>
     </xsl:stylesheet>
