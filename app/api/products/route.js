import { NextResponse } from "next/server";
import Product from "@/models/Product";
import connectDB from "@/lib/connectDB";
import { uploadMiddleware } from "@/lib/uploadMiddleware";

// GET all products
export async function GET() {
  await connectDB();
  try {
    const products = await Product.find().sort({ name: 1 });
    return NextResponse.json(products);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST new product
export async function POST(request) {
  await connectDB();

  try {
    // We need to handle the request differently for Multer
    const productData = await request.json();

    const product = await new Promise((resolve, reject) => {
      uploadMiddleware(request, {}, async (err) => {
        if (err) return reject(err);

        console.log(typeof productData.prices);
        try {
          const data = {
            name: productData.name,
            prices: productData.prices,
            flavours: productData.flavours,
            isAvailable: productData.isAvailable,
            image: productData.image,
          };

          const product = new Product(data);
          await product.save();
          resolve(product);
        } catch (error) {
          reject(error);
        }
      });
    });

    return NextResponse.json(product, { status: 201 });
  } catch (err) {
    console.error("Error creating product:", err);
    return NextResponse.json(
      { error: err.message || "Failed to create product" },
      { status: 400 }
    );
  }
}

// PUT update product
export async function PUT(request) {
  await connectDB();

  try {
    const productData = await request.json();

    const updateData = {
      name: productData.name,
      prices: productData.prices,
      flavours: productData.flavours,
      isAvailable: productData.isAvailable,
      image: productData.image,
    };

    const updatedProduct = await Product.findByIdAndUpdate(
      productData.id,
      updateData,
      { new: true }
    );

    if (!updatedProduct) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json(updatedProduct);
  } catch (err) {
    console.error("Error updating product:", err);
    return NextResponse.json(
      { error: err.message || "Failed to update product" },
      { status: 400 }
    );
  }
}
