from django.urls import path
from . import views

urlpatterns = [
    path('login/', views.Login.as_view()),
    path('signup/', views.SignupView.as_view()),
    path('resend_code/', views.ResendVerificationCode.as_view()),
    path('verify_signup/', views.SignupVerificationView.as_view()),
    path('my_profile/', views.MyProfileView.as_view()),
    path('change_profile_picture/', views.ChangeProfilePictureView.as_view()),
    path('others_profile/<int:id>/', views.OtherProfileView.as_view()),
    path('profile_picture/<int:id>/', views.FetchProfilePictureView.as_view()),
    path('notifications/', views.NotificationsView.as_view()),
    path('notifications_count/', views.NotificationsCountView.as_view()),
    path('upgrade_premuim/', views.UpgradeToPremiumView.as_view()),
    path('statistics/', views.StatisticsView.as_view()),
    path('change_email/', views.ChangeEmailView.as_view()),
    path('change_password/',views.ChangePasswordView.as_view()),
    path('settings/', views.SettingsView.as_view()),
    path('update_profile/', views.ChangeProfileView.as_view()),
    path('reset_password/', views.ForgetPasswordView.as_view()),
    path('verify_reset_password/', views.ForgetPasswordVerificationView.as_view()),


    path('patients_appointments/', views.PatientAppointmentView.as_view()),
    path('cancel_appointments/', views.CancelAppointmentView.as_view()),
    path('filterd_appointments/', views.FilteredAppointmentsView.as_view()),
    path('walkin_appointments/', views.WalkInAppointmentView.as_view()),
    path('manage_appointment_demands/', views.ManageAppointmentDemandsView.as_view()),
    path('finish_appointment/', views.FinishAppointmentView.as_view()),
    path('miss_appointments/', views.MarkMissedAppointmentView.as_view()),


    path('create_record/', views.CreateRecordView.as_view()),
    path('get_record_image/<int:id>/', views.GetRecordImageView.as_view()),
    path('get_records/', views.GetRecordView.as_view()),
    path('ai_scan/', views.AiScanView.as_view()),
    path('manage_doctors/', views.ManageDoctorsView.as_view()),
    path('create_uploaded_record/', views.CreateUploadedRecordView.as_view()),


    path('ask_support/', views.AskSupporMessagetView.as_view()),
    path('get_support_messages/', views.GetSupportMessageView.as_view()),
    path('answer_support_messages/', views.AnswerSupportMessageView.as_view()),
    path('get_answer_support_messages/<int:id>/', views.GetAnswerSupportMessageView.as_view()),
]