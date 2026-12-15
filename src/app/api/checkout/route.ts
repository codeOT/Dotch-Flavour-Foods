import { NextResponse } from "next/server";
import type Stripe from "stripe";
import mongoose from "mongoose";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import {
  exceedsReadySoupOnlineLimit,
  generateOrderId,
  getCartReadySoupLitres,
  getCheckoutDeliveryMethod,
  getDeliveryFee,
  getOrderTotal,
  getReadySoupUnitCount,
  cartIsOnlineCheckoutEligible,
  meetsReadySoupMinimum,
  READY_SOUP_MAX_ONLINE_LITRES,
  READY_SOUP_MIN_ORDER,
  type DeliveryMethod,
} from "@/lib/cart-utils";
import {
  CHECKOUT_IDEMPOTENCY_HEADER,
  isDuplicateKeyError,
  isValidIdempotencyKey,
} from "@/lib/checkout-idempotency";
import { getReadySoupBundleByCount } from "@/lib/ready-soups";
import { getRequestIp, rateLimit, tooManyRequests } from "@/lib/rate-limit";
import { cacheDeletePrefix } from "@/lib/request-cache";
import { Order } from "@/models/Order";
import { isHolidayBreakActive } from "@/lib/holiday-break";

type CheckoutItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
};

type CheckoutBody = {
  items?: CheckoutItem[];
  deliveryMethod?: DeliveryMethod;
  fullName?: string;
  email?: string;
  phone?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  postcode?: string;
  notes?: string;
};

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function toStripeAmount(amount: number) {
  return Math.round(amount * 100);
}

export async function POST(request: Request) {
  try {
    const ip = getRequestIp(request);
    const limited = rateLimit(`checkout:${ip}`, 12, 60_000);
    if (!limited.allowed) {
      return tooManyRequests(
        limited.retryAfterSec,
        "Too many checkout attempts. Please wait a moment and try again.",
      );
    }

    if (isHolidayBreakActive()) {
      return NextResponse.json(
        {
          error: "Please place your order on WhatsApp.",
        },
        { status: 403 },
      );
    }

    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json(
        { error: "Stripe is not configured. Add STRIPE_SECRET_KEY to your environment." },
        { status: 500 },
      );
    }

    const body = (await request.json()) as CheckoutBody;
    const items = Array.isArray(body.items) ? body.items : [];

    const deliveryMethod: DeliveryMethod = getCheckoutDeliveryMethod(items);

    if (body.deliveryMethod === "pickup") {
      return NextResponse.json(
        { error: "Collection is not available. Please complete checkout with home delivery." },
        { status: 400 },
      );
    }

    const fullName = body.fullName?.trim() ?? "";
    const email = body.email?.trim().toLowerCase() ?? "";
    const phone = body.phone?.trim() ?? "";
    const addressLine1 = body.addressLine1?.trim() ?? "";
    const addressLine2 = body.addressLine2?.trim() ?? "";
    const city = body.city?.trim() ?? "";
    const postcode = body.postcode?.trim() ?? "";
    const notes = body.notes?.trim() ?? "";

    if (items.length === 0) {
      return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
    }

    for (const item of items) {
      if (
        !item.id ||
        !item.name ||
        typeof item.price !== "number" ||
        item.price < 0 ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1
      ) {
        return NextResponse.json({ error: "Invalid cart items." }, { status: 400 });
      }

      if (item.id.startsWith("promo-combo-")) {
        return NextResponse.json(
          { error: "This offer has ended. Please remove the combo from your cart and continue with Ready Soups." },
          { status: 400 },
        );
      }

      const mixMatch = item.id.match(/^ready-soup-bundle-mix-(\d+)/);
      if (mixMatch) {
        const bundle = getReadySoupBundleByCount(Number(mixMatch[1]));
        if (bundle && item.price !== bundle.price) {
          return NextResponse.json({ error: "Bundle price is invalid." }, { status: 400 });
        }
      }
    }

    if (!cartIsOnlineCheckoutEligible(items)) {
      return NextResponse.json(
        {
          error:
            "Online checkout is for Ready Soups only. Please remove Fresh Food items and place those orders from the Fresh Menu.",
        },
        { status: 400 },
      );
    }

    if (!meetsReadySoupMinimum(items)) {
      const count = getReadySoupUnitCount(items);
      return NextResponse.json(
        {
          error: `Ready Soups online orders require at least ${READY_SOUP_MIN_ORDER} soups. You currently have ${count}.`,
        },
        { status: 400 },
      );
    }

    if (exceedsReadySoupOnlineLimit(items)) {
      const litres = getCartReadySoupLitres(items);
      return NextResponse.json(
        {
          error: `Online Ready Soups delivery is available up to ${READY_SOUP_MAX_ONLINE_LITRES}kg. Your order is about ${litres}kg equivalent — please contact us for a custom quote.`,
        },
        { status: 400 },
      );
    }

    if (fullName.length < 2) {
      return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
    }

    if (!isValidEmail(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    if (!phone) {
      return NextResponse.json({ error: "Please enter your phone number." }, { status: 400 });
    }

    if (deliveryMethod === "delivery" && (!addressLine1 || !city || !postcode)) {
      return NextResponse.json(
        { error: "Please complete your delivery address." },
        { status: 400 },
      );
    }

    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const deliveryFee = getDeliveryFee(deliveryMethod, items);
    const total = getOrderTotal(subtotal, deliveryMethod, items);

    const headerKey = request.headers.get(CHECKOUT_IDEMPOTENCY_HEADER)?.trim() ?? "";
    const idempotencyKey = isValidIdempotencyKey(headerKey)
      ? headerKey
      : crypto.randomUUID();

    const session = await auth();
    await connectDB();

    const userId =
      session?.user?.id && mongoose.isValidObjectId(session.user.id)
        ? session.user.id
        : undefined;

    let order = await Order.findOne({ stripeIdempotencyKey: idempotencyKey });

    if (!order) {
      try {
        order = await Order.create({
          orderNumber: generateOrderId(),
          userId,
          fullName,
          email,
          phone,
          addressLine1: deliveryMethod === "delivery" ? addressLine1 : undefined,
          addressLine2: deliveryMethod === "delivery" ? addressLine2 || undefined : undefined,
          city: deliveryMethod === "delivery" ? city : undefined,
          postcode: deliveryMethod === "delivery" ? postcode : undefined,
          notes: notes || undefined,
          deliveryMethod,
          items: items.map((item) => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            image: item.image,
          })),
          subtotal,
          deliveryFee,
          total,
          currency: "gbp",
          status: "pending",
          stripeIdempotencyKey: idempotencyKey,
        });
        cacheDeletePrefix("orders:");
      } catch (error) {
        if (!isDuplicateKeyError(error)) throw error;
        order = await Order.findOne({ stripeIdempotencyKey: idempotencyKey });
      }
    }

    if (!order) {
      return NextResponse.json(
        { error: "Unable to start checkout. Please try again." },
        { status: 500 },
      );
    }

    const origin = process.env.NEXTAUTH_URL || new URL(request.url).origin;

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = order.items.map((item) => ({
      quantity: item.quantity,
      price_data: {
        currency: "gbp",
        unit_amount: toStripeAmount(item.price),
        product_data: {
          name: item.name,
          images: item.image.startsWith("http") ? [item.image] : undefined,
        },
      },
    }));

    if (order.deliveryFee > 0) {
      lineItems.push({
        quantity: 1,
        price_data: {
          currency: "gbp",
          unit_amount: toStripeAmount(order.deliveryFee),
          product_data: {
            name: "Delivery fee",
          },
        },
      });
    }

    const sessionParams: Stripe.Checkout.SessionCreateParams = {
      mode: "payment",
      customer_email: order.email,
      line_items: lineItems,
      success_url: `${origin}/shop/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/shop/checkout?cancelled=1`,
      client_reference_id: order.orderNumber,
      metadata: {
        orderId: String(order._id),
        orderNumber: order.orderNumber,
        idempotencyKey,
      },
      payment_intent_data: {
        metadata: {
          orderId: String(order._id),
          orderNumber: order.orderNumber,
          idempotencyKey,
        },
      },
    };

    let checkoutSession: Stripe.Checkout.Session | null = null;

    if (order.stripeSessionId) {
      const existingSession = await stripe.checkout.sessions.retrieve(order.stripeSessionId);
      if (existingSession.status === "open" && existingSession.url) {
        checkoutSession = existingSession;
      } else if (existingSession.status === "complete") {
        return NextResponse.json({
          url: `${origin}/shop/checkout/success?session_id=${existingSession.id}`,
          orderNumber: order.orderNumber,
        });
      }
    }

    if (!checkoutSession) {
      const stripeIdempotencyKey = order.stripeSessionId
        ? `${idempotencyKey}-renew`
        : idempotencyKey;

      checkoutSession = await stripe.checkout.sessions.create(sessionParams, {
        idempotencyKey: stripeIdempotencyKey,
      });

      order.stripeSessionId = checkoutSession.id;
      await order.save();
    }

    if (!checkoutSession.url) {
      return NextResponse.json(
        { error: "Unable to start Stripe Checkout. Please try again." },
        { status: 500 },
      );
    }

    return NextResponse.json({ url: checkoutSession.url, orderNumber: order.orderNumber });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      { error: "Unable to start checkout. Please try again." },
      { status: 500 },
    );
  }
}
