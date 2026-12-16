from django.test import TestCase
from django.urls import reverse
from .models import Category, Product


class ProductDetailTest(TestCase):

    def setUp(self):
        self.category = Category.objects.create(
            name="Electronics",
            slug="electronics"
        )

        self.product = Product.objects.create(
            category=self.category,
            name="Headphone",
            slug="headphone",
            description="Good quality headphone",
            price=1500,
            stock=10,
            is_active=True
        )

    def test_product_detail_page(self):
        url = reverse(
            "catalog:product_detail",
            kwargs={"slug": "headphone"}
        )
        response = self.client.get(url)

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Headphone")

    def test_inactive_product_returns_404(self):
        self.product.is_active = False
        self.product.save()

        url = reverse(
            "catalog:product_detail",
            kwargs={"slug": "headphone"}
        )
        response = self.client.get(url)

        self.assertEqual(response.status_code, 404)

    def test_stock_display(self):
        url = reverse(
            "catalog:product_detail",
            kwargs={"slug": "headphone"}
        )
        response = self.client.get(url)

        self.assertContains(response, "In Stock")