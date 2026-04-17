

declare function getBillsByBorrower($borrId,$status1,$status2,$status3,$strFromDate,$strToDate){
<liqInfo>
<bills>
       <borrower>
              
{for $cID in /Customer[LIQ.XQS.EQUAL(@borrowerIndicator,"Y")][LIQ.XQS.EQUAL(@externalId,$borrId)]
   return
   {LIQ.XQ.UTIL.SET("customer", $cID/cus)}
   {LIQ.XQ.UTIL.SET("customerID", $cID/cus/id)}
   <id>{$cID/cus/externalId}</id>
   }
   		
        <name>{$customer/name}</name>
       </borrower>

{LIQ.XQ.UTIL.SET("statusCondition", LIQ.XQ.UTIL.ADD(LIQ.XQ.UTIL.ADD(LIQ.XQ.UTIL.ADD(LIQ.XQ.UTIL.ADD(LIQ.XQ.UTIL.ADD(LIQ.XQ.UTIL.ADD("BTH_CDE_STATUS IN ('", $status1),"', '"),$status2),"', '"),$status3),"')"))}
{LIQ.XQ.UTIL.SET("dateCondition", LIQ.XQ.UTIL.ADD(LIQ.XQ.UTIL.ADD(LIQ.XQ.UTIL.ADD(LIQ.XQ.UTIL.ADD("BTH_TSP_REC_CREATE BETWEEN '", $strFromDate), "' AND '"), $strToDate), "'"))}

{LIQ.XQ.UTIL.SET("checkPredicate", LIQ.XQ.UTIL.ADD(LIQ.XQ.UTIL.ADD($statusCondition, " AND "),LIQ.XQ.UTIL.ADD($dateCondition, " ORDER BY BTH_TSP_REC_CREATE DESC")))}
       
 {for $f in /PersistentBill[LIQ.XQS.EQUAL(@borrowerId, $customerID)][LIQ.SQL.PREDICATE($checkPredicate)] return   

       {for $s in $borrId return
              <bill>
              <bill_id>{$f/bth/id}</bill_id>
              <bill_date>{LIQ.XQ.FORMAT_TIMESTAMP("%d/%m/%Y",$f/bth/createTimeStamp)}</bill_date>
              <bill_dueDate>{LIQ.XQ.FORMAT_DATE("%d/%m/%Y",$f/bth/dateDue)}</bill_dueDate>
              <total_amount>{$f/bth/totalDueAmount}</total_amount>
              <bill_status>{$f/bth/statusCode}</bill_status>
              <curr_code>{$f/bth/currencyCode}</curr_code>
			  <bill_type>{$f/bth/billTypeCode}</bill_type>
       </bill>
       }
      
}
</bills>
</liqInfo>
};
