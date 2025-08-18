import React, { useState } from "react";
import { Modal, Form, Button } from "react-bootstrap";
import { CldUploadWidget, CldImage } from "next-cloudinary";

export default function ProductFormModal({
  show,
  onHide,
  form,
  setForm,
  onSubmit,
  editingId,
}) {
  const [imagePreview, setImagePreview] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handlePriceChange = (i, field, value) => {
    const newPrices = [...form.prices];
    newPrices[i][field] = field === "price" ? Number(value) : value;
    setForm({ ...form, prices: newPrices });
  };

  const handleAddPrice = () => {
    setForm({ ...form, prices: [...form.prices, { label: "", price: 0 }] });
  };

  const handleUploadSuccess = (result) => {
    console.log(result)
    setForm({ ...form, image: result.info.secure_url });
    setImagePreview(result.info.secure_url);
  };

  return (
    <Modal show={show} onHide={onHide} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>{editingId ? "Edit Product" : "Add Product"}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form.Group className="mb-3">
          <Form.Label>Name</Form.Label>
          <Form.Control 
            name="name" 
            value={form.name} 
            onChange={handleChange} 
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Product Image</Form.Label>
          <CldUploadWidget
            uploadPreset="hnjkeb7w" // Replace with your actual upload preset
            onSuccess={handleUploadSuccess}
            options={{
              multiple: false,
              resourceType: "image",
              maxFileSize: 5000000, // 5MB
            }}
          >
            {({ open }) => {
              return (
                <div>
                  <Button variant="secondary" onClick={() => open()}>
                    Upload Image
                  </Button>
                  {imagePreview && (
                    <div className="mt-2">
                      <CldImage
                        width="200"
                        height="200"
                        src={imagePreview}
                        alt="Product preview"
                      />
                    </div>
                  )}
                </div>
              );
            }}
          </CldUploadWidget>
        </Form.Group>

        <Form.Label>Prices</Form.Label>
        {form.prices.map((p, idx) => (
          <div key={idx} className="d-flex mb-2 gap-2">
            <Form.Control
              placeholder="Label"
              value={p.label}
              onChange={(e) => handlePriceChange(idx, "label", e.target.value)}
            />
            <Form.Control
              placeholder="Price"
              type="number"
              value={p.price}
              onChange={(e) => handlePriceChange(idx, "price", e.target.value)}
            />
          </div>
        ))}
        <Button size="sm" onClick={handleAddPrice}>
          + Add Price
        </Button>

        <Form.Group className="mt-3">
          <Form.Label>Flavours (comma separated)</Form.Label>
          <Form.Control
            name="flavours"
            value={form.flavours.join(",")}
            onChange={(e) =>
              setForm({
                ...form,
                flavours: e.target.value.split(",").map((f) => f.trim()),
              })
            }
          />
        </Form.Group>

        <Form.Group className="mt-3">
          <Form.Check
            type="checkbox"
            label="Available"
            checked={form.isAvailable}
            onChange={(e) =>
              setForm({ ...form, isAvailable: e.target.checked })
            }
          />
        </Form.Group>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Cancel
        </Button>
        <Button variant="primary" onClick={() => onSubmit(form)}>
          {editingId ? "Update" : "Add"}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}