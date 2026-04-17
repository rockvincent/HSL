<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE xsl:stylesheet [
	<!ENTITY nbsp "&#160;">
]>
<!--
		Copyright (c) 2000-2006 NEOMAlogic (http://www.neomalogic.com), All
		Rights Reserved.
	-->
<xsl:stylesheet xmlns:convertTools="xalan://com.misys.portal.common.tools.ConvertTools" 
				xmlns:formatter="xalan://com.misys.portal.common.tools.ConvertTools"
				xmlns:security="xalan://com.misys.portal.security.GTPSecurity"
				xmlns:securitycheck="xalan://com.misys.portal.common.security.GTPSecurityCheck"
				xmlns:utils="xalan://com.misys.portal.common.tools.Utils" 
				xmlns:defaultresource="xalan://com.misys.portal.common.resources.DefaultResourceProvider" 
				xmlns:fo="http://www.w3.org/1999/XSL/Format" 
				xmlns:localization="xalan://com.misys.portal.common.localization.Localization" 
				xmlns:xsl="http://www.w3.org/1999/XSL/Transform" version="1.0">
	<xsl:import href="../../../core/xsl/fo/fo_common.xsl"/>
	<xsl:import href="../../../core/xsl/fo/fo_summary.xsl"/>
	
	<xsl:variable name="isdynamiclogo">
		<xsl:value-of select="defaultresource:getResource('PDF_LOGO_ISDYNAMIC')"/>
	</xsl:variable>
	<xsl:variable name="background">
		BLACK
	</xsl:variable>
	<xsl:variable name="isdynamiclogo">
		<xsl:value-of select="defaultresource:getResource('PDF_LOGO_ISDYNAMIC')"/>
	</xsl:variable>

	<xsl:template match="ec_tnx_record">
		<!-- HEADER-->
		
		<!-- FOOTER-->
		
		<!-- BODY-->
		
	<xsl:call-template name="header"/>
    <xsl:call-template name="footer"/>
    <xsl:call-template name="body"/>
  </xsl:template>
   <xsl:variable name="snaEnabled"><xsl:value-of select="defaultresource:getResource('ENABLE_STRUCTURED_ADDRESS')"/></xsl:variable>
<xsl:template name="header">
    <fo:static-content flow-name="xsl-region-before">
			<xsl:call-template name="header_remitting_bank"/>
		</fo:static-content>
  </xsl:template>
  <xsl:template name="body">
    <fo:flow flow-name="xsl-region-body" font-size="{$pdfFontSize}">

			<xsl:call-template name="disclammer_template"/>

	<xsl:if test="(not(tnx_id) or (tnx_type_code[.!='01'] and tnx_type_code[.!='03'] and tnx_type_code[.!='04'] and tnx_type_code[.!='13'] and tnx_type_code[.!='15']) or preallocated_flag[.='Y'])">
		<xsl:call-template name="table_template">
			<xsl:with-param name="text">
			<xsl:call-template name="title">
					<xsl:with-param name="text">
						<xsl:value-of
							select="localization:getGTPString($language, 'XSL_HEADER_EVENT_DETAILS')" />
					</xsl:with-param>
				</xsl:call-template>
				<xsl:if test="company_name[.!='']">
					<xsl:call-template name="table_cell">
						<xsl:with-param name="left_text">
							<xsl:value-of
								select="localization:getGTPString($language, 'XSL_TRANSACTIONDETAILS_COMPANY_NAME')" />
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:value-of select="utils:getCompanyName(ref_id,product_code)" />
						</xsl:with-param>
					</xsl:call-template>
				</xsl:if>
				<xsl:if test="product_code[.!='']">
					<xsl:call-template name="table_cell">
						<xsl:with-param name="left_text">
							<xsl:value-of
								select="localization:getGTPString($language, 'XSL_TRANSACTIONDETAILS_PRODUCT_CODE')" />
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:value-of
								select="localization:getDecode($language, 'N001', product_code[.])" />
						</xsl:with-param>
						
					</xsl:call-template>
				</xsl:if>
				<xsl:if test="sub_product_code[.!='']">
					<xsl:call-template name="table_cell">
						<xsl:with-param name="left_text">
							<xsl:value-of
								select="localization:getGTPString($language, 'XSL_TRANSACTIONDETAILS_SUBPRODUCT_CODE')" />
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:value-of
								select="localization:getDecode($language, 'N047', sub_product_code[.])" />
						</xsl:with-param>
					</xsl:call-template>
				</xsl:if>
				<xsl:if test="ref_id[.!='']">
					<xsl:call-template name="table_cell">
						<xsl:with-param name="left_text">
							<xsl:value-of
								select="localization:getGTPString($language, 'XSL_GENERALDETAILS_REF_ID')" />
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:value-of select="ref_id" />
						</xsl:with-param>
					</xsl:call-template>
				</xsl:if>
				<xsl:if test="principal_act_no[.!='']">
					<xsl:call-template name="table_cell">
						<xsl:with-param name="left_text">
							<xsl:value-of
								select="localization:getGTPString($language, 'XSL_INSTRUCTIONS_PRINCIPAL_ACT_NO_LABEL')" />
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:value-of select="principal_act_no" />
						</xsl:with-param>
					</xsl:call-template>
				</xsl:if>
				<xsl:if test="fee_act_no[.!='']">
					<xsl:call-template name="table_cell">
						<xsl:with-param name="left_text">
							<xsl:value-of
								select="localization:getGTPString($language, 'XSL_INSTRUCTIONS_FEE_ACT_NO_LABEL')" />
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:value-of select="fee_act_no" />
						</xsl:with-param>
					</xsl:call-template>
				</xsl:if>
				<xsl:if test="issuing_bank/name[.!='']">
					<xsl:call-template name="table_cell">
						<xsl:with-param name="left_text">
							<xsl:value-of
								select="localization:getGTPString($language, 'XSL_TRANSACTIONDETAILS_ISSUING_BANK')" />
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:value-of select="issuing_bank/name" />
						</xsl:with-param>
					</xsl:call-template>
				</xsl:if>
				<xsl:if test="remitting_bank/name[.!='']">
					<xsl:call-template name="table_cell">
						<xsl:with-param name="left_text">
							<xsl:value-of
								select="localization:getGTPString($language, 'XSL_TRANSACTIONDETAILS_REMITTING_BANK')" />
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:value-of select="remitting_bank/name" />
						</xsl:with-param>
					</xsl:call-template>
				</xsl:if>
				<xsl:if test="presenting_bank/name[.!='']">
					<xsl:call-template name="table_cell">
						<xsl:with-param name="left_text">
							<xsl:value-of
								select="localization:getGTPString($language, 'XSL_TRANSACTIONDETAILS_PRESENTING_BANK')" />
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:value-of select="presenting_bank/name" />
						</xsl:with-param>
					</xsl:call-template>
				</xsl:if>
				<xsl:if test="cust_ref_id[.!='']">
					<xsl:call-template name="table_cell">
						<xsl:with-param name="left_text">
							<xsl:value-of
								select="localization:getGTPString($language, 'XSL_GENERALDETAILS_CUST_REF_ID')" />
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:value-of select="cust_ref_id" />
						</xsl:with-param>
					</xsl:call-template>
				</xsl:if>
				<xsl:if test="fwd_contract_no[.!='']">
					<xsl:call-template name="table_cell">
						<xsl:with-param name="left_text">
							<xsl:value-of
								select="localization:getGTPString($language, 'XSL_INSTRUCTIONS_FWD_CONTRACT_NO_LABEL')" />
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:value-of select="fwd_contract_no" />
						</xsl:with-param>
					</xsl:call-template>
				</xsl:if>
			</xsl:with-param>
		</xsl:call-template>
		    <xsl:if test="(tnx_stat_code[.='04'])">
                        <xsl:call-template name="table_template">
						<xsl:with-param name="text">
							<xsl:call-template name="subtitle">
								<xsl:with-param name="text">
									<xsl:value-of
								select="localization:getGTPString($language, 'XSL_HEADER_BANK_MESSAGE')" />	
						</xsl:with-param>
					</xsl:call-template>
					<xsl:if test="prod_stat_code[.!='']">
						<xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
								<xsl:value-of
									select="localization:getGTPString($language, 'XSL_REPORTINGDETAILS_PROD_STAT_LABEL')" />
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of
									select="localization:getDecode($language, 'N005', prod_stat_code[.])" />
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>
				</xsl:with-param>
			</xsl:call-template>
		</xsl:if>
		<xsl:if test="bo_ref_id[.!=''] and tnx_id[.!='']">
			<xsl:call-template name="table_template">
				<xsl:with-param name="text">
					<xsl:call-template name="table_cell">
						<xsl:with-param name="left_text">
							<xsl:value-of
								select="localization:getGTPString($language, 'XSL_GENERALDETAILS_BO_REF_ID')" />
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:value-of select="bo_ref_id" />
						</xsl:with-param>
					</xsl:call-template>
				</xsl:with-param>
			</xsl:call-template>
		</xsl:if>
	</xsl:if>
       <xsl:if test="product_code[.='EC'] and security:isBank($rundata)">
			<fo:block id="txndetails"/>
			<xsl:call-template name="table_template">
				<xsl:with-param name="text">
					<xsl:call-template name="title">
						<xsl:with-param name="text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_HEADER_TRANSACTION_DETAILS')"/>
						</xsl:with-param>
					</xsl:call-template>					
					<xsl:call-template name="table_cell">
						<xsl:with-param name="left_text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_TRANSACTIONDETAILS_COMPANY_NAME')"/>
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:value-of select="utils:getCompanyName(ref_id,product_code)"/>
						</xsl:with-param>
					</xsl:call-template>					
					<xsl:call-template name="table_cell">
						<xsl:with-param name="left_text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_TRANSACTIONDETAILS_PRODUCT_CODE')"/>
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:value-of
							select="localization:getDecode($language, 'N001', product_code[.])" />
						</xsl:with-param>
					</xsl:call-template>	
					<xsl:call-template name="table_cell">
						<xsl:with-param name="left_text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_REF_ID')"/>
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:value-of select="ref_id"/>
						</xsl:with-param>
					</xsl:call-template>	
					<xsl:if test="bo_ref_id[.!='']">
						<xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_BO_REF_ID')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of select="bo_ref_id"/>
					  		</xsl:with-param>
				  		</xsl:call-template>
					</xsl:if>
					<xsl:if test="tnx_type_code[.!='']">
					<xsl:call-template name="table_cell">
						<xsl:with-param name="left_text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_TRANSACTIONDETAILS_TRANSACTION_TYPE')"/>
						</xsl:with-param>
						<xsl:with-param name="right_text">
						<xsl:choose>
             				<xsl:when test="tnx_type_code[. = '01']"><xsl:value-of select="localization:getGTPString($language, 'XSL_TNXTYPECODE_01_NEW')"/></xsl:when>
				         <xsl:when test="tnx_type_code[. = '02']"><xsl:value-of select="localization:getGTPString($language, 'XSL_TNXTYPECODE_02_UPDATE')"/></xsl:when>
				         <xsl:when test="tnx_type_code[. = '03']"><xsl:value-of select="localization:getGTPString($language, 'XSL_TNXTYPECODE_03_AMEND')"/></xsl:when>
				         <xsl:when test="tnx_type_code[. = '04']"><xsl:value-of select="localization:getGTPString($language, 'XSL_TNXTYPECODE_04_EXTEND')"/></xsl:when>
				         <xsl:when test="tnx_type_code[. = '05']"><xsl:value-of select="localization:getGTPString($language, 'XSL_TNXTYPECODE_05_ACCEPT')"/></xsl:when>
				         <xsl:when test="tnx_type_code[. = '06']"><xsl:value-of select="localization:getGTPString($language, 'XSL_TNXTYPECODE_06_CONFIRM')"/></xsl:when>
				         <xsl:when test="tnx_type_code[. = '07']"><xsl:value-of select="localization:getGTPString($language, 'XSL_TNXTYPECODE_07_CONSENT')"/></xsl:when>
				         <xsl:when test="tnx_type_code[. = '08']"><xsl:value-of select="localization:getGTPString($language, 'XSL_TNXTYPECODE_08_SETTLE')"/></xsl:when>
				         <xsl:when test="tnx_type_code[. = '09']"><xsl:value-of select="localization:getGTPString($language, 'XSL_TNXTYPECODE_09_TRANSFER')"/></xsl:when>
				         <xsl:when test="tnx_type_code[. = '10']"><xsl:value-of select="localization:getGTPString($language, 'XSL_TNXTYPECODE_10_DRAWDOWN')"/></xsl:when>
				         <xsl:when test="tnx_type_code[. = '11']"><xsl:value-of select="localization:getGTPString($language, 'XSL_TNXTYPECODE_11_REVERSE')"/></xsl:when>
				         <xsl:when test="tnx_type_code[. = '12']"><xsl:value-of select="localization:getGTPString($language, 'XSL_TNXTYPECODE_12_DELETE')"/></xsl:when>
				         <xsl:when test="tnx_type_code[. = '13']"><xsl:value-of select="localization:getGTPString($language, 'XSL_TNXTYPECODE_13_INQUIRE')"/></xsl:when>
				         <xsl:when test="tnx_type_code[. = '14']"><xsl:value-of select="localization:getGTPString($language, 'XSL_TNXTYPECODE_14_CANCEL')"/></xsl:when>
				         <xsl:when test="tnx_type_code[. = '15']"><xsl:value-of select="localization:getGTPString($language, 'XSL_TNXTYPECODE_15_REPORTING')"/></xsl:when>
				         <xsl:when test="tnx_type_code[. = '16']"><xsl:value-of select="localization:getGTPString($language, 'XSL_TNXTYPECODE_16_REINSTATE')"/></xsl:when>
				         <xsl:when test="tnx_type_code[. = '17']"><xsl:value-of select="localization:getGTPString($language, 'XSL_TNXTYPECODE_17_PURGE')"/></xsl:when>
				         <xsl:when test="tnx_type_code[. = '18']"><xsl:value-of select="localization:getGTPString($language, 'XSL_TNXTYPECODE_18_PRESENT')"/></xsl:when>
				         <xsl:when test="tnx_type_code[. = '19']"><xsl:value-of select="localization:getGTPString($language, 'XSL_TNXTYPECODE_19_ASSIGN')"/></xsl:when>
				        </xsl:choose>
					  </xsl:with-param>
				  </xsl:call-template> 
				  </xsl:if>	
				  <xsl:if test="release_dttm[.!='']">
				  <xsl:call-template name="table_cell">
						<xsl:with-param name="left_text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_TRANSACTIONDETAILS_RELEASE_DTTM')"/>
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:value-of select="formatter:formatReportDate(release_dttm,$rundata)"/>
						</xsl:with-param>
					</xsl:call-template>	
					</xsl:if>			
					</xsl:with-param>
			</xsl:call-template>
			</xsl:if>
			<fo:block id="reportdetails"/>
			<xsl:if test="security:isBank($rundata)">
                     <xsl:call-template name="table_template">
                           <xsl:with-param name="text">
                                  <xsl:call-template name="title">
                                         <xsl:with-param name="text">
                                                <xsl:value-of select="localization:getGTPString($language, 'XSL_HEADER_REPORTING_DETAILS')"/>
                                         </xsl:with-param>
                                  </xsl:call-template>   
                                    <xsl:choose>
                                  <xsl:when test="tnx_type_code[.!='15']"> 
                                   <xsl:call-template name="table_cell">
                                         <xsl:with-param name="left_text">
                                                <xsl:value-of select="localization:getGTPString($language, 'XSL_REPORTINGDETAILS_NEW_TNX_STAT_LABEL')"/>
                                         </xsl:with-param>
                                         <xsl:with-param name="right_text">
                                         <xsl:choose>
                                           <xsl:when test="prod_stat_code[.='03'] or prod_stat_code[.='08'] or prod_stat_code[.='07'] or prod_stat_code[.='05'] or prod_stat_code[.='04'] or prod_stat_code[.='11']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_APPROVED')"/></xsl:when>
								           <xsl:when test="prod_stat_code[.='01']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_01_REJECTED')"/></xsl:when>
								            <xsl:when test="prod_stat_code[.='02']"><xsl:value-of select="localization:getGTPString($language, 'XSL_SUBTNXSTATCODE_05_STOPOVER_TO_SENT')"/></xsl:when>
                                         </xsl:choose>
                                         </xsl:with-param>
                                         </xsl:call-template>
                                  </xsl:when>
                                 <xsl:otherwise>
                                  <xsl:call-template name="table_cell">
                                         <xsl:with-param name="left_text">
                                                <xsl:value-of select="localization:getGTPString($language, 'XSL_REPORTINGDETAILS_NEW_TNX_STAT_LABEL')"/>
                                         </xsl:with-param>
                                         <xsl:with-param name="right_text">
                                         <xsl:choose>
									<xsl:when test="prod_stat_code[.='03']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_03_NEW')"/></xsl:when>
									<xsl:when test="prod_stat_code[.='04']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_04_ACCEPTED')"/></xsl:when>
									<xsl:when test="prod_stat_code[.='05']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_05_SETTLED')"/></xsl:when>
									<xsl:when test="prod_stat_code[.='06']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_06_CANCELLED')"/></xsl:when>
									<xsl:when test="prod_stat_code[.='07']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_07_UPDATED')"/></xsl:when>
									<xsl:when test="prod_stat_code[.='32']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_32_AMENDMENT_REFUSED')"/></xsl:when>
									<xsl:when test="prod_stat_code[.='08']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_08_AMENDED')"/></xsl:when>
									<xsl:when test="prod_stat_code[.='09']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_09_EXTENDED')"/></xsl:when>
									<xsl:when test="prod_stat_code[.='10']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_10_PURGED')"/></xsl:when>
									<xsl:when test="prod_stat_code[.='11']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_11_RELEASED')"/></xsl:when>
									<xsl:when test="prod_stat_code[.='12']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_12_DISCREPANT')"/></xsl:when>
									<xsl:when test="prod_stat_code[.='13']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_13_PART_SETTLED')"/></xsl:when>
									<xsl:when test="prod_stat_code[.='14']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_14_PART_SIGHT_PAYMT')"/></xsl:when>
									<xsl:when test="prod_stat_code[.='15']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_15_FULL_SIGHT_PAYMT')"/></xsl:when>
									<xsl:when test="prod_stat_code[.='16']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_16_NOTIFICATION_OF_CHARGES')"/></xsl:when>
									<xsl:when test="prod_stat_code[.='24']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_24_REQUEST_FOR_SETTLEMENT')"/></xsl:when>
									<xsl:when test="prod_stat_code[.='26']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_26_CLEAN')"/></xsl:when> 
									<xsl:when test="prod_stat_code[.='31']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_31_AMENDMENT_AWAITING_BENEFICIARY_APPROVAL')"/></xsl:when>
									<xsl:when test="prod_stat_code[.='42']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_42_EXPIRED')"/></xsl:when>
									<xsl:when test="prod_stat_code[.='78']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_78_WORDING_UNDER_REVIEW')"/></xsl:when>
									<xsl:when test="prod_stat_code[.='79']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_79_FINAL_WORDING')"/></xsl:when>
									<xsl:when test="prod_stat_code[.='81']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_81_CANCEL_AWAITING_BENEFICIARY_RESPONSE')"/></xsl:when>
									<xsl:when test="prod_stat_code[.='82']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_82_CANCEL_REFUSED')"/></xsl:when>
									<xsl:when test="prod_stat_code[.='84']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_84_CLAIM_PRESENTATION')"/></xsl:when>
									<xsl:when test="prod_stat_code[.='85']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_85_CLAIM_SETTLEMENT')"/></xsl:when>
									<xsl:when test="prod_stat_code[.='86']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_86_EXTEND_PAY')"/></xsl:when>
									<xsl:when test="prod_stat_code[.='66']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_66_ESTABLISHED')"/></xsl:when>
								    <xsl:when test="prod_stat_code[.='72']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_72_PO_ESTABLISHED')"/></xsl:when>     
                              </xsl:choose>
                                    </xsl:with-param>
                             </xsl:call-template>
                             </xsl:otherwise>
                              </xsl:choose>    
                             <xsl:if test="release_dttm[.!=''] and security:isCustomer($rundata)">
                             <xsl:call-template name="table_cell">
								<xsl:with-param name="left_text">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_TRANSACTIONDETAILS_RELEASE_DTTM')"/>
								</xsl:with-param>
								<xsl:with-param name="right_text">
									<xsl:value-of select="formatter:formatReportDate(release_dttm,$rundata)"/>
								</xsl:with-param>
							</xsl:call-template>
							</xsl:if>	
					<xsl:if test="tnx_type_code[. = '01'] and bo_ref_id[.!='']">
                         <xsl:call-template name="table_cell">
                                <xsl:with-param name="left_text">
                                       <xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_BO_REF_ID')"/>
                                </xsl:with-param>
                                <xsl:with-param name="right_text">
                                <xsl:value-of select="bo_ref_id"/>
                           </xsl:with-param>
                         </xsl:call-template>   
                     </xsl:if>
					<xsl:if test="imp_bill_ref_id != ''">
                         <xsl:call-template name="table_cell">
                                <xsl:with-param name="left_text">
                                       <xsl:value-of select="localization:getGTPString($language, 'XSL_BILL_REFERENCE_LABEL')"/>
                                </xsl:with-param>
                                <xsl:with-param name="right_text">
                                <xsl:value-of select="imp_bill_ref_id"/>
                           </xsl:with-param>
                         </xsl:call-template>   
                     </xsl:if>
                     <xsl:if test="(prod_stat_code[.='04'] or prod_stat_code[.='12'] or prod_stat_code[.='13'] or prod_stat_code[.='14'] or prod_stat_code[.='15'] or prod_stat_code[.='05'] or prod_stat_code[.='07'])and tnx_amt[.!='']">
								<xsl:call-template name="table_cell">
									<xsl:with-param name="left_text">
										<xsl:value-of select="localization:getGTPString($language, 'XSL_AMOUNTDETAILS_DOCS_AMT_LABEL')"/>
									</xsl:with-param>
									<xsl:with-param name="right_text">
										<xsl:value-of select="tnx_cur_code" />&nbsp;<xsl:value-of select="tnx_amt" />
									</xsl:with-param>
								</xsl:call-template>
							</xsl:if>
                     <xsl:if test="maturity_date[.!='']">
								<xsl:call-template name="table_cell">
									<xsl:with-param name="left_text">
										<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_MATURITY_DATE')"/>
									</xsl:with-param>
									<xsl:with-param name="right_text">
										<xsl:value-of select="maturity_date"/>
									</xsl:with-param>
								</xsl:call-template>
							</xsl:if>
                             <xsl:if test="action_req_code[.!='']">
                             <xsl:call-template name="table_cell">
                                         <xsl:with-param name="left_text">
                                                <xsl:value-of select="localization:getGTPString($language, 'XSL_REPORTINGDETAILS_ACTION_REQUIRED')"/>
                                         </xsl:with-param>
                                         <xsl:with-param name="right_text">
                                         <xsl:choose>
          <xsl:when test="action_req_code[.='99']"><xsl:value-of select="localization:getGTPString($language, 'XSL_ACTION_REQUIRED_CUSTOMER_INSTRUCTIONS')"/></xsl:when>
          <xsl:when test="action_req_code[.='12']"><xsl:value-of select="localization:getGTPString($language, 'XSL_ACTION_REQUIRED_DISCREPANCY_RESPONSE')"/></xsl:when>
          <xsl:when test="action_req_code[.='26']"><xsl:value-of select="localization:getGTPString($language, 'XSL_ACTION_REQUIRED_CLEAN_RESPONSE')"/></xsl:when>
          <xsl:when test="action_req_code[.='07']"><xsl:value-of select="localization:getGTPString($language, 'XSL_ACTION_REQUIRED_CONSENT_RESPONSE')"/></xsl:when>
          <xsl:when test="action_req_code[.='03']"><xsl:value-of select="localization:getGTPString($language, 'XSL_ACTION_REQUIRED_AMENDMENT_RESPONSE')"/></xsl:when>
          <xsl:when test="action_req_code[.='05']"><xsl:value-of select="localization:getGTPString($language, 'XSL_ACTION_REQUIRED_CANCEL_RESPONSE')"/></xsl:when>	
        	 </xsl:choose>
                                    </xsl:with-param>
                             </xsl:call-template>
                             </xsl:if>
					<xsl:if test="dir_coll_letter_flag[. = 'Y'] and security:isBank($rundata) and ec_type_code[.='02']">
						<xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORTINGDETAILS_DIR_COLL_LETTER_LABEL')"/>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>
			</xsl:with-param>
			</xsl:call-template>
				    <!-- <xsl:if test="bo_comment[.!='']">
		<fo:block linefeed-treatment="preserve" white-space-collapse="false" white-space="pre">
		           <fo:table width="{$pdfTableWidth}"
					font-size="{$pdfFontSize}" font-family="{$pdfFontData}">
					<fo:table-column column-width="{$pdfTableWidth}" />
					<fo:table-column column-width="0"/>
					<fo:table-body>
						<xsl:call-template name="subtitle2">
							<xsl:with-param name="text">
								<xsl:value-of select="localization:getGTPString($language,'XSL_REPORTINGDETAILS_COMMENT')" />
							</xsl:with-param>
						</xsl:call-template>
						<xsl:call-template name="table_cell2">
							<xsl:with-param name="text">
								<xsl:value-of select="bo_comment"/>
							</xsl:with-param>
						</xsl:call-template>
					</fo:table-body>
				</fo:table>
			</fo:block>
			</xsl:if> -->
			<xsl:if test="count(charges/charge[created_in_session = 'Y']) != 0">
							<xsl:call-template name="table_template">
								<xsl:with-param name="text">
									<xsl:call-template name="title">
										<xsl:with-param name="text">
											<xsl:value-of select="localization:getGTPString($language, 'XSL_HEADER_PRODUCT_CHARGE_DETAILS')" />
										</xsl:with-param>
									</xsl:call-template>
								</xsl:with-param>
							</xsl:call-template>
							<xsl:for-each select="charges/charge[created_in_session = 'Y' and chrg_code != 'OTHER']">
								<xsl:call-template name="CHARGE" />
							</xsl:for-each>
							<xsl:for-each select="charges/charge[created_in_session = 'Y' and chrg_code = 'OTHER']">
								<xsl:call-template name="CHARGE" />
							</xsl:for-each>
			</xsl:if>
			</xsl:if> 
			
			<!-- Courier Details -->
			<xsl:call-template name="courier_details"/>
			 
			 <!-- Reported transaction Details -->
			 <fo:block id="reportedtransdetails"> 
			 	<fo:table font-family="{$pdfFontData}" space-before.conditionality="retain" space-before.optimum="20.0pt" width="{$pdfTableWidth}">
								<fo:table-column column-width="{$pdfTableWidth}"/>
								<fo:table-column column-width="0"/>
								<fo:table-body>
								 <xsl:call-template name="title2">
										<xsl:with-param name="text">
											<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORTINGDETAILS_SHOW_TRANSACTION')"/>
										</xsl:with-param>
								 </xsl:call-template>
								</fo:table-body>
				</fo:table>
			 </fo:block>
			 
			<fo:block id="gendetails" keep-together="always">
			<xsl:call-template name="table_template">
				<xsl:with-param name="text">
					<xsl:call-template name="title">
						<xsl:with-param name="text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_HEADER_GENERAL_DETAILS')"/>
						</xsl:with-param>
					</xsl:call-template>
					<xsl:call-template name="table_cell">
						<xsl:with-param name="left_text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_REF_ID')"/>
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:value-of select="ref_id"/>
						</xsl:with-param>
					</xsl:call-template>
					<!-- customer ref id -->
					<xsl:if test="cust_ref_id[. != '']">
						<xsl:call-template name="table_cell_comparison">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_CUST_REF_ID')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of select="cust_ref_id"/>
							</xsl:with-param>
							<xsl:with-param name="master_value">
								<xsl:value-of select="org_previous_file/ec_tnx_record/cust_ref_id"/>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>
					<!-- bo_template_id -->
					<xsl:if test="template_id[.!='']">
						<xsl:call-template name="table_cell_comparison">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_TEMPLATE_ID')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of select="template_id"/>
							</xsl:with-param>
							<xsl:with-param name="master_value">
								<xsl:value-of select="org_previous_file/ec_tnx_record/template_id"/>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>
					<!--application Date -->
					<xsl:call-template name="table_cell_comparison">
						<xsl:with-param name="left_text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_APPLICATION_DATE')"/>
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:value-of select="appl_date"/>
						</xsl:with-param>
						<xsl:with-param name="master_value">
							<xsl:value-of select="org_previous_file/ec_tnx_record/appl_date"/>
						</xsl:with-param>
					</xsl:call-template>
					<xsl:if test="amd_no[.!='']">
						<xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_AMD_NO')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of select="utils:formatAmdNo(amd_no)"/>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>
					<xsl:call-template name="table_cell_comparison">
						<xsl:with-param name="left_text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_COLL_TYPE_LABEL')"/>
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:choose>
								<xsl:when test="ec_type_code[.='01']">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_COLL_TYPE_REGULAR')"/>
								</xsl:when>
								<xsl:when test="ec_type_code[.='02'] or ec_type_code[.='03']">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_COLL_TYPE_DIRECT')"/>
								</xsl:when>
							</xsl:choose>
						</xsl:with-param>
						<xsl:with-param name="master_value">
							<xsl:choose>
								<xsl:when test="org_previous_file/ec_tnx_record/ec_type_code[.='01']">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_COLL_TYPE_REGULAR')"/>
								</xsl:when>
								<xsl:when test="org_previous_file/ec_tnx_record/ec_type_code[.='02'] or org_previous_file/ec_tnx_record/ec_type_code[.='03']">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_COLL_TYPE_DIRECT')"/>
								</xsl:when>
							</xsl:choose>
						</xsl:with-param>
					</xsl:call-template>
				<xsl:if test="dir_coll_letter_flag[.='Y']">
				<xsl:call-template name="table_cell_comparison">
						<xsl:with-param name="left_text">
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORTINGDETAILS_DIR_COLL_LETTER_LABEL')"/>
						</xsl:with-param>
						<xsl:with-param name="master_value">
							<xsl:value-of select="org_previous_file/ec_tnx_record/dir_coll_letter_flag"/>
						</xsl:with-param>
				</xsl:call-template>
				</xsl:if> -->
				<!-- <xsl:if test="boe_flag[.='Y']">
				<xsl:call-template name="table_cell_comparison">
						<xsl:with-param name="left_text">
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORTINGDETAILS_BILL_OF_EXCHANGE')"/>
						</xsl:with-param>
						<xsl:with-param name="master_value">
							<xsl:value-of select="org_previous_file/ec_tnx_record/boe_flag"/>
						</xsl:with-param>
				</xsl:call-template>
				</xsl:if> -->
				</xsl:with-param>
			</xsl:call-template>
			</fo:block>
			<!--Drawer Details-->
			<fo:block id="drawerdetails" keep-together="always">
			<xsl:call-template name="table_template">
				<xsl:with-param name="text">
					<xsl:call-template name="subtitle">
						<xsl:with-param name="text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_HEADER_DRAWER_DETAILS')"/>
						</xsl:with-param>
					</xsl:call-template>
					<!-- Display Entity -->
					<xsl:if test="entity[.!='']">
						<xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_PARTIESDETAILS_ENTITY')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of select="entity"/>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>
					<xsl:choose>
					<xsl:when test="$snaEnabled = 'false' or drawer_address_present = 'N'">
					<xsl:if test="drawer_name[.!=''] or drawer_address_line_1[.!=''] or drawer_address_line_2[.!=''] or drawer_dom[.!=''] or drawer_reference[.!='']">
			
					<xsl:call-template name="table_cell">
						<xsl:with-param name="left_text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_PARTIESDETAILS_NAME')"/>
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:value-of select="drawer_name"/>
						</xsl:with-param>
					</xsl:call-template>
					<!-- Address -->
					<xsl:call-template name="table_cell">
						<xsl:with-param name="left_text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_PARTIESDETAILS_ADDRESS')"/>
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:value-of select="drawer_address_line_1"/>
						</xsl:with-param>
					</xsl:call-template>
					<xsl:if test="drawer_address_line_2[.!='']">
						<xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of select="drawer_address_line_2"/>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>
					<xsl:if test="drawer_dom[.!='']">
						<xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of select="drawer_dom"/>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>
					<xsl:if test="drawer_address_line_4[.!='']">
						<xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of select="drawer_address_line_4"/>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>
						<xsl:if test="drawer_country[.!='']">
						<xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_PARTIESDETAILS_CONTRY')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of select="localization:getCodeData($language,'*','*','C006',drawer_country)"/>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>
					</xsl:if>
					</xsl:when>
					<xsl:otherwise>	
					<xsl:apply-templates select="drawer_address">
					<xsl:with-param name="theNodeName" select="drawer_address"/>
					<xsl:with-param name="theNodeDescription" select="localization:getGTPString($language, 'XSL_PARTIESDETAILS_NAME')"/>					
					</xsl:apply-templates>	
					</xsl:otherwise>
					</xsl:choose>
					<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true' and drawer_lei[.!='']">
						<xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_LEI_CODE')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of select="drawer_lei"/>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>
					<xsl:if test="drawer_reference[.!='']">
						<xsl:variable name="drawer_ref"><xsl:value-of select="drawer_reference"/></xsl:variable>
						<xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_PARTIESDETAILS_REFERENCE')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:choose>
								    <xsl:when test="security:isBank($rundata)">
      									<xsl:value-of select="utils:decryptApplicantReference($drawer_ref)"/>
    	 							</xsl:when>
    	 							<xsl:when test="count(//*/avail_main_banks/bank/entity/customer_reference[reference=$drawer_ref]) &gt;= 1">
								      	<xsl:value-of select="//*/avail_main_banks/bank/entity/customer_reference[reference=$drawer_ref]/description"/>
								    </xsl:when>
							        <xsl:otherwise>
								     	<xsl:value-of select="//*/avail_main_banks/bank/customer_reference[reference=$drawer_ref]/description"/>
								    </xsl:otherwise>
									
								</xsl:choose>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>
				</xsl:with-param>
			</xsl:call-template>
			</fo:block>
			<!--Drawee Details-->
			<fo:block id="draweedetails" keep-together="always">
			<xsl:call-template name="table_template">
				<xsl:with-param name="text">
					<xsl:call-template name="subtitle">
						<xsl:with-param name="text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_HEADER_DRAWEE_DETAILS')"/>
						</xsl:with-param>
					</xsl:call-template>
					<!--  Address -->
				<xsl:choose>
				<xsl:when test="$snaEnabled = 'false' or drawee_address_present = 'N'">
				<xsl:if test="drawee_name[.!=''] or drawee_address_line_1[.!=''] or drawee_address_line_2[.!=''] or drawee_address_line_4[.!=''] or drawee_dom[.!='']">
					<!--Drawee Details when SNA is OFF-->
					<xsl:if test="drawee_name[.!='']">
					<xsl:call-template name="table_cell_comparison">
						<xsl:with-param name="left_text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_PARTIESDETAILS_NAME')"/>
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:value-of select="drawee_name"/>
						</xsl:with-param>
						<xsl:with-param name="master_value">
							<xsl:value-of select="org_previous_file/ec_tnx_record/drawee_name"/>
						</xsl:with-param>
					</xsl:call-template>
					</xsl:if>
					<xsl:if test="drawee_address_line_1[.!='']">
					<xsl:call-template name="table_cell_comparison">
						<xsl:with-param name="left_text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_PARTIESDETAILS_ADDRESS')"/>
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:value-of select="drawee_address_line_1"/>
						</xsl:with-param>
						<xsl:with-param name="master_value">
							<xsl:value-of select="org_previous_file/ec_tnx_record/drawee_address_line_1"/>
						</xsl:with-param>
					</xsl:call-template>
					</xsl:if>
					<xsl:if test="drawee_address_line_2[.!='']">
						<xsl:call-template name="table_cell_comparison">
							<xsl:with-param name="left_text">
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of select="drawee_address_line_2"/>
							</xsl:with-param>
							<xsl:with-param name="master_value">
								<xsl:value-of select="org_previous_file/ec_tnx_record/drawee_address_line_2"/>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>
					<xsl:if test="drawee_dom[.!='']">
						<xsl:call-template name="table_cell_comparison">
							<xsl:with-param name="left_text">
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of select="drawee_dom"/>
							</xsl:with-param>
							<xsl:with-param name="master_value">
								<xsl:value-of select="org_previous_file/ec_tnx_record/drawee_dom"/>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>
					<xsl:if test="drawee_address_line_4[.!='']">
						<xsl:call-template name="table_cell_comparison">
							<xsl:with-param name="left_text">
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of select="drawee_address_line_4"/>
							</xsl:with-param>
							<xsl:with-param name="master_value">
								<xsl:value-of select="org_previous_file/ec_tnx_record/drawee_address_line_4"/>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>
					<xsl:if test="drawee_country[.!='']">
						<xsl:call-template name="table_cell_comparison">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_PARTIESDETAILS_CONTRY')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of select="localization:getCodeData($language,'*','*','C006',drawee_country)"/>
							</xsl:with-param>
							<xsl:with-param name="master_value">
								<xsl:value-of select="localization:getCodeData($language,'*','*','C006',org_previous_file/ec_tnx_record/drawee_country)"/>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>
				</xsl:if>
				</xsl:when>
				<xsl:otherwise>
					<xsl:apply-templates select="drawee_address">
						<xsl:with-param name="theNodeName" select="drawee_address"/>
						<xsl:with-param name="theNodeDescription" select="localization:getGTPString($language, 'XSL_PARTIESDETAILS_NAME')"/>					
					</xsl:apply-templates>		
				</xsl:otherwise>
				</xsl:choose>
					<xsl:if test="defaultresource:getResource('ENABLE_LEI') = 'true' and drawee_lei[.!='']">
						<xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_LEI_CODE')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of select="drawee_lei"/>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>
					<xsl:if test="drawee_reference[.!='']">
						<xsl:call-template name="table_cell_comparison">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_PARTIESDETAILS_REFERENCE')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of select="drawee_reference"/>
							</xsl:with-param>
							<xsl:with-param name="master_value">
								<xsl:value-of select="org_previous_file/ec_tnx_record/drawee_reference"/>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>
				</xsl:with-param>
			</xsl:call-template>
			</fo:block>
			<!--Amount  Details-->
			<fo:block id="paymentandamountdetails" keep-together="always">
			<xsl:call-template name="table_template">
				<xsl:with-param name="text">
					<xsl:call-template name="title">
						<xsl:with-param name="text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_HEADER_PAYMENT_AND_AMOUNT_DETAILS')"/>
						</xsl:with-param>
					</xsl:call-template>
      					<xsl:call-template name="table_cell_comparison">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_AMOUNTDETAILS_COLL_AMT_LABEL')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
							<xsl:value-of select="concat(ec_cur_code , ' ' , ec_amt)"/>
						</xsl:with-param>
						<xsl:with-param name="master_value">
							<xsl:value-of select="concat(ec_cur_code , ' ' , org_previous_file/ec_tnx_record/ec_amt)"/>
						</xsl:with-param>
						</xsl:call-template>
					<!-- MPS-41651- Available Amount -->
					<xsl:if test="not(tnx_id) or ec_outstanding_amt[.!='']">
						<xsl:call-template name="table_cell_comparison">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_AMOUNTDETAILS_OS_AMT_LABEL')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of select="concat(ec_cur_code , ' ' , ec_outstanding_amt)"/>
							</xsl:with-param>
							<xsl:with-param name="master_value">
								<xsl:value-of select="concat(ec_cur_code , ' ' , org_previous_file/ec_tnx_record/ec_outstanding_amt)"/>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>
					<!-- MPS-55947(In case of of collections liability amount won't be updated as per banks perspective) -->
					<!-- <xsl:if test="not(tnx_id) or ec_liab_amt[.!='']">
						<xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_AMOUNTDETAILS_LIABILITY_AMT_LABEL')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of select="concat(ec_cur_code , ' ' , ec_liab_amt)"/>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if> -->
				   <xsl:call-template name="multipayment-display"></xsl:call-template>
				</xsl:with-param>
			</xsl:call-template>
			</fo:block>
			
			<xsl:if test="ec_type_code !=''">
			<xsl:if test="((security:isBank($rundata) and  securitycheck:hasPermission($rundata,'tradeadmin_ls_access')) or (security:isCustomer($rundata) and securitycheck:hasPermission($rundata,'ls_access') = 'true')) and defaultresource:getResource('SHOW_LICENSE_SECTION_FOR_TRADE_PRODUCTS') = 'true'">
			<!-- linked licenses -->
			<fo:block id="linkedlicensedetails"/>
			<xsl:call-template name="table_template">
				<xsl:with-param name="text">
					<xsl:call-template name="title">
						<xsl:with-param name="text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_HEADER_LINKED_LICENSES')"/>
						</xsl:with-param>
					</xsl:call-template>
				</xsl:with-param>
			</xsl:call-template>
			<xsl:choose>
				<xsl:when test="linked_licenses/license">
					<fo:block keep-together="always">
					<fo:table width="{$pdfTableWidth}" font-family="{$pdfFontData}">
						<fo:table-column column-width="{$pdfTableWidth}"/>	
						<fo:table-column column-width="0"/> <!--  dummy column -->	
						<fo:table-body>
							<fo:table-row>
							<fo:table-cell>
							<fo:block space-before.optimum="10.0pt" white-space-collapse="true">
						      	<fo:table width="{$pdfNestedTableWidth}" font-family="{$pdfFontData}" table-layout="fixed">
			  				       	<fo:table-column column-width="20.0pt"/>
			  				       	<fo:table-column column-width="proportional-column-width(2)"/>
						        	<fo:table-column column-width="proportional-column-width(2)"/>
						        	<fo:table-column column-width="proportional-column-width(2)"/>
						        	<fo:table-column column-width="proportional-column-width(2)"/>
						        	<fo:table-column column-width="proportional-column-width(1)"/>
						        	<fo:table-header font-family="{$pdfFont}" color="{$fontColorTitles}" font-weight="bold">
										<fo:table-row text-align="center">
										<fo:table-cell><fo:block>&nbsp;</fo:block></fo:table-cell> 	
						        		<fo:table-cell><fo:block background-color="{$backgroundSubtitles3}" border-right-color="{$background}" border-right-style="solid" border-right-width=".25pt"><xsl:value-of select="localization:getGTPString($language, 'REFERENCEID')"/></fo:block></fo:table-cell>
						        		<fo:table-cell><fo:block background-color="{$backgroundSubtitles3}" border-right-color="{$background}" border-right-style="solid" border-right-width=".25pt"><xsl:value-of select="localization:getGTPString($language, 'BO_REF')"/></fo:block></fo:table-cell>
						        		<fo:table-cell><fo:block background-color="{$backgroundSubtitles3}" border-left-color="{$background}" border-left-style="solid" border-left-width=".25pt"><xsl:value-of select="localization:getGTPString($language, 'LICENSE_NUMBER')"/></fo:block></fo:table-cell>
						        		<fo:table-cell><fo:block background-color="{$backgroundSubtitles3}" border-left-color="{$background}" border-left-style="solid" border-left-width=".25pt"><xsl:value-of select="localization:getGTPString($language, 'LS_ALLOCATED_AMT')"/></fo:block></fo:table-cell>
						        		</fo:table-row>
						        	</fo:table-header>
						        	<fo:table-body>
							        		<xsl:for-each select="linked_licenses/license">
							        		<fo:table-row>
												<fo:table-cell><fo:block>&nbsp;</fo:block></fo:table-cell> 
												<fo:table-cell border-color="{$backgroundSubtitles3}" border-style="solid" border-width=".25pt">
													<fo:block text-align="left" padding-top="1.0pt" padding-bottom=".5pt">
														<xsl:call-template name="zero_width_space_1">
														    <xsl:with-param name="data" select="ls_ref_id"/>
														</xsl:call-template>
													</fo:block>
												</fo:table-cell>
												<fo:table-cell border-color="{$backgroundSubtitles3}" border-style="solid" border-width=".25pt">
													<fo:block text-align="left" padding-top="1.0pt" padding-bottom=".5pt">
														<xsl:call-template name="zero_width_space_1">
														    <xsl:with-param name="data" select="bo_ref_id"/>
														</xsl:call-template>
													</fo:block>
												</fo:table-cell>
												<fo:table-cell border-color="{$backgroundSubtitles3}" border-style="solid" border-width=".25pt">
													<fo:block text-align="left" padding-top="1.0pt" padding-bottom=".5pt">
														<xsl:call-template name="zero_width_space_1">
														    <xsl:with-param name="data" select="ls_number"/>
														</xsl:call-template>
													</fo:block>
												</fo:table-cell>
												<fo:table-cell border-color="{$backgroundSubtitles3}" border-style="solid" border-width=".25pt">
													<fo:block text-align="left" padding-top="1.0pt" padding-bottom=".5pt">
														<xsl:value-of select="ls_allocated_amt"/>
													</fo:block>
												</fo:table-cell>
											</fo:table-row>
								         </xsl:for-each>
						        	</fo:table-body>
								</fo:table>
							</fo:block>
							</fo:table-cell>
							</fo:table-row>
						</fo:table-body>
					</fo:table>
				</fo:block>
			  </xsl:when>
			  <xsl:otherwise>
				  <xsl:call-template name="table_template">
					<xsl:with-param name="text">
						<xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_NO_LINKED_LS_ITEMS')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
							</xsl:with-param>
						</xsl:call-template>
					</xsl:with-param>
				</xsl:call-template>
			  </xsl:otherwise>
		  </xsl:choose>
		  </xsl:if>
		  </xsl:if>
		  
			<!--Bank Details-->
			<fo:block id="bankdetails" keep-together="always">
			<xsl:call-template name="table_template">
				<xsl:with-param name="text">
					<xsl:call-template name="title">
						<xsl:with-param name="text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_HEADER_BANK_DETAILS')"/>
						</xsl:with-param>
					</xsl:call-template>
					<xsl:if test="(security:isCustomer($rundata) and not($swift2019Enabled))">
					<xsl:apply-templates select="remitting_bank">
						<xsl:with-param name="theNodeName" select="'remitting_bank'"/>
						<xsl:with-param name="theNodeDescription" select="localization:getGTPString($language, 'XSL_BANKDETAILS_TAB_REMITTING_BANK')"/>
					</xsl:apply-templates>
					<xsl:variable name="drawer_ref"><xsl:value-of select="drawer_reference"/></xsl:variable>
					<xsl:variable name="rem_bank"><xsl:value-of select="//ec_tnx_record/remitting_bank/abbv_name"/></xsl:variable>
						<xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_PARTIESDETAILS_CUST_REFERENCE')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
							    <xsl:choose>
							    <xsl:when test="defaultresource:getResource('ISSUER_REFERENCE_NAME') = 'true'">
							    <xsl:choose>
							    <xsl:when test="count(//*/avail_main_banks/bank/entity/customer_reference[reference=$drawer_ref]) >= 1">
									<xsl:value-of select="utils:decryptApplicantReference(//*/avail_main_banks/bank[abbv_name = $rem_bank]/entity/customer_reference[reference=$drawer_ref]/reference)"/>
								</xsl:when>
								<xsl:when test="count(//*/avail_main_banks/bank/entity/customer_reference[reference=$drawer_ref]) = 0">
										<xsl:value-of select="utils:decryptApplicantReference(//*/avail_main_banks/bank[abbv_name = $rem_bank]/customer_reference[reference=$drawer_ref]/reference)"/>
								</xsl:when>
							    </xsl:choose>
							    </xsl:when>
							    <xsl:otherwise>
							    <xsl:choose>
							    <xsl:when test="count(//*/avail_main_banks/bank/entity/customer_reference[reference=$drawer_ref]) >= 1">
									<xsl:value-of select="//*/avail_main_banks/bank[abbv_name = $rem_bank]/entity/customer_reference[reference=$drawer_ref]/description"/>
								</xsl:when>
								<xsl:when test="count(//*/avail_main_banks/bank/entity/customer_reference[reference=$drawer_ref]) = 0">
										<xsl:value-of select="//*/avail_main_banks/bank[abbv_name = $rem_bank]/customer_reference[reference=$drawer_ref]/description"/>
								</xsl:when>
							    </xsl:choose>
							    
							    </xsl:otherwise>
								
							    </xsl:choose>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>
					<xsl:if test="(security:isCustomer($rundata) and ($swift2019Enabled))">
					<xsl:apply-templates select="remitting_bank">
						<xsl:with-param name="theNodeName" select="'remitting_bank'"/>
						<xsl:with-param name="theNodeDescription" select="localization:getGTPString($language, 'XSL_BANKDETAILS_TAB_REMITTING_BANK')"/>
					</xsl:apply-templates>
					<xsl:variable name="drawer_ref"><xsl:value-of select="drawer_reference"/></xsl:variable>
					<xsl:variable name="rem_bank"><xsl:value-of select="//ec_tnx_record/remitting_bank/abbv_name"/></xsl:variable>
						<xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_PARTIESDETAILS_CUST_REFERENCE')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
									<xsl:choose>
									<xsl:when test="defaultresource:getResource('ISSUER_REFERENCE_NAME') = 'true'">
					           		<xsl:value-of select="utils:decryptApplicantReference(drawer_reference)"/>
						  	   		</xsl:when>
						  	    	<xsl:otherwise>
					            	<xsl:value-of select="drawer_description"/>
						  	   		</xsl:otherwise></xsl:choose>
								  </xsl:with-param>
						</xsl:call-template>
					</xsl:if>
					<xsl:if test="presenting_bank/name[.!='']">
						<xsl:call-template name="subtitle">
						<xsl:with-param name="text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_BANKDETAILS_TAB_PRESENTING_BANK')"/>
						</xsl:with-param>
						</xsl:call-template>
						<xsl:apply-templates select="presenting_bank">
							<xsl:with-param name="theNodeName" select="'presenting_bank'"/>
							<xsl:with-param name="addressPresent" select="presenting_bank_address_present"/>
							<xsl:with-param name="theNodeDescription" select="localization:getGTPString($language, 'XSL_BANKDETAILS_TAB_PRESENTING_BANK')"/>
						</xsl:apply-templates>
						  <xsl:if test="presenting_bank/contact_name[.!='']"> 
								<xsl:call-template name="table_cell">
									<xsl:with-param name="left_text">
										<xsl:value-of
											select="localization:getGTPString($language, 'XSL_DETAILS_CONTACT_PERSON_DETAILS')" />
									</xsl:with-param>
									<xsl:with-param name="right_text">
										<xsl:value-of select="presenting_bank/contact_name" />
									</xsl:with-param>
								</xsl:call-template>
							</xsl:if>
							<xsl:if test="presenting_bank/phone[.!='']">
								<xsl:call-template name="table_cell">
									<xsl:with-param name="left_text">
										<xsl:value-of
											select="localization:getGTPString($language, 'XSL_DETAILS_PO_CONTACT_PHONE_NUMBER')" />
									</xsl:with-param>
									<xsl:with-param name="right_text">
										<xsl:value-of select="presenting_bank/phone" />
									</xsl:with-param>
								</xsl:call-template>
							</xsl:if>
					</xsl:if>
					<xsl:if test="collecting_bank/name[.!='']">
						<xsl:call-template name="subtitle">
						<xsl:with-param name="text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_BANKDETAILS_TAB_COLLECTING_BANK')"/>
						</xsl:with-param>
						</xsl:call-template>
						<xsl:apply-templates select="collecting_bank">
							<xsl:with-param name="theNodeName" select="'collecting_bank'"/>
							<xsl:with-param name="addressPresent" select="collecting_bank_address_present"/>
							<xsl:with-param name="theNodeDescription" select="localization:getGTPString($language, 'XSL_BANKDETAILS_TAB_COLLECTING_BANK')"/>
						</xsl:apply-templates>
					</xsl:if>
				</xsl:with-param>
			</xsl:call-template>
			</fo:block>
		  
		  <!-- Desc of Goods Narrative -->
			<fo:block id="goodsdescription" keep-together.within-column="always" wrap-option="wrap">
			<xsl:if test="narrative_description_goods[.!='']">
			<xsl:call-template name="table_template">
				<xsl:with-param name="text">	
     				<xsl:call-template name="title">
						<xsl:with-param name="text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_HEADER_DESCRIPTION_GOODS')"/>
						</xsl:with-param>
					</xsl:call-template>
					<xsl:if test="not(security:isBank($rundata))">
						<xsl:apply-templates select="narrative_description_goods">
							<xsl:with-param name="theNodeName"
								select="'narrative_description_goods'" />
							<xsl:with-param name="theNodeDescription"
								select="localization:getGTPString($language, 'XSL_LABEL_DESCRIPTION_GOODS')" />
						</xsl:apply-templates>
					</xsl:if>
					</xsl:with-param>
			</xsl:call-template>
			<xsl:if test="security:isBank($rundata)">
				<fo:table width="{$pdfTableWidth}" font-size="{$pdfFontSize}"
						  font-family="{$pdfFontData}" table-layout="fixed">
					<fo:table-column column-width="{$pdfTableWidth}" />
					<fo:table-body>
						<xsl:call-template name="subtitle2">
							<xsl:with-param name="text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_DESCRIPTION_OF_GOODS')" />
							</xsl:with-param>
						</xsl:call-template>					
						<xsl:call-template name="narrative_comparison">
							<xsl:with-param name="tnx_value">
								<xsl:value-of select="narrative_description_goods"/>
							</xsl:with-param>
							<xsl:with-param name="master_value">
							     <xsl:value-of select="org_previous_file/ec_tnx_record/narrative_description_goods"/>
							</xsl:with-param>
						</xsl:call-template>												
					</fo:table-body>
				</fo:table>
			</xsl:if>
			</xsl:if>
			</fo:block>
			<!--Shipment Details-->
			<fo:block id="shipmentdetails" keep-together="always">
			<xsl:if test="bol_number[.!=''] or shipping_by[.!=''] or ship_from[.!=''] or ship_to[.!=''] or inco_term[.!=''] or inco_place[.!='']">
				<xsl:call-template name="table_template">
					<xsl:with-param name="text">
						<xsl:call-template name="title">
							<xsl:with-param name="text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_HEADER_SHIPMENT_DETAILS')"/>
							</xsl:with-param>
						</xsl:call-template>
						<xsl:if test="bol_number[.!='']">
							<xsl:call-template name="table_cell_comparison">
								<xsl:with-param name="left_text">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_SHIPMENTDETAILS_BOL_NUMBER')"/>
								</xsl:with-param>
								<xsl:with-param name="right_text">
									<xsl:value-of select="bol_number"/>
								</xsl:with-param>
								<xsl:with-param name="master_value">
									<xsl:value-of select="org_previous_file/ec_tnx_record/bol_number"/>
								</xsl:with-param>
							</xsl:call-template>
						</xsl:if>
						<xsl:if test="shipping_by[.!='']">
							<xsl:call-template name="table_cell_comparison">
								<xsl:with-param name="left_text">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_SHIPMENTDETAILS_SHIPPING_BY')"/>
								</xsl:with-param>
								<xsl:with-param name="right_text">
									<xsl:value-of select="shipping_by"/>
								</xsl:with-param>
								<xsl:with-param name="master_value">
									<xsl:value-of select="org_previous_file/ec_tnx_record/shipping_by"/>
								</xsl:with-param>
							</xsl:call-template>
						</xsl:if>
						<xsl:if test="ship_from[.!='']">
							<xsl:call-template name="table_cell_comparison">
								<xsl:with-param name="left_text">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_SHIPMENTDETAILS_SHIP_FROM')"/>
								</xsl:with-param>
								<xsl:with-param name="right_text">
									<xsl:value-of select="ship_from"/>
								</xsl:with-param>
								<xsl:with-param name="master_value">
									<xsl:value-of select="org_previous_file/ec_tnx_record/ship_from"/>
								</xsl:with-param>
							</xsl:call-template>
						</xsl:if>
						<xsl:if test="ship_to[.!='']">
							<xsl:call-template name="table_cell_comparison">
								<xsl:with-param name="left_text">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_SHIPMENTDETAILS_SHIP_TO')"/>
								</xsl:with-param>
								<xsl:with-param name="right_text">
									<xsl:value-of select="ship_to"/>
								</xsl:with-param>
								<xsl:with-param name="master_value">
									<xsl:value-of select="org_previous_file/ec_tnx_record/ship_to"/>
								</xsl:with-param>
							</xsl:call-template>
						</xsl:if>
					</xsl:with-param>
				</xsl:call-template>
				<xsl:if test="inco_term_year[.!='']">
					<xsl:call-template name="table_template">
						<xsl:with-param name="text">
							<xsl:call-template name="table_cell_comparison">
								<xsl:with-param name="left_text">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_INCO_TERM_YEAR')"/>
								</xsl:with-param>
								<xsl:with-param name="right_text">
								  <xsl:value-of select="inco_term_year"/>
								</xsl:with-param>
								<xsl:with-param name="master_value">
									<xsl:value-of select="org_previous_file/ec_tnx_record/inco_term_year"/>
								</xsl:with-param>
							</xsl:call-template>
						</xsl:with-param>
					</xsl:call-template>
				</xsl:if>
				<xsl:if test="inco_term[.!='']">
					<xsl:call-template name="table_template">
						<xsl:with-param name="text">
							<xsl:call-template name="table_cell_comparison">
								<xsl:with-param name="left_text">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_SHIPMENTDETAILS_INCO_TERM')"/>
								</xsl:with-param>
								<xsl:with-param name="right_text">
								   <xsl:value-of select="localization:getCodeData($language,'*','*','N212',inco_term)"/>
								</xsl:with-param>
								<xsl:with-param name="master_value">
								     <xsl:value-of select="localization:getCodeData($language,'*','*','N212',org_previous_file/ec_tnx_record/inco_term)"/>
								</xsl:with-param>
							</xsl:call-template>
						</xsl:with-param>
					</xsl:call-template>
				</xsl:if>
				<xsl:if test="inco_place[.!='']">
					<xsl:call-template name="table_template">
						<xsl:with-param name="text">
							<xsl:call-template name="table_cell_comparison">
								<xsl:with-param name="left_text">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_SHIPMENTDETAILS_INCO_PLACE')"/>
								</xsl:with-param>
								<xsl:with-param name="right_text">
									<xsl:value-of select="inco_place"/>
								</xsl:with-param>
								<xsl:with-param name="master_value">
									<xsl:value-of select="org_previous_file/ec_tnx_record/inco_place"/>
								</xsl:with-param>
							</xsl:call-template>
						</xsl:with-param>
					</xsl:call-template>
				</xsl:if>
			</xsl:if>
			</fo:block>
			<!-- Collections instructions -->
			<!-- Acceptance and Payment Send Modes -->
			<fo:block id="collectionsinstructions" keep-together="always">
			<xsl:call-template name="table_template">
				<xsl:with-param name="text">
					<xsl:call-template name="title">
						<xsl:with-param name="text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_HEADER_COLLECTION_INSTRUCTIONS')"/>
						</xsl:with-param>
					</xsl:call-template>
					<xsl:if test="paymt_adv_send_mode[.!='']">
						<xsl:call-template name="table_cell_comparison">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_PAYMT_ADV_SEND_MODE_LABEL')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:choose>
									<xsl:when test="paymt_adv_send_mode[.='01']">
										<xsl:value-of select="localization:getGTPString($language, 'XSL_INSTRUCTIONS_ADV_SEND_MODE_SWIFT')"/>
									</xsl:when>
									<xsl:when test="paymt_adv_send_mode[.='02']">
										<xsl:value-of select="localization:getGTPString($language, 'XSL_INSTRUCTIONS_ADV_SEND_MODE_TELEX')"/>
									</xsl:when>
									<xsl:when test="paymt_adv_send_mode[.='03']">
										<xsl:value-of select="localization:getGTPString($language, 'XSL_INSTRUCTIONS_ADV_SEND_MODE_COURIER')"/>
									</xsl:when>
									<xsl:when test="paymt_adv_send_mode[.='04']">
										<xsl:value-of select="localization:getGTPString($language, 'XSL_INSTRUCTIONS_ADV_SEND_MODE_REGISTERED_POST')"/>
									</xsl:when>
								</xsl:choose>
							</xsl:with-param>
							<xsl:with-param name="master_value">
								<xsl:choose>
									<xsl:when test="org_previous_file/ec_tnx_record/paymt_adv_send_mode[.='01']">
										<xsl:value-of select="localization:getGTPString($language, 'XSL_INSTRUCTIONS_ADV_SEND_MODE_SWIFT')"/>
									</xsl:when>
									<xsl:when test="org_previous_file/ec_tnx_record/paymt_adv_send_mode[.='02']">
										<xsl:value-of select="localization:getGTPString($language, 'XSL_INSTRUCTIONS_ADV_SEND_MODE_TELEX')"/>
									</xsl:when>
									<xsl:when test="org_previous_file/ec_tnx_record/paymt_adv_send_mode[.='03']">
										<xsl:value-of select="localization:getGTPString($language, 'XSL_INSTRUCTIONS_ADV_SEND_MODE_COURIER')"/>
									</xsl:when>
									<xsl:when test="org_previous_file/ec_tnx_record/paymt_adv_send_mode[.='04']">
										<xsl:value-of select="localization:getGTPString($language, 'XSL_INSTRUCTIONS_ADV_SEND_MODE_REGISTERED_POST')"/>
									</xsl:when>
								</xsl:choose>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>
					<xsl:if test="accpt_adv_send_mode[.!='']">
						<xsl:call-template name="table_cell_comparison">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_ACCPT_ADV_SEND_MODE_LABEL')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:choose>
									<xsl:when test="accpt_adv_send_mode[.='01']">
										<xsl:value-of select="localization:getGTPString($language, 'XSL_INSTRUCTIONS_ADV_SEND_MODE_SWIFT')"/>
									</xsl:when>
									<xsl:when test="accpt_adv_send_mode[.='02']">
										<xsl:value-of select="localization:getGTPString($language, 'XSL_INSTRUCTIONS_ADV_SEND_MODE_TELEX')"/>
									</xsl:when>
									<xsl:when test="accpt_adv_send_mode[.='03']">
										<xsl:value-of select="localization:getGTPString($language, 'XSL_INSTRUCTIONS_ADV_SEND_MODE_COURIER')"/>
									</xsl:when>
									<xsl:when test="accpt_adv_send_mode[.='04']">
										<xsl:value-of select="localization:getGTPString($language, 'XSL_INSTRUCTIONS_ADV_SEND_MODE_REGISTERED_POST')"/>
									</xsl:when>
								</xsl:choose>
							</xsl:with-param>
							<xsl:with-param name="master_value">
								<xsl:choose>
									<xsl:when test="org_previous_file/ec_tnx_record/accpt_adv_send_mode[.='01']">
										<xsl:value-of select="localization:getGTPString($language, 'XSL_INSTRUCTIONS_ADV_SEND_MODE_SWIFT')"/>
									</xsl:when>
									<xsl:when test="org_previous_file/ec_tnx_record/accpt_adv_send_mode[.='02']">
										<xsl:value-of select="localization:getGTPString($language, 'XSL_INSTRUCTIONS_ADV_SEND_MODE_TELEX')"/>
									</xsl:when>
									<xsl:when test="org_previous_file/ec_tnx_record/accpt_adv_send_mode[.='03']">
										<xsl:value-of select="localization:getGTPString($language, 'XSL_INSTRUCTIONS_ADV_SEND_MODE_COURIER')"/>
									</xsl:when>
									<xsl:when test="org_previous_file/ec_tnx_record/accpt_adv_send_mode[.='04']">
										<xsl:value-of select="localization:getGTPString($language, 'XSL_INSTRUCTIONS_ADV_SEND_MODE_REGISTERED_POST')"/>
									</xsl:when>
								</xsl:choose>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>
					<xsl:if test="open_chrg_brn_by_code[.!='']">
					<xsl:call-template name="table_cell_comparison">
						<xsl:with-param name="left_text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_CHRGDETAILS_OPEN_LABEL')"/>
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:choose>
								<xsl:when test="open_chrg_brn_by_code[. = '04']">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_CHRGDETAILS_DRAWER')"/>
								</xsl:when>
								<xsl:when test="open_chrg_brn_by_code[. = '03']">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_CHRGDETAILS_DRAWEE')"/>
								</xsl:when>
								<xsl:otherwise/>
							</xsl:choose>
						</xsl:with-param>
						<xsl:with-param name="master_value">
							<xsl:choose>
								<xsl:when test="org_previous_file/ec_tnx_record/open_chrg_brn_by_code[. = '04']">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_CHRGDETAILS_DRAWER')"/>
								</xsl:when>
								<xsl:when test="org_previous_file/ec_tnx_record/open_chrg_brn_by_code[. = '03']">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_CHRGDETAILS_DRAWEE')"/>
								</xsl:when>
								<xsl:otherwise/>
							</xsl:choose>
						</xsl:with-param>
					</xsl:call-template>
					</xsl:if>
						<xsl:if test="corr_chrg_brn_by_code[.!='']">
					<xsl:call-template name="table_cell_comparison">
						<xsl:with-param name="left_text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_CHRGDETAILS_CORR_LABEL')"/>
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:choose>
								<xsl:when test="corr_chrg_brn_by_code[. = '04']">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_CHRGDETAILS_DRAWER')"/>
								</xsl:when>
								<xsl:when test="corr_chrg_brn_by_code[. = '03']">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_CHRGDETAILS_DRAWEE')"/>
								</xsl:when>
								<xsl:otherwise/>
							</xsl:choose>
						</xsl:with-param>
						<xsl:with-param name="master_value">
							<xsl:choose>
								<xsl:when test="org_previous_file/ec_tnx_record/corr_chrg_brn_by_code[. = '04']">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_CHRGDETAILS_DRAWER')"/>
								</xsl:when>
								<xsl:when test="org_previous_file/ec_tnx_record/corr_chrg_brn_by_code[. = '03']">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_CHRGDETAILS_DRAWEE')"/>
								</xsl:when>
								<xsl:otherwise/>
							</xsl:choose>
						</xsl:with-param>
					</xsl:call-template>
					</xsl:if>
						<xsl:call-template name="table_cell_comparison">
						<xsl:with-param name="left_text">
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:choose>
								<xsl:when test="waive_chrg_flag[. = 'Y']">
									<fo:block>
				                    	<xsl:value-of select="localization:getGTPString($language, 'XSL_CHRGDETAILS_WAIVE_YES')"/>
				                  	</fo:block>
								</xsl:when>
								<xsl:when test="waive_chrg_flag[. = 'N']">
									<fo:block>
				                    	<xsl:value-of select="localization:getGTPString($language, 'XSL_CHRGDETAILS_WAIVE_NO')"/>
				                  	</fo:block>
								</xsl:when>
								<!--<xsl:otherwise/>-->
							</xsl:choose>
							</xsl:with-param>
							<xsl:with-param name="master_value">
								<xsl:choose>
									<xsl:when test="org_previous_file/ec_tnx_record/waive_chrg_flag[. = 'Y']">
										<fo:block>
					                    	<xsl:value-of select="localization:getGTPString($language, 'XSL_CHRGDETAILS_WAIVE_YES')"/>
					                  	</fo:block>
									</xsl:when>
									<xsl:when test="org_previous_file/ec_tnx_record/waive_chrg_flag[. = 'N']">
										<fo:block>
					                    	<xsl:value-of select="localization:getGTPString($language, 'XSL_CHRGDETAILS_WAIVE_NO')"/>
					                  	</fo:block>
									</xsl:when>
								</xsl:choose>
							</xsl:with-param>
							</xsl:call-template>
							
							
							
							<!-- Protest and Other Instructions -->
							<xsl:call-template name="table_cell_comparison">
						<xsl:with-param name="left_text">
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:choose>
								<xsl:when test="protest_non_paymt[. = 'Y']">
									<fo:block>
			                   	 		<xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_PROTEST_PAYMT_YES')"/>
			                 	 	</fo:block>
								</xsl:when>
								<xsl:when test="protest_non_paymt[. = 'N']">
									<fo:block>
				                    	<xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_PROTEST_PAYMT_NO')"/>
				                  	</fo:block>
								</xsl:when>
							</xsl:choose>
							</xsl:with-param>
							<xsl:with-param name="master_value">
								<xsl:choose>
									<xsl:when test="org_previous_file/ec_tnx_record/protest_non_paymt[. = 'Y']">
										<fo:block>
				                   	 		<xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_PROTEST_PAYMT_YES')"/>
				                 	 	</fo:block>
									</xsl:when>
									<xsl:when test="org_previous_file/ec_tnx_record/protest_non_paymt[. = 'N']">
										<fo:block>
					                    	<xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_PROTEST_PAYMT_NO')"/>
					                  	</fo:block>
									</xsl:when>
								</xsl:choose>
							</xsl:with-param>
							</xsl:call-template>
							
							<xsl:call-template name="table_cell_comparison">
						<xsl:with-param name="left_text">
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:choose>
							<xsl:when test="term_code[.='02']">
								<xsl:choose>
									<xsl:when test="protest_non_accpt[. = 'Y']">
										<fo:block>
					                      <xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_PROTEST_ACCPT_YES')"/>
					                    </fo:block>
									</xsl:when>
									<xsl:when test="protest_non_accpt[. = 'N']">
										<fo:block>
					                      <xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_PROTEST_ACCPT_NO')"/>
					                    </fo:block>
									</xsl:when>
									<!--<xsl:otherwise/>-->
								</xsl:choose>
								</xsl:when>
								<xsl:otherwise>
									<xsl:if test="protest_non_accpt[. = 'Y']">
									<fo:block>
		                      <xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_PROTEST_ACCPT_FLAG')"/>
		                    </fo:block>
							</xsl:if>
								</xsl:otherwise>
								</xsl:choose>
						</xsl:with-param>
						<xsl:with-param name="master_value">
								<xsl:choose>
								<xsl:when test="org_previous_file/ec_tnx_record/term_code[.='02']">
									<xsl:choose>
										<xsl:when test="org_previous_file/ec_tnx_record/protest_non_accpt[. = 'Y']">
											<fo:block>
						                      <xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_PROTEST_ACCPT_YES')"/>
						                    </fo:block>
										</xsl:when>
										<xsl:when test="org_previous_file/ec_tnx_record/protest_non_accpt[. = 'N']">
											<fo:block>
						                      <xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_PROTEST_ACCPT_NO')"/>
						                    </fo:block>
										</xsl:when>
										<!--<xsl:otherwise/>-->
									</xsl:choose>
									</xsl:when>
									<xsl:otherwise>
										<xsl:if test="org_previous_file/ec_tnx_record/protest_non_accpt[. = 'Y']">
										<fo:block>
			                      <xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_PROTEST_ACCPT_FLAG')"/>
			                    </fo:block>
								</xsl:if>
									</xsl:otherwise>
									</xsl:choose>
							</xsl:with-param>
					</xsl:call-template>
				</xsl:with-param>
			</xsl:call-template>
			
			<!--	</fo:list-block>-->

			<xsl:call-template name="table_template">
				<xsl:with-param name="text">
							<xsl:if test="protest_adv_send_mode[.!='']">			
								<xsl:call-template name="table_cell_comparison">
									<xsl:with-param name="left_text">
										<xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_PROTEST_ADV_SEND_MODE_LABEL')"/>
									</xsl:with-param>
									<xsl:with-param name="right_text">
										<xsl:choose>
											<xsl:when test="protest_adv_send_mode[.='01']">
												<xsl:value-of select="localization:getGTPString($language, 'XSL_INSTRUCTIONS_ADV_SEND_MODE_SWIFT')"/>
											</xsl:when>
											<xsl:when test="protest_adv_send_mode[.='02']">
												<xsl:value-of select="localization:getGTPString($language, 'XSL_INSTRUCTIONS_ADV_SEND_MODE_TELEX')"/>
											</xsl:when>
											<xsl:when test="protest_adv_send_mode[.='03']">
												<xsl:value-of select="localization:getGTPString($language, 'XSL_INSTRUCTIONS_ADV_SEND_MODE_COURIER')"/>
											</xsl:when>
											<xsl:when test="protest_adv_send_mode[.='04']">
												<xsl:value-of select="localization:getGTPString($language,  'XSL_INSTRUCTIONS_ADV_SEND_MODE_REGISTERED_POST')"/>
											</xsl:when>
										</xsl:choose>
									</xsl:with-param>
									<xsl:with-param name="master_value">
										<xsl:choose>
											<xsl:when test="org_previous_file/ec_tnx_record/protest_adv_send_mode[.='01']">
												<xsl:value-of select="localization:getGTPString($language, 'XSL_INSTRUCTIONS_ADV_SEND_MODE_SWIFT')"/>
											</xsl:when>
											<xsl:when test="org_previous_file/ec_tnx_record/protest_adv_send_mode[.='02']">
												<xsl:value-of select="localization:getGTPString($language, 'XSL_INSTRUCTIONS_ADV_SEND_MODE_TELEX')"/>
											</xsl:when>
											<xsl:when test="org_previous_file/ec_tnx_record/protest_adv_send_mode[.='03']">
												<xsl:value-of select="localization:getGTPString($language, 'XSL_INSTRUCTIONS_ADV_SEND_MODE_COURIER')"/>
											</xsl:when>
											<xsl:when test="org_previous_file/ec_tnx_record/protest_adv_send_mode[.='04']">
												<xsl:value-of select="localization:getGTPString($language,  'XSL_INSTRUCTIONS_ADV_SEND_MODE_REGISTERED_POST')"/>
											</xsl:when>
										</xsl:choose>
									</xsl:with-param>
								</xsl:call-template>
							</xsl:if>	
								<xsl:call-template name="table_cell_comparison">
									<xsl:with-param name="left_text">
									</xsl:with-param>
									<xsl:with-param name="right_text">
									<xsl:choose>
									<xsl:when test="term_code[.='02']">
											<xsl:choose>
												<xsl:when test="accpt_defd_flag[. = 'Y']">
													<fo:block>
                        								<xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_ACCPT_DEFD_YES')"/>
                      								</fo:block>
												</xsl:when>
												<xsl:when test="accpt_defd_flag[. = 'N']">
													<fo:block>
						                       			 <xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_ACCPT_DEFD_NO')"/>
						                      		</fo:block>
												</xsl:when>
											</xsl:choose>
										</xsl:when>
										<xsl:otherwise>
										<xsl:if test="accpt_defd_flag[. = 'Y']">
											<fo:block>
					                        	<xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_ACCPT_DEFD_FLAG')"/>
					                      	</fo:block>
										</xsl:if>
										</xsl:otherwise>
									</xsl:choose>
									</xsl:with-param>
									<xsl:with-param name="master_value">
										<xsl:choose>
										<xsl:when test="org_previous_file/ec_tnx_record/term_code[.='02']">
												<xsl:choose>
													<xsl:when test="org_previous_file/ec_tnx_record/accpt_defd_flag[. = 'Y']">
														<fo:block>
	                        								<xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_ACCPT_DEFD_YES')"/>
	                      								</fo:block>
													</xsl:when>
													<xsl:when test="org_previous_file/ec_tnx_record/accpt_defd_flag[. = 'N']">
														<fo:block>
							                       			 <xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_ACCPT_DEFD_NO')"/>
							                      		</fo:block>
													</xsl:when>
												</xsl:choose>
											</xsl:when>
											<xsl:otherwise>
											<xsl:if test="org_previous_file/ec_tnx_record/accpt_defd_flag[. = 'Y']">
												<fo:block>
						                        	<xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_ACCPT_DEFD_FLAG')"/>
						                      	</fo:block>
											</xsl:if>
											</xsl:otherwise>
										</xsl:choose>
									</xsl:with-param>
									</xsl:call-template>
								   <xsl:call-template name="table_cell_comparison">
									<xsl:with-param name="left_text">
									</xsl:with-param>
									<xsl:with-param name="right_text">
									<xsl:choose>
									<xsl:when test="store_goods_flag[. = 'Y']">
											<fo:block>
											          <xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_STORE_GOODS_YES')"/>
											</fo:block>
										</xsl:when>
										<xsl:when test="store_goods_flag[. = 'N']">
										<fo:block>
													          <xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_STORE_GOODS_NO')"/>
													</fo:block>
											</xsl:when>
										</xsl:choose>
									</xsl:with-param>
									<xsl:with-param name="master_value">
										<xsl:choose>
											<xsl:when test="org_previous_file/ec_tnx_record/store_goods_flag[. = 'Y']">
												<fo:block>
												          <xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_STORE_GOODS_YES')"/>
												</fo:block>
											</xsl:when>
											<xsl:when test="org_previous_file/ec_tnx_record/store_goods_flag[. = 'N']">
												<fo:block>
												          <xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_STORE_GOODS_NO')"/>
												</fo:block>
										</xsl:when>
									</xsl:choose>
									</xsl:with-param>
								</xsl:call-template>
								
				</xsl:with-param>
			</xsl:call-template>		
			<xsl:if test="needs_refer_to[.!='']">
				<xsl:call-template name="table_template">
					<xsl:with-param name="text">
						<xsl:call-template name="table_cell_comparison">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_NEEDS_REFER_TO')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of select="needs_refer_to"/>
							</xsl:with-param>
							<xsl:with-param name="master_value">
								<xsl:value-of select="org_previous_file/ec_tnx_record/needs_refer_to"/>
							</xsl:with-param>
						</xsl:call-template>
						<xsl:call-template name="table_cell_comparison">
							<xsl:with-param name="left_text"/>
							<xsl:with-param name="right_text">
								<xsl:choose>
									<xsl:when test="needs_instr_by_code[. = 'Y']">
										<xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_NEEDS_INFORMATION_ONLY')"/>
									</xsl:when>
									<xsl:otherwise>
										<xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_NEEDS_ACCEPT_NO_RESERVE')"/>
									</xsl:otherwise>
								</xsl:choose>
							</xsl:with-param>
							<xsl:with-param name="master_value">
								<xsl:choose>
									<xsl:when test="org_previous_file/ec_tnx_record/needs_instr_by_code[. = 'Y']">
										<xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_NEEDS_INFORMATION_ONLY')"/>
									</xsl:when>
									<xsl:otherwise>
										<xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_NEEDS_ACCEPT_NO_RESERVE')"/>
									</xsl:otherwise>
								</xsl:choose>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:with-param>
				</xsl:call-template>
			</xsl:if>
			
		  <xsl:if test="narrative_additional_instructions[.!='']">
			<xsl:call-template name="table_template">
				<xsl:with-param name="text">
				<xsl:call-template name="table_cell_comparison">
				<xsl:with-param name="left_text">
                  <xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_OTHER_INSTRUCTIONS')"/>
				</xsl:with-param>
					<xsl:with-param name="right_text">
							<xsl:value-of select="narrative_additional_instructions" />
					</xsl:with-param>
					<xsl:with-param name="master_value">
						<xsl:value-of select="org_previous_file/ec_tnx_record/narrative_additional_instructions" />
				</xsl:with-param>
				</xsl:call-template>
				</xsl:with-param>
			</xsl:call-template>
           </xsl:if>
			</fo:block>		
			<!-- return comments -->
<!-- 		<xsl:call-template name="return-comments"/> -->
		
			<xsl:if test="return_comments[.!=''] and tnx_stat_code[.!='03' and .!='04']">   <!-- MPS-43899 -->
				<fo:block id="returncomments" />
				<xsl:call-template name="table_template">
					<xsl:with-param name="text">
						<xsl:call-template name="title">
							<xsl:with-param name="text">
								<xsl:value-of
									select="localization:getGTPString($language, 'XSL_HEADER_MC_COMMENTS_FOR_RETURN')" />
							</xsl:with-param>
						</xsl:call-template>

						<xsl:if test="return_comments/text[.!='']">
							<xsl:call-template name="table_cell">
								<xsl:with-param name="left_text">
									<xsl:value-of select="return_comments/text" />
								</xsl:with-param>
								<xsl:with-param name="right_text" />
							</xsl:call-template>
						</xsl:if>
					</xsl:with-param>
				</xsl:call-template>
			</xsl:if>
			<!--Documents-->
			<xsl:if test="documents/document">
			<fo:block id="documents"/>
				<xsl:call-template name="table_template">
					<xsl:with-param name="text">
						<xsl:call-template name="title">
							<xsl:with-param name="text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_HEADER_DOCUMENTS')"/>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:with-param>
				</xsl:call-template>			
				<fo:block keep-together="always">
					<fo:table width="{$pdfTableWidth}" font-family="{$pdfFontData}">
						<fo:table-column column-width="{$pdfTableWidth}"/>	
						<fo:table-column column-width="0"/> <!--  dummy column -->	
						<fo:table-body>
							<fo:table-row>
							<fo:table-cell>
							<fo:block space-before.optimum="10.0pt" white-space-collapse="true">
						      	<fo:table width="{$pdfNestedTableWidth}" font-family="{$pdfFontData}" table-layout="fixed">
			  				       	<fo:table-column column-width="15.0pt"/>
			  				       	<fo:table-column column-width="proportional-column-width(2)"/>
			  				       	<fo:table-column column-width="proportional-column-width(2)"/>
			  				       	<fo:table-column column-width="proportional-column-width(2)"/>
			  				       	<fo:table-column column-width="proportional-column-width(2)"/>
						        	<fo:table-column column-width="proportional-column-width(2)"/>
						        	<fo:table-column column-width="proportional-column-width(2)"/>
						        	<fo:table-column column-width="proportional-column-width(2)"/>
						        	<fo:table-column column-width="proportional-column-width(1)"/>
						        	<fo:table-header font-family="{$pdfFont}" color="{$fontColorTitles}" font-weight="bold">
										<fo:table-row text-align="center">
										<fo:table-cell><fo:block>&nbsp;</fo:block></fo:table-cell>
										<fo:table-cell  border-style="solid" background-color="{$backgroundSubtitles}"><fo:block   keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap"><xsl:value-of select="localization:getGTPString($language, 'XSL_DOCUMENTS_COLUMN_DOCUMENT')" /></fo:block></fo:table-cell>
						        		<fo:table-cell  border-style="solid" background-color="{$backgroundSubtitles}"><fo:block    keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap"><xsl:value-of select="localization:getGTPString($language, 'XSL_DOCUMENT_COLUMN_NO')"/></fo:block></fo:table-cell>
						        		<fo:table-cell  border-style="solid" background-color="{$backgroundSubtitles}"><fo:block    keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap"><xsl:value-of select="localization:getGTPString($language, 'XSL_DOCUMENT_COLUMN_DATE')"/></fo:block></fo:table-cell>
						        		<fo:table-cell  border-style="solid" background-color="{$backgroundSubtitles}"><fo:block   keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap"><xsl:value-of select="localization:getGTPString($language, 'XSL_DOCUMENTS_1ST_MAIL_LABEL')"/></fo:block></fo:table-cell>
						        		<fo:table-cell  border-style="solid" background-color="{$backgroundSubtitles}"><fo:block    keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap"><xsl:value-of select="localization:getGTPString($language, 'XSL_DOCUMENTS_2ND_MAIL_LABEL')"/></fo:block></fo:table-cell>
						        		<fo:table-cell  border-style="solid" background-color="{$backgroundSubtitles}"><fo:block   keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap"><xsl:value-of select="localization:getGTPString($language, 'XSL_DOCUMENT_COLUMN_TOTAL')"/></fo:block></fo:table-cell>
						        		<fo:table-cell border-style="solid" background-color="{$backgroundSubtitles}"><fo:block    keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap"><xsl:value-of select="localization:getGTPString($language, 'XSL_DOCUMENT_COLUMN_MAP_TO_ATTACHMENT')"/></fo:block></fo:table-cell>
						        		</fo:table-row>
						        	</fo:table-header>
						        	<fo:table-body>
							        		<xsl:for-each select="documents/document">
							        		<fo:table-row>
												<fo:table-cell><fo:block>&nbsp;</fo:block></fo:table-cell> 
												<fo:table-cell border-color="{$backgroundSubtitles3}" border-style="solid" border-width=".25pt" keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap">
													<fo:block text-align="center" padding-top="1.0pt" padding-bottom=".5pt">
														<xsl:choose>
															<xsl:when test="code and code[.!= ''] and code[.!= '99']">
																<xsl:value-of select="localization:getDecode($language, 'C064', code)"/>
															</xsl:when>
															<xsl:when test="name and name[.!='']">
																<xsl:value-of select="name" />
															</xsl:when>
															<xsl:otherwise />
														</xsl:choose>
													</fo:block>
												</fo:table-cell>
												<fo:table-cell border-color="{$backgroundSubtitles3}" border-style="solid" border-width=".25pt" keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap">
													<fo:block text-align="center" padding-top="1.0pt" padding-bottom=".5pt">
														<xsl:call-template name="zero_width_space_1">
														    <xsl:with-param name="data" select="doc_no"/>
														</xsl:call-template>
													</fo:block>
												</fo:table-cell>
												<fo:table-cell border-color="{$backgroundSubtitles3}" border-style="solid" border-width=".25pt" keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap">
													<fo:block text-align="center" padding-top="1.0pt" padding-bottom=".5pt">
														<xsl:call-template name="zero_width_space_1">
														    <xsl:with-param name="data" select="doc_date"/>
														</xsl:call-template>
													</fo:block>
												</fo:table-cell>
												<fo:table-cell border-color="{$backgroundSubtitles3}" border-style="solid" border-width=".25pt" keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap">
													<fo:block text-align="center" padding-top="1.0pt" padding-bottom=".5pt">
														<xsl:call-template name="zero_width_space_1">
														    <xsl:with-param name="data" select="first_mail"/>
														</xsl:call-template>
													</fo:block>
												</fo:table-cell>
												<fo:table-cell border-color="{$backgroundSubtitles3}" border-style="solid" border-width=".25pt" keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap">
													<fo:block text-align="center" padding-top="1.0pt" padding-bottom=".5pt">
														<xsl:call-template name="zero_width_space_1">
														    <xsl:with-param name="data" select="second_mail"/>
														</xsl:call-template>
													</fo:block>
												</fo:table-cell>
												<fo:table-cell border-color="{$backgroundSubtitles3}" border-style="solid" border-width=".25pt" keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap">
													<fo:block text-align="center" padding-top="1.0pt" padding-bottom=".5pt">
														<xsl:call-template name="zero_width_space_1">
														    <xsl:with-param name="data" select="total"/>
														</xsl:call-template>
													</fo:block>
												</fo:table-cell>
												<fo:table-cell border-color="{$backgroundSubtitles3}" border-style="solid" border-width=".25pt" keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap">
													<fo:block text-align="left" padding-top="1.0pt" padding-bottom=".5pt">
														<xsl:call-template name="zero_width_space_1">
														    <xsl:with-param name="data" select="mapped_attachment_name"/>
														</xsl:call-template>
													</fo:block>
												</fo:table-cell>
											</fo:table-row>
								         </xsl:for-each>
						        	</fo:table-body>
								</fo:table>
							</fo:block>
							</fo:table-cell>
							</fo:table-row>
						</fo:table-body>
					</fo:table>
				</fo:block>			

			</xsl:if>
			<xsl:element name="fo:block">
				<xsl:attribute name="font-size">1pt</xsl:attribute>
				<xsl:attribute name="id">
                    <xsl:value-of select="concat('LastPage_',../@section)"/>
                </xsl:attribute>
			</xsl:element>
		</fo:flow>
  </xsl:template>
  <xsl:template name="footer">
    <fo:static-content flow-name="xsl-region-after">
			<fo:block font-family="{$pdfFont}" font-size="8.0pt" keep-together="always">
				<!-- Page number -->
				<fo:block color="{$fontColorTitles}" font-weight="bold" text-align="start" margin-left="8px">
					<!-- <xsl:value-of select="localization:getGTPString($language, 'XSL_FO_PAGE')" />&nbsp; -->
					<fo:page-number/> /
					<!-- &nbsp;<xsl:value-of select="localization:getGTPString($language, 'XSL_FO_OF')" />&nbsp; -->
					<fo:page-number-citation>
						<xsl:attribute name="ref-id">
                                        <xsl:value-of select="concat('LastPage_',../@section)"/>
                                        </xsl:attribute>
					</fo:page-number-citation>
				</fo:block>
				<fo:block color="{$fontColorTitles}" text-align="start" margin-left="8px">
					<xsl:attribute name="end-indent">
	                                 	<xsl:value-of select="number($pdfMargin)"/>pt
	                                 </xsl:attribute>
					<xsl:value-of select="convertTools:internalDateToStringDate($systemDate,$language)"/>
				</fo:block>
			</fo:block>
		</fo:static-content>
  </xsl:template>
</xsl:stylesheet>
