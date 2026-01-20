from django import forms
from django.contrib import admin
from .models import *
from django.contrib.auth.hashers import make_password
# Register your models here.


@admin.register(UserType)
class UserTypeAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in UserType._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in UserType._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in UserType._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField))
    ]
    search_fields = [
        field.name
        for field in UserType._meta.get_fields()
    ]


@admin.register(UserAccount)
class UserAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in UserAccount._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in UserAccount._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in UserAccount._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.BooleanField, models.PositiveBigIntegerField, models.ForeignKey, models.FileField))
    ]
    search_fields = [
        field.name
        for field in UserAccount._meta.get_fields()
    ]

    def save_model(self, request, obj, form, change):
        # Check if the instance is being created
        if not change:
            if obj.password:
                obj.password = make_password(obj.password)
        # Call the parent class's save_model() to perform the actual saving
        super().save_model(request, obj, form, change)


@admin.register(Token)
class TokenAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in Token._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in Token._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in Token._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField))
    ]
    search_fields = [
        field.name
        for field in Token._meta.get_fields()
    ]


@admin.register(UserSession)
class UserSessionAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in UserSession._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in UserSession._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in UserSession._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.BooleanField, models.ForeignKey))
    ]
    search_fields = [
        field.name
        for field in UserSession._meta.get_fields()
    ]


@admin.register(UserOTP)
class UserOTPAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in UserOTP._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in UserOTP._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in UserOTP._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.ForeignKey))
    ]
    search_fields = [
        field.name
        for field in UserOTP._meta.get_fields()
    ]


@admin.register(UserGroup)
class UserGroupAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in UserGroup._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in UserGroup._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in UserGroup._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.ForeignKey))
    ]
    search_fields = [
        field.name
        for field in UserGroup._meta.get_fields()
    ]


@admin.register(UserLog)
class UserLogAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in UserLog._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in UserLog._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in UserLog._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.ForeignKey))
    ]
    search_fields = [
        field.name
        for field in UserLog._meta.get_fields()
    ]
