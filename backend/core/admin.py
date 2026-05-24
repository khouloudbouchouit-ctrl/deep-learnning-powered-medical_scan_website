from django.contrib import admin
from .models import User, Profile, VerificationCode,Notification, Settings, ForgetPasswordCode, Appointment, MedicalRecord, AiScan, Doctor, SupportMessage, SupportMessageAnswer


admin.site.register(User)
admin.site.register(Profile)
admin.site.register(VerificationCode)
admin.site.register(Notification)
admin.site.register(Settings)
admin.site.register(ForgetPasswordCode)

admin.site.register(Appointment)

admin.site.register(MedicalRecord)
admin.site.register(AiScan)
admin.site.register(Doctor)

admin.site.register(SupportMessage)
admin.site.register(SupportMessageAnswer)


