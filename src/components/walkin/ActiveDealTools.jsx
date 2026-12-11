import PaymentRecord from "@/components/walkin/PaymentRecord";
import RedeemCodeBox from "@/components/walkin/RedeemCodeBox";
import WalkInLedger from "@/components/walkin/WalkInLedger";

// Everything below the Active card's control strip: payment, the walk-in sheet, manual redeem.
export default function ActiveDealTools({ deal }) {
  return (
    <div className="mt-4">
      <PaymentRecord deal={deal} />
      <WalkInLedger deal={deal} />

      <div className="mt-4">
        <RedeemCodeBox />
      </div>
    </div>
  );
}