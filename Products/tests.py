from django.test import TestCase
from django.urls import reverse

from catalog.models import Category

from .models import Product


class ProductDetailTests(TestCase):
    def setUp(self):
        category = Category.objects.create(name="Electronics", slug="electronics")
        self.product = Product.objects.create(
            category=category,
            name="Headphone",
            slug="headphone",
            description="Good quality headphone",
            price=1500,
            stock=10,
            is_active=True,
        )
        self.inactive_product = Product.objects.create(
            category=category,
            name="Inactive Headphone",
            slug="inactive-headphone",
            description="Not for sale",
            price=1000,
            stock=0,
            is_active=False,
        )

    def test_product_detail_page(self):
        response = self.client.get(
            reverse("products:product_detail", kwargs={"slug": self.product.slug})
        )

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, self.product.name)
        self.assertContains(response, "In Stock")

    def test_inactive_product_returns_404(self):
        response = self.client.get(
            reverse(
                "products:product_detail",
                kwargs={"slug": self.inactive_product.slug},
            )
        )

        self.assertEqual(response.status_code, 404)

    def test_homepage_lists_active_products(self):
        response = self.client.get(reverse("home"))

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, self.product.name)
        self.assertNotContains(response, self.inactive_product.name)
