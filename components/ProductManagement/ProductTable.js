import React from "react";
import { Table, Button } from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash, faPen, faTrash } from "@fortawesome/free-solid-svg-icons";
import { imagesURL } from "../../constants/urls";

export default function ProductTable({ products, onEdit, onDelete, onToggle }) {
  return (
    <Table striped bordered hover className="mt-3">
      <thead>
        <tr>
          <th className="centered-cell">Image</th>
          <th className="centered-cell">Name</th>
          <th className="centered-cell">Prices</th>
          <th className="centered-cell">Flavours</th>
          <th className="centered-cell">Actions</th>
        </tr>
      </thead>
      <tbody>
        {products.map((p) => (
          <tr key={p._id}>
            <td className="centered-cell">
              {p.image && (
                <img
                  src={`${p.image}`}
                  alt={p.name}
                  className="rounded-circle"
                  style={{ width: "100px", height: "100px" }}
                />
              )}
            </td>
            <td className="centered-cell">{p.name}</td>
            <td className="centered-cell">
              {p.prices.map((price, idx) => (
                <div key={idx}>
                  {price.label}: {price.price}
                </div>
              ))}
            </td>
            <td className="centered-cell">{p.flavours.join(", ")}</td>
            <td className="centered-cell">
              <Button variant="warning" size="sm" onClick={() => onEdit(p)} className="me-1">
                <FontAwesomeIcon icon={faPen} />
              </Button>
              {/* <Button variant="danger" size="sm" onClick={() => onDelete(p._id)} className="me-1">
                <FontAwesomeIcon icon={faTrash} />
              </Button> */}
              <Button
                variant={p.isAvailable ? "success" : "secondary"}
                size="sm"
                onClick={() => onToggle(p)}
              >
                <FontAwesomeIcon icon={p.isAvailable ? faEye : faEyeSlash} />
              </Button>
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
