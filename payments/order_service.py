from django.db import transaction

from orders.models import Order, Payment
from .services import create_payment


def start_order_payment(
        order_id,
        user,
        city,
        post_code,
        return_url,
        cancel_url,
):


    with transaction.atomic():

        order = Order.objects.select_for_update().filter(
            id=order_id,
            user=user
        ).first()


        if not order:
            return {
                "success": False,
                "message": "Order not found"
            }


        if order.payment_status == Order.PaymentStatus.PAID:
            return {
                "success": False,
                "message": "Order already paid"
            }


        if order.status != Order.Status.PENDING:
            return {
                "success": False,
                "message": "Order is not available for payment"
            }


        if order.payment_method.lower() != "shurjopay":
            return {
                "success": False,
                "message": "Invalid payment method"
            }


        if order.total <= 0 or not city or not post_code:
            return {
                "success": False,
                "message": "Invalid payment details"
            }


        if Payment.objects.filter(
            order=order,
            status=Order.PaymentStatus.UNPAID
        ).exists():
            return {
                "success": False,
                "message": "A payment attempt already exists for this order"
            }


        payment = Payment.objects.create(
            order=order,
            method="shurjopay",
            amount=order.total,
            status=Order.PaymentStatus.UNPAID,
        )

    result = create_payment(
        order_id=order.order_number,
        amount=order.total,
        customer_name=order.full_name,
        customer_phone=order.phone,
        customer_address=order.address,
        customer_city=city,
        customer_post_code=post_code,
        return_url=return_url,
        cancel_url=cancel_url
       
    )


    if result["success"]:
        payment.transaction_id = result["transaction_id"]
        payment.save(update_fields=["transaction_id"])

    return result