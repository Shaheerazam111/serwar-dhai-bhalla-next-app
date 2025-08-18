'use client';
import { Container, Alert } from "react-bootstrap";

export default function Payment() {
  return (
    <Container className="d-flex flex-column justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
      <div className="text-center p-4 border rounded" style={{ maxWidth: '500px', width: '100%' }}>
        <h2 className="mb-3">Payment Required</h2>
        <Alert variant="danger" className="mb-4">
          Your Website access is currently suspended due to unpaid invoices.
        </Alert>
      </div>
    </Container>
  );
}