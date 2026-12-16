import requests
from django.conf import settings


def get_auth_token():

    url = f"{settings.SHURJOPAY_BASE_URL}/get_token"

    payload = {
        "username": settings.SHURJOPAY_USERNAME,
        "password": settings.SHURJOPAY_PASSWORD

    }

    try:
        response = requests.post(
            url,
            json=payload,
            timeout=15
        )

        response.raise_for_status()

        data = response.json()

        if data.get("token") and data.get ("store_id"):
            return {
                "success": True,
                "token": data["token"],
                "store_id": data["store_id"]
            }

        return {
            "success": False,
            "message": "Authentication failed."
        }

    except requests.exceptions.RequestException:
        return{
            "success": False,
            "message": "Unable to communicate with shurjoPay."
        }

    except ValueError:
        return {
            "success": False,
            "message": "Invalid API response."
        }