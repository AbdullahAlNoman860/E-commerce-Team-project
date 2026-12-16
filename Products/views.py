from django.shortcuts import get_object_or_404, render

from .models import Product


def homepage_products_context():
    products = Product.objects.filter(is_active=True).select_related("category")
    return {
        "top_selling_products": products[:4],
        "just_for_you_products": products,
    }


def product_detail(request, slug):
    product = get_object_or_404(
        Product.objects.select_related("category").prefetch_related("images"),
        slug=slug,
        is_active=True,
    )
    related_products = (
        Product.objects.filter(category=product.category, is_active=True)
        .exclude(id=product.id)
        .select_related("category")[:4]
    )

    return render(
        request,
        "products/detail.html",
        {
            "product": product,
            "related_products": related_products,
        },
    )
