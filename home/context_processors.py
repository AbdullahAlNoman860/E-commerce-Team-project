from decimal import Decimal

from django.db.models import DecimalField, ExpressionWrapper, F, Sum


def site_settings(request):
    site = {
        "name": "GORIBER BAZAR",
        "tagline_short": "Safe & Reliable Food",
        "tagline": "GORIBER BAZAR is an e-commerce platform dedicated to providing safe and reliable food to every home.",
        "meta_description": "Pure honey, organic spices, cold-pressed oil, ghee, dates, and healthy foods delivered across Bangladesh.",
        "currency": "৳",
        "primary_color": "#F58220",
        "primary_hover_color": "#E07010",
        "phone": "+8809642922922",
        "whatsapp": "https://wa.me/8809642922922",
        "email": "contact@goriberbazar.com",
        "address": "Rampura, Dhaka, Bangladesh",
        "facebook": "https://facebook.com",
        "twitter": "https://twitter.com",
        "instagram": "https://instagram.com",
        "playstore_url": "#",
        "appstore_url": "#",
        "search_placeholder": "Search in...",
        "payment_verifier": "SSLCOMMERZ",
    }

    nav_categories = [
        {"name": "Offer Zone", "slug": "offer-zone", "url": "/category/offer-zone/"},
        {"name": "Combos", "slug": "combos", "url": "/category/combos/"},
        {
            "name": "Honey",
            "slug": "honey",
            "url": "/category/honey/",
            "children": [
                {"name": "Sundarban Honey", "slug": "sundarban-honey", "url": "/category/sundarban-honey/"},
                {"name": "Black Seed Honey", "slug": "black-seed-honey", "url": "/category/black-seed-honey/"},
                {"name": "Lychee Honey", "slug": "lychee-honey", "url": "/category/lychee-honey/"},
            ],
        },
        {"name": "Oil & Ghee", "slug": "oil-ghee", "url": "/category/oil-ghee/"},
        {"name": "Gurr", "slug": "gurr", "url": "/category/gurr/"},
        {
            "name": "Dates",
            "slug": "dates",
            "url": "/category/dates/",
            "children": [
                {"name": "Ajwa Dates", "slug": "ajwa-dates", "url": "/category/ajwa-dates/"},
                {"name": "Medjool Dates", "slug": "medjool-dates", "url": "/category/medjool-dates/"},
            ],
        },
        {
            "name": "Spices",
            "slug": "spices",
            "url": "/category/spices/",
            "children": [
                {"name": "Whole Spices", "slug": "whole-spices", "url": "/category/whole-spices/"},
                {"name": "Basic Spices", "slug": "basic-spices", "url": "/category/basic-spices/"},
                {"name": "Mixed Spices", "slug": "mixed-spices", "url": "/category/mixed-spices/"},
            ],
        },
        {
            "name": "Nuts & Seeds",
            "slug": "nuts-seeds",
            "url": "/category/nuts-seeds/",
            "children": [
                {"name": "Cashew & Almond", "slug": "cashew-almond", "url": "/category/cashew-almond/"},
                {"name": "Chia & Flax Seeds", "slug": "chia-flax", "url": "/category/chia-flax/"},
            ],
        },
        {
            "name": "Beverage",
            "slug": "beverage",
            "url": "/category/beverage/",
            "children": [
                {"name": "Organic Tea", "slug": "organic-tea", "url": "/category/organic-tea/"},
                {"name": "Coffee", "slug": "coffee", "url": "/category/coffee/"},
            ],
        },
        {"name": "Rice", "slug": "rice", "url": "/category/rice/"},
        {
            "name": "Flours & Lentils",
            "slug": "flours-lentils",
            "url": "/category/flours-lentils/",
            "children": [
                {"name": "Dal & Lentils", "slug": "dal-lentils", "url": "/category/dal-lentils/"},
            ],
        },
        {"name": "Certified", "slug": "certified", "url": "/category/certified/"},
        {"name": "Pickle", "slug": "pickle", "url": "/category/pickle/"},
        {"name": "Tabaya", "slug": "tabaya", "url": "/category/tabaya/"},
    ]

    cart_count = 0
    cart_total = Decimal("0.00")
    if request.user.is_authenticated:
        from cart.models import CartItem

        totals = CartItem.objects.filter(cart__user=request.user).aggregate(
            item_count=Sum("quantity"),
            total=Sum(
                ExpressionWrapper(
                    F("quantity") * F("product__price"),
                    output_field=DecimalField(max_digits=12, decimal_places=2),
                )
            ),
        )
        cart_count = totals["item_count"] or 0
        cart_total = totals["total"] or Decimal("0.00")
    else:
        from Products.models import Product

        stored_items = request.session.get("shopping_cart", {})
        if isinstance(stored_items, dict):
            quantities = {}
            for product_id, quantity in stored_items.items():
                try:
                    product_id = int(product_id)
                    quantity = int(quantity)
                except (TypeError, ValueError):
                    continue
                if product_id > 0 and quantity > 0:
                    quantities[product_id] = quantity

            products = Product.objects.filter(pk__in=quantities)
            for product in products:
                quantity = quantities[product.pk]
                cart_count += quantity
                cart_total += product.price * quantity

    return {
        "site": site,
        "nav_categories": nav_categories,
        "cart_count": cart_count,
        "cart_total": cart_total,
    }
