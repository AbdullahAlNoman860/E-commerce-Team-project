from django.urls import path

from .views import home

urlpatterns = [path("", home, name="home")] + [
    path("home/", home, name=name)
    for name in ("track_order", "account", "login", "wishlist", "checkout")
]