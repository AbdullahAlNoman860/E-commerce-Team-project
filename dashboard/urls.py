from django.urls import path
from .views import (
    banner_add,
    banner_delete,
    banner_edit,
    banner_list,
    category_add,
    category_delete,
    category_edit,
    category_list,
    dashboard_home,
    order_detail,
    order_list,
    product_add,
    product_delete,
    product_edit,
    product_image_delete,
    product_list,
)

app_name = "dashboard"

urlpatterns = [
    path("", dashboard_home, name="home"),

    path("banners/", banner_list, name="banner_list"),
    path("banners/add/", banner_add, name="banner_add"),
    path("banners/<int:pk>/edit/", banner_edit, name="banner_edit"),
    path("banners/<int:pk>/delete/", banner_delete, name="banner_delete"),

    path("categories/", category_list, name="category_list"),
    path("categories/add/", category_add, name="category_add"),
    path("categories/<int:pk>/edit/", category_edit, name="category_edit"),
    path("categories/<int:pk>/delete/", category_delete, name="category_delete"),

    path("products/", product_list, name="product_list"),
    path("products/add/", product_add, name="product_add"),
    path("products/<int:pk>/edit/", product_edit, name="product_edit"),
    path("products/<int:pk>/delete/", product_delete, name="product_delete"),
    path("products/images/<int:pk>/delete/", product_image_delete, name="product_image_delete"),

    path("orders/", order_list, name="order_list"),
    path("orders/<int:pk>/", order_detail, name="order_detail"),
]