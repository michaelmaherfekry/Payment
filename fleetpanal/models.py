import os
from django.db import models
from django.dispatch import receiver
from account.models import UserAccount
from adminpanal.models import Station, Product
from merchantpanal.models import Transaction
from django.utils.text import slugify
from django.db.models.signals import pre_delete, post_delete, post_save
from django.core.files.storage import default_storage

# Create your models here.
class FleetBalance(models.Model):
    balance = models.FloatField()
    current = models.FloatField()
    fleet_owner = models.ForeignKey(
        UserAccount, on_delete=models.CASCADE, related_name='FleetBalance_fleet_owner')
    timestamp = models.DateTimeField(auto_now_add=True)
    class Meta:
        verbose_name = "Fleet Balance"
        verbose_name_plural = "Fleet Balances"
    def __str__(self):
        return f"{self.fleet_owner.email} | {self.balance} | {self.current}"


CAR_TYPES=(
    ('private', 'Private'),
    ('taxi', 'Taxi'),
    ('truck', 'Truck'),
)
class Car(models.Model):
    nfc_tag = models.CharField(max_length=256)
    plate_number = models.CharField(max_length=256)
    car_type = models.CharField(max_length=256, choices=CAR_TYPES)
    fleet_owner = models.ForeignKey(
        UserAccount, on_delete=models.CASCADE, related_name='fo_car')
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.fleet_owner.email} | {self.plate_number}"


class CarFileHandler(models.Model):
    file = models.FileField(upload_to='files/Cars/')
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.file.name


@receiver(post_delete, sender=CarFileHandler)
def car_delete_related_files(sender, instance, **kwargs):
    # Delete the file from the storage system
    file_path = instance.file.path
    if default_storage.exists(file_path):
        default_storage.delete(file_path)


# Custom upload path function
def upload_driver_image(instance, filename):
    # Generate a folder name using the station's name (slugified)
    driver_slug = slugify(f"{instance.id}-{instance.first_name}_{instance.last_name} | {instance.fleet_owner.email}")
    # Construct the upload path
    upload_path = os.path.join('files', 'Drivers', driver_slug, filename)
    return upload_path


class Driver(models.Model):
    first_name = models.CharField(max_length=256)
    last_name = models.CharField(max_length=256)
    age = models.CharField(max_length=256)
    phone_number = models.CharField(max_length=256)
    national_id = models.CharField(max_length=256)
    username = models.CharField(max_length=256, unique=True)
    password = models.CharField(max_length=256)
    is_activated = models.BooleanField()
    first_login = models.BooleanField()
    image = models.FileField(upload_to=upload_driver_image, null=True, blank=True)
    fleet_owner = models.ForeignKey(
        UserAccount, on_delete=models.CASCADE, related_name='fo_driver')
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.fleet_owner.email} | {self.first_name} {self.last_name}"


class CarDriver(models.Model):
    car = models.ForeignKey(Car, on_delete=models.CASCADE,
                            related_name='car_car_driver')
    driver = models.ForeignKey(
        Driver, on_delete=models.CASCADE, related_name='driver_car_driver')
    fleet_owner = models.ForeignKey(
        UserAccount, on_delete=models.CASCADE, related_name='fo_car_driver')
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.car} | {self.driver}"


class CarStation(models.Model):
    car = models.ForeignKey(Car, on_delete=models.CASCADE,
                            related_name='car_car_station')
    station = models.ForeignKey(Station, on_delete=models.CASCADE, related_name='station_car_station')
    fleet_owner = models.ForeignKey(
        UserAccount, on_delete=models.CASCADE, related_name='fo_car_station')
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.car} | {self.station}"


class CarProduct(models.Model):
    car = models.ForeignKey(Car, on_delete=models.CASCADE,
                            related_name='car_car_product')
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='product_car_product')
    fleet_owner = models.ForeignKey(
        UserAccount, on_delete=models.CASCADE, related_name='fo_car_product')
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.car} | {self.product}"


class Holiday(models.Model):
    name = models.CharField(max_length=256)
    holiday_from = models.DateField()
    holiday_to = models.DateField()
    fleet_owner = models.ForeignKey(
        UserAccount, on_delete=models.CASCADE, related_name='fo_holiday')
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} | {self.holiday_from} | {self.holiday_to}"


class CarHoliday(models.Model):
    car = models.ForeignKey(Car, on_delete=models.CASCADE,
                            related_name='car_car_holiday')
    holiday = models.ForeignKey(Holiday, on_delete=models.CASCADE,
                                related_name='holiday_car_holiday')
    status = models.BooleanField()
    fleet_owner = models.ForeignKey(
        UserAccount, on_delete=models.CASCADE, related_name='fo_car_holiday')
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.car} | {self.holiday} | {self.status}"


class Limit(models.Model):
    limit = models.CharField(max_length=256) # Monthly limit, Weekly limit, Daily limit
    type = models.CharField(max_length=256) # Money, Liters, Transaction
    fleet_owner = models.ForeignKey(
        UserAccount, on_delete=models.CASCADE, related_name='fo_limit')
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.limit} | {self.type}"


class CarLimit(models.Model):
    car = models.ForeignKey(Car, on_delete=models.CASCADE,
                            related_name='car_car_limit')
    limit = models.ForeignKey(Limit, on_delete=models.CASCADE,
                                related_name='limit_car_limit')
    value = models.FloatField()
    base = models.FloatField()
    fleet_owner = models.ForeignKey(
        UserAccount, on_delete=models.CASCADE, related_name='fo_car_limit')
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.car} | {self.limit} | {self.value}"


# Custom upload path function
def upload_to_car_kilometer(instance, filename):
    car_plate_number_slug = slugify(instance.car.plate_number)
    # Construct the upload path
    upload_path = os.path.join('files', 'Cars', car_plate_number_slug, 'Kilometers', filename)
    return upload_path


class FleetDetail(models.Model):
    transaction = models.ForeignKey(Transaction, on_delete=models.CASCADE, blank=True, null=True, related_name='FleetDetails_transaction')
    kilometer = models.FileField(upload_to=upload_to_car_kilometer, blank=True, null=True)
    driver = models.ForeignKey(Driver, on_delete=models.CASCADE, related_name='FleetDetails_driver')
    car = models.ForeignKey(Car, on_delete=models.CASCADE, related_name='FleetDetails_car')
    is_completed = models.BooleanField()
    fleet_owner = models.ForeignKey(
        UserAccount, on_delete=models.CASCADE, related_name='FleetDetails_fleet_owner')
    timestamp = models.DateTimeField(auto_now_add=True)
    class Meta:
        verbose_name = "Fleet Details"
        verbose_name_plural = "Fleet Details"
    def __str__(self):
        return f"{self.car} | {self.transaction} | {self.is_completed}"


class FleetSupport(models.Model):
    email = models.CharField(max_length=254)
    phone_1 = models.CharField(max_length=254, blank=True, null=True)
    phone_2 = models.CharField(max_length=254, blank=True, null=True)
    fax = models.CharField(max_length=254, blank=True, null=True)
    fleet_owner = models.ForeignKey(
        UserAccount, on_delete=models.CASCADE, related_name='FleetSupport_fleet_owner')
    timestamp = models.DateTimeField(auto_now_add=True)
    class Meta:
        verbose_name = "Fleet Support"
        verbose_name_plural = "Fleet Supports"
    def __str__(self):
        return f"{self.email} | {self.phone_1} | {self.phone_2} | {self.fax} | {self.fleet_owner.first_name} {self.fleet_owner.last_name}"
    
    