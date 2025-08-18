'use client';
import { useState } from "react";

export default function ProductModal({ product, show, onClose, onAddToCart }) {
  const [selectedFlavor, setSelectedFlavor] = useState(
    product.flavours?.[0] || null
  );
  const [selectedPrice, setSelectedPrice] = useState(null);

  if (!show) return null;

  return (
    <div
      className="modal show d-block"
      tabIndex="-1"
      role="dialog"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
    >
      <div className="modal-dialog" role="document">
        <div className="modal-content">
          <div className="modal-header">
            <h3 className="modal-title">{product.name}</h3>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
              aria-label="Close"
            />
          </div>

          <div className="modal-body">
            <div>
              <h6>Flavors:</h6>
              {product.flavours.length > 0 ? (
                product.flavours.map((flavor) => (
                  <div className="form-check form-check-inline" key={flavor}>
                    <input
                      className="form-check-input"
                      type="radio"
                      name="flavor"
                      id={`flavor-${flavor}`}
                      value={flavor}
                      checked={selectedFlavor === flavor}
                      onChange={() => setSelectedFlavor(flavor)}
                    />
                    <label
                      className="form-check-label"
                      htmlFor={`flavor-${flavor}`}
                    >
                      {flavor}
                    </label>
                  </div>
                ))
              ) : (
                <p>No flavors available</p>
              )}
            </div>

            <div className="mt-3">
              <h6>Prices:</h6>
              {product.prices.map(({ label, price }, idx) => (
                <div className="form-check form-check-inline" key={idx}>
                  <input
                    className="form-check-input"
                    type="radio"
                    name="price"
                    id={`price-${idx}`}
                    value={label}
                    checked={selectedPrice === label}
                    onChange={() => setSelectedPrice(label)}
                  />
                  <label className="form-check-label" htmlFor={`price-${idx}`}>
                    {label} - Rs {price.toFixed(2)} /-
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onAddToCart({
                  productId: product._id,
                  name: product.name,
                  image: product.image,
                  flavour: selectedFlavor,
                  price: selectedPrice
                    ? product.prices.find((p) => p.label === selectedPrice)
                        .price
                    : 0,
                  priceType: selectedPrice
                    ? product.prices.find((p) => p.label === selectedPrice)
                        .label
                    : "N/A",
                  quantity: 1,
                });
                setSelectedFlavor(null);
                setSelectedPrice(null);
                onClose();
              }}
              disabled={
                (product.flavours?.length > 0 && !selectedFlavor) ||
                !selectedPrice
              }
            >
              Add to Cart
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}