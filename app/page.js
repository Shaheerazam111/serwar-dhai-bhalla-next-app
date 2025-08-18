"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import ProductModal from "@/components/OrderScreen/ProductModal";
import ProductGrid from "@/components/OrderScreen/ProductGrid";
import CartModal from "@/components/OrderScreen/CartModal";
import Link from "next/link";
import { apiURL, imagesURL } from "@/constants/urls";
import {
  saveProductToLocal,
  getAllLocalProducts,
  clearLocalProducts,
} from "@/lib/indexedDB";

const OFFLINE_ORDERS_KEY = "offline_orders";

export default function OrderScreen() {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showProductModal, setShowProductModal] = useState(false);
  const [showCartModal, setShowCartModal] = useState(false);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);

  const [nextInvoiceNumber, setNextInvoiceNumber] = useState(null);

  useEffect(() => {
    if (showCartModal) {
      let lastLocal = localStorage.getItem("lastInvoiceNumber");

      if (!lastLocal) {
        fetchNextInvoiceNumber();
      } else {
        const [num, month, year] = lastLocal.split("-");
        const next =
          String(parseInt(num, 10) + 1).padStart(6, "0") + `-${month}-${year}`;
        setNextInvoiceNumber(next);
        localStorage.setItem("lastInvoiceNumber", next);
      }
    }
  }, [showCartModal]);

  const fetchNextInvoiceNumber = async () => {
    try {
      const response = await fetch("/api/next-invoice");
      const data = await response.json();
      setNextInvoiceNumber(data.nextInvoiceNumber);
      localStorage.setItem("lastInvoiceNumber", data.nextInvoiceNumber);
    } catch (error) {
      console.error("Error fetching invoice number:", error);
      setNextInvoiceNumber("TEMP-000000");
    }
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get(`${apiURL}/products`);
        setProducts(res.data);
        // Cache products in IndexedDB
        await clearLocalProducts();
        for (let product of res.data) {
          await saveProductToLocal(product);
        }
      } catch (error) {
        console.error("Online fetch failed, trying local cache:", error);
        const localProducts = await getAllLocalProducts();
        setProducts(localProducts);
        toast("You are offline. Showing cached products.");
      }
    };
    fetchProducts();
  }, []);

  const addToCart = (item) => {
    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex(
        (i) =>
          i.productId === item.productId &&
          i.flavour === item.flavour &&
          i.priceType === item.priceType
      );

      if (existingIndex >= 0) {
        const updated = [...prevCart];
        updated[existingIndex].quantity += item.quantity;
        return updated;
      } else {
        return [...prevCart, item];
      }
    });

    // Show toast outside of state update
    if (
      cart.some(
        (i) =>
          i.productId === item.productId &&
          i.flavour === item.flavour &&
          i.priceType === item.priceType
      )
    ) {
      toast.success("Updated quantity in cart", { id: "update-item" });
    } else {
      toast.success("Added to cart", { id: "add-item" });
    }
  };

  const removeFromCart = (index) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
    toast("Removed item from cart", { id: "remove-item" });
  };
  const changeQuantity = (index, newQuantity) => {
    if (newQuantity < 1) return;
    setCart((prev) => {
      const updated = [...prev];
      updated[index].quantity = newQuantity;
      toast.success("Quantity updated", { id: "quantity-update" });
      return updated;
    });
  };

  const saveOrderOffline = (order) => {
    const existing = JSON.parse(localStorage.getItem(OFFLINE_ORDERS_KEY)) || [];
    const orderWithId = { ...order, _offlineId: Date.now() };
    existing.push(orderWithId);
    localStorage.setItem(OFFLINE_ORDERS_KEY, JSON.stringify(existing));
    toast("Order saved offline", { id: "offline-order" });
  };

  const syncOfflineOrders = async () => {
    if (!navigator.onLine) return;

    let offlineOrders =
      JSON.parse(localStorage.getItem(OFFLINE_ORDERS_KEY)) || [];
    if (offlineOrders.length === 0) return;

    const syncedIds = [];

    for (let order of offlineOrders) {
      try {
        await axios.post(`${apiURL}/orders`, order);
        syncedIds.push(order._offlineId);
        toast.success("Offline order synced", { id: "synced-order" });
      } catch (error) {
        toast.error("Failed to sync some offline orders");
        console.error("Failed to sync order:", error);
        break;
      }
    }

    if (syncedIds.length > 0) {
      offlineOrders = offlineOrders.filter(
        (order) => !syncedIds.includes(order._offlineId)
      );
      localStorage.setItem(OFFLINE_ORDERS_KEY, JSON.stringify(offlineOrders));
    }
  };

  useEffect(() => {
    syncOfflineOrders();

    window.addEventListener("online", syncOfflineOrders);
    return () => {
      window.removeEventListener("online", syncOfflineOrders);
    };
  }, []);

  const handlePay = async () => {
    const orderPayload = {
      items: cart,
      total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
      invoiceNumber: nextInvoiceNumber,
      createdAt: new Date(),
    };

    if (cart.length === 0) {
      toast.error("Cart is empty", { id: "empty-cart" });
      return;
    }

    if (navigator.onLine) {
      try {
        setLoading(true);
        await axios.post(`${apiURL}/orders`, orderPayload);
        toast.success("Order placed successfully!");
        setCart([]);
        setShowCartModal(false);
      } catch (error) {
        toast.error("Failed to place order online. Saving offline...");
        saveOrderOffline(orderPayload);
        setCart([]);
        setShowCartModal(false);
      } finally {
        setLoading(false);
      }
    } else {
      toast("You are offline. Order saved locally and will sync when online.");
      saveOrderOffline(orderPayload);
      setCart([]);
      setShowCartModal(false);
    }
  };

  return (
    <div className="container my-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="mb-0 text-center">SR</h1>
          <h2 className="mb-0 text-center" style={{ marginTop: "-8px" }}>
            <i>Foods</i>
          </h2>
          <h6>Sarwar Dahi Bhaly</h6>
        </div>
        <Link href="/order-history" className="btn btn-primary mb-3">
          Order History
        </Link>
      </div>
      <hr className="mb-4" />
      <ProductGrid
        products={products.filter((p) => p.isAvailable)}
        onProductClick={(product) => {
          setSelectedProduct(product);
          setShowProductModal(true);
        }}
      />

      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          show={showProductModal}
          onClose={() => setShowProductModal(false)}
          onAddToCart={addToCart}
        />
      )}

      <button
        type="button"
        className="btn btn-primary rounded-circle position-fixed"
        style={{
          width: "56px",
          height: "56px",
          bottom: "20px",
          right: "20px",
          fontSize: "24px",
        }}
        onClick={() => setShowCartModal(true)}
        title="View Cart"
      >
        🛒
      </button>

      <CartModal
        show={showCartModal}
        onClose={() => setShowCartModal(false)}
        cart={cart}
        onRemove={removeFromCart}
        onQuantityChange={changeQuantity}
        onPay={handlePay}
        loading={loading}
        invoiceNumber={nextInvoiceNumber}
      />
    </div>
  );
}
