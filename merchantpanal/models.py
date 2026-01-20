from django.db import models
from adminpanal.models import *
from managerpanal.models import Attendant
# Create your models here.

class Shift(models.Model):
    shift_num = models.CharField(max_length=10, null=True, blank=True)
    start_date = models.DateTimeField()
    end_date = models.DateTimeField(null=True, blank=True)
    total_amount = models.FloatField()
    total_tips = models.FloatField()
    total = models.FloatField()
    total_transactions = models.CharField(max_length=256)
    supervisor = models.ForeignKey(Attendant, on_delete=models.CASCADE, related_name='ShiftSupervisor')
    status = models.CharField(max_length=256)
    station = models.ForeignKey(Station, on_delete=models.CASCADE, related_name='ShiftStation')
    timestamp = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f'Shift {self.shift_num}'


class ShiftCloseRequest(models.Model):
    shift = models.ForeignKey(Shift, on_delete=models.CASCADE, related_name='ShiftCloseRequestCol')
    pos = models.ManyToManyField(Pos)
    requests = models.PositiveBigIntegerField()
    timestamp = models.DateTimeField(auto_now_add=True)


class Transaction(models.Model):
    seq_no = models.PositiveBigIntegerField()
    fusion_sale = models.PositiveBigIntegerField()
    volume = models.FloatField()
    unit_price = models.FloatField()
    amount = models.FloatField()
    unit_measure = models.CharField(max_length=50)
    tips = models.FloatField()
    date = models.DateTimeField()
    payment_type = models.CharField(max_length=254)
    is_taxed = models.BooleanField(default=False)
    pos = models.ForeignKey(Pos, on_delete=models.CASCADE, related_name='TransactionPos')
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='TransactionProduct')
    nozzle = models.ForeignKey(Nozzle, on_delete=models.CASCADE, related_name='TransactionNozzle')
    pump = models.ForeignKey(Pump, on_delete=models.CASCADE, related_name='TransactionPump')
    shift = models.ForeignKey(Shift, on_delete=models.CASCADE, related_name='TransactionShift')
    station = models.ForeignKey(Station, on_delete=models.CASCADE, related_name='TransactionStation')
    timestamp = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f'Transaction {self.seq_no}'
    