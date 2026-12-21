from decimal import Decimal, InvalidOperation

from django.core.paginator import Paginator
from django.db.models import Max, Q
from django.shortcuts import get_object_or_404, render

from Products.models import Product

from .models import Category


PRODUCTS_PER_PAGE = 16


def _price_parameter(value, default):
    if not value:
        return default

    try:
        price = Decimal(value)
    except (InvalidOperation, ValueError):
        return default

    return price if price.is_finite() and price >= 0 else default


def category_list(request, slug=None):
    current_category = None
    if slug:
        current_category = get_object_or_404(Category, slug=slug)

    products = Product.objects.filter(is_active=True).select_related("category")
    if current_category:
        products = products.filter(category=current_category)

    search_query = request.GET.get("q", "").strip()
    if search_query:
        products = products.filter(
            Q(name__icontains=search_query)
            | Q(description__icontains=search_query)
            | Q(category__name__icontains=search_query)
        )

    selected_categories = request.GET.getlist("category")
    if selected_categories:
        products = products.filter(category__slug__in=selected_categories)

    price_ceiling = Product.objects.filter(is_active=True).aggregate(
        ceiling=Max("price")
    )["ceiling"] or Decimal("0")
    min_price = _price_parameter(request.GET.get("min_price"), Decimal("0"))
    max_price = _price_parameter(request.GET.get("max_price"), price_ceiling)
    if min_price > max_price:
        min_price, max_price = max_price, min_price
    products = products.filter(price__gte=min_price, price__lte=max_price)

    selected_sort = request.GET.get("sort", "default")
    ordering = {
        "default": "name",
        "price_asc": "price",
        "price_desc": "-price",
        "newest": "-pk",
    }
    if selected_sort not in ordering:
        selected_sort = "default"
    products = products.order_by(ordering[selected_sort], "pk")

    page_obj = Paginator(products, PRODUCTS_PER_PAGE).get_page(
        request.GET.get("page")
    )
    query_params = request.GET.copy()
    query_params.pop("page", None)
    breadcrumbs = []
    if current_category:
        breadcrumbs.append(
            {
                "label": "All Products",
                "url": "/category/",
            }
        )
        breadcrumbs.append({"label": current_category.name})
    else:
        breadcrumbs.append({"label": "All Products"})

    return render(
        request,
        "catalog/category_list.html",
        {
            "products": page_obj.object_list,
            "page_obj": page_obj,
            "current_category": current_category,
            "breadcrumbs": breadcrumbs,
            "filter_categories": Category.objects.all(),
            "selected_categories": selected_categories,
            "selected_brands": [],
            "selected_flags": [],
            "filter_brands": [],
            "filter_flags": [],
            "min_price": min_price,
            "max_price": max_price,
            "price_ceiling": price_ceiling,
            "selected_sort": selected_sort,
            "search_query": search_query,
            "query_string": query_params.urlencode(),
        },
    )
