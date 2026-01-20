from django.db import models
from adminpanal.models import Station
from account.models import UserType
# Create your models here.

class Attendant(models.Model):
    first_name = models.CharField(max_length=254)
    last_name = models.CharField(max_length=254)
    pin = models.CharField(max_length=10)
    role = models.ForeignKey(UserType, on_delete=models.CASCADE, related_name='AttendantRole')
    station = models.ForeignKey(Station, on_delete=models.CASCADE, related_name='AttendantStation')
    timestamp = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f'{self.first_name} {self.last_name} @{self.role.type}'
