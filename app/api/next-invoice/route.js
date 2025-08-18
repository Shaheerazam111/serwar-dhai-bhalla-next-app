import { NextResponse } from "next/server";
import Order from "@/models/Order";
import connectDB from "@/lib/connectDB";

export async function GET() {
  await connectDB();
  
  try {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = String(now.getFullYear()).slice(-2);
    
    // Find the last order for current month/year
    const lastOrder = await Order.findOne(
      { 
        invoiceNumber: { 
          $regex: new RegExp(`-${month}-${year}$`) 
        } 
      },
      { invoiceNumber: 1 },
      { sort: { createdAt: -1 } }
    ).lean();
    
    let sequence = 1;
    if (lastOrder && lastOrder.invoiceNumber) {
      const lastSeq = parseInt(lastOrder.invoiceNumber.split('-')[0]);
      sequence = lastSeq + 1;
    }
    
    // Format the next invoice number
    const nextInvoiceNumber = `${String(sequence).padStart(6, '0')}-${month}-${year}`;
    
    return NextResponse.json({ 
      nextInvoiceNumber,
      currentSequence: sequence,
      month,
      year 
    });
    
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Failed to generate next invoice number" },
      { status: 500 }
    );
  }
}