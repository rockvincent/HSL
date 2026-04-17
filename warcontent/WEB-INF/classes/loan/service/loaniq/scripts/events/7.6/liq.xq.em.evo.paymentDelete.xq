declare function liq.xq.em.evo.paymentDelete($evo){
<ln_tnx_record xmlns:xsi="
http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="
http://www.misys.com/mtp/interfaces/xsd/ln.xsd">
	<bo_tnx_id>{$evo/eventOwnerId}</bo_tnx_id>
	<bo_ref_id></bo_ref_id>
	<product_code>LN</product_code>
	<sub_product_code>LNDR</sub_product_code>
	<tnx_type_code>13</tnx_type_code>
	<sub_tnx_type_code>16</sub_tnx_type_code>
	<prod_stat_code>01</prod_stat_code>
	<tnx_stat_code>04</tnx_stat_code>
	<bo_comment>Your payment has been deleted/rejected by the bank.</bo_comment>
</ln_tnx_record>
};