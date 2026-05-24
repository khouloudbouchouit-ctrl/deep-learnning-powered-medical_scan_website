from django.db import models
from django.contrib.auth.models import AbstractUser
from . import managers
import os


class User(AbstractUser):
    ROLE_CHOICES = [("patient", "Patient"), ("admin", "Admin")]

    def get_upload_to(self, filename):
        return os.path.join("images", "profile_pictures", str(self.pk), filename)

    DEFAULT_PICTURE = "images/profile_pictures/default_profile_picture.jpg"

    email = models.EmailField(unique=True, max_length=254, verbose_name="email address")
    password = models.CharField(max_length=128, verbose_name="password")
    first_name = models.CharField(max_length=128, verbose_name="first name")
    last_name = models.CharField(max_length=128, verbose_name="last name")
    role = models.CharField(max_length=16, choices=ROLE_CHOICES, default="patient")
    is_premium = models.BooleanField(default=False)
    is_verified = models.BooleanField(default=False)
    picture = models.ImageField(upload_to=get_upload_to, default=DEFAULT_PICTURE)
    username = None
    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []

    objects = managers.UserManager()


class Profile(models.Model):
    GENDER_CHOICES = [("F", "Female"), ("M", "Male")]
    BLOOD_TYPE_CHOICES = [
        ("A+", "A+"),
        ("B+", "B+"),
        ("AB+", "AB+"),
        ("O+", "O+"),
        ("A-", "A-"),
        ("B-", "B-"),
        ("AB-", "AB-"),
        ("O-", "O-"),
    ]
    
    birth_date = models.DateField(null=True, blank=True)
    gender = models.CharField(
        max_length=1, choices=GENDER_CHOICES, null=True, blank=True
    )
    blood_type = models.CharField(
        max_length=3, choices=BLOOD_TYPE_CHOICES, null=True, blank=True
    )
    height = models.IntegerField(null=True, blank=True)
    Phone = models.CharField(max_length=10, null=True, blank=True)
    lat = models.FloatField(default=0.0)
    lang = models.FloatField(default=0.0)

    user = models.OneToOneField(User, on_delete=models.CASCADE)

    def __str__(self):
        return self.user.email


class VerificationCode(models.Model):
    code = models.CharField(max_length=6)
    creationDate = models.DateTimeField(auto_now_add=True)
    user = models.OneToOneField(User, on_delete=models.CASCADE)

    def __str__(self):
        return self.user.email


class Notification(models.Model):
    NOTIFICATION_TYPES = [("message", "Message"), ("alert", "Alert")]
    type = models.CharField(max_length=32, choices=NOTIFICATION_TYPES)
    description = models.TextField()
    creation_date = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE)

    def __str__(self):
        return self.type


class Settings(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    email_notification = models.BooleanField(default=False)
    appointments_notification = models.BooleanField(default=True)
    results_notification = models.BooleanField(default=True)
    marketing_email = models.BooleanField(default=False)

    def __str__(self):
        return f"Settings for {self.user.email}"


class ForgetPasswordCode(models.Model):
    code = models.CharField(max_length=6)
    creationDate = models.DateTimeField(auto_now_add=True)
    user = models.OneToOneField(User, on_delete=models.CASCADE)

    def __str__(self):
        return self.user.email


class Appointment(models.Model):
    APPOINTMENT_TYPES = [
        ("lung_disease", "lung_disease Test"),
        ("blood-test", "Blood Test"),
        ("urinalysis", "Urinalysis"),
        ("glucose", "Blood Glucose"),
        ("complete-blood-count", "Complete Blood Count"),
        ("injection", "Vaccination/Injection"),
        ("cardiac", "Cardiac Screening"),
    ]
    APPOINTMENT_STATES = [
        ("P", "Pending"),
        ("A", "Accepted"),
        ("R", "Rejected"),
        ("F", "Finished"),
        ("M", "Missed"),
        ("C", "Canceled"),
        ("D", "Done"),
    ]

    type = models.CharField(max_length=64, choices=APPOINTMENT_TYPES)
    state = models.CharField(max_length=1, choices=APPOINTMENT_STATES, default="P")
    creation_date = models.DateTimeField(auto_now_add=True)
    appointment_date = models.DateTimeField()
    attendance_date = models.DateTimeField(null=True, blank=True)
    is_walk_in = models.BooleanField(default=False)
    email = models.EmailField()
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)

    def __str__(self):
        return f"Appointment id {self.id} by {self.user.email if self.user else self.email}"


class MedicalRecord(models.Model):
    def get_upload_to(self, filename):
        return os.path.join("images", "medical_records", str(self.pk), filename)

    type = models.CharField(max_length=50, choices=Appointment.APPOINTMENT_TYPES)
    image = models.ImageField(upload_to=get_upload_to)
    description = models.TextField(null=True, blank=True)
    creation_date = models.DateTimeField(auto_now_add=True)
    is_uploaded = models.BooleanField(default=False)
    appointment = models.ForeignKey(
        on_delete=models.CASCADE, to=Appointment, null=True, blank=True
    )
    uploader = models.ForeignKey(
        on_delete=models.CASCADE, to=User, null=True, blank=True
    )

    @property
    def user(self):
        if self.is_uploaded:
            return self.uploader
        return self.appointment.user

    def __str__(self):
        return self.type


class Doctor(models.Model):
    SPECIALTY_CHOICES = [
        ("cardiology", "Cardiology"),
        ("neurology", "Neurology"),
        ("orthopedics", "Orthopedics"),
        ("pediatrics", "Pediatrics"),
        ("dermatology", "Dermatology"),
    ]
    name = models.CharField(max_length=50)
    specialty = models.CharField(max_length=50, choices=SPECIALTY_CHOICES)
    phone = models.CharField(max_length=15)
    address = models.CharField(max_length=100, null=True, blank=True)
    email = models.EmailField(null=True, blank=True)
    creation_date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


# class AiScan(models.Model):
#     model = models.CharField(max_length=50)
#     result = models.BooleanField()
#     description = models.TextField(null=True, blank=True)
#     medical_record = models.ForeignKey(on_delete=models.CASCADE, to=MedicalRecord)
#     suggestion = models.ForeignKey(
#         on_delete=models.CASCADE, to=Doctor, null=True, blank=True
#     )
#     creation_date = models.DateTimeField(auto_now_add=True)

#     def __str__(self):
#         return self.model


class AiScan(models.Model):
    model = models.CharField(max_length=50)
    result = models.BooleanField()
    predicted_class = models.CharField(max_length=50, null=True, blank=True)  # <-- New
    confidence_score = models.FloatField(null=True, blank=True)  # <-- New
    description = models.TextField(null=True, blank=True)
    medical_record = models.ForeignKey(on_delete=models.CASCADE, to=MedicalRecord)
    suggestion = models.ForeignKey(
        on_delete=models.CASCADE, to=Doctor, null=True, blank=True
    )
    creation_date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.model


class SupportMessage(models.Model):
    title = models.CharField(max_length=512)
    content = models.TextField(blank=True)
    creation_date = models.DateTimeField(auto_now_add=True)
    is_private = models.BooleanField(default=False)
    email = models.EmailField(null=True, blank=True)
    user = models.ForeignKey(User, null=True, blank=True, on_delete=models.CASCADE)

    def __str__(self):
        return self.title


class SupportMessageAnswer(models.Model):
    message = models.ForeignKey(SupportMessage, on_delete=models.CASCADE)
    content = models.TextField()
    creation_date = models.DateTimeField(auto_now_add=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE)

    def __str__(self):
        return self.message.title
