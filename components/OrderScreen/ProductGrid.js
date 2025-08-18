'use client';

export default function ProductGrid({ products, onProductClick }) {
  return (
    <div className="row g-3">
      {products.map((product) => (
        <div
          key={product._id}
          className="col-6 col-md-3 col-lg-3 d-flex flex-column align-items-center"
        >
          <div
            className="rounded-circle border border-secondary overflow-hidden d-flex justify-content-center align-items-center"
            style={{ width: "96px", height: "96px", cursor: "pointer" }}
            onClick={() => onProductClick(product)}
          >
            <img
              src={`${product.image}`}
              alt={product.name}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
          <h5 className="mt-2 fw-semibold text-center">{product.name}</h5>
        </div>
      ))}
    </div>
  );
}