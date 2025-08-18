"use client";
import { printReceipt } from "@/utils/printReceipt";
import { Button } from "react-bootstrap";

export default function CartModal({
  show,
  onClose,
  cart,
  onRemove,
  onQuantityChange,
  onPay,
  loading,
  invoiceNumber
}) {

  if (!show) return null;

  const totalAmount = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const handlePrint = (type) => {
    const isCustomerCopy = type === "customer";
    printReceipt(
      cart,
      totalAmount,
      isCustomerCopy ? "For Customer" : "For Kitchen",
      isCustomerCopy,
      new Date(),
      invoiceNumber
    );
  };

  return (
    <div
      className="modal modal-lg show d-block"
      tabIndex="-1"
      role="dialog"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
    >
      <div className="modal-dialog modal-dialog-scrollable" role="document">
        <div className="modal-content">
          <div className="modal-header">
            <h3 className="modal-title">Your Cart</h3>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
              aria-label="Close"
            />
          </div>

          <div className="modal-body">
            {invoiceNumber && (
              <div className="mb-3">
                <h5>Invoice Number: {invoiceNumber}</h5>
              </div>
            )}

            {cart.length === 0 ? (
              <p>Your cart is empty.</p>
            ) : (
              cart.map((item, idx) => (
                <div
                  key={`${item.name}-${idx}`}
                  className="d-flex align-items-center mb-3 border-bottom pb-2"
                >
                  <img
                    src={`${item.image}`}
                    alt={item.name}
                    className="rounded-circle"
                    style={{ width: "60px", height: "60px", objectFit: "cover" }}
                  />
                  <div className="ms-3 flex-grow-1">
                    <h4 className="fw-semibold">{item.name}</h4>
                    {item.flavor && <h5 className="text-muted">{item.flavor}</h5>}
                    <h5>
                      {item.priceType} - (Rs {item.price.toFixed(2)}) /-
                    </h5>
                  </div>
                  <div
                    className="input-group input-group-sm"
                    style={{ width: "100px" }}
                  >
                    <button
                      className="btn btn-outline-secondary"
                      type="button"
                      onClick={() => onQuantityChange(idx, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min="1"
                      className="form-control text-center"
                      value={item.quantity}
                      onChange={(e) => {
                        const value = parseInt(e.target.value);
                        onQuantityChange(idx, isNaN(value) || value < 1 ? 1 : value);
                      }}
                    />
                    <button
                      className="btn btn-outline-secondary"
                      type="button"
                      onClick={() => onQuantityChange(idx, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm ms-2"
                    onClick={() => onRemove(idx)}
                  >
                    &times;
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="modal-footer d-flex flex-column">
            <div className="fw-bold fs-5 mb-3">
              Total: Rs {totalAmount.toFixed(2)} /-
            </div>
            <div className="d-flex flex-wrap gap-2 justify-content-between w-100">
              <Button
                variant="primary"
                onClick={() => handlePrint('customer')}
                disabled={cart.length === 0 || !invoiceNumber}
              >
                Print Customer Copy
              </Button>
              <Button
                variant="success"
                onClick={onPay}
                disabled={cart.length === 0 || loading || !invoiceNumber}
              >
                {loading ? 'Processing...' : 'Pay Now'}
              </Button>
              <Button
                variant="primary"
                onClick={() => handlePrint('kitchen')}
                disabled={cart.length === 0 || !invoiceNumber}
              >
                Print Kitchen Copy
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}