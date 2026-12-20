from django.urls import path

from .views import category_list

app_name = "catalog"
urlpatterns = [
    path("category/", category_list, name="category_list"),
    path("category/<slug:slug>/", category_list, name="category_detail"),
]