declare function liq.xq.em.matching.validateIfNotPaperClip($event,$trigger){
{LIQ.XQ.UTIL.SET("hasGroup",LIQ.XQ.IFTRUE(LIQ.XQS.ISNOTNULL($event/evoOwner/groupId),1,0))}
{LIQ.XQ.UTIL.SET("isPaperClip",LIQ.XQ.IFTRUE($event/evoOwner/group/isPaperClip,1,0))}
<TriggerMatchingReturnValue result='{LIQ.BO.ISTRUE(LIQ.XQS.EQUAL($isPaperClip,0))}'/>
};