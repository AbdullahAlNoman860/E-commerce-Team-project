

from django.urls import path

from .views import ( login, signup, email_v, resend_otp, logout, profile, forgot_pass, resetpass, resetotp, resend_reset_otp, )

urlpatterns = [

    # Authentication
    path('login/', login, name='login'),
    path('logout/', logout, name='logout'),

    # Registration
    path('sign_up/', signup, name='register'),

    # Email verification
    path('email_verify/', email_v, name='verify_email'),
    path('resend_email_otp/', resend_otp, name='resend_email_otp'),

    # Profile
    path('profile/', profile, name='profile'),

    # Forgot password
    path('forgot_pass/', forgot_pass, name='forgot_password'),

    # Password reset
    path('resetpassword/', resetpass, name='reset_password'),
    path('otp_verify/', resetotp, name='verify_reset_otp'),
    path('resend_reset_otp/', resend_reset_otp, name='resend_reset_otp'),

]

