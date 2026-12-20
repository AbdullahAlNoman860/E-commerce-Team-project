from django.urls import path
from .import views

app_name = "payments"

urlpatterns = [
    path(
        "start/<int:order_id>/",
        views.start_payment,
        name="start_payment"
    ),
    path(
        "return/",
        views.payment_return,
        name="payment_return"
    ),
    
]