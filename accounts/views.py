from django.shortcuts import render

# Create your views here.

def login(request):
    return render(request, 'accounts/login.html')

def signup(request):
    return render(request, 'accounts/signup.html')

def email_v(request):
    return render(request, 'accounts/email_otp.html')

def profile(request):
    return render(request, 'accounts/profile.html')

def forgot_pass(request):
    return render(request, 'accounts/forgot_pass.html')

def resetpass(request):
    return render(request, 'accounts/reset_pass.html')

def resetotp(request):
    return render(request, 'accounts/veriify-reset_otp.html')