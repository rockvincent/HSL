declare function liq.xq.em.evo.loanScheduledPaymentReleased($otr){
<ln_tnx_record xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="http://www.misys.com/mtp/interfaces/xsd/ln.xsd">
	<bo_tnx_id>{$otr/eventOwner/id}</bo_tnx_id>
	<borrower_reference>{$otr/eventOwner/getBorrower/externalId}</borrower_reference>
	<bo_deal_id>{$otr/outstanding/dealId}</bo_deal_id>
	<bo_ref_id>{$otr/outstanding/alias}</bo_ref_id>
	<bo_deal_name>{$otr/outstanding/dealName}</bo_deal_name>
	<bo_facility_id>{$otr/outstanding/facilityId}</bo_facility_id>
	<bo_facility_name>{$otr/outstanding/facilityName}</bo_facility_name>
	<ln_maturity_date>{$otr/outstanding/getMaturityDate}</ln_maturity_date>
	<pricing_option>{$otr/outstanding/pricingOption}</pricing_option>
	<risk_type>{$otr/outstanding/riskType}</risk_type>
	<bo_comment>{$otr/eventOwner/comment/comment}</bo_comment>
	<effective_date>{LIQ.XQ.FORMAT_DATE("%d/%m/%Y", $otr/eventOwner/effectiveDate)}</effective_date>
	<match_funding>{LIQ.XQ.IFTRUE($otr/eventOwner/getIsMatchFunded,'Y','N')}</match_funding>
	<product_code>LN</product_code>
	<status>{LIQ.XQ.IFTRUE($otr/outstanding/isActive,"ACTIVE","INACTIVE")}</status>
	<tnx_cur_code>{$otr/outstanding/currency}</tnx_cur_code>
	<ln_cur_code>{$otr/outstanding/currency}</ln_cur_code>
	<ln_amt>{$otr/outstanding/originalAmount}</ln_amt>
	<ln_liab_amt>{$otr/outstanding/currentAmountDisplay}</ln_liab_amt>
	<repricing_date>{LIQ.XQ.FORMAT_DATE("%d/%m/%Y", $otr/outstanding/repricingDate)}</repricing_date>
	<repricing_frequency>{$otr/outstanding/repricingFrequency}</repricing_frequency>
	<tnx_type_code>13</tnx_type_code>
	<sub_tnx_type_code>16</sub_tnx_type_code>
	<prod_stat_code>23</prod_stat_code>
	<tnx_stat_code>04</tnx_stat_code>
	<isSwingline>{LIQ.XQ.IFTRUE($otr/eventOwner/isSwingline,"Y", "N")}</isSwingline>
	{for $cashflow in $evo/eventOwner/cashflowsClerk/getPersistentCashflows return
	<rem_inst_description>{$cashflow/volatileRemittanceInstruction/description}</rem_inst_description>
	} 
	<rem_inst_location_code>{$otr/eventOwner/cashflowsClerk/borrowerAgentCashflow/getLocation/locationCode}</rem_inst_location_code>
	<rem_inst_servicing_group_alias>{$otr/eventOwner/cashflowsClerk/borrowerAgentCashflow/servicingGroupAlias}</rem_inst_servicing_group_alias>
  {LIQ.XQ.UTIL.SET("rid",$otr/eventOwner/id)}
	{for $tran in LIQ.BO.GetBOByRID("PaperClipTransaction", $rid)
	  return
	<tnx_amt>{$tran/amount}</tnx_amt>
	{for $o in $tran/sortedTransactions[LIQ.BO.ContainsCode(@type,"PPYMT PPPMT SPPMT")] return 
		<org_prin_amt>{$o/loanCurrentAmount}</org_prin_amt>
		<principal_amt>{$o/requestedAmountAbs}</principal_amt>
	}
	
	{LIQ.XQ.UTIL.SET("accessCode","NULL")}
	{for $misCode in $o/getFacility/misCodes[LIQ.XQS.EQUAL(@type,"PORTL")] return
			{LIQ.XQ.UTIL.SET("accessCode",LIQ.BO.GetCodeTableEntry($misCode/valueType, "MIS Code", "description"))}
	}
	<ln_access_type>{$accessCode}</ln_access_type>
	
     {for $o in $tran/sortedTransactions[LIQ.BO.ContainsCode(@type,"OPMT SIPMT")] return 
		<interest_amt>{$o/requestedAmountAbs}</interest_amt>
		<org_int_amt>{$o/actualAmountDisplay}</org_int_amt>
	}
	
	}
</ln_tnx_record>
};