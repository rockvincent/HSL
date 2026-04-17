declare function liq.xq.em.evo.loanRepricingDeleted($evo){
<bk_tnx_record xmlns:xsi="
http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="
http://www.misys.com/mtp/interfaces/xsd/ln.xsd">
	<bo_ref_id>{$evo/eventOwnerId}</bo_ref_id>
	<bo_tnx_id>{$evo/eventOwnerId}</bo_tnx_id>
	<product_code>BK</product_code>
	<sub_product_code>LNRPN</sub_product_code>		
    <tnx_type_code>01</tnx_type_code>	
  	<prod_stat_code>01</prod_stat_code>
  	<tnx_stat_code>04</tnx_stat_code>
	<sub_tnx_type_code>97</sub_tnx_type_code>
	<child_product_code>LN</child_product_code>
	<child_sub_product_code>BKLN</child_sub_product_code>
	<bk_type>RPLN</bk_type>
</bk_tnx_record>
};