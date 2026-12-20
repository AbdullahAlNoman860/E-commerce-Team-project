from django.shortcuts import render

# Create your views here.

from django.contrib.auth.decorators import login_required
from django.http import JsonResponse
from django.shortcuts import redirect
from django.urls import reverse
from django.views.decorators.http import require_POST, require_GET

from orders.models import Payment
from .order_service import start_order_payment, update_payment_status
from .services import verify_payment


@login_required
@require_POST
def start_payment(request, order_id):

    address_data = request.session.get(
        f"payment_address_{order_id}", {}
    )

    city = address_data.get("city", "")
    post_code = address_data.get("post_code", "")


    return_url = request.build_absolute_uri(
        reverse("payments:payment_return")
    )

    result = start_order_payment(
        order_id=order_id,
        user=request.user,
        city=city,
        post_code=post_code,
        return_url=return_url,
        cancel_url=return_url,
    )

    if result["success"]:
        return redirect(result["checkout_url"])

    return JsonResponse({
        "success": False,
        "message": result["message"]
    }, status=400)


@login_required
@require_GET

def payment_return(request):

    transaction_id = request.GET.get("order_id","").strip()

    if not transaction_id:
        return JsonResponse({
            "success": False,
            "message": "Transaction ID not found"
        }, status=400)

    try:
        payment = Payment.objects.get(
            transaction_id=transaction_id,
            order__user=request.user,
            method="shurjopay"
        )

    except Payment.DoesNotExist:
        return JsonResponse({
            "success": False,
            "message": "Payment not found"
        }, status=404)

    except Payment.MultipleObjectsReturned:
        return JsonResponse({
            "success": False,
            "message": "Duplicate transaction ID"
        }, status=400)

    result = verify_payment(
        transaction_id=transaction_id,
        expected_amount=payment.amount
    )

    result = update_payment_status(payment, result)

    return render(request, "payments/result.html", {
    "result": result,
    "payment": payment,
    "order": payment.order
})
