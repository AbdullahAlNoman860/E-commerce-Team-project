from django.test import TestCase

# Create your tests here.
from unittest.mock import patch
from django.test import SimpleTestCase, override_settings

from .services import verify_payment


@override_settings(
    SHURJOPAY_BASE_URL="https://sandbox.shurjopayment.com/api"
)
class PaymentVerificationTests(SimpleTestCase):

    @patch("payments.services.requests.post")
    @patch("payments.services.get_auth_token")
    def test_successful_payment(self, mock_auth, mock_post):

        mock_auth.return_value = {
            "success": True,
            "token": "test-token"
        }

        mock_post.return_value.json.return_value = [
            {
                "order_id": "TEST123",
                "amount": "100.00",
                "currency": "BDT",
                "sp_code": "1000"
            }
        ]

        result = verify_payment("TEST123", 100)

        self.assertTrue(result["success"])
        self.assertEqual(result["status"], "paid")


    @patch("payments.services.requests.post")
    @patch("payments.services.get_auth_token")
    def test_wrong_amount(self, mock_auth, mock_post):

        mock_auth.return_value = {
            "success": True,
            "token": "test-token"
        }

        mock_post.return_value.json.return_value = [
            {
                "order_id": "TEST123",
                "amount": "50.00",
                "currency": "BDT",
                "sp_code": "1000"
            }
        ]

        result = verify_payment("TEST123", 100)

        self.assertFalse(result["success"])
        self.assertEqual(result["message"], "Amount mismatch")