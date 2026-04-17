import { Component, EventEmitter, Input, OnInit } from '@angular/core';
import { CommonService } from '../../services/common.service';
import {
  FCCFormGroup, FCCMVFormControl,
} from './../../../base/model/fcc-control.model';
import { ActivatedRoute } from '@angular/router';
import { FccGlobalConstant } from '../../core/fcc-global-constants';
import { TranslateService } from '@ngx-translate/core';
import { FCCBase } from './../../../base/model/fcc-base';
import { IDataEmittterModel, IUpdateFccBase } from './../../../shared/FCCform/form-controls/form-control-resolver/form-control-resolver.model';
import { DashboardService } from '../../services/dashboard.service';
import { FormControlService } from '../../../corporate/trade/lc/initiation/services/form-control.service';
import { Validators } from '@angular/forms';
import { CurrencyConverterPipe } from '../../../corporate/trade/lc/initiation/pipes/currency-converter.pipe';
import { FccConstants } from '../../core/fcc-constants';
import { ParamInitializerService } from '../../services/param-initializer.service';
import { Subscription } from 'rxjs';
import { AmountService } from '../../services/amount.service';

@Component({
  selector: 'app-exchange-rate-details',
  templateUrl: './exchange-rate-details.component.html',
  styleUrls: ['./exchange-rate-details.component.scss']
})
export class ExchangeRateDetailsComponent extends FCCBase implements OnInit,IUpdateFccBase {

	@Input() form!: FCCFormGroup;
	productCode : string;
	subProductCode : string;
	exchangeRateConfig : any;
	controlDataEmitter: EventEmitter<IDataEmittterModel>;
	control: FCCMVFormControl;
	transactionCurrency;
	transactionAmount;
	debitAccount;
	loggedInUserDetails;
	boardRateFields = ['exchangeRateNote','exchangeRate', 'exchangeRateEquiCurrency', 'exchangeRateEquiAmount'];
	tolerenceRateArray = ['toleranceRate','toleranceRateEquiCurrency','toleranceRateEquiAmount'];
	fxContractFields = ['contractNumber1','amountToUtilise1'];
	totalFxContractFields = ['totalAmountToUtilise','totalAmountToUtiliseCurrency','space4'];
	boardRateValField = ['exchangeRate','exchangeRateEquiCurrency',
	'exchangeRateEquiAmount'];
	fxContractValField = ['amountToUtilise1','contractNumber1','amountToUtiliseCurrency1',
	'totalAmountToUtiliseCurrency','totalAmountToUtilise'];
	fxContractRequiredField = ['amountToUtilise1','contractNumber1'];
	amountFields = [];
	extraBoardRateFields = [];
	triggerAmountSubs = true;
	mode : string;
	iso;
	currency;
	amount;
	account;
	accountCurrency;
	amtUtiliseErrorMap = new Map();
	totalAmtUtilesd;
	fxContractValidFalg = true;
	onChangeFTCurrency$ : Subscription;
	fxContractMinMaxValid = true;
	constructor(protected commonService : CommonService, protected activatedRoute : ActivatedRoute,
	protected translateService: TranslateService, protected dashboardService: DashboardService,
	protected formControlService : FormControlService, protected amountService:AmountService,
	protected currencyConverterPipe : CurrencyConverterPipe, protected paramInitializerService: ParamInitializerService) {
		super();
		}

	ngOnInit(): void {
		const controlParams = this.form.get('exchangeRateDetails')?
		this.form.get('exchangeRateDetails')[FccGlobalConstant.PARAMS].controlParams : null;
		this.productCode = controlParams?.productCode;
		this.subProductCode = controlParams?.subProductCode;
		this.activatedRoute.queryParams.subscribe(params => {
			if(!this.commonService.isnonEMptyString(this.productCode)){
				this.commonService.putQueryParameters(FccGlobalConstant.PRODUCT,params[FccGlobalConstant.PRODUCT]);
				this.productCode = this.commonService.getQueryParametersFromKey(FccGlobalConstant.PRODUCT);
			}
			if(!this.commonService.isnonEMptyString(this.subProductCode)){
				this.commonService.putQueryParameters(FccGlobalConstant.SUB_PRODUCT_CODE,params[FccGlobalConstant.SUB_PRODUCT_CODE]);
				this.subProductCode =this.commonService.getQueryParametersFromKey(FccGlobalConstant.SUB_PRODUCT_CODE);
			}
			this.commonService.putQueryParameters(FccGlobalConstant.MODE,params[FccGlobalConstant.MODE]);
			this.mode =this.commonService.getQueryParametersFromKey(FccGlobalConstant.MODE);

		});
		this.dashboardService.getUserDetails().subscribe(response => {
			this.loggedInUserDetails = response;
		});
		const params = {
			productCode : this.productCode,
			subProductCode : this.subProductCode
		};
		if(this.commonService.getExchangeRateConfiguration() === undefined){
			this.commonService.getExchangeRateConfig(params).subscribe(res => {
				this.exchangeRateConfig = res;
				this.commonService.setExchangeRateConfiguration(res);
			});
		} else {
			this.exchangeRateConfig = this.commonService.getExchangeRateConfiguration();
		}
		const fxParameterObject = this.exchangeRateConfig?.fxBankProperties[0];
		const maxNbrContracts = fxParameterObject?.fxNbrContract?.maxNbrContracts?
		fxParameterObject.fxNbrContract.maxNbrContracts : 0;
		if(this.form.get('fxNbrContracts')){
			this.form.get('fxNbrContracts').setValue(maxNbrContracts);
		}
		const fieldObj = FccConstants.PRODUCT_FIELD_MAP[this.productCode];
		this.currency = fieldObj['currency'];
		this.amount = fieldObj['amount'];
		this.account = fieldObj['account'];
		this.accountCurrency = fieldObj['accountCurrency'];
		this.form.get('foreignExchangeRates').valueChanges.subscribe(value => {
			this.onClickForeignExchangeRates(value);
		});
		if (this.mode === FccGlobalConstant.DRAFT_OPTION) {
			this.transactionCurrency = this.form.get(this.currency).value;
		}
		this.form.get(this.currency).valueChanges.subscribe(value => {
			this.onChangeFTCurrencyValue(value);
		});
		let prevVal = 0;
		this.form.get(this.amount).valueChanges.subscribe(value => {
			if(prevVal !== value){
				prevVal = this.transactionAmount = value;
				if(value && this.validateBoardRate() && this.form.get('foreignExchangeRates').value === "01"){
					this.showExchangeRate();
				} else if(value && (!this.validateBoardRate() || this.form.get('foreignExchangeRates').value === "02")
					&& this.mode !== FccGlobalConstant.VIEW_MODE){
					this.showFxRate();
				}
			}
		});
		this.form.get(this.account).valueChanges.subscribe(value => {
			let tempObj = {};
			if(value?.currency === undefined){
				tempObj = {
					currency:this.form.get(this.accountCurrency).value,
					accountNo:value
				};
			} else {
				tempObj = value;
			}
		this.debitAccount = tempObj;
			if(value && this.validateBoardRate() && this.form.get('foreignExchangeRates').value === "01"){
				if(this.mode === FccGlobalConstant.DRAFT_OPTION && this.transactionAmount === undefined){
					this.transactionAmount = this.form.get(this.amount).value;
				}
				this.showExchangeRate();
			} else if(value && (!this.validateBoardRate() || this.form.get('foreignExchangeRates').value === "02")
				&& this.mode !== FccGlobalConstant.VIEW_MODE){
				this.showFxRate();
			}
		});
		this.setDebitAccValue();
		if(this.mode === FccGlobalConstant.VIEW_MODE){
			this.onClickForeignExchangeRates(this.form.get('foreignExchangeRates').value);
		}
		this.onChangeFTCurrency$ = this.commonService.onChangeFtCurrency.subscribe(value =>{
			if(value) {
				this.onChangeFTCurrencyValue(value);
				this.setDebitAccValue();
			}
		});
	}

	onChangeFTCurrencyValue(value){
		this.transactionCurrency = value;
				if(value && this.validateBoardRate() && this.form.get('foreignExchangeRates').value === "01"){
				this.showExchangeRate();
			} else if(value && (!this.validateBoardRate() || this.form.get('foreignExchangeRates').value === "02")
				&& this.mode !== FccGlobalConstant.VIEW_MODE){
				this.showFxRate();
			}
	}

	setDebitAccValue(){
		if(this.debitAccount === undefined){
			const tempObj = {
				currency:this.form.get(this.accountCurrency)?.value,
				accountNo:this.form.get(this.account)?.value
			};
			this.debitAccount = tempObj;
		}
	}

	showExchangeRate(){
		const transactionAmount = this.transactionAmount ? this.transactionAmount : this.form.get(this.amount).value;
		const transactionCurrency = this.transactionCurrency ? this.transactionCurrency : this.form.get(this.currency).value;
		this.transactionCurrency = transactionCurrency;
		let debitAccount = this.debitAccount;
		if(this.mode === FccGlobalConstant.VIEW_MODE && debitAccount === undefined) {
			let tempObj = {};
			const value = this.form.get(this.account)?.value;
			tempObj = {
				currency:this.form.get(this.accountCurrency)?.value,
				accountNo:value
			};
			debitAccount = tempObj;
		}

		if(transactionCurrency && transactionAmount && debitAccount
			&& this.exchangeRateConfig?.fxBankProperties[0] && this.loggedInUserDetails
			&& transactionCurrency.shortName !== debitAccount.currency){
			const fxParameterObject = this.exchangeRateConfig.fxBankProperties[0];
			const amtValue = this.commonService.replaceCurrency(transactionAmount);
			const amountValue = parseFloat(amtValue);
			const requestParams = {
				fromCur: transactionCurrency.shortName,
				toCur: debitAccount.currency,
				amount: amountValue,
				productCode: this.productCode,
				bankAbbvName: this.loggedInUserDetails.parentBankShortName,
				tolerancePercent: fxParameterObject.fxToleranceRate?.tolerancePercentage,
				isDirectConversion: true
			};
			this.commonService.getFxDetails(requestParams).subscribe(response => {
				if(this.commonService.isnonEMptyString(response.boardExchangeRate)){
                    this.renderBoardRateFields();
					this.form.get('exchangeRateNote').setValue(this.translateService.instant('broadRateNote'));
                    this.form.get('exchangeRate').setValue(parseFloat(parseFloat(response.boardExchangeRate).toFixed(7)));
                    this.form.get('exchangeRateEquiCurrency').setValue(debitAccount.currency);
					const equiAmount = this.currencyConverterPipe.transform(
                        this.commonService.replaceCurrency(response.equivalentRateAmt.toString()),
                        debitAccount?.currency);
                    this.form.get('exchangeRateEquiAmount').setValue(this.applyCurrencySymbol(debitAccount.currency,equiAmount));
                    if(fxParameterObject?.fxToleranceRate?.toleranceDispInd === 'Y'){
                        this.form.get('toleranceRate').setValue(parseFloat(parseFloat(response.toleranceRate).toFixed(7)));
                        this.form.get('toleranceRateEquiCurrency').setValue(debitAccount.currency);
						const tolAmount = this.currencyConverterPipe.transform(
                            this.commonService.replaceCurrency(response.toleranceEquiAmount.toString()),
                            this.transactionCurrency?.shortName);
                        this.form.get('toleranceRateEquiAmount').setValue(this.applyCurrencySymbol(debitAccount.currency,tolAmount));
                    }
					this.setRenderOnlyFields(this.fxContractFields,false);
					this.setRenderOnlyFields(this.extraBoardRateFields,false);
					this.setRenderOnlyFields(this.totalFxContractFields,false);
					this.setRequiredFlag(this.fxContractFields, false);
					this.form.updateValueAndValidity();
				} else {
					if(this.mode !== FccGlobalConstant.DRAFT_OPTION && this.mode !== FccGlobalConstant.VIEW){
						this.form.get('foreignExchangeRates').setValue('02');
						this.onClickForeignExchangeRates("02");
					}
				}
			});
		} else {
			this.setRenderOnly(this.form, 'exchangeRateDetailsLabel', false);
			this.setRenderOnly(this.form, 'foreignExchangeRates', false);
			this.setRenderOnlyFields(this.boardRateFields,false);
			this.setRenderOnlyFields(this.tolerenceRateArray,false);
			this.setRenderOnlyFields(this.fxContractFields,false);
			this.setRenderOnlyFields(this.extraBoardRateFields,false);
			this.setRenderOnlyFields(this.totalFxContractFields,false);
			this.form.get('exchangeRate').setValue('');
			this.form.get('exchangeRateEquiCurrency').setValue('');
			this.form.get('exchangeRateEquiAmount').setValue('');
			this.removeExchangeRateFieldVal(this.tolerenceRateArray);
			this.removeExchangeRateFieldVal(this.boardRateFields);
			this.removeExchangeRateFieldVal(this.fxContractFields);
			this.removeExchangeRateFieldVal(this.extraBoardRateFields);
			this.removeExchangeRateFieldVal(this.fxContractValField);
			this.form.updateValueAndValidity();
		}
	}

	renderBoardRateFields(){
		if(this.form.get('foreignExchangeRates').value === '01'){
			this.form.get('exchangeRateDetailsLabel')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
			this.setRenderOnly(this.form, 'foreignExchangeRates', true);
			this.form.get('foreignExchangeRates')[FccGlobalConstant.PARAMS]['previewScreen'] = false;
			this.setRenderOnlyFields(this.boardRateFields, true);
			this.setTolerenceValues(true);
		}
	}

	setRenderOnlyFields(arr, flag) {
		arr.forEach((id) => this.setRenderOnly(this.form, id, flag));
	}

	setRenderOnly(form, id, flag) {
		if(form.get(id)){
			form.get(id)[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = flag;
		}
	}

	showFxRate(){
		const transactionAMount = this.transactionAmount ? this.transactionAmount : this.form.get(this.amount).value;
		const transactionCurrency = this.transactionCurrency ? this.transactionCurrency : this.form.get(this.currency).value;
		if(this.commonService.isnonEMptyString(this.transactionAmount)){
			let amtValue = this.commonService.replaceCurrency(this.transactionAmount);
			// eslint-disable-next-line @typescript-eslint/no-unused-vars
			amtValue = parseFloat(amtValue);
			if(this.transactionAmount>=this.totalAmtUtilesd){
				this.form.get('amountToUtilise1').clearValidators();
				this.form.get('amountToUtilise1').updateValueAndValidity();
				this.clearExtraFieldValidator('amountToUtilise1');
			}
		}
		this.transactionCurrency = transactionCurrency ? transactionCurrency : this.transactionCurrency;
		if(this.enableExchangerateFields(transactionCurrency, transactionAMount)){
			this.setRenderOnly(this.form, 'exchangeRateDetailsLabel', true);
			this.setRenderOnly(this.form, 'foreignExchangeRates', true);
			if(this.mode === FccGlobalConstant.DRAFT_OPTION && this.form.get('foreignExchangeRates').value === '01'){
				this.onClickForeignExchangeRates(this.form.get('foreignExchangeRates').value);
			} else {
				this.form.get('foreignExchangeRates').setValue('02');
				this.onClickForeignExchangeRates('02');
			}
		} else {
			this.setRenderOnly(this.form, 'exchangeRateDetailsLabel', false);
			this.setRenderOnly(this.form, 'foreignExchangeRates', false);
			this.setRenderOnlyFields(this.boardRateFields,false);
			this.setRenderOnlyFields(this.tolerenceRateArray,false);
			this.setRenderOnlyFields(this.fxContractFields,false);
			this.setRenderOnlyFields(this.extraBoardRateFields,false);
			this.setRenderOnlyFields(this.totalFxContractFields,false);
			this.removeExchangeRateFieldVal(this.tolerenceRateArray);
			this.removeExchangeRateFieldVal(this.boardRateFields);
			this.removeExchangeRateFieldVal(this.fxContractFields);
			this.removeExchangeRateFieldVal(this.extraBoardRateFields);
			this.removeExchangeRateFieldVal(this.fxContractValField);
			this.setRequiredFlag(this.fxContractRequiredField, false);
			this.form.updateValueAndValidity();
		}
	}
	/**
	 * This function checks the conditions to enable the exchange rate fields 
	 * based on the transaction currency and debit account currency.
	 * @param transactionCurrency 
	 * @param transactionAMount 
	 * @returns 
	 */
	enableExchangerateFields(transactionCurrency: any, transactionAMount: any) {
		return transactionCurrency && transactionAMount && this.debitAccount && this.debitAccount?.accountNo
			&& this.exchangeRateConfig?.fxBankProperties[0]
			&& (this.transactionCurrency?.currencyCode !== this.debitAccount.currency ||
				(this.transactionCurrency && this.commonService.isNonEmptyValue(this.transactionCurrency.value)
					&& this.transactionCurrency?.value !== this.debitAccount.currency))
			&& this.fxContractValidFalg;
	}

	onClickForeignExchangeRates(value): void {
		if(value === '02'){
			this.renderFxRateFields(this.extraBoardRateFields);
		} else if( value === '01') {
			this.showExchangeRate();
			this.removeExchangeRateFieldVal(this.extraBoardRateFields);
			this.removeExchangeRateFieldVal(this.fxContractFields);
			this.removeExchangeRateFieldVal(this.totalFxContractFields);
		}else {
			this.setRenderOnlyFields(this.fxContractFields, false);
			this.setRenderOnlyFields(this.extraBoardRateFields, false);
			this.setRenderOnlyFields(this.totalFxContractFields, false);
			this.setRenderOnlyFields(this.boardRateFields, true);
			this.setTolerenceValues(true);
		}
	}

	renderFxRateFields(extraBoardRateFields){
		const transactionAMount = this.transactionAmount ? this.transactionAmount : this.form.get(this.amount).value;
		const transactionCurrency = this.transactionCurrency ? this.transactionCurrency : this.form.get(this.currency).value;
		const fxParameterObject = this.exchangeRateConfig?.fxBankProperties[0];
		const maxNbrContracts = fxParameterObject?.fxNbrContract?.maxNbrContracts? 
		fxParameterObject?.fxNbrContract?.maxNbrContracts : 1;
		this.transactionCurrency = transactionCurrency ? transactionCurrency : this.transactionCurrency;
		if((transactionCurrency && transactionAMount && this.debitAccount && this.debitAccount?.accountNo
			&& this.exchangeRateConfig?.fxBankProperties[0]
			&& this.transactionCurrency?.shortName !== this.debitAccount.currency && this.fxContractValidFalg)){
		this.setRenderOnlyFields(this.boardRateFields, false);
		this.setTolerenceValues(false);
		this.setRenderOnlyFields(this.fxContractFields, true);
		this.amountFields = [];
		extraBoardRateFields = [];
		this.amountFields.push(FccGlobalConstant.AMOUNT_TO_UTILISE +1);
		for(let i=2 ; i <= maxNbrContracts ; i++){
			this.form.get(FccGlobalConstant.CONTRACT_NUMBER+1)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
			this.form.get(FccGlobalConstant.AMOUNT_TO_UTILISE+1)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = false;
			if(!(this.commonService.isnonEMptyString(this.form.controls[FccGlobalConstant.CONTRACT_NUMBER+ i]) &&
			this.commonService.isnonEMptyString(this.form.controls[FccGlobalConstant.CONTRACT_NUMBER+ i].value))){
				const contractNumber = this.jsonObject(this.form.get(FccGlobalConstant.CONTRACT_NUMBER+1),
					FccGlobalConstant.CONTRACT_NUMBER+ i);
				this.form.addControlUnderGroup(FccGlobalConstant.CONTRACT_NUMBER+ i, this.formControlService.getControl(contractNumber),
				FccGlobalConstant.AMOUNT_TO_UTILISE+(i-1));
			}
			if(!(this.commonService.isnonEMptyString(this.form.controls[FccGlobalConstant.AMOUNT_TO_UTILISE_CURRENCY+ i]) &&
			this.commonService.isnonEMptyString(this.form.controls[FccGlobalConstant.AMOUNT_TO_UTILISE_CURRENCY+ i].value))){
				const amountToUtiliseCurrency = this.jsonObject(this.form.get(FccGlobalConstant.AMOUNT_TO_UTILISE_CURRENCY+1),
						FccGlobalConstant.AMOUNT_TO_UTILISE_CURRENCY+ i);
						
				this.form.addControlUnderGroup(FccGlobalConstant.AMOUNT_TO_UTILISE_CURRENCY+ i,
					this.formControlService.getControl(amountToUtiliseCurrency),FccGlobalConstant.CONTRACT_NUMBER+(i));
				this.form.get(FccGlobalConstant.AMOUNT_TO_UTILISE_CURRENCY+i).setValue(this.transactionCurrency?.currencyCode);
			}
			if(!(this.commonService.isnonEMptyString(this.form.controls[FccGlobalConstant.AMOUNT_TO_UTILISE+ i]) && 
			this.commonService.isnonEMptyString(this.form.controls[FccGlobalConstant.AMOUNT_TO_UTILISE+ i].value))){
				const amountToUtilise = this.jsonObject(this.form.get(FccGlobalConstant.AMOUNT_TO_UTILISE+1),
						FccGlobalConstant.AMOUNT_TO_UTILISE+ i);
				this.form.addControlUnderGroup(FccGlobalConstant.AMOUNT_TO_UTILISE+ i, this.formControlService.getControl(amountToUtilise),
				FccGlobalConstant.AMOUNT_TO_UTILISE_CURRENCY+(i));
			}
			extraBoardRateFields.push(FccGlobalConstant.CONTRACT_NUMBER + i);
			extraBoardRateFields.push(FccGlobalConstant.AMOUNT_TO_UTILISE + i);
			this.amountFields.push(FccGlobalConstant.AMOUNT_TO_UTILISE +i);
		}
		this.commonService.fxAmountFieldList = this.amountFields;
		extraBoardRateFields.forEach(field => {
			const groupHead = this.form.get(FccGlobalConstant.CONTRACT_NUMBER+1)[FccGlobalConstant.PARAMS][FccGlobalConstant.GROUP_HEAD];
			if (this.commonService.isnonEMptyString(groupHead)
			&& !this.form.controls[groupHead][FccGlobalConstant.PARAMS][FccGlobalConstant.GROUP_CHILDREN].includes(field)) {
				this.form.controls[groupHead][FccGlobalConstant.PARAMS][FccGlobalConstant.GROUP_CHILDREN].push(field);
			}
		});
		this.form.get(FccGlobalConstant.AMOUNT_TO_UTILISE_CURRENCY+1).setValue(this.transactionCurrency?.currencyCode);
		const curCode = this.transactionCurrency?.currencyCode ? this.transactionCurrency?.currencyCode :
		this.form.get(this.currency).value;
		this.form.get('totalAmountToUtiliseCurrency').setValue(curCode);
		this.form.get(FccGlobalConstant.CONTRACT_NUMBER+1)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
		this.form.get(FccGlobalConstant.AMOUNT_TO_UTILISE+1)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = true;
		//adding note
		const note = this.jsonObject(this.form.get('exchangeRateNote'), 'exchangeRateFXContractNote');
		note['layoutClass'] = FccConstants.STYLE_CLASS_6;
		this.form.addControlUnderGroup('exchangeRateFXContractNote', this.formControlService.getControl(note),
			'amountToUtilise'+maxNbrContracts);
		extraBoardRateFields.push('exchangeRateFXContractNote');
		this.form.get('exchangeRateFXContractNote').setValue(this.translateService.instant('fxRateNote'));
		//setting control for total utilised amount
		let amtUtiliseTempVal = null;
		if(this.commonService.isnonEMptyString(this.form.get('totalAmountToUtilise').value)){
			amtUtiliseTempVal = this.form.get('totalAmountToUtilise').value;
		}
		const totalAmountToUtiliseTemp = this.jsonObject(this.form.get('totalAmountToUtilise'), 'totalAmountToUtilise');
		this.form.removeControl('totalAmountToUtilise');
		this.form.addControlUnderGroup('totalAmountToUtilise', this.formControlService.getControl(totalAmountToUtiliseTemp),
		'exchangeRateFXContractNote');
		this.form.get('totalAmountToUtilise')[FccGlobalConstant.PARAMS][FccGlobalConstant.RENDERED] = true;
		this.form.get('totalAmountToUtilise').setValue(amtUtiliseTempVal);
		this.amountFields.forEach(field => {
			if(this.commonService.isnonEMptyString(this.form.get(field))
				&& !this.commonService.isnonEMptyString(this.form.get(field).value)){
				this.form.get(field).clearValidators();
			}
		});
		if(this.commonService.isnonEMptyString(amtUtiliseTempVal)){
			this.calculateSum('amountToUtilise1');
			this.form.get('totalAmountToUtilise').markAsDirty();
			this.form.get('totalAmountToUtilise').markAsTouched();
			this.form.updateValueAndValidity();
		}
		// const totalAmountToUtiliseCurrency = this.jsonObject(this.form.get('amountToUtiliseCurrency1'), 'totalAmountToUtiliseCurrency');
		// this.form.addControl('totalAmountToUtiliseCurrency', this.formControlService.getControl(totalAmountToUtiliseCurrency));
		// this.form.get('totalAmountToUtiliseCurrency').setValue(this.transactionCurrency.currencyCode);
		// const totalAmountToUtilise = this.jsonObject(this.form.get('amountToUtilise1'), 'totalAmountToUtilise');
		// this.form.addControl('totalAmountToUtilise', this.formControlService.getControl(totalAmountToUtilise));
		if(this.triggerAmountSubs){
			this.commonService.onChangeAmountToUtilise.subscribe(res => {
				this.calculateSum(res);
			});
			this.triggerAmountSubs = false;
		}
		this.setRenderOnlyFields(this.totalFxContractFields, true);
		this.form.updateValueAndValidity();
		this.extraBoardRateFields = extraBoardRateFields;
		this.setRenderOnlyFields(extraBoardRateFields, true);
		}else{
			this.setRenderOnly(this.form, 'exchangeRateDetailsLabel', false);
			this.setRenderOnly(this.form, 'exchangeRateDetails', false);
			this.setRenderOnly(this.form, 'foreignExchangeRates', false);
			this.setRenderOnlyFields(this.boardRateFields,false);
			this.setRenderOnlyFields(this.tolerenceRateArray,false);
			this.setRenderOnlyFields(this.fxContractFields,false);
			this.setRenderOnlyFields(this.extraBoardRateFields,false);
			this.setRenderOnlyFields(this.totalFxContractFields,false);
			this.form.get('exchangeRate').setValue('');
			this.form.get('exchangeRateEquiCurrency').setValue('');
			this.form.get('exchangeRateEquiAmount').setValue('');
			this.removeExchangeRateFieldVal(this.tolerenceRateArray);
			this.removeExchangeRateFieldVal(this.boardRateFields);
			this.removeExchangeRateFieldVal(this.fxContractFields);
			this.removeExchangeRateFieldVal(this.extraBoardRateFields);
			this.removeExchangeRateFieldVal(this.fxContractValField);
			const validationError = { invalidFXamount: true };
				this.form.addFCCValidators(this.amount, Validators.compose([() => validationError]), 0);
				this.form.get(this.amount).markAsDirty();
				this.form.get(this.amount).markAsTouched();
				this.form.get(this.amount).updateValueAndValidity();
				this.amountService.invalidFXamount = true;
			this.form.updateValueAndValidity();
		}
	}

	validateBoardRate(){
		if(this.commonService.isnonEMptyString(this.form.get(this.currency)?.value?.currencyCode)
			&& this.commonService.isnonEMptyString(this.form.get(this.amount).value)
			&& this.commonService.isnonEMptyString(this.debitAccount?.currency)){
			let minAmt;
			let maxAmt;
			const amtValue = this.commonService.replaceCurrency(this.form.get(this.amount).value);
			const amountValue = parseFloat(amtValue);
			const boardRateConfig = this.exchangeRateConfig?.fxBankProperties[0]?.fxBoardRate;
			let isBrdRateCurr = false;
			const valid = boardRateConfig?.some(config =>{
				minAmt = config.minAmt;
				maxAmt = config.maxAmt;
				if(this.form.get(this.currency).value.currencyCode === config.currencyCode){
					isBrdRateCurr = true;
				}
				return this.form.get(this.currency).value.currencyCode === config.currencyCode
				&& (amountValue) <= ((config.maxAmt)*1);
			}
			);

			const minMaxFxAmount = {
				minAmt : 0, maxAmt : 0
			};
			if(this.exchangeRateConfig && this.exchangeRateConfig.fxBankProperties && this.exchangeRateConfig.fxBankProperties.length > 0
				&& this.exchangeRateConfig.fxBankProperties[0].contractOptCurrency) {
				for(const element of this.exchangeRateConfig.fxBankProperties[0]?.contractOptCurrency){
					if(element.currencyCode === this.form.get(this.currency).value.currencyCode &&
						element.contractOptFlag === 'Y' &&
						(((element.minAmt)*1) <= amountValue && ((element.maxAmt)*1) >= amountValue)){
						this.fxContractValidFalg = true;
						this.fxContractMinMaxValid = true;
						break;
					} else {
						this.fxContractValidFalg = false;
						if(!(((element.minAmt)*1) <= amountValue && ((element.maxAmt)*1) >= amountValue)){
							minMaxFxAmount.minAmt = this.currencyConverterPipe.transform(element.minAmt?.toString(),element.currencyCode);
							minMaxFxAmount.maxAmt = this.currencyConverterPipe.transform(element.maxAmt?.toString(),element.currencyCode);
							this.fxContractMinMaxValid = false;
						}
					}
				}
			}
			const fxRateTooltip = `${this.translateService.instant('fxRateTooltip')}`;
			if(!this.fxContractValidFalg){
				if(!this.fxContractMinMaxValid){
					const title = `${this.translateService.instant('exchangeRateTooltip',
							{ min: minMaxFxAmount.minAmt + ' ' + this.transactionCurrency?.currencyCode,
								max: minMaxFxAmount.maxAmt + ' '
							+ this.transactionCurrency?.currencyCode })}`;
					this.setTooltipRadioButton('foreignExchangeRates', FccConstants.FX_CONTRACT_OPTION_VALUE, title);
				} else {
					this.setTooltipRadioButton('foreignExchangeRates', FccConstants.FX_CONTRACT_OPTION_VALUE, fxRateTooltip);
				}
			} else {
				this.setTooltipRadioButton('foreignExchangeRates', FccConstants.FX_CONTRACT_OPTION_VALUE, '');
			}
			if(valid){
				this.form.get('foreignExchangeRates')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
				this.form.get('foreignExchangeRates')[FccGlobalConstant.PARAMS]['showTitle'] = false;
				this.setTooltipRadioButton('foreignExchangeRates', FccConstants.BOARD_RATE_OPTION_VALUE, '');
			} else {
				this.form.get('foreignExchangeRates')[FccGlobalConstant.OPTIONS].forEach(opt => {
					if (opt.value === FccConstants.BOARD_RATE_OPTION_VALUE) {
						if(!isBrdRateCurr){
							this.setTooltipRadioButton('foreignExchangeRates',
							FccConstants.BOARD_RATE_OPTION_VALUE, fxRateTooltip);
						} else {
							opt.title = `${this.translateService.instant('exchangeRateTooltip',
							{ min: minAmt + ' ' + this.transactionCurrency?.currencyCode, max: maxAmt + ' '
							+ this.transactionCurrency?.currencyCode })}`;
						}
					}
				});
			}
			if(this.fxContractValidFalg){
				this.amountService.invalidFXamount = false;
			}
			if(valid && this.fxContractValidFalg){
				this.form.get('foreignExchangeRates')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = false;
				this.form.get('foreignExchangeRates')[FccGlobalConstant.PARAMS]['showTitle'] = false;
			} else {
				this.form.get('foreignExchangeRates')[FccGlobalConstant.PARAMS][FccGlobalConstant.READONLY] = true;
				this.form.get('foreignExchangeRates')[FccGlobalConstant.PARAMS]['showTitle'] = true;
				if(valid){
					this.form.get('foreignExchangeRates').setValue('01');
				}
			}
			if(!valid && !this.fxContractValidFalg){
				this.hideExchangeRateField();
				const validationError = { invalidFXamount: true };
				this.form.addFCCValidators(this.amount, Validators.compose([() => validationError]), 0);
				this.form.get(this.amount).markAsDirty();
				this.form.get(this.amount).markAsTouched();
				this.form.get(this.amount).updateValueAndValidity();
				this.amountService.invalidFXamount = true;
			} else {
				this.amountService.invalidFXamount = false;
			}
			this.form.updateValueAndValidity();
			return valid;
		}
	}

	jsonObject(field, key): any {
		const obj = {};
		const nameStr = 'name';
		const typeStr = 'type';
		const renderedStr = 'rendered';
		const layoutClassStr = 'layoutClass';
		const styleClassStr = 'styleClass';
		const previewScreenStr = 'previewScreen';
		const requiredStr = 'required';
		const showLabelStr = 'showLabel';
		const dynamicFieldStr = 'dynamicField';
		const parentFieldStr = 'parentField';
		const groupheadStr = 'grouphead';
		if(field !== null){
			obj[nameStr] = field.key ;
			obj[nameStr] = key;
			obj[typeStr] = field.type;
			obj[renderedStr] = field.params.rendered;
			obj[layoutClassStr] = field.params.layoutClass;
			obj[styleClassStr] = field.params.styleClass;
			obj[previewScreenStr] = field.params.previewScreen;
			obj[requiredStr] = field.params.required;
			obj[showLabelStr] = field.params.showLabel;
			obj[dynamicFieldStr] = field.params.dynamicField;
			obj[parentFieldStr] = field.params.parentField;
			obj['dynamicCriteria'] = field.params.dynamicCriteria;
			obj['clubbedHeaderText'] = field.params.clubbedHeaderText;
			obj['clubbedList'] = field.params.clubbedList;
			obj['clubbed'] = field.params.clubbed;
			obj[groupheadStr] = field.params.grouphead;
			obj['positionEnd'] = field.params.positionEnd;
			obj[FccGlobalConstant.MAXLENGTH] = field.params.maxlength;
		}
		return obj;
	}


	calculateSum(key){
		let sum = 0;
		for(let i=0 ; i < this.amountFields.length ; i++){
			if(this.commonService.isnonEMptyString(this.form.get(this.amountFields[i]).value)){
        const amtValue = this.commonService.replaceCurrency(this.form.get(this.amountFields[i]).value);
        const amountValue = parseFloat(amtValue);
        sum = sum + ((amountValue)*1);
			}
		}
		this.transactionAmount = this.transactionAmount ? this.transactionAmount : this.form.get(this.amount).value;
		const amtValue = this.commonService.replaceCurrency(this.transactionAmount);
		const amountValue = parseFloat(amtValue);
		let amountCurrCode = this.form.get('totalAmountToUtiliseCurrency').value;
		if(typeof (this.form.get('totalAmountToUtiliseCurrency').value) === 'object'){
			amountCurrCode = this.form.get('totalAmountToUtiliseCurrency').value.value ?
			this.form.get('totalAmountToUtiliseCurrency').value.value : this.form.get('totalAmountToUtiliseCurrency').value.currencyCode;
		}
		this.commonService.curCode = amountCurrCode ?
		amountCurrCode : this.commonService.curCode;
		const curCode = this.commonService.curCode;
		let curSymbol;
		if(this.paramInitializerService.getCurrencySymbolDisplayEnabled()){
			curSymbol = this.commonService.getCurrSymbol(curCode);
		} else {
			curSymbol = '';
		}
		if(curSymbol === curCode){
			curSymbol = '';
		}
		this.totalAmtUtilesd = sum;
		const totalSum = this.currencyConverterPipe.transform(sum.toString(),curCode);
		const totalAmtVal = curCode +' '+curSymbol+' '+totalSum;
		this.form.get('totalAmountToUtilise').setValue(totalAmtVal);
		if(this.form.get('totalAmountToUtiliseCurrency').value == undefined){
			this.form.get('totalAmountToUtiliseCurrency').setValue(this.commonService.curCode);
		}
		if(this.form.get(key) && (this.commonService.isnonEMptyString(this.form.get(key).value)
		&& parseFloat(this.form.get(key).value) <= 0 ) || !this.commonService.isnonEMptyString(this.form.get(key).value)){
			if(parseFloat(this.form.get(key).value) <= 0){
				this.form.get(key).setValue('');
			}
			this.form.get(key).clearValidators();
			this.amtUtiliseErrorMap.set(key,false);
			this.form.get(key).updateValueAndValidity();
			this.form.updateValueAndValidity();
		}
		if(sum > amountValue){
			this.form.get(key).clearValidators();
			this.amtUtiliseErrorMap.set(key,false);
			const currentContractAmount = this.commonService.replaceCurrency(this.form.get(key).value);
			const currentContractAmountValue = parseFloat(currentContractAmount);
			const errorAmount = amountValue - (sum - currentContractAmountValue);
			let validationError;
			if(errorAmount === 0){
				validationError = { contractAndTransactionEqualAmount: true };
			} else if (errorAmount < 0) {
				const formattedValidateAmount = this.currencyConverterPipe.transform((amountValue).toString(),curCode);
				validationError = {
					totalAmountMaxLimit: { maxAmount: formattedValidateAmount } };
			} else if(errorAmount > 0){
				const formattedValidateAmount = this.currencyConverterPipe.transform(errorAmount.toString(),curCode);
				validationError = {
					totalAmountMaxLimit: { maxAmount: formattedValidateAmount } };
          this.commonService.formattedExchangeAmount = validationError;
			}
			if(!this.amountFields.some(ele => this.form.get(ele).status === 'INVALID') && !this.amtUtiliseErrorMap.get(key)){
				this.form.addFCCValidators(key, Validators.compose([() => validationError]), 0);
				this.form.get(key).markAsDirty();
        this.commonService.amountFieldKey = key;
				this.form.get(key).markAsTouched();
				this.amtUtiliseErrorMap.set(key,true);
				this.form.get(key).updateValueAndValidity();
			}
			this.form.updateValueAndValidity();
		} else if(amountValue > sum){
			this.form.get(key).clearValidators();
			this.amtUtiliseErrorMap.set(key,false);
			this.form.get(key).updateValueAndValidity();
			this.form.updateValueAndValidity();
		} else {
			this.form.get(key).clearValidators();
			this.form.get('totalAmountToUtilise').clearValidators();
			this.form.get('totalAmountToUtilise').updateValueAndValidity();
			this.form.updateValueAndValidity();
			this.amtUtiliseErrorMap.set(key,false);
			this.amtUtiliseErrorMap.set('totalAmountToUtilise',false);
		}
	}

	setTolerenceValues(flag){
		if(this.exchangeRateConfig?.fxBankProperties[0]?.fxToleranceRate?.toleranceDispInd === 'Y' && flag){
			this.setRenderOnlyFields(this.tolerenceRateArray,true);
		} else {
			this.setRenderOnlyFields(this.tolerenceRateArray,false);
		}
	}

	removeExchangeRateFieldVal(arr){
		arr.forEach((id) => {
			if(this.form.get(id)){
				this.form.get(id).setValue('');
				this.form.get(id).clearValidators();
			}
		});
	}

	setRequiredFlag(arr, flag){
		arr.forEach((id) => {
			if(this.form.get(id)){
				this.form.get(id)[FccGlobalConstant.PARAMS][FccGlobalConstant.REQUIRED] = flag;
				this.form.get(id).updateValueAndValidity();
			}
		});
	}

	clearExtraFieldValidator(field){
		const fieldName = field.substring(0, field.length - 1);
		this.extraBoardRateFields.forEach(key =>{
			if(key.includes(fieldName)){
				this.form.get(key).clearValidators();
				if(this.amtUtiliseErrorMap.get(key)){
					this.amtUtiliseErrorMap.set(key,false);
					this.form.get(key).updateValueAndValidity();
				}
			}
		});
	}

	hideExchangeRateField() {
		this.setRenderOnly(this.form, 'exchangeRateDetailsLabel', false);
		this.setRenderOnly(this.form, 'foreignExchangeRates', false);
		this.setRenderOnlyFields(this.boardRateFields, false);
		this.setRenderOnlyFields(this.tolerenceRateArray, false);
		this.setRenderOnlyFields(this.fxContractFields, false);
		this.setRenderOnlyFields(this.extraBoardRateFields, false);
		this.setRenderOnlyFields(this.totalFxContractFields, false);
		this.form.get('exchangeRate').setValue('');
		this.form.get('exchangeRateEquiCurrency').setValue('');
		this.form.get('exchangeRateEquiAmount').setValue('');
		this.removeExchangeRateFieldVal(this.tolerenceRateArray);
		this.removeExchangeRateFieldVal(this.boardRateFields);
		this.removeExchangeRateFieldVal(this.fxContractFields);
		this.removeExchangeRateFieldVal(this.extraBoardRateFields);
		this.form.updateValueAndValidity();
	}

	setTooltipRadioButton(control, optValue, title){
		this.form.get(control)[FccGlobalConstant.OPTIONS].forEach(opt =>{
			if(opt.value === optValue){
				opt.title = title;
			}
		});

	}

	applyCurrencySymbol(currency, amount){
		let curSymbol;
		if(this.paramInitializerService.getCurrencySymbolDisplayEnabled()){
			curSymbol = this.commonService.getCurrSymbol(currency);
		} else {
			curSymbol = '';
		}
		if(curSymbol === currency){
			curSymbol = '';
		}
		return curSymbol + amount;
	}

	ngOnDestroy(): void {
		if (this.commonService.isNonEmptyValue(this.onChangeFTCurrency$)) {
			this.onChangeFTCurrency$.unsubscribe();
		}
	}
}
