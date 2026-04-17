declare function getRepaymentSchedule($alias){
<liqInfo>
{for $ost in /Outstanding[LIQ.XQS.EQUAL(@alias,$alias)] return
<lnRepaymentDetails>
<repaymentType>{$ost/ost/paymentSchedule/balanceTypeDescription}</repaymentType>
<repaymentTypeCode>{$ost/ost/paymentSchedule/balanceType}</repaymentTypeCode>
<repaymentFrequency>{$ost/ost/paymentSchedule/scheduleTypeDescription}</repaymentFrequency>
<currentOutstandingAmt>{$ost/ost/currentAmount}</currentOutstandingAmt>
<hasInterest>{$ost/ost/paymentSchedule/hasInterest}</hasInterest>
<hasUnscheduledItems>{$ost/ost/paymentSchedule/hasUnscheduledItems}</hasUnscheduledItems>
<startDate>{LIQ.XQ.FORMAT_DATE("%d/%m/%Y",$ost/ost/getCurrentCycle/startDate)}</startDate>
<endDate>{LIQ.XQ.FORMAT_DATE("%d/%m/%Y",$ost/ost/getCurrentCycle/endDate)}</endDate>
<cycleDueDate>{LIQ.XQ.FORMAT_DATE("%d/%m/%Y",$ost/ost/getCurrentCycle/adjustedDueDate)}</cycleDueDate>
<scheduleItems>
	{LIQ.XQ.UTIL.SET("itemCount",0)}   
	{for $schItem in $ost/ost/paymentSchedule/scheduleItems
	return   
		<scheduleItem>
			{LIQ.XQ.UTIL.SET("itemCount",LIQ.XQ.NUMBER.SUM($itemCount,1))}
			<itemNo>{$itemCount}</itemNo>
			<paymentAmt>{$schItem/payment}</paymentAmt>
			<interestAmt>{$schItem/interest}</interestAmt>
			<unpaidInterestAmt>{$schItem/unpaidInterestAmount}</unpaidInterestAmt>
			<principleAmt>{$schItem/amount}</principleAmt>
			<unpaidPrincipleAmt>{$schItem/unpaidPrincipalAmount}</unpaidPrincipleAmt>
			<dueDate>{LIQ.XQ.FORMAT_DATE("%d/%m/%Y",$schItem/effectiveDate)}</dueDate>
			<remainingAmt>{$schItem/remainingPrincipalBalance}</remainingAmt>
			<hasPendingTransaction>{LIQ.XQ.UTIL.INVK_MTHD_PARM($ost/ost/paymentSchedule, "hasPendingTransactionFor",$schItem)}</hasPendingTransaction>    
        </scheduleItem>
	}
 
</scheduleItems>
</lnRepaymentDetails>
}
</liqInfo>
};