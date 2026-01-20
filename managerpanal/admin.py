from django.contrib import admin
from .models import *
# Register your models here.

@admin.register(Attendant)
class AttendantAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in Attendant._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in Attendant._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in Attendant._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.ForeignKey))
    ]
    search_fields = [
        field.name
        for field in Attendant._meta.get_fields()
    ]
