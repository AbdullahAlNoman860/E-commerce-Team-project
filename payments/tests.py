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



from decimal import Decimal
from django.test import TestCase
from django.contrib.auth import get_user_model

from orders.models import Order, Payment
from .order_service import start_order_payment


class OrderPaymentTests(TestCase):

    def setUp(self):

        self.user = get_user_model().objects.create_user(
            username="testcustomer",
            password="testpass123"
        )

        self.order = Order.objects.create(
            user=self.user,
            order_number="ORDER1001",
            full_name="Test Customer",
            phone="01700000000",
            address="Dhaka",
            subtotal=Decimal("100.00"),
            total=Decimal("100.00"),
            payment_method="shurjopay"
        )

    @patch("payments.order_service.create_payment")
    def test_start_payment(self, mock_payment):

        mock_payment.return_value = {
            "success": True,
            "checkout_url": "https://example.com/payment",
            "transaction_id": "TEST123"
        }

        result = start_order_payment(
            order_id=self.order.id,
            user=self.user,
            city="Dhaka",
            post_code="1200",
            return_url="https://example.com/success",
            cancel_url="https://example.com/cancel"
        )

        self.assertTrue(result["success"])

        payment = Payment.objects.get(order=self.order)

        self.assertEqual(payment.transaction_id, "TEST123")
        self.assertEqual(payment.amount, Decimal("100.00"))
        self.assertEqual(payment.status, "unpaid")

    @patch("payments.views.verify_payment")
    def test_payment_success(self, mock_verify):

        self.client.force_login(self.user)


        payment = Payment.objects.create(
            order = self.order,
            method = "shurjopay",
            transaction_id = "TEST_SUCCESS",
            amount = self.order.total
        )

        mock_verify.return_value = {
            "success": True,
            "status" : "paid",
            "transaction_id": "TEST_SUCCESS"
        }

        response = self.client.get(
            "/payments/return/",
            {"order_id": "TEST_SUCCESS"}
        )

        payment.refresh_from_db()
        self.order.refresh_from_db()

        self.assertEqual(response.status_code, 200)
        self.assertAlmostEqual(payment.status,"paid")
        self.assertEqual(self.order.payment_status, "paid")