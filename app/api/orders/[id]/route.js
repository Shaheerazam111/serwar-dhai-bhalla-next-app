import { NextResponse } from "next/server";
import Order from "@/models/Order";
import connectDB from "@/lib/connectDB";

// PUT update order
export async function PUT(request, { params }) {
  await connectDB();
  try {
    const { id } = await params;
    const { ...updateData } = await request.json();
    const updatedOrder = await Order.findByIdAndUpdate(id, updateData, {
      new: true,
    });
    return NextResponse.json(updatedOrder);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// DELETE order
export async function DELETE(request, { params }) {
  await connectDB();
  try {
    const { id } = await params;
    await Order.findByIdAndDelete(id);
    return NextResponse.json({ message: "Order deleted" });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
