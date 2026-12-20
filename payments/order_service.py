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


        if order.payment_method.lower() not in ["online", "shurjopay"]:
            return {
                "success": False,
                "message": "Invalid payment method"
            }


        if order.total <= 0 or not city or not post_code:
            return {
                "success": False,
                "message": "Invalid payment details"
            }


        existing = list(Payment.objects.filter(order=order))

        if existing:

            payment = existing[0]

            if (
                len(existing) != 1
                or payment.method != "online"
                or payment.transaction_id
                or payment.status != Order.PaymentStatus.UNPAID
                or payment.amount != order.total
            ):
                return {
                    "success": False,
                    "message": "A payment attempt already exists"
                }

            payment.method = "shurjopay"
            payment.save(update_fields=["method"])

        else:

            payment = Payment.objects.create(
                order=order,
                method="shurjopay",
                amount=order.total,
                status=Order.PaymentStatus.UNPAID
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


def update_payment_status(payment,result):

    if not result["success"]:
        return result

    status = result.get("status")

    with transaction.atomic():

        order = Order.objects.select_for_update().get(
            id=payment.order_id
        )

        payment = Payment.objects.select_for_update().get(
            id=payment.id
        )

        if (
            result.get("transaction_id") != payment.transaction_id
            or payment.amount!= order.total
        ):
            return{
                "success": False,
                "message": "Payment information mismatch"
            }

        if payment.status == Order.PaymentStatus.PAID:
            return {
                "success": True,
                "status": "paid"
            }

        if status == "paid":

            payment.status = Order.PaymentStatus.PAID
            order.payment_status = Order.PaymentStatus.PAID

            payment.save(update_fields=["status"])
            order.save(update_fields=["payment_status"])

        elif status in ["failed","cancelled"]:

            payment.status = Order.PaymentStatus.FAILED
            payment.save(update_fields=["status"])

            if (
                order.payment_status != Order.PaymentStatus.PAID
                and not Payment.objects.filter(
                    order=order,
                    status=Order.PaymentStatus.UNPAID
                ).exists()
            ):
                order.payment_status = Order.PaymentStatus.FAILED
                order.save(update_fields=["payment_status"])

    return result