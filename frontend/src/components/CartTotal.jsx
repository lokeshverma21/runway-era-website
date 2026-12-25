import { useSelector } from "react-redux";
import { formatMoney } from "@/utils/productUtils";

const SHIPPING_FEE = 10;

function CartTotal() {
  const cartAmount = useSelector((state) => state.cart.totalPrice);
  const currency = useSelector((state) => state.currency?.currency ?? "$");
  const hasItems = cartAmount > 0;
  const total = hasItems ? cartAmount + SHIPPING_FEE : 0;

  return (
    <div className="w-full">
      <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-foreground">
        Order Summary
      </h2>

      <div className="flex flex-col gap-3 text-sm text-foreground-muted">
        <div className="flex items-center justify-between">
          <span>Subtotal</span>
          <span className="font-medium text-foreground">
            {currency}
            {formatMoney(cartAmount)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span>Shipping Fee</span>
          <span className="font-medium text-foreground">
            {hasItems ? `${currency}${formatMoney(SHIPPING_FEE)}` : `${currency}0.00`}
          </span>
        </div>
        <div className="h-px w-full bg-border" />
        <div className="flex items-center justify-between text-base text-foreground">
          <span className="font-medium">Total</span>
          <span className="font-semibold">
            {currency}
            {formatMoney(total)}
          </span>
        </div>
      </div>
    </div>
  );
}

export default CartTotal;
