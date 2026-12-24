from django.urls import path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenBlacklistView
from . import views

router = DefaultRouter()
router.register("courses", views.CourseViewSet, basename="course")
urlpatterns = [
    path("auth/register/", views.Register.as_view()),
    path("auth/login/", TokenObtainPairView.as_view()),
    path("auth/logout/", TokenBlacklistView.as_view()),
    path("auth/me/", views.me),
    path("courses/<int:pk>/lessons/", views.Lessons.as_view()),
    path("courses/<int:pk>/progress/", views.progress),
    path("lessons/<int:pk>/", views.LessonDetail.as_view()),
    path("lessons/<int:pk>/complete/", views.complete),
    path("enrollments/", views.my_courses),
] + router.urls
