from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, viewsets
from rest_framework.decorators import action, api_view
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response
from .models import Course, Lesson, Enrollment, LessonProgress
from .serializers import RegisterSerializer, CourseSerializer, LessonSerializer

class Register(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

@api_view(["GET"])
def me(request):
    u = request.user
    return Response({"id": u.id, "username": u.username, "role": u.role})

class CoursePermission(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        if not request.user.is_authenticated:
            return False
        return view.action == "enroll" or request.user.role == "instructor"

    def has_object_permission(self, request, view, course):
        return request.method in permissions.SAFE_METHODS or view.action == "enroll" or course.instructor == request.user

class Pages(PageNumberPagination):
    page_size = 6

class CourseViewSet(viewsets.ModelViewSet):
    serializer_class = CourseSerializer
    permission_classes = [CoursePermission]
    pagination_class = Pages

    def get_queryset(self):
        qs = Course.objects.select_related("instructor")
        params, user = self.request.query_params, self.request.user
        if params.get("mine") and user.is_authenticated:
            qs = qs.filter(instructor=user)
        if params.get("search"):
            qs = qs.filter(title__icontains=params["search"])
        return qs

    def perform_create(self, serializer):
        serializer.save(instructor=self.request.user)

    @action(detail=True, methods=["post"])
    def enroll(self, request, pk=None):
        if request.user.role != "student":
            raise PermissionDenied("Only students can enroll.")
        _, created = Enrollment.objects.get_or_create(student=request.user, course=self.get_object())
        if not created:
            raise ValidationError({"detail": "You are already enrolled."})
        return Response({"detail": "Enrolled."}, status=201)

def check_access(user, course):
    if course.instructor != user and not course.enrollments.filter(student=user).exists():
        raise PermissionDenied("Enroll in this course first.")

class Lessons(generics.ListCreateAPIView):
    serializer_class = LessonSerializer

    def course(self):
        return get_object_or_404(Course, pk=self.kwargs["pk"])

    def get_queryset(self):
        course = self.course()
        check_access(self.request.user, course)
        return course.lessons.all()

    def perform_create(self, serializer):
        course = self.course()
        if course.instructor != self.request.user:
            raise PermissionDenied("This is not your course.")
        serializer.save(course=course)

class LessonDetail(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = LessonSerializer
    queryset = Lesson.objects.all()

    def check_object_permissions(self, request, lesson):
        if request.method in permissions.SAFE_METHODS:
            check_access(request.user, lesson.course)
        elif lesson.course.instructor != request.user:
            raise PermissionDenied("This is not your course.")

@api_view(["POST"])
def complete(request, pk):
    lesson = get_object_or_404(Lesson, pk=pk)
    if not Enrollment.objects.filter(student=request.user, course=lesson.course).exists():
        raise PermissionDenied("Enroll in this course first.")
    LessonProgress.objects.update_or_create(student=request.user, lesson=lesson, defaults={"completed": True})
    return Response({"detail": "Lesson completed."})

def progress_of(user, course):
    total = course.lessons.count()
    done = LessonProgress.objects.filter(student=user, lesson__course=course, completed=True).count()
    return {"completed": done, "total": total, "percentage": round(done * 100 / total) if total else 0}

@api_view(["GET"])
def progress(request, pk):
    course = get_object_or_404(Course, pk=pk)
    check_access(request.user, course)
    return Response(progress_of(request.user, course))

@api_view(["GET"])
def my_courses(request):
    rows = Enrollment.objects.filter(student=request.user).select_related("course__instructor").order_by("-enrolled_at")
    return Response([{"enrolled_at": e.enrolled_at,
                      "course": CourseSerializer(e.course, context={"request": request}).data,
                      "progress": progress_of(request.user, e.course)} for e in rows])
