from django.shortcuts import get_object_or_404, render

from .models import Product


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
    product_images = []
    if product.image:
        product_images.append(product.image.url)
    product_images.extend(image.image.url for image in product.images.all())

    return render(
        request,
        "products/product_detail.html",
        {
            "product": product,
            "product_images": product_images,
            "related_products": related_products,
            "breadcrumbs": [
                {"label": "All Products", "url": "/category/"},
                {
                    "label": product.category.name,
                    "url": f"/category/{product.category.slug}/",
                },
                {"label": product.name},
            ],
        },
    )
