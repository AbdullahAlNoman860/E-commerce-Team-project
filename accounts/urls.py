from django.urls import path
from . views import login, signup, email_v, profile, forgot_pass,resetpass, resetotp
urlpatterns = [
    path('login/', login, name='login'),
    path('login/', login, name='logout'),
    path('sign_up/', signup, name='register'),
    path('email_verify/', email_v, name='verify_email'),
    path('email_verify/', email_v, name='resend_email_otp'),
    path('profile/', profile, name='profile'),
    path('forgot_pass/', forgot_pass, name='forgot_password'),
    path('resetpassword/', resetpass, name='reset_password'),
    path('otp_verify/', resetotp, name='verify_reset_otp'),
    path('otp_verify/', resetotp, name='resend_reset_otp'),
]