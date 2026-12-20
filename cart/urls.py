from django.urls import path
from django.views.generic.base import RedirectView
from . import views

app_name = "cart"

urlpatterns = [
    path("", RedirectView.as_view(pattern_name="home"), name="cart_detail"),
    path("state/", views.cart_state, name="cart_state"),
    path("add/<int:product_id>/", views.add_to_cart, name="add_to_cart"),
    path("update/<int:item_id>/", views.update_cart, name="update_cart"),
    path("remove/<int:item_id>/", views.remove_cart_item, name="remove_cart_item"),
    path("clear/", views.clear_cart, name="clear_cart"),
]