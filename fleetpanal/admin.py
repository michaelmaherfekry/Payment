from django.contrib import admin
from .models import *
import csv
from django.http import HttpResponse
# Register your models here.


@admin.register(FleetBalance)
class FleetBalanceAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in FleetBalance._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in FleetBalance._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in FleetBalance._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.FloatField, models.ForeignKey))
    ]
    search_fields = [
        field.name
        for field in FleetBalance._meta.get_fields()
    ]


@admin.register(Car)
class CarAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in Car._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in Car._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in Car._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.ForeignKey))
    ]
    search_fields = [
        field.name
        for field in Car._meta.get_fields()
    ]


@admin.register(CarFileHandler)
class CarFileHandlerAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in CarFileHandler._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in CarFileHandler._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in CarFileHandler._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.FileField))
    ]
    search_fields = [
        field.name
        for field in CarFileHandler._meta.get_fields()
    ]


@admin.register(Driver)
class DriverAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in Driver._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in Driver._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in Driver._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.ForeignKey, models.BooleanField, models.FileField))
    ]
    search_fields = [
        field.name
        for field in Driver._meta.get_fields()
    ]


@admin.register(CarDriver)
class CarDriverAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in CarDriver._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in CarDriver._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in CarDriver._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.ForeignKey))
    ]
    search_fields = [
        field.name
        for field in CarDriver._meta.get_fields()
    ]


@admin.register(CarStation)
class CarStationAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in CarStation._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in CarStation._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in CarStation._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.ForeignKey))
    ]
    search_fields = [
        field.name
        for field in CarStation._meta.get_fields()
    ]


@admin.register(CarProduct)
class CarProductAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in CarProduct._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in CarProduct._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in CarProduct._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.ForeignKey))
    ]
    search_fields = [
        field.name
        for field in CarProduct._meta.get_fields()
    ]


@admin.register(Holiday)
class HolidayAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in Holiday._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in Holiday._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in Holiday._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.ForeignKey, models.DateField)) and not isinstance(field, models.DateTimeField)
    ]
    search_fields = [
        field.name
        for field in Holiday._meta.get_fields()
    ]
    # search_fields = ['name', 'holiday']
    # ordering = ['holiday']
    # actions = ['export_as_csv']

    # def export_as_csv(self, request, queryset):
    #     response = HttpResponse(content_type='text/csv')
    #     response['Content-Disposition'] = 'attachment; filename="holidays.csv"'
    #     writer = csv.writer(response)
    #     # Write header row
    #     writer.writerow(['ID', 'Name', 'Holiday', 'Timestamp'])
    #     # Write data rows
    #     for obj in queryset:
    #         writer.writerow([obj.id, obj.name, obj.holiday, obj.timestamp])
    #     return response
    # export_as_csv.short_description = "Export Selected as CSV"


@admin.register(CarHoliday)
class CarHolidayAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in CarHoliday._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in CarHoliday._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in CarHoliday._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.ForeignKey, models.BooleanField))
    ]
    search_fields = [
        field.name
        for field in CarHoliday._meta.get_fields()
    ]


@admin.register(Limit)
class LimitAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in Limit._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in Limit._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in Limit._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.ForeignKey))
    ]
    search_fields = [
        field.name
        for field in Limit._meta.get_fields()
    ]


@admin.register(CarLimit)
class CarLimitAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in CarLimit._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in CarLimit._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in CarLimit._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.ForeignKey, models.FloatField))
    ]
    search_fields = [
        field.name
        for field in CarLimit._meta.get_fields()
    ]


@admin.register(FleetDetail)
class FleetDetailAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in FleetDetail._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in FleetDetail._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in FleetDetail._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.BooleanField, models.ForeignKey, models.FileField))
    ]
    search_fields = [
        field.name
        for field in FleetDetail._meta.get_fields()
    ]


@admin.register(FleetSupport)
class FleetSupportAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in FleetSupport._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in FleetSupport._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in FleetSupport._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.ForeignKey))
    ]
    search_fields = [
        field.name
        for field in FleetSupport._meta.get_fields()
    ]
