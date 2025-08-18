import { printReceipt } from "@/utils/printReceipt";
import React from "react";
import { Button } from "react-bootstrap";

export default function OrderModal({ order, onClose }) {
  if (!order) return null;

  const totalQty = order.items.reduce((sum, i) => sum + i.quantity, 0);
  const totalAmount = order.items.reduce(
    (sum, i) => sum + i.quantity * i.price,
    0
  );

  const handlePrint = (type) => {
    const isCustomerCopy = type === "customer";
    printReceipt(
      order.items,
      totalAmount,
      isCustomerCopy ? "For Customer" : "For Kitchen",
      isCustomerCopy,
      order.createdAt,
      order.invoiceNumber
    );
  };

  return (
    <div
      className="modal show fade d-block"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
    >
      <div className="modal-dialog modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Order Details</h5>
            <button className="btn-close" onClick={onClose} />
          </div>
          <div className="modal-body">
            <p>
              <strong>Invoice Number:</strong> {order.invoiceNumber}
            </p>
            <p>
              <strong>Created At:</strong>{" "}
              {new Date(order.createdAt).toLocaleString()}
            </p>
            <p>
              <strong>Total Quantity:</strong> {totalQty}
            </p>
            <p>
              <strong>Total Amount:</strong> Rs {totalAmount.toFixed(2)} /-
            </p>
            <hr />
            <ul className="list-group">
              {order.items.map((item, idx) => (
                <li
                  key={idx}
                  className="list-group-item d-flex align-items-center"
                >
                  <img
                    src={`${item.image}`}
                    alt={item.name}
                    width={40}
                    height={40}
                    className="me-3 rounded"
                  />
                  <div>
                    <strong>{item.name}</strong>
                    <br />
                    <small className="text-muted">
                      {item.priceType} - Rs {item.price.toFixed(2)} /- | Qty:{" "}
                      {item.quantity}
                    </small>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={onClose}>
              Close
            </button>
            <Button
              className="btn btn-primary"
              onClick={() => handlePrint("customer")}
            >
              Print Customer Receipts
            </Button>
            <Button
              className="btn btn-primary"
              onClick={() => handlePrint("kitchen")}
            >
              Print Kitchen Receipts
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
