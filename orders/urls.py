from django.urls import path

from . import views


urlpatterns = [
    path("checkout/", views.checkout, name="checkout"),
    path("buy-now/<int:product_id>/", views.buy_now, name="buy_now"),
    path(
        "order/success/<str:order_number>/",
        views.order_success,
        name="order_success",
    ),
    path(
        "payment/start/<str:order_number>/",
        views.payment_start,
        name="payment_start",
    ),
]
