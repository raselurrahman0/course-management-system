from urllib.parse import urlparse
from rest_framework import serializers
from .models import User, Course, Lesson

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ["id", "username", "email", "password", "role"]

    def create(self, data):
        return User.objects.create_user(**data)

class CourseSerializer(serializers.ModelSerializer):
    instructor_name = serializers.CharField(source="instructor.username", read_only=True)
    lesson_count = serializers.IntegerField(source="lessons.count", read_only=True)
    is_enrolled = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = ["id", "title", "description", "thumbnail", "instructor", "instructor_name", "created_at", "lesson_count", "is_enrolled"]
        read_only_fields = ["instructor"]

    def get_is_enrolled(self, course):
        user = self.context["request"].user
        return user.is_authenticated and course.enrollments.filter(student=user).exists()

class LessonSerializer(serializers.ModelSerializer):
    completed = serializers.SerializerMethodField()

    class Meta:
        model = Lesson
        fields = ["id", "course", "title", "video_url", "duration", "order", "completed"]
        read_only_fields = ["course"]

    def get_completed(self, lesson):
        return lesson.lessonprogress_set.filter(student=self.context["request"].user, completed=True).exists()

    def validate_video_url(self, url):
        host = (urlparse(url).hostname or "").removeprefix("www.")
        if host not in ("youtube.com", "youtu.be", "vimeo.com"):
            raise serializers.ValidationError("Use a YouTube or Vimeo link.")
        return url
