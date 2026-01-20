from django.apps import AppConfig
from django.db.utils import OperationalError, ProgrammingError


class FleetpanalConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'fleetpanal'

    def ready(self):
        from django_celery_beat.models import PeriodicTask
        from fleetpanal.tasks import setup_tasks

        try:
            # Run setup only if DB tables exist
            if PeriodicTask.objects.exists():
                setup_tasks()
        except (OperationalError, ProgrammingError):
            print('Error', 'setup tasks failed')
            pass