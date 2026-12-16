from django.shortcuts import render

from Products.views import homepage_products_context


def home(request):
    return render(
        request,
        "core/home.html",
        homepage_products_context(),
    )