from django.urls import path
from .views import home

urlpatterns = [path('', home, name='home')] + [
    path('home/', home, name=name)
    for name in ('search', 'track_order', 'account', 'login', 'wishlist', 'category_list', 'cart', 'checkout')
]