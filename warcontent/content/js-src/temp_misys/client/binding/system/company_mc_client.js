dojo.provide('misys.client.binding.system.company_mc_client');
(function(/*Dojo*/d, /*Dijit*/dj, /*Misys*/m) {
	'use strict'; // ECMA5 Strict Mode

	function fetchAndStoreAccounts() {
		var abbvName = dj.byId("abbv_name").getValue();
		var bankAbbvName = dj.byId("bank_name_abbv").getValue();
		var custRefStore = m._config.custRefPerBank[bankAbbvName];
		var customerReference = custRefStore[0].name;
		// Get the account grid and its store
		var accountGrid = dj.byId("accounts-grid");
		if (!accountGrid) {
			console.error("Account grid not found.");
			return;
		}
		var accountGridStore = accountGrid.store;
		m.xhrPost({
			url: m.getServletURL("/screen/AjaxScreen/action/GetCustomerAccounts"),
			handleAs: "json",
			sync: true,
			content: {
				abbvName: abbvName
			},
			load: function(data) {

				// Extract account data from the API response
				var accounts = data.accounts.map(function(account) {
					return {
						accountName: account.foracid,
						accountNumber: account.foracid,
						currency: account.acctCrncyCode,
						description: account.schmDesc,
						bankAbbvName: account.bankAbbvName
					};
				});

				accountGridStore.fetch({
					query: { store_id: '*' }, // Fetch all items
					onComplete: function(items) {
						// Delete all existing items
						items.forEach(function(item) {
							accountGridStore.deleteItem(item);
						});

						// Add new items from the API response
						accounts.forEach(function(account) {
							var storeId = generateUniqueId(); // Generate a unique ID for each item

							var newItemFJ = {
								account_name: account.accountName || "",
								account_number: account.accountNumber,
								account_product_type: account.accountProductType || "*",
								account_type: account.accountType || "01",
								actv_flag: account.activeFlag || "Y",
								bank_abbv_name: account.bankAbbvName || "DEMOBANK",
								bank_id: account.bankId || "",
								branch_code: account.branchCode || "",
								ccy: account.currency || "USD",
								charge_account_for_liq: account.chargeAccountForLiquidation || "",
								created_dttm: account.createdDateTime || "",
								cust_account_type: account.customerAccountType || "*",
								customer_reference: customerReference,
								description: account.description || "",
								displayed_owner_type: account.displayedOwnerType || "Customer",
								end_date: account.endDate || "",
								interest_rate_credit: account.interestRateCredit || "",
								interest_rate_debit: account.interestRateDebit || "",
								interest_rate_maturity: account.interestRateMaturity || "",
								is_valid: account.isValid || "Y",
								maturity_amount: account.maturityAmount || "",
								nickname: account.nickname || "",
								nra: account.nra || "Y",
								owner_type: account.ownerType || "01",
								pooling_enabled: account.poolingEnabled || "",
								principal_amount: account.principalAmount || "",
								routing_bic: account.routingBic || "",
								settlement_means: account.settlementMeans || "",
								start_date: account.startDate || "",
								store_id: storeId, // Use the generated unique ID
								sweeping_enabled: account.sweepingEnabled || "",
								type: account.type || "CA"
							};

							accountGridStore.newItem(newItemFJ);

						});

						// Save the updated store
						accountGridStore.save();
						accountGrid.update();
						console.log("Account data stored successfully.");
					}
				});
			},
			error: function(error) {
				console.error(error);
				reject(error);
			}
		});
		// Fetch account data from the API
		/*fetchAccountDataFromAPI(abbvName).then(function(accounts) {
			// Clear the existing items in the store

		}).catch(function(error) {
			console.error("Error fetching or storing account data:", error);
		});*/
	}

	function generateUniqueId() {
		return 'store-id-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
	}



	function cleanUpAccounts() {
		var accountGrid = dj.byId("accounts-grid");
		if (!accountGrid) {
			console.error("Account grid not found.");
			return true;
		}
		var accountGridStore = accountGrid.store;
		accountGridStore.fetch({
			query: { store_id: '*' }, // Fetch all items
			onComplete: function(items) {
				// Delete all existing items
				items.forEach(function(item) {
					if (item.account_number == '' || item.account_number === '') {
						accountGridStore.deleteItem(item);
						accountGridStore.save();
					}

				});
			}
		});
		return true;
	}

	function _fetchCustomerInformation() {
		var abbvName;
		if (dj.byId("abbv_name") && dj.byId("abbv_name").get("value") !== "") {
			abbvName = dj.byId("abbv_name").get("value");
		}
		if (abbvName && abbvName !== "") {
			m.xhrPost({
				url: m.getServletURL("/screen/AjaxScreen/action/GetCustomerInformation"),
				handleAs: "json",
				sync: true,
				content: {
					abbvName: abbvName
				},
				load: function(data) {
					console.log(data);
					dj.byId("name").set("value", data.customerName);
					dj.byId('address_line_1').set("value", data.addressLine1);
					dj.byId("address_line_2").set("value", data.addressLine2);
					dj.byId("dom").set("value", data.addressLine3);
					dj.byId("contact_name").set("value", data.contactName);
					dj.byId("base_cur_code").set("value", "LKR");
					dj.byId("_country").set("value", "LK");
					dj.byId("actv_flag").set("value", "A");
					dj.byId("phone").set("value", data.phone);
					dj.byId("email").set("value", data.email);
					dj.byId("crm_email").set("value", data.email);
					dj.byId('_street_name').set("value", data.addressLine1);
					dj.byId('_town_name').set("value", data.addressLine2);
				}
			});
		}
	}


	d.mixin(m, {



		bind: function() {
			m.connect('fetchCustomerInformation', 'onClick', _fetchCustomerInformation);
			m.connect('fetchAccounts', 'onClick', fetchAndStoreAccounts);
		},
		beforeSubmitValidations: function() {
			cleanUpAccounts();
			return true;
		},

		beforeSaveValidations: function() {
			cleanUpAccounts();
			return true;
		}
	});




})(dojo, dijit, misys);