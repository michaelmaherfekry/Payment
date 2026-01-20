from django.contrib import admin
from .models import *
# Register your models here.


@admin.register(CentralArea)
class CentralAreaAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in CentralArea._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in CentralArea._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in CentralArea._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField))
    ]
    search_fields = [
        field.name
        for field in CentralArea._meta.get_fields()
    ]


@admin.register(Governorate)
class GovernorateAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in Governorate._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in Governorate._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in Governorate._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.ForeignKey))
    ]
    search_fields = [
        field.name
        for field in Governorate._meta.get_fields()
    ]


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in Product._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in Product._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in Product._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.FloatField, models.PositiveBigIntegerField))
    ]
    search_fields = [
        field.name
        for field in Product._meta.get_fields()
    ]


@admin.register(Fusion)
class FusionAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in Fusion._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in Fusion._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in Fusion._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField))
    ]
    search_fields = [
        field.name
        for field in Fusion._meta.get_fields()
    ]


@admin.register(FusionFileHandler)
class FusionFileHandlerAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in FusionFileHandler._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in FusionFileHandler._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in FusionFileHandler._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.FileField))
    ]
    search_fields = [
        field.name
        for field in FusionFileHandler._meta.get_fields()
    ]


@admin.register(PaymentMethod)
class PaymentMethodAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in PaymentMethod._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in PaymentMethod._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in PaymentMethod._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.PositiveBigIntegerField))
    ]
    search_fields = [
        field.name
        for field in PaymentMethod._meta.get_fields()
    ]


@admin.register(Station)
class StationAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in Station._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in Station._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in Station._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.ForeignKey))
    ]
    search_fields = [
        field.name
        for field in Station._meta.get_fields()
    ]


@admin.register(StationFileHandler)
class StationFileHandlerAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in StationFileHandler._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in StationFileHandler._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in StationFileHandler._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.FileField, models.ForeignKey))
    ]
    search_fields = [
        field.name
        for field in StationFileHandler._meta.get_fields()
    ]


@admin.register(Pump)
class PumpAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in Pump._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in Pump._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in Pump._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.PositiveBigIntegerField, models.ForeignKey))
    ]
    search_fields = [
        field.name
        for field in Pump._meta.get_fields()
    ]


@admin.register(Nozzle)
class NozzleAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in Nozzle._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in Nozzle._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in Nozzle._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.ForeignKey))
    ]
    search_fields = [
        field.name
        for field in Nozzle._meta.get_fields()
    ]


@admin.register(Pos)
class PosAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in Pos._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in Pos._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in Pos._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.ForeignKey))
    ]
    search_fields = [
        field.name
        for field in Pos._meta.get_fields()
    ]


@admin.register(PosToken)
class PosTokenAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in PosToken._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in PosToken._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in PosToken._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.ForeignKey))
    ]
    search_fields = [
        field.name
        for field in PosToken._meta.get_fields()
    ]


@admin.register(Tax)
class TaxAdmin(admin.ModelAdmin):
    list_display = [
        field.name
        for field in Tax._meta.get_fields()
        if not (field.many_to_many or field.one_to_many)
    ]
    list_filter = [
        field.name
        for field in Tax._meta.get_fields()
        if not (field.many_to_many or field.one_to_many or field.primary_key)
    ]
    list_editable = [
        field.name
        for field in Tax._meta.get_fields()
        if isinstance(field, (models.CharField, models.TextField, models.ForeignKey))
    ]
    search_fields = [
        field.name
        for field in Tax._meta.get_fields()
    ]
