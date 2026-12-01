import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getAdminFromRequest } from "@/lib/admin";
import { Feedback } from "@/models/Feedback";
import { Order } from "@/models/Order";

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

export async function GET(request: Request) {
  try {
    const admin = getAdminFromRequest(request);
    if (!admin) {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }

    const url = new URL(request.url);
    const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
    const limit = Math.min(
      MAX_LIMIT,
      Math.max(1, Number(url.searchParams.get("limit")) || DEFAULT_LIMIT),
    );
    const skip = (page - 1) * limit;

    await connectDB();

    const [total, orders] = await Promise.all([
      Order.countDocuments(),
      Order.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    ]);

    const orderNumbers = orders.map((order) => order.orderNumber);
    const submittedFeedback = await Feedback.find({
      orderNumber: { $in: orderNumbers },
    })
      .select("orderNumber")
      .lean();
    const feedbackReceived = new Set(submittedFeedback.map((row) => row.orderNumber));

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return NextResponse.json({
      page,
      limit,
      total,
      totalPages,
      orders: orders.map((order) => ({
        id: String(order._id),
        orderNumber: order.orderNumber,
        fullName: order.fullName,
        email: order.email,
        status: order.status,
        deliveryMethod: order.deliveryMethod,
        total: order.total,
        createdAt: order.createdAt,
        feedbackEmailSentAt: order.feedbackEmailSentAt?.toISOString() ?? null,
        feedbackReceived: feedbackReceived.has(order.orderNumber),
      })),
    });
  } catch (error) {
    console.error("Admin orders list error:", error);
    return NextResponse.json({ error: "Unable to load orders." }, { status: 500 });
  }
}
