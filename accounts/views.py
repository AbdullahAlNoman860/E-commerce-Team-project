
import secrets
from datetime import timedelta

from django.conf import settings
from django.core.mail import send_mail
from django.core.exceptions import ValidationError
from django.contrib import messages

from django.contrib.auth import (
    authenticate,
    login as auth_login,
    logout as auth_logout,
    get_user_model,
    update_session_auth_hash,
)
from django.contrib.auth.decorators import login_required
from django.contrib.auth.password_validation import validate_password

from django.shortcuts import render, redirect
from django.utils import timezone

from .models import Profile, OTP


User = get_user_model()


# Login page
def login(request):
    return render(request, "accounts/login.html")


# Signup page
def signup(request):
    return render(request, "accounts/signup.html")


# Email verification OTP page
def email_v(request):
    return render(request, "accounts/email_otp.html")


# User profile page
@login_required
def profile(request):

    profile, created = Profile.objects.get_or_create(
        user=request.user
    )

    if request.method == "POST":

        profile.phone = request.POST.get("phone", profile.phone)
        profile.address = request.POST.get("address", profile.address)
        profile.city = request.POST.get("city", profile.city)

        if "profile_picture" in request.FILES:
            profile.profile_picture = request.FILES["profile_picture"]

        profile.save()

        messages.success(request, "Profile updated successfully!")

        return redirect("profile")

    # Get only the logged-in user's orders
    orders = request.user.orders.prefetch_related(
        "items__product"
    ).all()

    return render(request, "accounts/profile.html", {
        "profile": profile,
        "orders": orders,
    })


# Forgot password page
def forgot_pass(request):
    return render(request, "accounts/forgot_pass.html")


# Reset password page
def resetpass(request):
    return render(request, "accounts/reset_pass.html")


# Password reset OTP page
def resetotp(request):
    return render(request, "accounts/veriify-reset_otp.html")
