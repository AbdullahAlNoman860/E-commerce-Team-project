from django.urls import path
from .views_detail import product_detail

app_name = "catalog"

urlpatterns = [
    path("product/<slug:slug>/", product_detail, name="product_detail"),
]