from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import FormParser, MultiPartParser
from django.http import HttpResponse
from django.conf import settings
from rest_framework import parsers, renderers, status

from .models import Appointment
from .models import Doctor
from core.permissions import IsAdmin, IsPatient, IsPremuim
from .serializers import AuthTokenSerializer, SettingSerializer
from .serializers import (
    UserSerializer,
    ProfileSerializer,
    ProfilePictureSerializer,
    NotificationSerializer,
    AppointmentSerializer,
    SupportMessageSerializer,
    SupportMessageAnswerSerializer,
    AiScanSerializer,
    DoctorSerializer,
    RecordSerializer,
)
import jwt, datetime
from .models import (
    ForgetPasswordCode,
    Settings,
    User,
    VerificationCode,
    Notification,
    SupportMessage,
    SupportMessageAnswer,
    AiScan,
    Doctor,
    MedicalRecord,
)
import random
from django.core.mail import send_mail
from .custom_renderers import ImageRenderer
from rest_framework import generics
from .models import Profile
from django.utils import timezone
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.contrib.auth.password_validation import validate_password
from django.utils.timezone import now
from backend import settings
from django.db.models import Q
from django.core.mail import EmailMessage
from PIL import Image
import io
from backend.settings import AI_SCAN_MODELS
from .tools.ai_tools import ai_scan, suggest_doctor


class Login(APIView):
    throttle_classes = ()
    permission_classes = ()
    parser_classes = (
        parsers.FormParser,
        parsers.MultiPartParser,
        parsers.JSONParser,
    )
    renderer_classes = (renderers.JSONRenderer,)
    serializer_class = AuthTokenSerializer

    def post(self, request):
        print(request.data)
        serializer = self.serializer_class(data=request.data)
        if serializer.is_valid():
            token = jwt.encode(
                {
                    "email": serializer.validated_data["email"],
                    "iat": datetime.datetime.utcnow(),
                    "nbf": datetime.datetime.utcnow() + datetime.timedelta(minutes=-5),
                    "exp": datetime.datetime.utcnow() + datetime.timedelta(days=5),
                },
                settings.SECRET_KEY,
                algorithm="HS256",
            )
            user = User.objects.filter(email=serializer.validated_data["email"]).first()
            return Response({"token": token, "role": user.role})
        user = User.objects.filter(email=request.data["email"]).first()
        if user:
            if not user.is_active:
                return Response(
                    {"error": "You need to verify your email"},
                    status=status.HTTP_400_BAD_REQUEST,
                )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class SignupView(APIView):
    def post(self, request):
        serializer = UserSerializer(data=request.data)
        if serializer.is_valid(raise_exception=True):
            instance = serializer.save()
        code = "".join([str(random.choice(range(10))) for i in range(5)])
        verificationCode = VerificationCode(code=code, user=instance)
        verificationCode.save()
        data = serializer.validated_data
        subject = f"welcome to {settings.APP_NAME}"
        message = f'Hi {data["first_name"]} {data["last_name"]} , thank you for registering in {settings.APP_NAME}, your verification code is: {code}'
        email_from = settings.EMAIL_HOST_USER
        recipient_list = (data["email"],)
        html_message = f"""
    <html>
      <body style="font-family: Arial, sans-serif; line-height: 1.6;">
        <p>Hi <strong>{data["first_name"]} {data["last_name"]}</strong>,</p>
        <p>Thank you for registering in <strong>{settings.APP_NAME}</strong>!</p>
        <p>Your verification code is:</p>
        <div style="font-size: 24px; font-weight: bold; color: #2c3e50; margin: 10px 0;">
          {code}
        </div>
        <p>Please enter this code to verify your email address.</p>
        <br>
        <p style="font-size: 12px; color: gray;">If you didn’t request this, you can ignore this email.</p>
      </body>
    </html>
    """

        send_mail(
            subject,
            message,
            email_from,
            recipient_list,
            html_message=html_message,
            fail_silently=False,
        )
        return Response(
            {
                "email": data["email"],
                "message": "A verification code has been sent to your email",
            },
            status=200,
        )


class ResendVerificationCode(APIView):
    def post(self, request):
        user = User.objects.filter(email=request.data.get("email")).first()
        if not user:
            return Response({"error": "There is no user with such email"}, status=400)
        if user.is_active:
            return Response({"error": "The Email is already verified"}, status=400)
        old_verification_code = VerificationCode.objects.filter(user=user)
        for code in old_verification_code:
            code.delete()
        code = "".join([str(random.choice(range(10))) for i in range(5)])
        verificationCode = VerificationCode(code=code, user=user)
        verificationCode.save()
        subject = "welcome to HomeCare"
        message = f"Hi {user.first_name} {user.last_name} , thank you for registering in HomeCare, your verification code is: {code}"
        email_from = settings.EMAIL_HOST_USER
        recipient_list = (user.email,)
        html_message = f"""
    <html>
      <body style="font-family: Arial, sans-serif; line-height: 1.6;">
        <p>Hi <strong>{user.first_name} {user.last_name}</strong>,</p>
        <p>Thank you for registering in <strong>{settings.APP_NAME}</strong>!</p>
        <p>Your verification code is:</p>
        <div style="font-size: 24px; font-weight: bold; color: #2c3e50; margin: 10px 0;">
          {code}
        </div>
        <p>Please enter this code to verify your email address.</p>
        <br>
        <p style="font-size: 12px; color: gray;">If you didn’t request this, you can ignore this email.</p>
      </body>
    </html>
    """

        send_mail(
            subject,
            message,
            email_from,
            recipient_list,
            html_message=html_message,
            fail_silently=False,
        )
        return Response(
            {
                "email": user.email,
                "message": "A verification code has been sent to your email",
            },
            status=200,
        )


class SignupVerificationView(APIView):
    def post(self, request):
        code = request.data["code"]
        user = User.objects.filter(email=request.data["email"]).first()
        user_code = VerificationCode.objects.filter(user=user.id).first()
        if code == user_code.code:
            user_code.delete()
            user.is_active = True
            Profile(user=user).save()
            Settings(user=user).save()
            user.save()
            return Response(
                {"email": user.email, "message": "Your email has been verified"},
                status=200,
            )
        return Response({"error": "Can't verify user"}, status=400)


class MyProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        # Get or create profile if it doesn't exist
        profile, created = Profile.objects.get_or_create(user=user)

        # Get or create settings if they don't exist
        settings, _ = Settings.objects.get_or_create(user=user)

        user_data = UserSerializer(instance=user).data
        profile_data = ProfileSerializer(instance=profile).data

        user_data.pop("password", None)
        profile_data.pop("id", None)
        profile_data.pop("user", None)

        data = {**user_data, **profile_data, "is_premium": user.is_premium}

        return Response(data=data)


class ChangeProfilePictureView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [FormParser, MultiPartParser]

    def post(self, request):
        user = request.user
        serializer = ProfilePictureSerializer(instance=user, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(
                data={"message": "Profile picture changed successfully"}, status=200
            )
        return Response(data=serializer.errors, status=400)


class OtherProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, id):
        user = User.objects.filter(id=id).first()
        user_data = UserSerializer(instance=user).data
        profile_data = ProfileSerializer(instance=user.profile).data
        profile_data.pop("id")
        profile_data.pop("user")
        user_data.pop("password")
        data = dict(**(user_data), **(profile_data))
        return Response(data=data)


class FetchProfilePictureView(generics.RetrieveAPIView):
    renderers_classes = [ImageRenderer]

    def get(self, request, id):
        data = User.objects.get(id=id).picture
        return HttpResponse(data, content_type="image/" + data.path.split(".")[-1])


class NotificationsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        notifications = Notification.objects.filter(user=user).order_by(
            "-creation_date"
        )
        serializer = NotificationSerializer(instance=notifications, many=True)
        for notification in notifications:
            notification.is_read = True
            notification.save()
        return Response(data=serializer.data)

    def delete(self, request):
        id = request.data.get("id")
        if not id:
            return Response({"error": "Notification ID is required"}, status=400)
        notification = Notification.objects.filter(id=id).first()
        if not notification:
            return Response({"error": "Notification not found"}, status=400)
        if notification.user != request.user:
            return Response(
                {"error": "You do not have permission to delete this notification"},
                status=403,
            )
        notification.delete()
        return Response({"message": "Notification deleted successfully"}, status=200)


class NotificationsCountView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        notifications = Notification.objects.filter(user=user, is_read=False)
        count = notifications.count()
        return Response({"count": count})


class UpgradeToPremiumView(APIView):
    permission_classes = [IsAuthenticated, IsPatient]

    def post(self, request):
        user = request.user
        if user.is_premium:
            return Response({"error": "You are already a premium user"}, status=400)
        user.is_premium = True
        user.save()
        return Response({"message": "You are now a premium user"}, status=200)


class StatisticsView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        return Response(
            {
                "total_patients": User.objects.filter(role="patient").count(),
                "total_appointments": Appointment.objects.all().count(),
                "total_doctors": Doctor.objects.all().count(),
                "pending_appointments": Appointment.objects.filter(state="F").count(),
                "today_appointments": Appointment.objects.filter(state="P").count(),
                "completion_rate": (
                    Appointment.objects.filter(
                        appointment_date__date=timezone.localdate()
                    )
                    .filter(state__in=["F", "M", "D"])
                    .count()
                    / Appointment.objects.filter(
                        appointment_date__date=timezone.localdate()
                    )
                    .filter(state__in=["A", "F", "M", "C", "D"])
                    .count()
                    if Appointment.objects.filter(
                        appointment_date__date=timezone.localdate()
                    )
                    .filter(state__in=["A", "F", "M", "C", "D"])
                    .count()
                    > 0
                    else 0
                )
                * 100,
                "avg_tests_per_day": 24.3,
                "patient_satisfaction": 4.8,
                "monthly_appointments": [
                    {"name": "Jan", "value": 65},
                    {"name": "Feb", "value": 72},
                    {"name": "Mar", "value": 85},
                    {"name": "Apr", "value": 78},
                    {"name": "May", "value": 90},
                    {"name": "Jun", "value": 95},
                    {"name": "Jul", "value": 100},
                    {"name": "Aug", "value": 110},
                    {"name": "Sep", "value": 105},
                    {"name": "Oct", "value": 115},
                    {"name": "Nov", "value": 120},
                    {"name": "Dec", "value": 130},
                ],
                "test_type_distribution": [
                    {"name": "Blood Test", "value": 45},
                    {"name": "Urinalysis", "value": 28},
                    {"name": "Lipid Panel", "value": 22},
                    {"name": "Glucose", "value": 18},
                    {"name": "Thyroid", "value": 15},
                    {"name": "Other", "value": 12},
                ],
                "weekday_distribution": [
                    {"name": "Mon", "value": 25},
                    {"name": "Tue", "value": 30},
                    {"name": "Wed", "value": 35},
                    {"name": "Thu", "value": 28},
                    {"name": "Fri", "value": 32},
                    {"name": "Sat", "value": 15},
                    {"name": "Sun", "value": 5},
                ],
                "patient_age_distribution": [
                    {"name": "18-24", "value": 15},
                    {"name": "25-34", "value": 25},
                    {"name": "35-44", "value": 30},
                    {"name": "45-54", "value": 22},
                    {"name": "55-64", "value": 18},
                    {"name": "65+", "value": 20},
                ],
                "gender_distribution": [
                    {"name": "Female", "value": 58},
                    {"name": "Male", "value": 42},
                ],
                "test_turnaround_time": [
                    {"name": "Blood Test", "value": 4},
                    {"name": "Urinalysis", "value": 2},
                    {"name": "Lipid Panel", "value": 6},
                    {"name": "Glucose", "value": 3},
                    {"name": "Thyroid", "value": 8},
                ],
            }
        )


class ChangeEmailView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        new_email = request.data.get("email")

        if not new_email:
            return Response(
                {"error": "Email is required."}, status=status.HTTP_400_BAD_REQUEST
            )

        try:
            validate_email(new_email)
        except ValidationError:
            return Response(
                {"error": "Invalid email format."}, status=status.HTTP_400_BAD_REQUEST
            )

        if User.objects.filter(email=new_email).exists():
            return Response(
                {"error": "This email is already in use."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = request.user
        user.email = new_email
        user.is_verfied = False
        user.save()

        return Response(
            {"message": "Email updated successfully."}, status=status.HTTP_200_OK
        )


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        old_password = request.data.get("old_password")
        new_password = request.data.get("new_password")

        if not old_password or not new_password:
            return Response(
                {"error": "Both old and new passwords are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = request.user

        if not user.check_password(old_password):
            return Response(
                {"error": "Old password is incorrect."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            validate_password(new_password, user=user)
        except ValidationError as e:
            return Response({"error": e.messages}, status=status.HTTP_400_BAD_REQUEST)

        user.set_password(new_password)
        user.save()

        return Response(
            {"message": "Password changed successfully."}, status=status.HTTP_200_OK
        )


class SettingsView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        print("hi")
        try:
            settings = request.user.settings
        except Settings.DoesNotExist:
            Settings(user=request.user).save()
            settings = request.user.settings

        serializer = SettingSerializer(settings, data=request.data, partial=True)

        if serializer.is_valid():
            serializer.save()
            return Response(
                {"message": "Settings updated successfully.", **serializer.data},
                status=status.HTTP_200_OK,
            )
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def get(self, request):
        try:
            settings = request.user.settings
        except Settings.DoesNotExist:
            Settings(user=request.user).save()
            settings = request.user.settings
        serializer = SettingSerializer(instance=settings)
        return Response(serializer.data)


class ChangeProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            profile = request.user.profile
        except Profile.DoesNotExist:
            return Response(
                {"error": "Profile does not exist."}, status=status.HTTP_404_NOT_FOUND
            )

        serializer = ProfileSerializer(profile, data=request.data, partial=True)

        if serializer.is_valid():
            serializer.save()
            return Response(
                {"message": "Profile updated successfully.", **serializer.data},
                status=status.HTTP_200_OK,
            )
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ForgetPasswordView(APIView):
    def post(self, request):
        email = request.data.get("email")
        print("niggas")
        if not email:
            return Response({"error": "Email is required"}, status=400)
        try:
            validate_email(email)
        except ValidationError:
            return Response({"error": "Invalid email format"}, status=400)
        if not User.objects.filter(email=email).exists():
            return Response({"error": "There is no user with such email"}, status=400)
        user = User.objects.get(email=email)
        code = "".join([str(random.choice(range(10))) for i in range(5)])
        if ForgetPasswordCode.objects.filter(user=user).exists():
            for old_code in ForgetPasswordCode.objects.filter(user=user):
                old_code.delete()
        forget_password_code = ForgetPasswordCode(code=code, user=user)
        forget_password_code.save()
        subject = f"welcome to {settings.APP_NAME}"
        message = f"Hi {user.first_name} {user.last_name} , We received a request to reset your password for <strong>{settings.APP_NAME}, your password reset code is: {code}"
        email_from = settings.EMAIL_HOST_USER
        recipient_list = (user.email,)
        html_message = f"""
    <html>
  <body style="font-family: Arial, sans-serif; line-height: 1.6;">
    <p>Hi <strong>{user.first_name} {user.last_name}</strong>,</p>
    <p>We received a request to reset your password for <strong>{settings.APP_NAME}</strong>.</p>
    <p>Your password reset code is:</p>
    <div style="font-size: 24px; font-weight: bold; color: #2c3e50; margin: 10px 0;">
      {code}
    </div>
    <p>Please enter this code to reset your password.</p>
    <br>
    <p style="font-size: 12px; color: gray;">If you didn’t request a password reset, you can safely ignore this email.</p>
  </body>
</html>
    """

        send_mail(
            subject,
            message,
            email_from,
            recipient_list,
            html_message=html_message,
            fail_silently=False,
        )
        return Response(
            {
                "email": user.email,
                "message": "A verification code has been sent to your email",
            },
            status=200,
        )


class ForgetPasswordVerificationView(APIView):
    def post(self, request):
        code = request.data.get("code")
        if not code:
            return Response({"error": "Code is required"}, status=400)
        email = request.data.get("email")
        if not email:
            return Response({"error": "Email is required"}, status=400)
        try:
            validate_email(email)
        except ValidationError:
            return Response({"error": "Invalid email format"}, status=400)
        if not User.objects.filter(email=email).exists():
            return Response({"error": "There is no user with such email"}, status=400)
        user = User.objects.filter(email=email).first()
        if not user:
            return Response({"error": "There is no user with such email"}, status=400)
        user_code = ForgetPasswordCode.objects.filter(user=user.id).first()
        if user_code is None:
            return Response(
                {"error": "There is no verification code for this user"}, status=400
            )

        password = request.data.get("password")
        if not password:
            return Response({"error": "Password is required"}, status=400)
        try:
            validate_password(password, user=user)
        except ValidationError as e:
            return Response({"error": e.messages}, status=400)
        if code == user_code.code:
            user.set_password(password)
            user.save()
            user_code.delete()
            return Response(
                {"email": user.email, "message": "Your password has been changed"},
                status=200,
            )
        return Response({"error": "Can't verify code"}, status=400)

    def put(self, request):
        code = request.data.get("code")
        if not code:
            return Response({"error": "Code is required"}, status=400)
        email = request.data.get("email")
        if not email:
            return Response({"error": "Email is required"}, status=400)
        try:
            validate_email(email)
        except ValidationError:
            return Response({"error": "Invalid email format"}, status=400)
        if not User.objects.filter(email=email).exists():
            return Response({"error": "There is no user with such email"}, status=400)
        user = User.objects.filter(email=email).first()
        if not user:
            return Response({"error": "There is no user with such email"}, status=400)
        user_code = ForgetPasswordCode.objects.filter(user=user.id).first()
        if user_code is None:
            return Response(
                {"error": "There is no verification code for this user"}, status=400
            )

        if code == user_code.code:
            return Response(
                {"email": user.email, "message": "The code you entered is valid"},
                status=200,
            )
        return Response({"error": "Can't verify code"}, status=400)


# appointment views


class PatientAppointmentView(APIView):
    permission_classes = [IsAuthenticated, IsPatient]

    def post(self, request):
        request.data["user"] = request.user.id
        if not request.data.get("email"):
            request.data["email"] = request.user.email

        serializer = AppointmentSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(
                {
                    **serializer.data,
                    "message": "Appointment demand has been created successfully",
                },
                status=status.HTTP_201_CREATED,
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request):
        id = request.data.get("id")
        if not id:
            return Response(
                {"error": "Appointment ID is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        appointment = Appointment.objects.filter(id=id).first()
        if not appointment:
            return Response(
                {"error": "Appointment not found"}, status=status.HTTP_404_NOT_FOUND
            )
        if appointment.user != request.user:
            return Response(
                {"error": "You do not have permission to delete this appointment"},
                status=status.HTTP_403_FORBIDDEN,
            )
        if appointment.state == "P":
            appointment.delete()
            return Response(
                {"message": "Appointment deleted successfully"},
                status=status.HTTP_200_OK,
            )
        return Response(
            {"error": "Cannot delete an appointment that is not pending"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    def get(self, request):
        appointments = Appointment.objects.filter(user=request.user)
        serializer = AppointmentSerializer(appointments, many=True)
        return Response(serializer.data)


class CancelAppointmentView(APIView):
    permission_classes = [IsAuthenticated, IsPatient]

    def post(self, request):
        id = request.data.get("id")
        if not id:
            return Response(
                {"error": "Appointment ID is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        appointment = Appointment.objects.filter(id=id).first()
        if not appointment:
            return Response(
                {"error": "Appointment not found"}, status=status.HTTP_404_NOT_FOUND
            )
        if appointment.user != request.user:
            return Response(
                {"error": "You do not have permission to cancel this appointment"},
                status=status.HTTP_403_FORBIDDEN,
            )
        if appointment.state == "A":
            appointment.state = "C"
            appointment.save()
            return Response(
                {"message": "Appointment canceled successfully"},
                status=status.HTTP_200_OK,
            )
        return Response(
            {"error": "Cannot cancel an appointment that is not accepted"},
            status=status.HTTP_400_BAD_REQUEST,
        )


class FilteredAppointmentsView(APIView):
    permission_classes = [IsAuthenticated, IsPatient]

    def get(self, request):
        start_date = request.query_params.get("start_date")
        end_date = request.query_params.get("end_date")
        appointment_type = request.query_params.get("type")

        filters = {}
        if start_date and end_date:
            filters["appointment_date__range"] = [start_date, end_date]
        if appointment_type:
            filters["type"] = appointment_type

        appointments = Appointment.objects.filter(**filters).values(
            "state", "creation_date", "appointment_date"
        )
        return Response(appointments, status=status.HTTP_200_OK)


# Admin Views
class WalkInAppointmentView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def post(self, request):
        request.data["is_walk_in"] = True
        request.data["state"] = "A"
        serializer = AppointmentSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(
                {
                    **serializer.data,
                    "message": "Appointment demand has been created successfully",
                },
                status=status.HTTP_201_CREATED,
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ManageAppointmentDemandsView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def post(self, request):
        id = request.data.get("id")
        if not id:
            return Response(
                {"error": "Appointment ID is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        appointment = Appointment.objects.filter(id=id).first()
        if not appointment:
            return Response(
                {"error": "Appointment not found"}, status=status.HTTP_404_NOT_FOUND
            )
        if appointment.state == "P":
            appointment.state = "A"
            appointment.save()
            Notification.objects.create(
                user=appointment.user,
                description=f"Your appointment demand has been accepted.",
                type="message",
            )

            return Response(
                {"message": "Appointment demand accepted successfully"},
                status=status.HTTP_200_OK,
            )
        return Response(
            {"error": "Only pending appointments can be accepted"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    def delete(self, request):
        id = request.data.get("id")
        if not id:
            return Response(
                {"error": "Appointment ID is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        appointment = Appointment.objects.filter(id=id).first()
        if not appointment:
            return Response(
                {"error": "Appointment not found"}, status=status.HTTP_404_NOT_FOUND
            )
        if appointment.state == "P":
            appointment.state = "R"
            appointment.save()
            Notification.objects.create(
                user=appointment.user,
                description=f"Your appointment demand has been rejected.",
                type="message",
            )
            return Response(
                {"message": "Appointment demand rejected successfully"},
                status=status.HTTP_200_OK,
            )
        return Response(
            {"error": "Only pending appointments can be rejected"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    def get(self, request):
        start_date = request.query_params.get("start_date")
        end_date = request.query_params.get("end_date")
        appointment_type = request.query_params.get("type")

        filters = {}
        if start_date and end_date:
            filters["appointment_date__range"] = [start_date, end_date]
        if appointment_type:
            filters["type"] = appointment_type

        appointments = Appointment.objects.filter(**filters)
        serializer = AppointmentSerializer(appointments, many=True)
        data = serializer.data
        for appointment in data:
            if appointment["is_walk_in"]:
                appointment["user"] = {
                    "name": "Walk-in",
                }
            else:
                user = User.objects.filter(id=appointment["user"]).first()
                appointment["user"] = {
                    "name": user.first_name + " " + user.last_name,
                }

        return Response(data, status=status.HTTP_200_OK)


class FinishAppointmentView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def post(self, request):
        id = request.data.get("id")
        if not id:
            return Response(
                {"error": "Appointment ID is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        appointment = Appointment.objects.filter(id=id).first()
        if not appointment:
            return Response(
                {"error": "Appointment not found"}, status=status.HTTP_404_NOT_FOUND
            )
        if appointment.state == "A":
            appointment.state = "F"
            appointment.attendance_date = now()
            appointment.save()
            if not appointment.is_walk_in:
                Notification.objects.create(
                    user=appointment.user,
                    description=f"Your appointment has been finished.",
                    type="message",
                )

            return Response(
                {"message": "Appointment marked as finished"}, status=status.HTTP_200_OK
            )
        return Response(
            {"error": "Only accepted appointments can be marked as finished"},
            status=status.HTTP_400_BAD_REQUEST,
        )


class MarkMissedAppointmentView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def post(self, request):
        id = request.data.get("id")
        if not id:
            return Response(
                {"error": "Appointment ID is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        appointment = Appointment.objects.filter(id=id).first()
        if not appointment:
            return Response(
                {"error": "Appointment not found"}, status=status.HTTP_404_NOT_FOUND
            )
        if appointment.state == "A":
            appointment.state = "M"
            appointment.save()
            if not appointment.is_walk_in:
                Notification.objects.create(
                    user=appointment.user,
                    description=f"Your appointment has been marked as missed.",
                    type="message",
                )
            return Response(
                {"message": "Appointment marked as missed"}, status=status.HTTP_200_OK
            )
        return Response(
            {"error": "Only accepted appointments can be marked as missed"},
            status=status.HTTP_400_BAD_REQUEST,
        )


# support views


class AskSupporMessagetView(APIView):
    permission_classes = [IsAuthenticated, IsPatient]

    def post(self, request):
        request.data["user"] = request.user.id
        serializer = SupportMessageSerializer(data=request.data)
        if serializer.is_valid():
            support_message = serializer.save()
            return Response(
                {
                    **serializer.data,
                    "message": "Question has been created successfully",
                },
                status=status.HTTP_201_CREATED,
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request):
        id = request.data.get("id")
        if not id:
            return Response(
                {"error": "ID is required"}, status=status.HTTP_400_BAD_REQUEST
            )
        try:
            message = SupportMessage.objects.get(id=id)
        except SupportMessage.DoesNotExist:
            return Response(
                {"error": "Message not found"}, status=status.HTTP_404_NOT_FOUND
            )
        if message.user != request.user:
            return Response(
                {"error": "You do not have permission to delete this message"},
                status=status.HTTP_403_FORBIDDEN,
            )
        message.delete()
        return Response(
            {"message": "Deleted successfully", "id": id}, status=status.HTTP_200_OK
        )


class GetSupportMessageView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role == "admin":
            messages = SupportMessage.objects.all()
        else:
            messages = SupportMessage.objects.filter(
                user=request.user
            ) | SupportMessage.objects.filter(is_private=False)

        serializer = SupportMessageSerializer(messages.distinct(), many=True)
        return Response(serializer.data)


class GetAnswerSupportMessageView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, id):
        try:
            message = SupportMessage.objects.get(id=id)
        except SupportMessage.DoesNotExist:
            return Response(
                {"error": "Message not found"}, status=status.HTTP_404_NOT_FOUND
            )
        if message.user != request.user and message.is_private:
            return Response(
                {"error": "You do not have permission to view this message"},
                status=status.HTTP_403_FORBIDDEN,
            )
        answers = message.supportmessageanswer_set.all()
        serializer = SupportMessageAnswerSerializer(answers, many=True)
        for answer in serializer.data:
            user = User.objects.get(id=answer["user"])
            if user:
                answer["user"] = {
                    "id": user.id,
                    "name": f"{user.first_name} {user.last_name}",
                    "email": user.email,
                }
        return Response(serializer.data)


class AnswerSupportMessageView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def post(self, request):
        request.data["user"] = request.user.id
        serializer = SupportMessageAnswerSerializer(data=request.data)
        if serializer.is_valid():
            instance = serializer.save()
            if instance.message.user:
                Notification.objects.create(
                    user=instance.message.user,
                    description=f"Your message has been answered.",
                    type="message",
                )
            return Response(
                {**serializer.data, "message": "Answer successfully created"},
                status=status.HTTP_201_CREATED,
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request):
        id = request.data.get("id")
        if not id:
            return Response(
                {"error": "ID is required"}, status=status.HTTP_400_BAD_REQUEST
            )
        try:
            answer = SupportMessageAnswer.objects.get(id=id)
        except SupportMessageAnswer.DoesNotExist:
            return Response(
                {"error": "Answer not found"}, status=status.HTTP_404_NOT_FOUND
            )
        if answer.user != request.user:
            return Response(
                {"error": "You do not have permission to delete this answer"},
                status=status.HTTP_403_FORBIDDEN,
            )
        answer.delete()
        return Response(
            {"message": "Deleted successfully", "id": id}, status=status.HTTP_200_OK
        )


# medical record views


class CreateRecordView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]
    parser_classes = [FormParser, MultiPartParser]

    def post(self, request):
        data = dict(request.data)
        if "image" not in data:
            return Response({"error": "Image is required"}, status=400)
        if "appointment" not in data:
            return Response({"error": "Appointment ID is required"}, status=400)
        if "description" not in data:
            return Response({"error": "Description is required"}, status=400)
        if "type" not in data:
            return Response({"error": "Type is required"}, status=400)

        record_data = dict(
            type=data["type"][0],
            image=data["image"][0],
            appointment=data["appointment"][0],
            description=data["description"][0],
        )

        appointment = Appointment.objects.filter(id=record_data["appointment"]).first()
        if not appointment:
            return Response({"error": "Appointment not found"}, status=404)
        if appointment.state != "F":
            return Response({"error": "Appointment must be finished"}, status=400)
        serializer = RecordSerializer(data=record_data)
        if serializer.is_valid():
            instance = serializer.save()
            appointment.state = "D"
            appointment.save()
            if not appointment.is_walk_in:
                Notification.objects.create(
                    user=appointment.user,
                    description=f"Your medical result has been uploaded.",
                    type="message",
                )
                try:
                    subject = f"Your Medical Record from {settings.APP_NAME}"
                    message = f"Hi {appointment.user.first_name} {appointment.user.last_name},\n\nPlease find your medical record attached."

                    email_from = settings.EMAIL_HOST_USER
                    recipient_list = (appointment.user.email,)

                    # Assuming `instance.image` is the ImageField on the model instance
                    image_file = instance.image

                    # Read the image to determine its content type
                    image_content = image_file.read()
                    image = Image.open(io.BytesIO(image_content))
                    image_format = image.format.lower()  # 'jpeg', 'png', etc.

                    # Map to MIME types
                    mime_type_map = {
                        "jpeg": "image/jpeg",
                        "png": "image/png",
                        "gif": "image/gif",
                    }

                    mime_type = mime_type_map.get(
                        image_format, "application/octet-stream"
                    )  # Fallback MIME type

                    file_name = image_file.name  # Get the original filename

                    # Create the email with attachment
                    email = EmailMessage(
                        subject=subject,
                        body=message,
                        from_email=email_from,
                        to=recipient_list,
                    )

                    # Attach the file with the correct MIME type
                    email.attach(file_name, image_content, mime_type)

                    # Send the email
                    email.send(fail_silently=False)

                except Exception as e:
                    print(e)
            return Response(
                data={
                    **serializer.data,
                    "message": "Medical record has been created successfully",
                },
                status=200,
            )
        return Response(data=serializer.errors, status=500)

    permission_classes = [IsAuthenticated, IsAdmin]
    parser_classes = [FormParser, MultiPartParser]

    def post(self, request):
        data = dict(request.data)
        if "image" not in data:
            return Response({"error": "Image is required"}, status=400)
        if "appointment" not in data:
            return Response({"error": "Appointment ID is required"}, status=400)
        if "description" not in data:
            return Response({"error": "Description is required"}, status=400)
        if "type" not in data:
            return Response({"error": "Type is required"}, status=400)

        record_data = dict(
            type=data["type"][0],
            image=data["image"][0],
            appointment=data["appointment"][0],
            description=data["description"][0],
        )

        appointment = Appointment.objects.filter(id=record_data["appointment"]).first()
        if not appointment:
            return Response({"error": "Appointment not found"}, status=404)
        if appointment.state != "F":
            return Response({"error": "Appointment must be finished"}, status=400)
        serializer = RecordSerializer(data=record_data)
        if serializer.is_valid():
            serializer.save()
            appointment.state = "D"
            appointment.save()
            if not appointment.is_walk_in:
                Notification.objects.create(
                    user=appointment.user,
                    description=f"Your medical result has been uploaded.",
                    type="message",
                )
            return Response(
                data={
                    **serializer.data,
                    "message": "Medical record has been created successfully",
                },
                status=200,
            )
        return Response(data=serializer.errors, status=500)


class GetRecordImageView(generics.RetrieveAPIView):
    permission_classes = [IsAuthenticated]
    renderers_classes = [ImageRenderer]

    def get(self, request, id):
        medica_record = MedicalRecord.objects.filter(id=id).first()
        if not medica_record:
            return Response({"error": "Medical record not found"}, status=404)
        if (
            medica_record.appointment.user.id != request.user.id
            and request.user.role != "admin"
        ):
            return Response(
                {"error": "You are not authorized to view this medical record"},
                status=403,
            )
        data = medica_record.image
        return HttpResponse(data, content_type="image/" + data.path.split(".")[-1])


class GetRecordView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        records = MedicalRecord.objects.filter(
            Q(appointment__user=request.user)
            | Q(uploader=request.user, is_uploaded=True)
        ).all()
        serializer = RecordSerializer(instance=records, many=True)
        return Response(data=serializer.data)


# class AiScanView(APIView):
#     permission_classes = [IsAuthenticated, IsPatient]
#     def post(self, request):
#         model = request.data.get('model')
#         if not model:
#             return Response({'error': 'Model is required'}, status=400)
#         if model not in AI_SCAN_MODELS:
#             return Response({'error': 'Invalid model'}, status=400)
#         medical_record = request.data.get('medical_record')
#         if not medical_record:
#             return Response({'error': 'Medical record is required'}, status=400)
#         try:
#             image = MedicalRecord.objects.filter(id=medical_record).first().image
#         except:
#             return Response({'error': 'Medical record not found'}, status=404)
#         model, result, description = ai_scan(model, image)
#         suggestion = suggest_doctor(None, result)
#         serializer = AiScanSerializer(data=dict(model=model, result=result, description=description, medical_record=medical_record, suggestion=suggestion.id))
#         if serializer.is_valid():
#             serializer.save()
#             return Response(data={**serializer.data, "message": "AI has scaned your medical record"}, status=200)
#         return Response(data=serializer.errors, status=500)

#     def delete(self, request):
#         id = request.data.get('id')
#         if not id:
#             return Response({'error': 'can\'t delete without id'})
#         instance = AiScan.objects.filter(id=id).first()
#         if not instance:
#             return Response({'error': 'there are no element with such id'})
#         if (instance.medical_record.user.id == request.user.id) or request.user.role == 'admin':
#             instance.delete()
#             return Response({'id': id, "message": "AI Scan has been deleted successfully"}, status=200)
#         else:
#             return Response({'error': 'non authorized'})


#     # Add AI scan to medical record getting
#     def get(self, request):
#         scans = AiScan.objects.filter(
#         Q(medical_record__appointment__user=request.user) |
#         Q(medical_record__uploader=request.user, medical_record__is_uploaded=True)).all()
#         serializer = AiScanSerializer(instance=scans, many=True)
#         for scan in serializer.data:
#             scan['suggestion'] = Doctor.objects.filter(id=scan['suggestion']).first()
#             if scan['suggestion']:
#                 scan['suggestion'] = DoctorSerializer(instance=scan['suggestion']).data
#         return Response(data=serializer.data)


# class AiScanView(APIView):
#     permission_classes = [IsAuthenticated, IsPatient]

#     def post(self, request):
#         medical_record = request.data.get("medical_record")
#         if not medical_record:
#             return Response({"error": "Medical record is required"}, status=400)
#         try:
#             image = MedicalRecord.objects.filter(id=medical_record).first().image
#         except AttributeError:
#             return Response({"error": "Medical record not found"}, status=404)

#         # Perform AI scan using the single model
#         model, result, description = ai_scan(image)
#         suggestion = suggest_doctor(None, result != "Normal")

#         # Handle the case where suggestion is None
#         suggestion_id = suggestion.id if suggestion else None

#         # Serialize and save the scan result
#         serializer = AiScanSerializer(
#             data=dict(
#                 model=model,
#                 result=result != "Normal",
#                 description=result,
#                 medical_record=medical_record,
#                 suggestion=suggestion_id,
#             )
#         )
#         if serializer.is_valid():
#             serializer.save()
#             return Response(
#                 data={
#                     **serializer.data,
#                     "message": "AI has scanned your medical record",
#                 },
#                 status=200,
#             )
#         return Response(data=serializer.errors, status=500)

#     def delete(self, request):
#         id = request.data.get("id")
#         if not id:
#             return Response({"error": "Cannot delete without ID"}, status=400)
#         instance = AiScan.objects.filter(id=id).first()
#         if not instance:
#             return Response({"error": "No element with such ID"}, status=404)
#         if (
#             instance.medical_record.appointment.user.id == request.user.id
#         ) or request.user.role == "admin":
#             instance.delete()
#             return Response(
#                 {"id": id, "message": "AI Scan has been deleted successfully"},
#                 status=200,
#             )
#         else:
#             return Response({"error": "Not authorized"}, status=403)

#     def get(self, request):
#         scans = AiScan.objects.filter(
#             Q(medical_record__appointment__user=request.user)
#             | Q(medical_record__uploader=request.user, medical_record__is_uploaded=True)
#         ).all()
#         serializer = AiScanSerializer(instance=scans, many=True)
#         for scan in serializer.data:
#             scan["suggestion"] = Doctor.objects.filter(id=scan["suggestion"]).first()
#             if scan["suggestion"]:
#                 scan["suggestion"] = DoctorSerializer(instance=scan["suggestion"]).data
#         return Response(data=serializer.data)


class AiScanView(APIView):
    permission_classes = [IsAuthenticated, IsPatient]

    def post(self, request):
        medical_record = request.data.get("medical_record")
        if not medical_record:
            return Response({"error": "Medical record is required"}, status=400)
        try:
            image = MedicalRecord.objects.filter(id=medical_record).first().image
        except AttributeError:
            return Response({"error": "Medical record not found"}, status=404)

        # Perform AI scan
        model, predicted_class, description = ai_scan(image)
        confidence = float(description.split("Confidence: ")[-1].rstrip(")"))
        suggestion = suggest_doctor(None, predicted_class != "Normal")

        suggestion_id = suggestion.id if suggestion else None

        # Serialize and save the scan result
        serializer = AiScanSerializer(
            data=dict(
                model=model,
                result=predicted_class != "Normal",
                predicted_class=predicted_class,
                confidence_score=confidence,
                description=description,
                medical_record=medical_record,
                suggestion=suggestion_id,
            )
        )
        if serializer.is_valid():
            serializer.save()
            return Response(
                data={
                    **serializer.data,
                    "message": "AI has scanned your medical record",
                },
                status=200,
            )
        return Response(data=serializer.errors, status=500)

    def delete(self, request):
        id = request.data.get("id")
        if not id:
            return Response({"error": "Cannot delete without ID"}, status=400)
        instance = AiScan.objects.filter(id=id).first()
        if not instance:
            return Response({"error": "No element with such ID"}, status=404)
        if (
            instance.medical_record.appointment.user.id == request.user.id
        ) or request.user.role == "admin":
            instance.delete()
            return Response(
                {"id": id, "message": "AI Scan has been deleted successfully"},
                status=200,
            )
        else:
            return Response({"error": "Not authorized"}, status=403)

    def get(self, request):
        scans = AiScan.objects.filter(
            Q(medical_record__appointment__user=request.user)
            | Q(medical_record__uploader=request.user, medical_record__is_uploaded=True)
        ).all()
        serializer = AiScanSerializer(instance=scans, many=True)
        for scan in serializer.data:
            scan["suggestion"] = Doctor.objects.filter(id=scan["suggestion"]).first()
            if scan["suggestion"]:
                scan["suggestion"] = DoctorSerializer(instance=scan["suggestion"]).data
        return Response(data=serializer.data)


class ManageDoctorsView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        doctors = Doctor.objects.all()
        serializer = DoctorSerializer(instance=doctors, many=True)
        return Response(data=serializer.data)

    def post(self, request):
        serialzer = DoctorSerializer(data=request.data)
        if serialzer.is_valid():
            serialzer.save()
            return Response(
                data={
                    **serialzer.data,
                    "message": "Doctor has been added successfully",
                },
                status=200,
            )
        print(serialzer.errors)
        return Response(data=serialzer.errors, status=500)

    def delete(self, request):
        id = request.data.get("id")
        if not id:
            return Response({"error": "can't delete without id"})
        instance = Doctor.objects.filter(id=id).first()
        if not instance:
            return Response({"error": "there are no element with such id"})
        instance.delete()
        return Response(
            {"id": id, "message": "Doctor has been deleted successfully"}, status=200
        )

    def put(self, request):
        id = request.data.get("id")
        if not id:
            return Response({"error": "can't update without id"})
        instance = Doctor.objects.filter(id=id).first()
        if not instance:
            return Response({"error": "there are no element with such id"})
        serializer = DoctorSerializer(
            instance=instance, data=request.data, partial=True
        )
        if serializer.is_valid():
            serializer.save()
            return Response(
                data={
                    **serializer.data,
                    "message": "Doctor has been updated successfully",
                },
                status=200,
            )
        return Response(data=serializer.errors, status=500)


class CreateUploadedRecordView(APIView):
    permission_classes = [IsAuthenticated, IsPatient, IsPremuim]
    parser_classes = [FormParser, MultiPartParser]

    def post(self, request):
        data = dict(request.data)
        if "image" not in data:
            return Response({"error": "Image is required"}, status=400)
        if "type" not in data:
            return Response({"error": "Type is required"}, status=400)

        record_data = dict(
            type=data["type"][0],
            image=data["image"][0],
            uploader=request.user.id,
            is_uploaded=True,
        )

        serializer = RecordSerializer(data=record_data)
        if serializer.is_valid():
            serializer.save()
            return Response(
                data={
                    **serializer.data,
                    "message": "Medical record has been created successfully",
                },
                status=200,
            )
        return Response(data=serializer.errors, status=500)
