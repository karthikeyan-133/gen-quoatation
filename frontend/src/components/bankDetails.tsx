// src/components/BankDetails.tsx
import { useEffect, useState } from "react";
import { getQuotationById, updateBankDetails } from "../api/quotationApi";

interface Props {
  quotationId: string;
}

const predefinedBanks = [
  {
    bankName: "RAK Bank",
    accountNumber: "0192060557001",
    ibanNumber: "AE800400000192060557001",
  },
  {
    bankName: "Dubai Islamic Bank",
    accountNumber: "1234567890",
    ibanNumber: "AE560260000123456789000",
  },
  {
    bankName: "Emirates NBD",
    accountNumber: "9876543210",
    ibanNumber: "AE450260000987654321001",
  },
];

const BankDetails = ({ quotationId }: Props) => {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [ibanNumber, setIbanNumber] = useState("");

  useEffect(() => {
    const loadBank = async () => {
      const res = await getQuotationById(quotationId);
      const bank = res.data?.bankDetails;

      if (bank?.bankName) {
        setBankName(bank.bankName);
        setAccountNumber(bank.accountNumber);
        setIbanNumber(bank.ibanNumber);

        const matchIndex = predefinedBanks.findIndex(
          (b) => b.bankName === bank.bankName
        );

        if (matchIndex >= 0) setSelectedIndex(matchIndex);
      }
    };

    loadBank();
  }, [quotationId]);

  const handleSelect = async (index: number) => {
    setSelectedIndex(index);

    const selected = predefinedBanks[index];

    setBankName(selected.bankName);
    setAccountNumber(selected.accountNumber);
    setIbanNumber(selected.ibanNumber);

    await updateBankDetails(quotationId, {
      bankName: selected.bankName,
      accountNumber: selected.accountNumber,
      ibanNumber: selected.ibanNumber,
    });
  };

  return (
    <div className="bg-white shadow-lg rounded-lg p-8 border-l-4 border-teal-700">
      <h2 className="text-xl font-semibold text-slate-700 mb-6">
        Our Bank Details
      </h2>

      {/* SELECT BANK */}
      <div className="mb-6">
        <label className="block font-medium text-gray-700 mb-2">
          Select Bank
        </label>

        <select
          value={selectedIndex}
          onChange={(e) => handleSelect(Number(e.target.value))}
          className="w-full border border-gray-300 rounded-md p-3"
        >
          {predefinedBanks.map((bank, index) => (
            <option key={index} value={index}>
              {bank.bankName}
            </option>
          ))}
        </select>
      </div>

      {/* SHOW SELECTED BANK DETAILS */}
      <div className="space-y-4 text-gray-700">
        <div className="flex gap-4">
          <div className="w-40 font-medium">Bank Name</div>
          <div>:</div>
          <div>{bankName}</div>
        </div>

        <div className="flex gap-4">
          <div className="w-40 font-medium">Account Number</div>
          <div>:</div>
          <div className="font-semibold">{accountNumber}</div>
        </div>

        <div className="flex gap-4">
          <div className="w-40 font-medium">IBAN Number</div>
          <div>:</div>
          <div>{ibanNumber}</div>
        </div>
      </div>
    </div>
  );
};

export default BankDetails;
