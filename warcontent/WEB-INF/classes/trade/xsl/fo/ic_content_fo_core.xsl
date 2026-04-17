<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE xsl:stylesheet [
	<!ENTITY nbsp "&#160;">
]>
<!--
		Copyright (c) 2006-2012 Misys ,
		All	Rights Reserved.
	-->
<xsl:stylesheet xmlns:convertTools="xalan://com.misys.portal.common.tools.ConvertTools" 
				xmlns:defaultresource="xalan://com.misys.portal.common.resources.DefaultResourceProvider" 
				xmlns:security="xalan://com.misys.portal.security.GTPSecurity" 
				xmlns:fo="http://www.w3.org/1999/XSL/Format"
			    xmlns:localization="xalan://com.misys.portal.common.localization.Localization" 
			    xmlns:utils="xalan://com.misys.portal.common.tools.Utils"
			    xmlns:xsl="http://www.w3.org/1999/XSL/Transform" version="1.0">
	<xsl:import href="../../../core/xsl/fo/fo_common.xsl"/>
	<xsl:import href="../../../core/xsl/fo/fo_summary.xsl"/>
	<xsl:include href="../../core/xsl/common/ls_common.xsl" />
	<xsl:variable name="isdynamiclogo">
		<xsl:value-of select="defaultresource:getResource('PDF_LOGO_ISDYNAMIC')"/>
	</xsl:variable>
	<xsl:variable name="background">
		BLACK
	</xsl:variable>
	<xsl:variable name="isdynamiclogo">
		<xsl:value-of select="defaultresource:getResource('PDF_LOGO_ISDYNAMIC')"/>
	</xsl:variable>

	<xsl:template match="ic_tnx_record">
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
			<xsl:call-template name="header_presenting_bank"/>
		</fo:static-content>
  </xsl:template>
  <xsl:template name="body">
    <fo:flow flow-name="xsl-region-body" font-size="{$pdfFontSize}">
			<xsl:call-template name="disclammer_template"/>
 			<!--<xsl:if test="not(tnx_id) or (tnx_type_code[.!='01'] and tnx_type_code[.!='13']) or preallocated_flag[.='Y']">
			 	<fo:block id="evedetails_ic" />
				<xsl:call-template name="table_template">
					<xsl:with-param name="text">
						<xsl:call-template name="title">
							<xsl:with-param name="text">
								<xsl:value-of
									select="localization:getGTPString($language, 'XSL_HEADER_EVENT_DETAILS')" />
							</xsl:with-param>
						</xsl:call-template>
						<xsl:if test="company_name[.!=''] or product_code[.='IC']">
							<xsl:call-template name="table_cell">
								<xsl:with-param name="left_text">
									<xsl:value-of
										select="localization:getGTPString($language, 'XSL_TRANSACTIONDETAILS_COMPANY_NAME')" />
								</xsl:with-param>
								<xsl:with-param name="right_text">
									<xsl:value-of select="utils:getCompanyName(ref_id,product_code)" />
								</xsl:with-param>
							</xsl:call-template>
						</xsl:if> -->
						<!-- Product Code -->
					<!-- <xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_TRANSACTIONDETAILS_PRODUCT_CODE')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of
								select="localization:getDecode($language, 'N001', product_code[.])" />
							</xsl:with-param>
						</xsl:call-template>
						<xsl:if test="product_code[.='IC']">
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
						<xsl:if test="presenting_bank/name[.!='']">
							<xsl:call-template name="table_cell">
								<xsl:with-param name="left_text">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_TRANSACTIONDETAILS_PRESENTING_BANK')"/>
								</xsl:with-param>
								<xsl:with-param name="right_text">
									<xsl:value-of select="presenting_bank/name"/>
								</xsl:with-param>
							</xsl:call-template>
						</xsl:if>	
					</xsl:with-param>
				</xsl:call-template> -->
				<!-- Bank Message -->
		      	<!-- <xsl:if test="tnx_stat_code[.='04']">
					<xsl:call-template name="table_template">
						<xsl:with-param name="text">
							<xsl:call-template name="subtitle">
								<xsl:with-param name="text">
									<xsl:value-of
										select="localization:getGTPString($language, 'XSL_HEADER_BANK_MESSAGE')" />
								</xsl:with-param>
							</xsl:call-template>
							<xsl:call-template name="table_cell">
								<xsl:with-param name="left_text">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORTINGDETAILS_PROD_STAT_LABEL')"/>
								</xsl:with-param>
								<xsl:with-param name="right_text">
									<xsl:value-of select="localization:getDecode($language, 'N005', prod_stat_code[.])"/>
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
						</xsl:with-param>
					</xsl:call-template>						
				</xsl:if>
			</xsl:if> -->
            <!-- Transaction Details Section -->
			<xsl:if test="security:isBank($rundata)">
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
	                          	<xsl:value-of select="utils:getCompanyName(ref_id,product_code)"/><!-- 20170807_01 -->
	                        </xsl:with-param>
                        </xsl:call-template>                            
                        <xsl:call-template name="table_cell">
                        	<xsl:with-param name="left_text">
                            	<xsl:value-of select="localization:getGTPString($language, 'XSL_TRANSACTIONDETAILS_PRODUCT_CODE')"/>
                            </xsl:with-param>
                            <xsl:with-param name="right_text">
                            	<xsl:value-of select="localization:getDecode($language, 'N001', product_code[.])" />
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
                        <xsl:if test="lc_ref_id[.!='']">
                        	<xsl:call-template name="table_cell">
                           		<xsl:with-param name="left_text">
                                	<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_IMPORT_LC_REF_ID')"/>
                                </xsl:with-param>
                                <xsl:with-param name="right_text">
                                	<xsl:value-of select="lc_ref_id"/>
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
							<!-- Application Date -->
						 <xsl:if test="appl_date[. != '']">
							<xsl:call-template name="table_cell">
								<xsl:with-param name="left_text">
										<xsl:value-of 
											select="localization:getGTPString($language, 'XSL_GENERALDETAILS_APPLICATION_DATE')" />
								</xsl:with-param>
								<xsl:with-param name="right_text">
										<xsl:value-of select="appl_date" />
								</xsl:with-param>
							</xsl:call-template>
						</xsl:if> 
						
                        <xsl:if test="tnx_type_code[.!='']">
                        	<xsl:call-template name="table_cell">
                            	<xsl:with-param name="left_text">
                                	<xsl:value-of select="localization:getGTPString($language, 'XSL_TRANSACTIONDETAILS_TRANSACTION_TYPE')"/>
                                </xsl:with-param>
                                <xsl:with-param name="right_text">
                                	<xsl:value-of select="localization:getDecode($language, 'N002', tnx_type_code[.])"/>
                                    <xsl:if test="sub_tnx_type_code[. != ''] and (product_code[. != 'IC'] and tnx_type_code[.!='13'])">&nbsp;
                                    	<xsl:value-of select="localization:getDecode($language, 'N003', sub_tnx_type_code[.])"/>
									</xsl:if>
                                </xsl:with-param>
                            </xsl:call-template>
                        
                        </xsl:if>
                   	</xsl:with-param>
              	</xsl:call-template> 
             <!-- Reporting Details Section -->
                <fo:block id="reportdetails"/>
				<xsl:call-template name="table_template">
					<xsl:with-param name="text">
						<xsl:call-template name="title">
							<xsl:with-param name="text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_HEADER_REPORTING_DETAILS')"/>
							</xsl:with-param>
						</xsl:call-template>
						<!-- <xsl:if test="product_code[.='IC'] and tnx_type_code[.='13']">
							<xsl:call-template name="table_cell">
								<xsl:with-param name="left_text">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_REPORTINGDETAILS_NEW_TNX_STAT_LABEL')"/>
								</xsl:with-param>
								<xsl:with-param name="right_text">
									<xsl:choose>
										<xsl:when test="prod_stat_code[.='01']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_01_REJECTED')"/></xsl:when>
										<xsl:when test="prod_stat_code[.='07']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_APPROVED')"/></xsl:when>
									</xsl:choose>
                                  </xsl:with-param>
                            </xsl:call-template>  
                       	</xsl:if> -->
                       	<xsl:choose>
						    <xsl:when test="product_code[.='IC'] and tnx_type_code[.='13']">
						        <xsl:call-template name="table_cell">
						            <xsl:with-param name="left_text">
						                <xsl:value-of select="localization:getGTPString($language, 'XSL_REPORTINGDETAILS_NEW_TNX_STAT_LABEL')"/>
						            </xsl:with-param>
						            <xsl:with-param name="right_text">
						                <xsl:choose>
						                    <xsl:when test="prod_stat_code[.='01']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_01_REJECTED')"/></xsl:when>
						                    <xsl:when test="prod_stat_code[.='07']"><xsl:value-of select="localization:getGTPString($language, 'XSL_PRODSTATCODE_APPROVED')"/></xsl:when>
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
						<xsl:if test="bo_ref_id[.!=''] and tnx_type_code[.!='03'] and tnx_type_code[.!='15']">
							<xsl:call-template name="table_cell">
								<xsl:with-param name="left_text">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_BO_REF_ID')"/>
								</xsl:with-param>
								<xsl:with-param name="right_text">
									<xsl:value-of select="bo_ref_id"/>
                                   </xsl:with-param>
                            </xsl:call-template>  
                       	</xsl:if>
                       		<xsl:if test="action_req_code[.!=''] and product_code[.!='FX']">
								<xsl:call-template name="table_cell">
									<xsl:with-param name="left_text">
										<xsl:value-of
											select="localization:getGTPString($language, 'XSL_REPORTINGDETAILS_ACTION_REQUIRED')" />
									</xsl:with-param>
									<xsl:with-param name="right_text">
										<xsl:value-of
											select="localization:getDecode($language, 'N042', action_req_code)" />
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
				<!-- Charges Details Section -->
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
			
			<fo:block id="gendetails"/>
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
						<xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_CUST_REF_ID')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of select="cust_ref_id"/>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>
					<xsl:call-template name="table_cell">
						<xsl:with-param name="left_text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_CREATION_DATE')"/>
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:value-of select="appl_date"/>
						</xsl:with-param>
					</xsl:call-template>
					<!-- <xsl:if test="ic_type_code != ''">
						<xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_COLL_TYPE_LABEL')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:choose>
									<xsl:when test="ic_type_code = '01'">
										<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_COLL_TYPE_REGULAR')"/>
									</xsl:when>
									<xsl:when test="ic_type_code = '02' or ic_type_code = '03'">
										<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_COLL_TYPE_DIRECT')"/>
									</xsl:when>
								</xsl:choose>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if> -->
		      </xsl:with-param>
			</xsl:call-template>			
			 <!-- DRAWEE DETAILS : WITH SNA ENABLED AND WITHOUT SNA ENABLED -->	
			<xsl:call-template name="table_template">
				<xsl:with-param name="text">
					<xsl:call-template name="subtitle">
						<xsl:with-param name="text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_HEADER_DRAWEE_DETAILS')"/>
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
				<xsl:when test="$snaEnabled = 'false' or drawee_address_present = 'N'">
				<xsl:if test="drawee_name[.!=''] or drawee_address_line_1[.!=''] or drawee_address_line_2[.!=''] or drawee_address_line_4[.!=''] or drawee_dom[.!='']">
				<!--Drawee Details when SNA is OFF-->
					<xsl:call-template name="table_cell">
						<xsl:with-param name="left_text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_PARTIESDETAILS_NAME')"/>
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:value-of select="drawee_name"/>
						</xsl:with-param>
					</xsl:call-template>
					<xsl:if test="drawee_address_line_1[.!='']">
						<xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_PARTIESDETAILS_ADDRESS')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of select="drawee_address_line_1"/>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>
					<xsl:if test="drawee_address_line_2[.!='']">
						<xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of select="drawee_address_line_2"/>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>
					<xsl:if test="drawee_dom[.!='']">
						<xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of select="drawee_dom"/>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>
					<xsl:if test="drawee_address_line_4[.!='']">
						<xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of select="drawee_address_line_4"/>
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
						<xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_PARTIESDETAILS_REFERENCE')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of select="drawee_reference"/>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>
				</xsl:with-param>
			</xsl:call-template>
			<!-- DRAWER DETAILS WITH SNA ON AND OFF -->
			<xsl:call-template name="table_template">
				<xsl:with-param name="text">
					<xsl:call-template name="subtitle">
						<xsl:with-param name="text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_HEADER_DRAWER_DETAILS')"/>
						</xsl:with-param>
					</xsl:call-template>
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
						<xsl:if test="drawer_address_line_1[.!='']">
							<xsl:call-template name="table_cell">
								<xsl:with-param name="left_text">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_PARTIESDETAILS_ADDRESS')"/>
								</xsl:with-param>
								<xsl:with-param name="right_text">
									<xsl:value-of select="drawer_address_line_1"/>
								</xsl:with-param>
							</xsl:call-template>
						</xsl:if>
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
						<xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_PARTIESDETAILS_REFERENCE')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of select="drawer_reference"/>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>
				</xsl:with-param>
			</xsl:call-template>
			<!--Amount Details-->
			<fo:block id="paymentandamountdetails"/>
			<xsl:call-template name="table_template">
				<xsl:with-param name="text">
				    <xsl:call-template name="title">
						<xsl:with-param name="text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_HEADER_PAYMENT_AND_AMOUNT_DETAILS')"/>
						</xsl:with-param>
					</xsl:call-template>
					<!--Collection Currency and Amount-->
					<xsl:call-template name="table_cell">
						<xsl:with-param name="left_text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_AMOUNTDETAILS_COLL_AMT_LABEL')"/>
						</xsl:with-param>
						<xsl:with-param name="right_text">
							<xsl:value-of select="concat(ic_cur_code, ' ', ic_amt)" />
						</xsl:with-param>
					</xsl:call-template>
				<!-- MPS-41651- Outstanding amount -->
					<xsl:if test="not(tnx_id) or ic_outstanding_amt[.!='']">
						<xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_AMOUNTDETAILS_OS_AMT_LABEL')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of select="ic_cur_code"/> <xsl:value-of select="ic_outstanding_amt"/>
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>
					<xsl:if test="defaultresource:getResource('ENABLE_COLLECTION_MULTIPAYMENT') = 'true'">
		         		 <xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_MULITPAYMENT_LABEL')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
							  <xsl:choose>
								       <xsl:when test="multi_payment[.='N']">
								          <xsl:value-of select="localization:getGTPString($language, 'N034_NO')"/>
								       </xsl:when>
								       <xsl:when test="multi_payment[.='Y']">
								          <xsl:value-of select="localization:getGTPString($language, 'N034_YES')"/>
									   </xsl:when>
							  </xsl:choose>
						    </xsl:with-param>
						</xsl:call-template>
                    </xsl:if>
	                <xsl:call-template name="ic-payment-type"/>
					<xsl:if test="multi_payment[.='N']">
							<xsl:call-template name="table_cell">
								<xsl:with-param name="left_text">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_DRAFT_AGAINST')"/>
								</xsl:with-param>
								<xsl:with-param name="right_text">
								<xsl:choose>
								     <xsl:when test="payment_tenors/payment_tenor[1]/tenor_type[.='01']">
								         <xsl:value-of select="localization:getGTPString($language, 'XSL_PAYMENTDETAILS_TENOR_SIGHT')"></xsl:value-of>
								     </xsl:when>
			  					     <xsl:when test="payment_tenors/payment_tenor[1]/tenor_type[.='02']">
			  					        <xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_TENOR_ACEP')"></xsl:value-of>
			  					     </xsl:when>
			  					     <xsl:when test="payment_tenors/payment_tenor[1]/tenor_type[.='03'] and defaultresource:getResource('TENOR_DESCRIPTION_TEXT_AREA_ENABLED') = 'false'">
			  					         <xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_TENOR_AVAL')"></xsl:value-of>
			  					     </xsl:when>
				                </xsl:choose>
								</xsl:with-param>
						    </xsl:call-template>
						    <xsl:call-template name="table_cell">
								<xsl:with-param name="left_text">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_MULITPAYMENT_PAYMENT_REFERENCE')"/>
								</xsl:with-param>
								<xsl:with-param name="right_text">
									<xsl:value-of select="payment_tenors/payment_tenor[1]/tenor_id"></xsl:value-of>
								</xsl:with-param>
						    </xsl:call-template>
						    <xsl:call-template name="table_cell">
								<xsl:with-param name="left_text">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_MULITPAYMENT_DRAFT_TEXT')"/>
								</xsl:with-param>
								<xsl:with-param name="right_text">
									<xsl:value-of select="payment_tenors/payment_tenor[1]/draft_text"></xsl:value-of>
								</xsl:with-param>
						    </xsl:call-template>
						    <xsl:call-template name = "ic-payment-tenor"/>
						    <xsl:if test="payment_tenors/payment_tenor[1]/tenor_type[.='02'] or payment_tenors/payment_tenor[1]/tenor_type[.='03']">
							     <xsl:call-template name="table_cell">
									<xsl:with-param name="left_text">
										<xsl:value-of select="localization:getGTPString($language, 'XSL_PAYMENTDETAILS_TENOR_MATURITY')"/>
									</xsl:with-param>
									<xsl:with-param name="right_text">
										<xsl:value-of select="payment_tenors/payment_tenor[1]/maturity_date"></xsl:value-of>
									</xsl:with-param>
						    	</xsl:call-template>
				  			</xsl:if>
						   <xsl:if test="(tenor_type[.='02'] or tenor_type[.='03']) and tenor_maturity_date[.!='']">
						     <xsl:call-template name="table_cell">
								<xsl:with-param name="left_text">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_PAYMENTDETAILS_TENOR_MATURITY')"/>
								</xsl:with-param>
								<xsl:with-param name="right_text">
									<xsl:value-of select="payment_tenors/payment_tenor[1]/maturity_date"/>
								</xsl:with-param>
						     </xsl:call-template>
						   </xsl:if>
						  <xsl:if test="payment_tenors/payment_tenor[1]/tenor_base_date != ''">
								<xsl:call-template name="table_cell">
										<xsl:with-param name="left_text">
											<xsl:value-of select="localization:getGTPString($language, 'XSL_BASE_DATE')"/>
										</xsl:with-param>
										<xsl:with-param name="right_text">
										<xsl:value-of select="tenor_base_date"/>
										</xsl:with-param>
								</xsl:call-template>
						  </xsl:if>
				  </xsl:if>
				  
					<!-- MPS-55947(In case of of collections liability amount won't be updated as per banks perspective) -->
					<!-- <xsl:if test="not(tnx_id) or ic_liab_amt[.!='']">
						<xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_AMOUNTDETAILS_LIABILITY_AMT_LABEL')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<xsl:value-of select="ic_cur_code"/> <xsl:value-of select="concat(' ', ic_liab_amt)" />
							</xsl:with-param>
						</xsl:call-template>
					</xsl:if>  -->
				</xsl:with-param>
			</xsl:call-template>
		    <xsl:if test="multi_payment[.='Y']">
				<xsl:call-template name="table_template">
					<xsl:with-param name="text">
						<xsl:call-template name="subtitle">
							<xsl:with-param name="text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_MULITPAYMENT_PAYMENT_DETAILS')"/>
							</xsl:with-param>
						</xsl:call-template>
				    </xsl:with-param>
				</xsl:call-template>
			    <xsl:if test="payment_tenors/payment_tenor">
					<fo:block keep-together="always">
						<fo:table width="{$pdfTableWidth}" font-family="{$pdfFontData}">
							<fo:table-column column-width="{$pdfTableWidth}"/>
							<fo:table-column column-width="0"/> <!--  dummy column -->		
							<fo:table-body>
								<fo:table-row>
								<fo:table-cell>
								<fo:block space-before.optimum="10.0pt" white-space-collapse="true">
							      	<fo:table width="{$pdfNestedTableWidth}" font-family="{$pdfFontData}" table-layout="fixed">
				  				       	<fo:table-column column-width="5.0pt"/>
				  				       	<fo:table-column column-width="proportional-column-width(4)"/>
				  				       	<fo:table-column column-width="proportional-column-width(3.5)"/>
				  				       	<fo:table-column column-width="proportional-column-width(3)"/>
				  				       	<fo:table-column column-width="proportional-column-width(6)"/>
							        	<fo:table-column column-width="proportional-column-width(4)"/>
							        	<fo:table-column column-width="proportional-column-width(3.5)"/>
							        	<fo:table-column column-width="proportional-column-width(3.5)"/>
							        	<fo:table-column column-width="proportional-column-width(4)"/>
										<fo:table-column column-width="proportional-column-width(3.5)"/>
									    <fo:table-column column-width="proportional-column-width(2)"/>
							        	<fo:table-header font-family="{$pdfFont}" color="{$fontColorTitles}" font-weight="bold">
											<fo:table-row text-align="center">
												<fo:table-cell><fo:block>&nbsp;</fo:block></fo:table-cell>
												<fo:table-cell border-style="solid" background-color="{$backgroundSubtitles}"><fo:block keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap"><xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_MULITPAYMENT_TABLE_PAYMENT_REFERENCE')"/></fo:block></fo:table-cell>
								        		<fo:table-cell border-style="solid" background-color="{$backgroundSubtitles}"><fo:block keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap"><xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_MULITPAYMENT_TABLE_DRAFT_AGAINST')"/></fo:block></fo:table-cell>
								        		<fo:table-cell border-style="solid" background-color="{$backgroundSubtitles}"><fo:block keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap"><xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_MULITPAYMENT_TABLE_CURRENCY')"/></fo:block></fo:table-cell>
								        		<fo:table-cell border-style="solid" background-color="{$backgroundSubtitles}"><fo:block keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap"><xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_MULITPAYMENT_TABLE_DRAFT_AMOUNT')"/></fo:block></fo:table-cell>
								        		<fo:table-cell border-style="solid" background-color="{$backgroundSubtitles}"><fo:block keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap"><xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_MULITPAYMENT_TABLE_TENOR')"/></fo:block></fo:table-cell>
								        		<fo:table-cell border-style="solid" background-color="{$backgroundSubtitles}"><fo:block keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap"><xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_MULITPAYMENT_TABLE_BASE_DATE')"/></fo:block></fo:table-cell>
								        		<fo:table-cell border-style="solid" background-color="{$backgroundSubtitles}"><fo:block keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap"><xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_MULITPAYMENT_TABLE_MATURITY_DATE')"/></fo:block></fo:table-cell>
	  									        <fo:table-cell border-style="solid" background-color="{$backgroundSubtitles}"><fo:block keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap"><xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_MULITPAYMENT_TABLE_DRAFT_TEXT')"/></fo:block></fo:table-cell>
								        	    <fo:table-cell border-style="solid" background-color="{$backgroundSubtitles}"><fo:block keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap"><xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_MULITPAYMENT_TABLE_STATUS')"/></fo:block></fo:table-cell>
								        	</fo:table-row>
							        	</fo:table-header>
							        	<fo:table-body>
								        		<xsl:for-each select="payment_tenors/payment_tenor">
								        		<fo:table-row>
													<fo:table-cell><fo:block>&nbsp;</fo:block></fo:table-cell> 
													<fo:table-cell border-color="{$backgroundSubtitles3}" border-style="solid" border-width=".25pt"  keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap">
														<fo:block text-align="center" padding-top="1.0pt" padding-bottom=".5pt">
												           <xsl:call-template name="zero_width_space_1_line_break">
														            <xsl:with-param name="data" select="tenor_id"/>
														        </xsl:call-template>
														</fo:block>
													</fo:table-cell>
													<fo:table-cell border-color="{$backgroundSubtitles3}" border-style="solid" border-width=".25pt" keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap">
														<fo:block text-align="center" padding-top="1.0pt" padding-bottom=".5pt">
															    <xsl:value-of select="localization:getDecode($language,'C095', tenor_type)" />
														</fo:block>
													</fo:table-cell>
													<fo:table-cell border-color="{$backgroundSubtitles3}" border-style="solid" border-width=".25pt" keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap">
														<fo:block text-align="center" padding-top="1.0pt" padding-bottom=".5pt">
															    <xsl:call-template name="zero_width_space_1">
														            <xsl:with-param name="data" select="payment_cur_code"/>
														        </xsl:call-template>
														</fo:block>
													</fo:table-cell>
													<fo:table-cell border-color="{$backgroundSubtitles3}" border-style="solid" border-width=".25pt" keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap">
														<fo:block text-align="center" padding-top="1.0pt" padding-bottom=".5pt">
														    <xsl:call-template name="zero_width_space_1">
														        <xsl:with-param name="data" select="payment_amt"/>
														    </xsl:call-template>
														</fo:block>
													</fo:table-cell>
													<fo:table-cell border-color="{$backgroundSubtitles3}" border-style="solid" border-width=".25pt" keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap">
														<fo:block text-align="center" padding-top="1.0pt" padding-bottom=".5pt">
															<xsl:choose>
															      <xsl:when test="tenor_type[.='01']">
															           <xsl:choose>
															      			<xsl:when test="tenor_days_type_sight[.='O']">
															      			    <xsl:value-of select="tenor_type_details_sight"/>
															       			</xsl:when>
															      			<xsl:otherwise>
															                     <xsl:value-of select="localization:getDecode($language,'C068', tenor_days_type_sight)" />
															      			</xsl:otherwise>
															    		</xsl:choose>
															      </xsl:when>
															      <xsl:otherwise>
																		<xsl:choose>
																		  <xsl:when test="tenor_days_type[.='O']">
																		    <xsl:value-of select="concat(tenor_days, ' ', localization:getDecode($language, 'C067', tenor_period),  ' ',
																		     localization:getDecode($language,'C052', tenor_from_after), ' ', tenor_type_details)"/>
																		  </xsl:when>
																		  <xsl:otherwise>
																		    <xsl:value-of select="concat(tenor_days, ' ', localization:getDecode($language,'C067', tenor_period), ' ',
																		      localization:getDecode($language,'C052', tenor_from_after), ' ',
																		      localization:getDecode($language,'C053', tenor_days_type))"/>
																		  </xsl:otherwise>
																		</xsl:choose>
															      </xsl:otherwise>
                                                             </xsl:choose>
														</fo:block>
													</fo:table-cell>
													<fo:table-cell border-color="{$backgroundSubtitles3}" border-style="solid" border-width=".25pt" keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap">
														<fo:block text-align="center" padding-top="1.0pt" padding-bottom=".5pt">
															    <xsl:call-template name="zero_width_space_1">
														           <xsl:with-param name="data" select="tenor_base_date"/>
														        </xsl:call-template>
														</fo:block>
													</fo:table-cell>
													<fo:table-cell border-color="{$backgroundSubtitles3}" border-style="solid" border-width=".25pt" keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap">
														<fo:block text-align="center" padding-top="1.0pt" padding-bottom=".5pt">
															    <xsl:call-template name="zero_width_space_1">
														           <xsl:with-param name="data" select="maturity_date"/>
														        </xsl:call-template>
														</fo:block>
													</fo:table-cell>
													<fo:table-cell border-color="{$backgroundSubtitles3}" border-style="solid" border-width=".25pt" keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap">
														<fo:block text-align="center" padding-top="1.0pt" padding-bottom=".5pt">
															    <xsl:call-template name="zero_width_space_1_line_break">
														            <xsl:with-param name="data" select="draft_text"/>
														        </xsl:call-template>
														</fo:block>
													</fo:table-cell>
													<fo:table-cell border-color="{$backgroundSubtitles3}" border-style="solid" border-width=".25pt" keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap">
														<fo:block text-align="center" padding-top="1.0pt" padding-bottom=".5pt">
															    <xsl:call-template name="zero_width_space_1">
														            <xsl:with-param name="data" select="localization:getDecode($language,'C104', status)"/>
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
			</xsl:if>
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
		
			<!--Bank Details-->
			<fo:block id="bankdetails"/>
			<xsl:call-template name="table_template">
				<xsl:with-param name="text">
					<xsl:call-template name="title">
						<xsl:with-param name="text">
						<xsl:if test="remitting_bank/name[.!=''] or collecting_bank/name[.!='']">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_HEADER_BANK_DETAILS')"/>
							</xsl:if>
						</xsl:with-param>
					</xsl:call-template>
					<!-- <xsl:apply-templates select="presenting_bank">
						<xsl:with-param name="theNodeName" select="'presenting_bank'"/>
						<xsl:with-param name="theNodeDescription" select="localization:getGTPString($language, 'XSL_BANKDETAILS_TAB_PRESENTING_BANK')"/>
					</xsl:apply-templates> -->
					<xsl:if test="remitting_bank/name[.!='']">
						<xsl:call-template name="subtitle">
						<xsl:with-param name="text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_BANKDETAILS_TAB_REMITTING_BANK')"/>
						</xsl:with-param>
						</xsl:call-template>
						<xsl:apply-templates select="remitting_bank">
							<xsl:with-param name="theNodeName" select="remitting_bank"/>
							<xsl:with-param name="addressPresent" select="remitting_bank_address_present"/>
							<xsl:with-param name="theNodeDescription" select="localization:getGTPString($language,  'XSL_BANKDETAILS_TAB_REMITTING_BANK')"/>
						</xsl:apply-templates>
					</xsl:if>
					<xsl:if test="collecting_bank/name[.!='']">
						<xsl:call-template name="subtitle">
							<xsl:with-param name="text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_BANKDETAILS_TAB_COLLECTING_BANK')"/>
							</xsl:with-param>
						</xsl:call-template>
						<xsl:apply-templates select="collecting_bank">
							<xsl:with-param name="theNodeName" select="collecting_bank"/>
							<xsl:with-param name="addressPresent" select="collecting_bank_address_present"/>
							<xsl:with-param name="theNodeDescription" select="localization:getGTPString($language, 'XSL_BANKDETAILS_TAB_COLLECTING_BANK')"/>
						</xsl:apply-templates>
					</xsl:if>
				</xsl:with-param>
			</xsl:call-template>
			<!--Shipment Details-->
			<fo:block id="shipmentdetails"/>
			<xsl:if test="bol_number[.!=''] or shipping_by[.!=''] or ship_from[.!=''] or ship_to[.!=''] or inco_term[.!=''] or inco_place[.!='']">
				<xsl:call-template name="table_template">
					<xsl:with-param name="text">
						<xsl:call-template name="title">
							<xsl:with-param name="text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_HEADER_SHIPMENT_DETAILS')"/>
							</xsl:with-param>
						</xsl:call-template>
						<xsl:if test="bol_number[.!='']">
							<xsl:call-template name="table_cell">
								<xsl:with-param name="left_text">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_SHIPMENTDETAILS_BOL_NUMBER')"/>
								</xsl:with-param>
								<xsl:with-param name="right_text">
									<xsl:value-of select="bol_number"/>
								</xsl:with-param>
							</xsl:call-template>
						</xsl:if>
						<xsl:if test="shipping_by[.!='']">
							<xsl:call-template name="table_cell">
								<xsl:with-param name="left_text">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_SHIPMENTDETAILS_SHIPPING_BY')"/>
								</xsl:with-param>
								<xsl:with-param name="right_text">
									<xsl:value-of select="shipping_by"/>
								</xsl:with-param>
							</xsl:call-template>
						</xsl:if>
						<xsl:if test="ship_from[.!='']">
							<xsl:call-template name="table_cell_5">
								<xsl:with-param name="left_text">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_SHIPMENTDETAILS_SHIP_FROM')"/>
								</xsl:with-param>
								<xsl:with-param name="right_text">
									<xsl:value-of select="ship_from"/>
								</xsl:with-param>
							</xsl:call-template>
						</xsl:if>
						<xsl:if test="ship_to[.!='']">
							<xsl:call-template name="table_cell_5">
								<xsl:with-param name="left_text">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_SHIPMENTDETAILS_SHIP_TO')"/>
								</xsl:with-param>
								<xsl:with-param name="right_text">
									<xsl:value-of select="ship_to"/>
								</xsl:with-param>
							</xsl:call-template>
						</xsl:if>
						<xsl:if test="inco_term_year[.!='']">
							<xsl:call-template name="table_cell">
								<xsl:with-param name="left_text">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_INCO_TERM_YEAR')"/>
								</xsl:with-param>
								<xsl:with-param name="right_text">
									<xsl:value-of select="inco_term_year"/>
								</xsl:with-param>
							</xsl:call-template>
						</xsl:if>
						<xsl:if test="inco_term[.!='']">
							<xsl:call-template name="table_cell">
								<xsl:with-param name="left_text">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_SHIPMENTDETAILS_INCO_TERM')"/>
								</xsl:with-param>
								<xsl:with-param name="right_text">
									<xsl:value-of select="localization:getCodeData($language,'*','*','N212',inco_term)"/>
								</xsl:with-param>
							</xsl:call-template>
						</xsl:if>
						<xsl:if test="inco_place[.!='']">
							<xsl:call-template name="table_cell">
								<xsl:with-param name="left_text">
									<xsl:value-of select="localization:getGTPString($language, 'XSL_SHIPMENTDETAILS_INCO_PLACE')"/>
								</xsl:with-param>
								<xsl:with-param name="right_text">
									<xsl:value-of select="inco_place"/>
								</xsl:with-param>
							</xsl:call-template>
						</xsl:if>
					</xsl:with-param>
				</xsl:call-template>
			</xsl:if>
			
			<!-- Goods description pane to be displayed above collection instructions pane- similar to pop up-MPS-40014 -->
			<!-- Desc of Goods Narrative -->
			<fo:block id="goodsdescription"/>
			<xsl:if test="narrative_description_goods[.!='']">
			<xsl:call-template name="table_template">
				<xsl:with-param name="text">	
     				<xsl:call-template name="title">
						<xsl:with-param name="text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_HEADER_NARRATIVE_DETAILS')"/>
						</xsl:with-param>
					</xsl:call-template>
			    </xsl:with-param>
			</xsl:call-template>
			</xsl:if>		
			<xsl:if test="narrative_description_goods[.!='']">
				<xsl:call-template name="table_template2">
					<xsl:with-param name="text">
						<xsl:apply-templates select="narrative_description_goods">
							<xsl:with-param name="theNodeName"
								select="'narrative_description_goods'" />
							<xsl:with-param name="theNodeDescription"
								select="localization:getGTPString($language, 'XSL_DESCRIPTION_OF_GOODS')" />
						</xsl:apply-templates>
					</xsl:with-param>
				</xsl:call-template>
			</xsl:if>
			
			<!-- Collections instructions -->
			<fo:block id="collectioninstructions"/>
			<xsl:call-template name="table_template">
				<xsl:with-param name="text">
					<xsl:call-template name="title">
						<xsl:with-param name="text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_HEADER_COLLECTION_INSTRUCTIONS')"/>
						</xsl:with-param>
					</xsl:call-template>
					<xsl:if test="paymt_adv_send_mode[.!='']">
						<xsl:call-template name="table_cell">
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
						</xsl:call-template>
					</xsl:if>
					<xsl:if test="accpt_adv_send_mode[.!='']">
						<xsl:call-template name="table_cell">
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
						</xsl:call-template>
					</xsl:if>
					<xsl:call-template name="table_cell">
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
					</xsl:call-template>
					<xsl:call-template name="table_cell">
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
					</xsl:call-template>
					<!-- Other instructions to be displayed under collection instructions pane similar to pop up-MPS-40014 -->
					<xsl:if test="narrative_additional_instructions[.!='']">
						<xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_OTHER_INSTRUCTIONS')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
									<xsl:value-of select="narrative_additional_instructions"/>
							</xsl:with-param>
					   </xsl:call-template>
					</xsl:if>
				</xsl:with-param>
			</xsl:call-template>
			<xsl:call-template name="list_item">
				<xsl:with-param name="item">
					<xsl:choose>
						<xsl:when test="waive_chrg_flag[. = 'Y']">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_CHRGDETAILS_WAIVE_YES')"/>
						</xsl:when>
						<xsl:when test="waive_chrg_flag[. = 'N']">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_CHRGDETAILS_WAIVE_NO')"/>
						</xsl:when>
						<xsl:otherwise/>
					</xsl:choose>
				</xsl:with-param>
			</xsl:call-template>
			<!-- Protest and Other Instructions -->
			<xsl:call-template name="list_item">
				<xsl:with-param name="item">
						<xsl:choose>
							<xsl:when test="protest_non_paymt[. = 'Y']">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_PROTEST_PAYMT_YES')"/>
							</xsl:when>
							<xsl:when test="protest_non_paymt[. = 'N']">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_PROTEST_PAYMT_NO')"/>
							</xsl:when>
							<xsl:otherwise/>
						</xsl:choose>
				</xsl:with-param>
			</xsl:call-template>
			<xsl:call-template name="list_item">
				<xsl:with-param name="item">
					<xsl:choose>
						<xsl:when test="protest_non_accpt[. = 'Y']">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_PROTEST_ACCPT_YES')"/>
						</xsl:when>
						<xsl:when test="protest_non_accpt[. = 'N']">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_PROTEST_ACCPT_NO')"/>
						</xsl:when>
						<xsl:otherwise/>
					</xsl:choose>
				</xsl:with-param>
			</xsl:call-template>
			<xsl:if test="protest_adv_send_mode[.!='']">
				<xsl:call-template name="table_template">
					<xsl:with-param name="text">
						<fo:table-row keep-with-previous="always">
							<fo:table-cell number-columns-spanned="2">
								<fo:block start-indent="28.0pt">
									<fo:inline>
										<xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_PROTEST_ADV_SEND_MODE_LABEL')"/>
									</fo:inline>
									<fo:inline font-weight="bold">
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
									</fo:inline>
								</fo:block>
							</fo:table-cell>
						</fo:table-row>
					</xsl:with-param>
				</xsl:call-template>
			</xsl:if>
			<xsl:call-template name="list_item">
				<xsl:with-param name="item">
					<xsl:choose>
						<xsl:when test="accpt_defd_flag[. = 'Y']">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_ACCPT_DEFD_YES')"/>
						</xsl:when>
						<xsl:when test="accpt_defd_flag[. = 'N']">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_ACCPT_DEFD_NO')"/>
						</xsl:when>
						<xsl:otherwise/>
					</xsl:choose>
				</xsl:with-param>
			</xsl:call-template>
			<xsl:call-template name="list_item">
				<xsl:with-param name="item">
					<xsl:choose>
						<xsl:when test="store_goods_flag[. = 'Y']">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_STORE_GOODS_YES')"/>
						</xsl:when>
						<xsl:when test="store_goods_flag[. = 'N']">
							<xsl:value-of select="localization:getGTPString($language, 'XSL_COLLINST_STORE_GOODS_NO')"/>
						</xsl:when>
						<xsl:otherwise/>
					</xsl:choose>
				</xsl:with-param>
			</xsl:call-template>
			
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
			  				       	<fo:table-column column-width="5.0pt"/>
			  				       	<fo:table-column column-width="proportional-column-width(9)"/>
			  				       	<fo:table-column column-width="proportional-column-width(2)"/>
			  				       	<fo:table-column column-width="proportional-column-width(3)"/>
			  				       	<fo:table-column column-width="proportional-column-width(3)"/>
						        	<fo:table-column column-width="proportional-column-width(3)"/>
						        	<fo:table-column column-width="proportional-column-width(2)"/>
						        	<fo:table-column column-width="proportional-column-width(3)"/>
						        	<fo:table-column column-width="proportional-column-width(1)"/>
						        	<fo:table-header font-family="{$pdfFont}" color="{$fontColorTitles}" font-weight="bold">
										<fo:table-row text-align="center">
										<fo:table-cell><fo:block>&nbsp;</fo:block></fo:table-cell>
										<fo:table-cell border-style="solid" background-color="{$backgroundSubtitles}"><fo:block keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap"><xsl:value-of select="localization:getGTPString($language, 'XSL_DOCUMENTS_COLUMN_DOCUMENT')"/></fo:block></fo:table-cell>
						        		<fo:table-cell border-style="solid" background-color="{$backgroundSubtitles}"><fo:block keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap"><xsl:value-of select="localization:getGTPString($language, 'XSL_DOC_COLUMN_NO')"/></fo:block></fo:table-cell>
						        		<fo:table-cell border-style="solid" background-color="{$backgroundSubtitles}"><fo:block keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap"><xsl:value-of select="localization:getGTPString($language, 'XSL_DOC_COLUMN_DATE')"/></fo:block></fo:table-cell>
						        		<fo:table-cell border-style="solid" background-color="{$backgroundSubtitles}"><fo:block keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap"><xsl:value-of select="localization:getGTPString($language, 'XSL_DOCUMENTS_1ST_MAIL_LABEL')"/></fo:block></fo:table-cell>
						        		<fo:table-cell border-style="solid" background-color="{$backgroundSubtitles}"><fo:block keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap"><xsl:value-of select="localization:getGTPString($language, 'XSL_DOCUMENTS_2ND_MAIL_LABEL')"/></fo:block></fo:table-cell>
						        		<fo:table-cell border-style="solid" background-color="{$backgroundSubtitles}"><fo:block keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap"><xsl:value-of select="localization:getGTPString($language, 'XSL_DOCUMENT_COLUMN_TOTAL')"/></fo:block></fo:table-cell>
						        		<fo:table-cell border-style="solid" background-color="{$backgroundSubtitles}"><fo:block keep-together="auto" linefeed-treatment="preserve" white-space-collapse="false" white-space="pre"  wrap-option="wrap"><xsl:value-of select="localization:getGTPString($language, 'XSL_DOCUMENT_COLUMN_MAP_TO_ATTACHMENT')"/></fo:block></fo:table-cell>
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
  <xsl:template name="ic-payment-type">
         <xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
								<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_PAYMENT_TYPE')"/>
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<fo:block font-weight="bold">
									<xsl:choose>
										<xsl:when test="term_code[. = '01']">
											<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_TENOR_DP')"/>
										</xsl:when>
										<xsl:when test="term_code[. = '02']">
											<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_TENOR_DA')"/>
										</xsl:when>
										<xsl:when test="term_code[. = '03']">
											<xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_TENOR_OTHER')"/>
										</xsl:when>
										<xsl:when test="term_code[. = '04']">
											<xsl:value-of
												select="localization:getGTPString($language, 'XSL_GENERALDETAILS_TENOR_AVAL')" />
										</xsl:when>
									</xsl:choose>
						     	<xsl:if test="tenor_desc[.!='']"><xsl:text> / </xsl:text><xsl:value-of select="tenor_desc"/></xsl:if>
							</fo:block>
						</xsl:with-param>
					</xsl:call-template>
  </xsl:template>
  <xsl:template name="ic-payment-tenor">
         <xsl:call-template name="table_cell">
							<xsl:with-param name="left_text">
								<xsl:if test="term_code[.='01'] or (term_code[.='03'] and payment_tenors/payment_tenor[1]/tenor_type[.='01'])">
								  <xsl:if test="payment_tenors/payment_tenor[1]/tenor_days_type_sight[.!= '']">
							   		 <xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_TENOR')"/>
							   	  </xsl:if>	 
							   	</xsl:if>
							   	<xsl:if test="term_code[.!='01'] and (term_code[.!='03'] or payment_tenors/payment_tenor[1]/tenor_type[.!='01'])">
							   	    <xsl:if test="payment_tenors/payment_tenor[1]/tenor_days[.!= '']">
							   		       <xsl:value-of select="localization:getGTPString($language, 'XSL_GENERALDETAILS_MULITPAYMENT_TENOR_PERIOD')"/>
							   		</xsl:if>
							   	</xsl:if>
							</xsl:with-param>
							<xsl:with-param name="right_text">
								<fo:block font-weight="bold">
									<xsl:if test="term_code[.='01'] or (term_code[.='03'] and payment_tenors/payment_tenor[1]/tenor_type[.='01'])">
								   		<xsl:if test="payment_tenors/payment_tenor[1]/tenor_days_type_sight[.!= '']">
								   			<xsl:if test="payment_tenors/payment_tenor[1]/tenor_days_type_sight[.!= 'O']">
								   				<xsl:value-of select="localization:getDecode($language, 'C068', payment_tenors/payment_tenor[1]/tenor_days_type_sight)"/>
								   			</xsl:if>
								   			<xsl:if test="payment_tenors/payment_tenor[1]/tenor_days_type_sight[.= 'O']">		     			
								   				<xsl:value-of select="payment_tenors/payment_tenor[1]/tenor_type_details_sight"/>
								   			</xsl:if>
								   		</xsl:if>
								   	</xsl:if>
							        <xsl:if test="term_code[.!='01'] and (term_code[.!='03'] or payment_tenors/payment_tenor[1]/tenor_type[.!='01'])">
							          <xsl:if test="payment_tenors/payment_tenor[1]/tenor_days[.!= '']">
								     	<xsl:value-of select="payment_tenors/payment_tenor[1]/tenor_days"/><xsl:text> </xsl:text>
								     	<xsl:choose>
									     	<xsl:when test="payment_tenors/payment_tenor[1]/tenor_period[.='D']">
									     	          <xsl:value-of select="localization:getGTPString($language, 'XSL_TENOR_DAYS')"/><xsl:text> </xsl:text>
									     	</xsl:when>
									     	<xsl:when test="payment_tenors/payment_tenor[1]/tenor_period[.='W']">
									     	          <xsl:value-of select="localization:getGTPString($language, 'XSL_TENOR_WEEKS')"/><xsl:text> </xsl:text>
									     	</xsl:when>
									     	<xsl:when test="payment_tenors/payment_tenor[1]/tenor_period[.='M']">
									     	          <xsl:value-of select="localization:getGTPString($language, 'XSL_TENOR_MONTHS')"/><xsl:text> </xsl:text>
									     	</xsl:when>
									     	<xsl:when test="payment_tenors/payment_tenor[1]/tenor_period[.='Y']">
									     	          <xsl:value-of select="localization:getGTPString($language, 'XSL_TENOR_YEARS')"/><xsl:text> </xsl:text>
									     	</xsl:when>
								     	</xsl:choose>
								        <xsl:text> </xsl:text>
								        <xsl:value-of select="localization:getDecode($language,'C052', payment_tenors/payment_tenor[1]/tenor_from_after)"/>
    							     	<xsl:text> </xsl:text>
								     	<xsl:choose>
									     	<xsl:when test="payment_tenors/payment_tenor[1]/tenor_days_type[.='O']">
									     			<xsl:value-of select="payment_tenors/payment_tenor[1]/tenor_type_details"/>
									     	</xsl:when>
									     	<xsl:otherwise>
					     							 <xsl:value-of select="localization:getDecode($language, 'C053', payment_tenors/payment_tenor[1]/tenor_days_type)"/>
									     	</xsl:otherwise>
								     	</xsl:choose>
								      </xsl:if>	
						     	    </xsl:if>
							</fo:block>
						</xsl:with-param>
		</xsl:call-template>
  </xsl:template>
    
  
</xsl:stylesheet>
