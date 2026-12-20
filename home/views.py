from django.shortcuts import render

from Products.models import Product

from .models import HeroBanner


def homepage_products_context():
    products = Product.objects.filter(is_active=True).select_related("category")
    active_banners = HeroBanner.objects.filter(is_active=True)
    return {
        "top_selling_products": products[:4],
        "just_for_you_products": products,
        "hero_slides": active_banners.filter(
            placement=HeroBanner.Placement.SLIDER
        ),
        "hero_side_banner": active_banners.filter(
            placement=HeroBanner.Placement.SIDE
        ).first(),
    }


def home(request):
    return render(
        request,
        "home/home.html",
        homepage_products_context(),
    )