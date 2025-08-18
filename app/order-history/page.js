"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import Link from "next/link";
import OrderTable from "@/components/OrdersPage/OrderTable";
import OrderModal from "@/components/OrdersPage/OrderModal";
import DateFilter from "@/components/OrdersPage/DateFilter";
import PaginationControls from "@/components/OrdersPage/PaginationControls";
import { apiURL } from "@/constants/urls";

const PAGE_SIZE = 5;

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    fetchTodayOrders();
  }, []);

  const fetchTodayOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(`${apiURL}/orders`);
      setOrders(res.data);
      setPage(1);
    } catch {
      setError("Failed to fetch today's orders");
    }
    setLoading(false);
  };

  const fetchOrdersInRange = async () => {
    if (!startDate || !endDate) return alert("Please select both dates");
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(`${apiURL}/orders`, {
        params: { startDate, endDate },
      });
      setOrders(res.data);
      setPage(1);
    } catch {
      setError("Failed to fetch orders in range");
    }
    setLoading(false);
  };

  const handleDeleteOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to delete this order?")) return;
    try {
      await axios.delete(`${apiURL}/orders/${orderId}`);
      setOrders((prev) => prev.filter((o) => o._id !== orderId));
    } catch {
      setError("Failed to delete order");
    }
  };

  const totalPages = Math.ceil(orders.length / PAGE_SIZE);
  const paginatedOrders = orders.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  return (
    <div className="container my-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Orders History</h2>
        <Link href="/product-management" className="btn btn-primary">
          Manage Products
        </Link>
      </div>

      <DateFilter
        startDate={startDate}
        endDate={endDate}
        onStartChange={(e) => setStartDate(e.target.value)}
        onEndChange={(e) => setEndDate(e.target.value)}
        onFilter={fetchOrdersInRange}
        onToday={fetchTodayOrders}
      />

      {loading && <p>Loading orders...</p>}
      {error && <p className="text-danger">{error}</p>}
      {!loading && !error && paginatedOrders.length === 0 && (
        <p>No orders found.</p>
      )}

      {!loading && !error && paginatedOrders.length > 0 && (
        <>
          <OrderTable
            orders={paginatedOrders}
            page={page}
            pageSize={PAGE_SIZE}
            onView={setSelectedOrder}
            onDelete={handleDeleteOrder}
          />
          <PaginationControls
            page={page}
            totalPages={totalPages}
            onPrev={() => setPage((p) => p - 1)}
            onNext={() => setPage((p) => p + 1)}
          />
        </>
      )}

      {selectedOrder && (
        <OrderModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
        />
      )}
    </div>
  );
}
