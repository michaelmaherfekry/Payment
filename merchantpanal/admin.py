from django.contrib import admin
from .models import *
# Register your models here.


@admin.register(Shift)
class ShiftAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in Shift._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in Shift._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in Shift._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.ForeignKey, models.FloatField, models.DateTimeField)) and field.name != 'timestamp'
    ]
    search_fields = [
        field.name
        for field in Shift._meta.get_fields()
    ]


@admin.register(ShiftCloseRequest)
class ShiftCloseRequestAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in ShiftCloseRequest._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in ShiftCloseRequest._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in ShiftCloseRequest._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.ForeignKey, models.PositiveBigIntegerField))
    ]
    search_fields = [
        field.name
        for field in ShiftCloseRequest._meta.get_fields()
    ]


@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in Transaction._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in Transaction._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in Transaction._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.ForeignKey, models.FloatField, models.BooleanField, models.PositiveBigIntegerField, models.DateTimeField)) and field.name != 'timestamp'
    ]
    search_fields = [
        field.name
        for field in Transaction._meta.get_fields()
    ]