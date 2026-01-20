import logging
from celery import shared_task
from .models import CarLimit
from django.utils.translation import gettext as _
from django.db.models import F
import json
from django_celery_beat.models import PeriodicTask, CrontabSchedule


logger = logging.getLogger(__name__)


def setup_tasks():
    # 1️⃣ Monthly task → 1st of month at 00:00
    monthly, _ = CrontabSchedule.objects.get_or_create(
        minute="0", hour="0", day_of_month="1", month_of_year="*", day_of_week="*"
    )
    PeriodicTask.objects.get_or_create(
        name="monthly_task",
        defaults={
            "crontab": monthly,
            "task": "fleetpanal.tasks.monthly_task",
            "args": json.dumps([]),
            "enabled": True,
        },
    )

    # 2️⃣ Weekly task → Sunday at 00:00
    weekly, _ = CrontabSchedule.objects.get_or_create(
        minute="0", hour="0", day_of_week="0", day_of_month="*", month_of_year="*"
    )
    PeriodicTask.objects.get_or_create(
        name="weekly_task",
        defaults={
            "crontab": weekly,
            "task": "fleetpanal.tasks.weekly_task",
            "args": json.dumps([]),
            "enabled": True,
        },
    )

    # 3️⃣ Daily task → every day at 12:00
    daily, _ = CrontabSchedule.objects.get_or_create(
        minute="0", hour="12", day_of_week="*", day_of_month="*", month_of_year="*"
    )
    PeriodicTask.objects.get_or_create(
        name="daily_task",
        defaults={
            "crontab": daily,
            "task": "fleetpanal.tasks.daily_task",
            "args": json.dumps([]),
            "enabled": True,
        },
    )



@shared_task
def monthly_task():
    print("Running monthly task...")
    CarLimit.objects.select_related('limit').filter(limit__limit="Monthly").update(value=F("base"))
        
@shared_task
def weekly_task():
    print("Running weekly task...")
    CarLimit.objects.select_related('limit').filter(limit__limit="Weekly").update(value=F("base"))

@shared_task
def daily_task():
    print("Running daily task...")
    CarLimit.objects.select_related('limit').filter(limit__limit="Daily").update(value=F("base"))

