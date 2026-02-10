from django.urls import path
from .views import profile_stats, health_check

urlpatterns = [
    path('profile/stats/', profile_stats, name='profile-stats'),
    path('health/', health_check, name='health-check'),
]
