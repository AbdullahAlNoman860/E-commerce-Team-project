from django.test import TestCase
from django.contrib.auth import get_user_model
from django.urls import reverse

from catalog.models import Category
from Products.models import Product
from .models import Cart, CartItem


User = get_user_model()


class CartTests(TestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username="testuser",
            password="testpass123"
        )

        self.category = Category.objects.create(
            name="Electronics",
            slug="electronics"
        )

        self.product = Product.objects.create(
            category=self.category,
            name="Test Mouse",
            slug="test-mouse",
            price=500,
            stock=10,
            is_active=True
        )

        self.client.login(
            username="testuser",
            password="testpass123"
        )

        self.cart = Cart.objects.create(user=self.user)

    def test_add_to_cart(self):
        response = self.client.post(
            reverse("cart:add_to_cart", args=[self.product.id])
        )

        self.assertEqual(response.status_code, 302)
        self.assertEqual(
            CartItem.objects.filter(cart=self.cart).count(), 1
        )

    def test_add_same_product_twice(self):
        self.client.post(
            reverse("cart:add_to_cart", args=[self.product.id])
        )
        self.client.post(
            reverse("cart:add_to_cart", args=[self.product.id])
        )

        item = CartItem.objects.get(cart=self.cart, product=self.product)
        self.assertEqual(item.quantity, 2)

    def test_cannot_exceed_stock(self):
        CartItem.objects.create(
            cart=self.cart,
            product=self.product,
            quantity=10
        )

        self.client.post(
            reverse("cart:add_to_cart", args=[self.product.id])
        )

        item = CartItem.objects.get(cart=self.cart, product=self.product)
        self.assertEqual(item.quantity, 10)

    def test_cart_total_price(self):
        CartItem.objects.create(
            cart=self.cart,
            product=self.product,
            quantity=2
        )

        self.assertEqual(self.cart.total_price, 1000)

    def test_remove_cart_item(self):
        item = CartItem.objects.create(
            cart=self.cart,
            product=self.product,
            quantity=1
        )

        response = self.client.post(
            reverse("cart:remove_cart_item", args=[item.id])
        )

        self.assertEqual(response.status_code, 302)
        self.assertFalse(
            CartItem.objects.filter(id=item.id).exists()
        )

