from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, Course, Lesson, Enrollment, LessonProgress

@admin.register(User)
class LmsUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (("Role", {"fields": ("role",)}),)

admin.site.register([Course, Lesson, Enrollment, LessonProgress])
