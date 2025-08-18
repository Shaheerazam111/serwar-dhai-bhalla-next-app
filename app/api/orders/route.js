import { NextResponse } from "next/server";
import Order from "@/models/Order";
import connectDB from "@/lib/connectDB";

// GET orders (today or by date range)
export async function GET(request) {
  await connectDB();
  const { searchParams } = new URL(request.url);
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");

  try {
    if (startDate && endDate) {
      const orders = await Order.find({
        createdAt: {
          $gte: new Date(startDate),
          $lte: new Date(endDate),
        },
      });
      return NextResponse.json(orders);
    } else {
      // Today's orders
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const end = new Date();
      end.setHours(23, 59, 59, 999);
      const orders = await Order.find({
        createdAt: { $gte: start, $lte: end },
      });
      return NextResponse.json(orders);
    }
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST new order
export async function POST(request) {
  await connectDB();
  try {
    const orderData = await request.json();
    console.log("Before save:", orderData);
    const order = new Order(orderData);
    await order.save();
    console.log("Mongoose doc:", order);

    return NextResponse.json(order, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
