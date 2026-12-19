from django.shortcuts import render

from Products.models import Product


def homepage_products_context():
    products = Product.objects.filter(is_active=True).select_related("category")
    return {
        "top_selling_products": products[:4],
        "just_for_you_products": products,
    }


def home(request):
    return render(
        request,
        "home/home.html",
        homepage_products_context(),
    )