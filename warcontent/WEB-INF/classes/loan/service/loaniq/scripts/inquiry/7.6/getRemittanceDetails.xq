declare function getRemittanceDetails($ri,$servGrpId,$db){
{for $scr in /ServicingGroup[LIQ.XQS.EQUAL(@id,$servGrpId)] return
	{LIQ.XQ.UTIL.SET("locationCode",$scr/frg/locationCode)}
}
<remittanceInstruction>			
			<id>{$ri/scr/remittanceInstruction/id}</id>
			<paymentMethod>{$ri/scr/remittanceInstruction/remittanceMethod}</paymentMethod>
			<paymentMethodType>{$ri/scr/remittanceInstruction/getPaymentMethodType}</paymentMethodType>
			<description>{$ri/scr/remittanceInstruction/description}</description>
			<servicingGroupAlias>{$scr/frg/getServicingGroup/alias}</servicingGroupAlias>
			<accountNo>{$ri/scr/remittanceInstruction/getAccountNumber}</accountNo>
			<abaNumber>{$ri/scr/remittanceInstruction/abaNumber}</abaNumber>
			<beneficiaryAccount>{$ri/scr/remittanceInstruction/beneficiaryAccount}</beneficiaryAccount>
			<bookTransferAccountNumber>{$ri/scr/remittanceInstruction/bookTransferAccountNumber}</bookTransferAccountNumber>
			{for $imtMessage in $ri/scr/remittanceInstruction/imtRemittanceInstructionMessages return
				<imtRemittanceInstructionMessages>
					<imtMessage>{$imtMessage/swiftMessageTypeCode}</imtMessage>
					<swiftReceiverAccountNumber>{LIQ.XQ.IFTRUE($imtMessage/swiftMessageToIndicator,$imtMessage/swiftReceiverAccountNumber,'')}</swiftReceiverAccountNumber>
				</imtRemittanceInstructionMessages>					
					}
			<locationCode>{$locationCode}</locationCode>
			<currency>{$ri/scr/remittanceInstruction/currency}</currency>
           <standardInd>{$ri/scr/standardInstructionInd}</standardInd>
			<loanProductIndicator>{$ri/scr/loanProductIndicator}</loanProductIndicator>
			<sblcProductIndicator>{$ri/scr/sblcProductIndicator}</sblcProductIndicator>
			<principalIndicator>{$ri/scr/principalIndicator}</principalIndicator>
			<interestIndicator>{$ri/scr/interestIndicator}</interestIndicator>
			<feesIndicator>{$ri/scr/feesIndicator}</feesIndicator>
			<incomingTransferIndicator>{$ri/scr/incomingTransferIndicator}</incomingTransferIndicator>
			<outgoingTransferIndicator>{$ri/scr/outgoingTransferIndicator}</outgoingTransferIndicator>
	{for $prf in $db/dbr/preferredRemittanceInstructions/getRemittanceInstructions return 
    {LIQ.XQ.IFTRUE(LIQ.XQS.AND(LIQ.XQS.EQUAL($prf/id,$ri/scr/remittanceInstruction/id),LIQ.XQS.EQUAL($db/dbr/preferredRemittanceInstructions/getServicingGroupId,$scr/frg/getServicingGroup/id)),'<preferredInd>Y</preferredInd>','')}
	}
	{LIQ.XQ.UTIL.GET_RI_BANK_DETAILS($ri/scr/remittanceInstruction)}
</remittanceInstruction> 
};
