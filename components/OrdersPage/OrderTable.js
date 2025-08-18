import React from "react";

export default function OrderTable({
  orders,
  page,
  pageSize,
  onView,
  onDelete,
}) {
  const grandTotal = orders.reduce((total, order) => {
    const orderTotal = order.items.reduce(
      (sum, item) => sum + item.quantity * item.price,
      0
    );
    return total + orderTotal;
  }, 0);

  return (
    <>
      <div>
        <div className="text-end mb-3">
          <strong>Grand Total: Rs {grandTotal.toFixed(2)} /-</strong>
        </div>
      </div>
      <table className="table table-striped table-bordered">
        <thead className="table-dark">
          <tr>
            <th>#</th>
            <th>Created At</th>
            <th>Items</th>
            <th>Total Qty</th>
            <th>Order Total</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order, idx) => {
            const totalQty = order.items.reduce(
              (sum, i) => sum + i.quantity,
              0
            );
            const orderTotal = order.items.reduce(
              (sum, i) => sum + i.quantity * i.price,
              0
            );
            return (
              <tr key={order._id}>
                <td>{order.invoiceNumber}</td>
                <td>{new Date(order.createdAt).toLocaleString()}</td>
                <td>
                  {order.items.map((item, i) => (
                    <div
                      key={i}
                      className="d-flex align-items-center mb-2"
                      style={{ gap: "10px" }}
                    >
                      <img
                        src={`${item.image}`}
                        alt={item.name}
                        width={30}
                        height={30}
                        className="rounded"
                      />
                      <div>
                        <strong>{item.name}</strong>{" "}
                        {item.flavour && <span>({item.flavour})</span>}
                        <br />
                        <small className="text-muted">
                          {item.priceType} - Rs {item.price.toFixed(2)} | Qty:{" "}
                          {item.quantity} | Total: Rs{" "}
                          {(item.price * item.quantity).toFixed(2)} /-
                        </small>
                      </div>
                    </div>
                  ))}
                </td>
                <td>{totalQty}</td>
                <td>Rs {orderTotal.toFixed(2)}</td>
                <td>
                  <button
                    className="btn btn-outline-info btn-sm me-2"
                    onClick={() => onView(order)}
                  >
                    View
                  </button>
                  <button
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => onDelete(order._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}
