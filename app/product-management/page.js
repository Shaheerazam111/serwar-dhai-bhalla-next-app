"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import ProductFormModal from "@/components/ProductManagement/ProductFormModal";
import ProductTable from "@/components/ProductManagement/ProductTable";
import Link from "next/link";
import { apiURL } from "@/constants/urls";
import {
  saveProductToLocal,
  getAllLocalProducts,
  deleteLocalProduct,
} from "@/lib/indexedDB";

export default function ProductManagement() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    name: "",
    image: "",
    prices: [{ label: "", price: 0 }],
    flavours: [],
    isAvailable: true,
  });
  const [show, setShow] = useState(false);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchProducts();
    setupOnlineSync();
  }, []);

  const fetchProducts = async () => {
    if (navigator.onLine) {
      try {
        const res = await axios.get(`${apiURL}/products`);
        setProducts(res.data);
        // Cache products in IndexedDB
        for (let product of res.data) {
          await saveProductToLocal(product);
        }
      } catch (err) {
        console.error("Error fetching products online:", err);
        toast.error("Error fetching products from server");
      }
    } else {
      const localData = await getAllLocalProducts();
      setProducts(localData);
      toast("You are offline. Showing local products.");
    }
  };

  const setupOnlineSync = () => {
    const syncLocalData = async () => {
      const localData = await getAllLocalProducts();

      for (let item of localData) {
        try {
          const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(item._id);

          if (isValidObjectId) {
            const { data: serverItem } = await axios.get(
              `${apiURL}/products/${item._id}`
            );

            if (item.isAvailable !== serverItem.isAvailable) {
              await axios.patch(`${apiURL}/products/${item._id}`);
              toast.success(`Synced availability for ${item.name}`);
            }

            await axios.put(`${apiURL}/products/${item._id}`, item);
            toast.success(`Synced updated product: ${item.name}`);
          } else {
            const { _id, ...dataWithoutId } = item;
            const res = await axios.post(`${apiURL}/products`, dataWithoutId);
            await deleteLocalProduct(_id);
            await saveProductToLocal(res.data);
            toast.success(`Synced new product: ${item.name}`);
          }
        } catch (err) {
          console.error("Sync failed for", item._id, err);
          toast.error(`Sync failed for ${item.name}`);
        }
      }

      fetchProducts();
    };

    const onOnline = () => {
      console.log("Back online. Syncing...");
      toast.loading("Back online. Syncing products...");
      syncLocalData()
        .then(() => toast.dismiss())
        .catch(() => toast.dismiss());
    };

    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  };

  const handleSubmit = async (formData) => {
    try {
      const productPayload = {
        name: formData.name,
        prices: formData.prices,
        flavours: formData.flavours,
        isAvailable: formData.isAvailable,
        image: formData.image, // This will be the Cloudinary URL
      };

      if (navigator.onLine) {
        if (editingId) {
          productPayload.id = editingId;
          await axios.put(`${apiURL}/products`, productPayload);
          toast.success("Product updated successfully");
        } else {
          const res = await axios.post(`${apiURL}/products`, productPayload);
          await saveProductToLocal(res.data);
          toast.success("Product created successfully");
        }
      } else {
        // Offline handling
        const productToSave = {
          ...productPayload,
          _id: editingId || crypto.randomUUID(),
          // For offline, we store the image as a string (URL or filename)
          image:
            typeof formData.image === "string"
              ? formData.image
              : "no-image.jpg",
        };
        await saveProductToLocal(productToSave);
        toast.success(
          editingId ? "Product updated locally" : "Product saved locally"
        );
      }

      // Reset form
      setForm({
        name: "",
        image: "",
        prices: [{ label: "", price: 0 }],
        flavours: [],
        isAvailable: true,
      });
      setEditingId(null);
      setShow(false);
      fetchProducts();
    } catch (err) {
      console.error("Error submitting form:", err);
      toast.error("Failed to submit product");
    }
  };

  const handleEdit = (product) => {
    setForm(product);
    setEditingId(product._id);
    setShow(true);
  };

  const handleDelete = async (id) => {
    if (navigator.onLine) {
      try {
        await axios.delete(`${apiURL}/products/${id}`);
        toast.success("Product deleted successfully");
      } catch (err) {
        console.error("Error deleting online:", err);
        toast.error("Failed to delete product online");
      }
    }
    await deleteLocalProduct(id);
    fetchProducts();
  };

  const handleToggleAvailability = async (product) => {
    const updatedProduct = {
      ...product,
      isAvailable: !product.isAvailable,
    };

    if (navigator.onLine) {
      try {
        await axios.patch(`${apiURL}/products/${product._id}`);
        toast.success(`Availability toggled for ${product.name}`);
      } catch (err) {
        console.error("Online toggle failed, saving locally:", err);
        toast.error(`Failed to toggle availability for ${product.name} online`);
      }
    }

    await saveProductToLocal(updatedProduct);
    fetchProducts();
  };

  const handleAddClick = () => {
    setForm({
      name: "",
      image: "",
      prices: [{ label: "", price: 0 }],
      flavours: [],
      isAvailable: true,
    });
    setEditingId(null);
    setShow(true);
  };

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center">
        <h2>Product Management</h2>
        <div>
          <button className="btn btn-primary" onClick={handleAddClick}>
            Add Product
          </button>
          <Link href="/" className="btn btn-secondary ms-2">
            Back
          </Link>
        </div>
      </div>

      <ProductTable
        products={products}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onToggle={handleToggleAvailability}
      />

      <ProductFormModal
        show={show}
        onHide={() => setShow(false)}
        form={form}
        setForm={setForm}
        onSubmit={handleSubmit}
        editingId={editingId}
      />
    </div>
  );
}
