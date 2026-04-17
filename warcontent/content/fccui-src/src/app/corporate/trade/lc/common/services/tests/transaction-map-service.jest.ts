import { TransactionDetailsMap } from "../transaction-map.service";
import { TransactionDetails } from '../../../../../../common/model/TransactionDetails';

/***
 *  To test Isolated tests
 */
describe('Transaction Map Service', ()=>{
  let transactionDetailservice: TransactionDetailsMap;
  let transaction: TransactionDetails| undefined;
  let newTransaction: TransactionDetails| undefined;
  beforeEach(()=> {
    transactionDetailservice = new TransactionDetailsMap();
     transaction = {
      subTnxType: "13",
      tnxTypeCode: "01",
      transactionTab: true,
      eventTab: false,
      tnxStatCode: true,
      actionReqCode: "12",
      prodStatCode: "10",
      isMaster: false,
      stateType: "transaction",
      productCode: "LC"
    };

    newTransaction = {
      subTnxType: "14",
      tnxTypeCode: "01",
      transactionTab: true,
      eventTab: false,
      tnxStatCode: true,
      actionReqCode: "12",
      prodStatCode: "10",
      isMaster: false,
      stateType: "transaction",
      productCode: "LC"
    };
  });

  it('should Have no details in the Map to start with', ()=>{
    expect(transactionDetailservice.transactionDetailsMap).toBe(undefined);
  });

  it('Adding a Transaction should add it to Map', ()=>{
    const referenceNumber:any = 'LC45678345645';
    transactionDetailservice.initializeMaps(referenceNumber, transaction);
    expect((transactionDetailservice.transactionDetailsMap).size).toBe(1);
  });
  it('Contains the object key entered', ()=>{
    const referenceNumber:any = 'LC45678345645';
    transactionDetailservice.initializeMaps(referenceNumber, transaction);
    const referenceNumber2:any = 'LC45678345646';
    transactionDetailservice.setMapValue(referenceNumber2, newTransaction);
    expect(transactionDetailservice.getSingleTransaction(referenceNumber2)).toMatchObject(newTransaction);
  });
 
});