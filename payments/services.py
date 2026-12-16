import os
import tempfile
import requests

from django.conf import settings
from shurjopay_plugin import (
    ShurjoPayConfigModel,
    ShurjopayPlugin,
    PaymentRequestModel
)


def get_auth_token():

    url = settings.SHURJOPAY_BASE_URL + "/get_token"

    payload = {
        "username": settings.SHURJOPAY_USERNAME,
        "password": settings.SHURJOPAY_PASSWORD
    }

    try:
        response = requests.post(url, json=payload, timeout=15)
        response.raise_for_status()

        data = response.json()

        if data.get("token") and data.get("store_id"):
            return {
                "success": True,
                "token": data["token"],
                "store_id": data["store_id"]
            }

        return {"success": False, "message": "Authentication failed"}

    except requests.exceptions.RequestException:
        return {"success": False, "message": "Authentication request failed"}

    except ValueError:
        return {"success": False, "message": "Invalid response"}




def get_shurjopay_plugin(return_url, cancel_url):

    endpoint = settings.SHURJOPAY_BASE_URL.rstrip("/").removesuffix("/api")

    if endpoint != "https://sandbox.shurjopayment.com":
        raise ValueError("Sandbox only")

    config = ShurjoPayConfigModel(
        SP_USERNAME=settings.SHURJOPAY_USERNAME,
        SP_PASSWORD=settings.SHURJOPAY_PASSWORD,
        SP_ENDPOINT=endpoint,
        SP_RETURN=return_url,
        SP_CANCEL=cancel_url,
        SP_PREFIX=settings.SHURJOPAY_PREFIX,
        SP_LOGDIR=os.path.join(tempfile.gettempdir(), "shurjopay.log")
    )

    return ShurjopayPlugin(config)




def create_payment(
    order_id,
    amount,
    customer_name,
    customer_phone,
    customer_address,
    customer_city,
    customer_post_code,
    return_url,
    cancel_url
):

    try:
        plugin = get_shurjopay_plugin(return_url, cancel_url)

        payment = PaymentRequestModel(
            order_id=order_id,
            amount=amount,
            currency="BDT",
            customer_name=customer_name,
            customer_phone=customer_phone,
            customer_address=customer_address,
            customer_city=customer_city,
            customer_post_code=customer_post_code
        )

        result = plugin.make_payment(payment)

        checkout_url = getattr(result, "checkout_url", None)
        transaction_id = getattr(result, "sp_order_id", None)

        if checkout_url and transaction_id:
            return {
                "success": True,
                "checkout_url": checkout_url,
                "transaction_id": transaction_id
            }

        return {"success": False, "message": "Payment session failed"}

    except Exception as error:
        return {"success": False, "message": type(error).__name__}