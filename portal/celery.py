# celery.py

import os
from celery import Celery
from django.apps import apps 
from celery.schedules import crontab
# from django.conf import settings

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'portal.settings')

app = Celery('portal')

app.config_from_object('django.conf:settings', namespace='CELERY')
# app.autodiscover_tasks(lambda: [n.name for n in apps.get_app_configs()])

app.autodiscover_tasks()


# # Define periodic tasks
# app.conf.beat_schedule = {
#     # 1. Run on the 1st of every month at 00:00
#     "monthly-task": {
#         "task": "fleetpanal.tasks.monthly_task",
#         "schedule": crontab(minute=0, hour=0, day_of_month=1),
#     },

#     # 2. Run every Sunday at 00:00
#     "weekly-task": {
#         "task": "fleetpanal.tasks.weekly_task",
#         "schedule": crontab(minute=0, hour=0, day_of_week="sun"),
#     },

#     # 3. Run every day at 12:00
#     "daily-task": {
#         "task": "fleetpanal.tasks.daily_task",
#         "schedule": crontab(minute=0, hour=12),
#     },
# }