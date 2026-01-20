from datetime import datetime, timedelta
import json
import re
from django.http import HttpResponseRedirect, JsonResponse
from django.shortcuts import render
from .decorators import is_fleet_login
from account.models import *
from .models import *
import xml.etree.ElementTree as ET
import pandas as pd
from django.core.paginator import Paginator
from django.contrib.auth.hashers import check_password, make_password
from django.views.decorators.csrf import csrf_exempt
from django.middleware.csrf import get_token
from merchantpanal.models import Shift, Transaction
from managerpanal.models import Attendant
from django.db.models import Count, Case, When, IntegerField, Sum, F, Q
from django.db.models.functions import TruncDate, TruncMonth
from django.db import transaction
from django.utils import timezone
# Create your views here.


@is_fleet_login
def InitView(request):
    return HttpResponseRedirect('/fleetpanal/dashboard/')


@is_fleet_login
def DashboardView(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    context = {
        'user': fleet_obj,
    }
    return render(request, 'fleetpanal/FleetDashboard.html', context)


@is_fleet_login
def BalanceApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "GET":
        fleet_balance = FleetBalance.objects.get(fleet_owner=fleet_obj)
        data = {
            "id": fleet_balance.id,
            "balance": fleet_balance.balance,
            "current": fleet_balance.current,
            "fleet_owner": f'{fleet_balance.fleet_owner.first_name} {fleet_balance.fleet_owner.last_name}',
            "timestamp": timezone.localtime(fleet_balance.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
        }
        return JsonResponse(data=data, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


@is_fleet_login
def LimitView(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    context = {
        'user': fleet_obj,
    }
    return render(request, 'fleetpanal/FleetLimit.html', context)


@is_fleet_login
def LimitViewApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "GET":
        page = int(request.GET.get('page', 1))  # Default to page 1
        size = int(request.GET.get('size', 10))  # Default to 10 items per page

        limits = Limit.objects.filter(fleet_owner=fleet_obj)
        paginator = Paginator(limits, size)
        # current_page = paginator.page(
        #     page) if paginator.num_pages >= page else paginator.page(1)
        if page == 1:
            current_page = paginator.page(paginator.num_pages)
        else:
            page_num = (paginator.num_pages+1)-page
            if paginator.num_pages >= page_num:
                current_page = paginator.page((paginator.num_pages+1)-page)
            else:
                current_page = paginator.page(paginator.num_pages)

        data = [
            {
                'id': limit.id,
                'limit': limit.limit,
                'type': limit.type,
                'timestamp': timezone.localtime(limit.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
            }
            for limit in current_page.object_list
        ]

        return JsonResponse({
            'data': sorted(data, key=lambda user: user['timestamp'], reverse=True),
            'last_page': paginator.num_pages
        }, safe=False)
    return JsonResponse({'status': 'No Get'}, safe=False)


@is_fleet_login
def LimitAddApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "POST":
        limit = request.POST.get('limit', None)
        type = request.POST.get('type', None)
        check_limit = Limit.objects.filter(
            limit=limit, type=type, fleet_owner=fleet_obj)
        if check_limit.exists():
            return JsonResponse(data={'status': 'exists'}, safe=False)
        new_limit = Limit.objects.create(
            limit=limit,
            type=type,
            fleet_owner=fleet_obj,
        )
        # log user action
        UserLog.objects.create(
            user=fleet_obj, action='a',
            table='Limit',
            description=f'Added {new_limit.limit} {new_limit.type}'
        )
        return JsonResponse(data={'status': 'added'}, safe=False)
    return JsonResponse(data={'status': 'No Post'}, safe=False)


@is_fleet_login
def LimitAllApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "GET":
        limits = Limit.objects.filter(fleet_owner=fleet_obj)
        limits_list = [
            {
                "id": limit.id,
                "limit": limit.limit,
                "type": limit.type,
                "timestamp": timezone.localtime(limit.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
            }
            for limit in limits
        ]
        return JsonResponse(data=limits_list, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


@is_fleet_login
def LimitSingleApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "GET":
        limit_id = request.GET.get('limit_id', None)
        limit = Limit.objects.get(id=limit_id)
        limit_details = {
            "id": limit.id,
            "limit": limit.limit,
            "type": limit.type,
            "timestamp": timezone.localtime(limit.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
        }
        # log user action
        UserLog.objects.create(
            user=fleet_obj, action='r',
            table='Limit',
            description=f'Fetched {limit.limit} {limit.type}'
        )
        return JsonResponse(data=limit_details, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


@is_fleet_login
def LimitEditApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "POST":
        limit_id = request.POST.get('limit_id', None)
        e_limit = request.POST.get('e_limit', None)
        e_type = request.POST.get('e_type', None)

        check_limit = Limit.objects.exclude(
            id=limit_id).filter(limit=e_limit, type=e_type, fleet_owner=fleet_obj)
        if check_limit.exists():
            return JsonResponse(data={'status': 'exists'}, safe=False)
        try:
            limit_obj = Limit.objects.get(id=limit_id)
            limit_obj.limit = e_limit
            limit_obj.type = e_type
            limit_obj.save()
            # log user action
            UserLog.objects.create(
                user=fleet_obj, action='c',
                table='Limit',
                description=f'Edited {limit_obj.limit} {limit_obj.type}'
            )
            return JsonResponse(data={'status': 'updated'}, safe=False)
        except Exception as es:
            return JsonResponse(data={'status': 'limit_error'}, safe=False)
    return JsonResponse(data={'status': 'No Post'}, safe=False)


@is_fleet_login
def LimitDeleteApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "POST":
        limits_ids = request.POST.getlist('limits_ids', None)
        for lid in limits_ids:
            Limit.objects.filter(id=lid).delete()
        # log user action
        UserLog.objects.create(
            user=fleet_obj, action='d',
            table='Limit',
            description=f"Deleted Limit ID's {limits_ids}"
        )
        return JsonResponse(data={'status': 'deleted'}, safe=False)
    return JsonResponse(data={'status': 'No_Post'}, safe=False)


@is_fleet_login
def HolidayView(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    context = {
        'user': fleet_obj,
    }
    return render(request, 'fleetpanal/FleetHoliday.html', context)


@is_fleet_login
def HolidayViewApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "GET":
        page = int(request.GET.get('page', 1))  # Default to page 1
        size = int(request.GET.get('size', 10))  # Default to 10 items per page

        holidays = Holiday.objects.filter(fleet_owner=fleet_obj)
        paginator = Paginator(holidays, size)
        # current_page = paginator.page(
        #     page) if paginator.num_pages >= page else paginator.page(1)
        if page == 1:
            current_page = paginator.page(paginator.num_pages)
        else:
            page_num = (paginator.num_pages+1)-page
            if paginator.num_pages >= page_num:
                current_page = paginator.page((paginator.num_pages+1)-page)
            else:
                current_page = paginator.page(paginator.num_pages)

        data = [
            {
                'id': holiday.id,
                'name': holiday.name,
                'holiday_from': holiday.holiday_from.strftime("%Y-%m-%d"),
                'holiday_to': holiday.holiday_to.strftime("%Y-%m-%d"),
                'timestamp': timezone.localtime(holiday.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
            }
            for holiday in current_page.object_list
        ]

        return JsonResponse({
            'data': sorted(data, key=lambda user: user['timestamp'], reverse=True),
            'last_page': paginator.num_pages
        }, safe=False)
    return JsonResponse({'status': 'No Get'}, safe=False)


@is_fleet_login
def HolidayAddApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "POST":
        name = request.POST.get('name', None)
        holiday_from = request.POST.get('holiday_from', None)
        holiday_to = request.POST.get('holiday_to', None)
        check_holiday = Holiday.objects.filter(
            holiday_from=holiday_from, holiday_to=holiday_to, name=name, fleet_owner=fleet_obj)
        if check_holiday.exists():
            return JsonResponse(data={'status': 'exists'}, safe=False)
        new_holiday = Holiday.objects.create(
            holiday_from=holiday_from,
            holiday_to=holiday_to,
            name=name,
            fleet_owner=fleet_obj,
        )
        # log user action
        UserLog.objects.create(
            user=fleet_obj, action='a',
            table='Holiday',
            description=f'Added {new_holiday.name} from {new_holiday.holiday_from} to {new_holiday.holiday_to}'
        )
        return JsonResponse(data={'status': 'added'}, safe=False)
    return JsonResponse(data={'status': 'No Post'}, safe=False)


@is_fleet_login
def HolidayAllApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "GET":
        holidays = Holiday.objects.filter(fleet_owner=fleet_obj)
        holidays_list = [
            {
                "id": holiday.id,
                "name": holiday.name,
                "holiday_from": holiday.holiday_from.strftime("%d-%b-%Y"),
                "holiday_to": holiday.holiday_to.strftime("%d-%b-%Y"),
                "timestamp": timezone.localtime(holiday.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
            }
            for holiday in holidays
        ]
        return JsonResponse(data=holidays_list, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


@is_fleet_login
def HolidaySingleApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "GET":
        holiday_id = request.GET.get('holiday_id', None)
        holiday = Holiday.objects.get(id=holiday_id)
        holiday_details = {
            "id": holiday.id,
            "name": holiday.name,
            "holiday_from": holiday.holiday_from.strftime("%Y-%m-%d"),
            "holiday_to": holiday.holiday_to.strftime("%Y-%m-%d"),
            "timestamp": timezone.localtime(holiday.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
        }
        # log user action
        UserLog.objects.create(
            user=fleet_obj, action='r',
            table='Holiday',
            description=f'Fetched {holiday.name} from {holiday.holiday_from} to {holiday.holiday_to}'
        )
        return JsonResponse(data=holiday_details, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


@is_fleet_login
def HolidayEditApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "POST":
        holiday_id = request.POST.get('holiday_id', None)
        e_name = request.POST.get('e_name', None)
        e_holiday_from = request.POST.get('e_holiday_from', None)
        e_holiday_to = request.POST.get('e_holiday_to', None)

        check_holiday = Holiday.objects.exclude(
            id=holiday_id).filter(holiday_from=e_holiday_from, holiday_to=e_holiday_to, name=e_name, fleet_owner=fleet_obj)
        if check_holiday.exists():
            return JsonResponse(data={'status': 'exists'}, safe=False)
        try:
            holiday_obj = Holiday.objects.get(id=holiday_id)
            holiday_obj.name = e_name
            holiday_obj.holiday_from = e_holiday_from
            holiday_obj.holiday_to = e_holiday_to
            holiday_obj.save()
            # log user action
            UserLog.objects.create(
                user=fleet_obj, action='c',
                table='Holiday',
                description=f'Edited {holiday_obj.name} from {holiday_obj.holiday_from} to {holiday_obj.holiday_to}'
            )
            return JsonResponse(data={'status': 'updated'}, safe=False)
        except Exception as es:
            return JsonResponse(data={'status': 'holiday_error'}, safe=False)
    return JsonResponse(data={'status': 'No Post'}, safe=False)


@is_fleet_login
def HolidayDeleteApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "POST":
        holidays_ids = request.POST.getlist('holidays_ids', None)
        for hid in holidays_ids:
            Holiday.objects.filter(id=hid).delete()
        # log user action
        UserLog.objects.create(
            user=fleet_obj, action='d',
            table='Holiday',
            description=f"Deleted Holiday ID's {holidays_ids}"
        )
        return JsonResponse(data={'status': 'deleted'}, safe=False)
    return JsonResponse(data={'status': 'No_Post'}, safe=False)


@is_fleet_login
def CarView(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    context = {
        'user': fleet_obj,
    }
    return render(request, 'fleetpanal/FleetCar.html', context)


@is_fleet_login
def CarViewApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "GET":
        page = int(request.GET.get('page', 1))  # Default to page 1
        size = int(request.GET.get('size', 10))  # Default to 10 items per page

        cars = Car.objects.filter(fleet_owner=fleet_obj)
        paginator = Paginator(cars, size)
        # current_page = paginator.page(
        #     page) if paginator.num_pages >= page else paginator.page(1)
        if page == 1:
            current_page = paginator.page(paginator.num_pages)
        else:
            page_num = (paginator.num_pages+1)-page
            if paginator.num_pages >= page_num:
                current_page = paginator.page((paginator.num_pages+1)-page)
            else:
                current_page = paginator.page(paginator.num_pages)

        data = [
            {
                'id': car.id,
                'nfc_tag': car.nfc_tag,
                'plate_number': car.plate_number,
                'car_type': car.car_type,
                'timestamp': timezone.localtime(car.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
            }
            for car in current_page.object_list
        ]

        return JsonResponse({
            'data': sorted(data, key=lambda user: user['timestamp'], reverse=True),
            'last_page': paginator.num_pages
        }, safe=False)
    return JsonResponse({'status': 'No Get'}, safe=False)


@is_fleet_login
def CarAddApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "POST":
        nfc_tag = request.POST.get('nfc_tag', None)
        plate_number = request.POST.get('plate_number', None)
        car_type = request.POST.get('car_type', None)
        check_car = Car.objects.filter(
            nfc_tag=nfc_tag,
            plate_number=plate_number, fleet_owner=fleet_obj
        )
        if check_car.exists():
            return JsonResponse(data={'status': 'exists'}, safe=False)
        new_car = Car.objects.create(
            nfc_tag=nfc_tag,
            plate_number=plate_number,
            car_type=car_type,
            fleet_owner=fleet_obj
        )
        # log user action
        UserLog.objects.create(
            user=fleet_obj, action='a',
            table='Car',
            description=f'Added {new_car.nfc_tag} | {new_car.plate_number} | {new_car.car_type}'
        )
        return JsonResponse(data={'status': 'added'}, safe=False)
    return JsonResponse(data={'status': 'No Post'}, safe=False)


@is_fleet_login
def CarAddFileApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "POST":
        if request.FILES:
            file = request.FILES.get('filepond')
            print('File received:', request.FILES.get('filepond'))
            excel_file = CarFileHandler.objects.create(file=file)
            car_plate_numbers = [
                f.plate_number for f in Car.objects.filter(fleet_owner=fleet_obj)]
            try:
                cars_list = []
                cars_exists = []
                df = pd.read_excel(excel_file.file, engine='openpyxl')
                for index, row in df.iterrows():
                    print(row['car_type'], row['car_plate_number'],
                          row['car_nfc_tag'])
                    if row['car_plate_number'] not in car_plate_numbers:
                        cars_list.append(
                            Car(
                                nfc_tag=row['car_nfc_tag'],
                                plate_number=row['car_plate_number'],
                                car_type=row['car_type'],
                                fleet_owner=fleet_obj
                            )
                        )
                    else:
                        cars_exists.append(row['car_plate_number'])
                Car.objects.bulk_create(cars_list)
                # log user action
                UserLog.objects.create(
                    user=fleet_obj, action='a',
                    table='Car-CarFileHandler',
                    description=f"Added Cars from file {excel_file.id}"
                )
                if len(cars_list) > 0:
                    if len(cars_exists) > 0:
                        return JsonResponse(data={'status': 'new_exists', 'plate_numbers': cars_exists}, safe=False)
                    else:
                        return JsonResponse(data={'status': 'added'}, safe=False)
                else:
                    return JsonResponse(data={'status': 'exists', 'plate_numbers': cars_exists}, safe=False)
            except Exception as e:
                print("Error reading Excel file:", e)
                return JsonResponse(data={'status': 'invalid_excel'}, safe=False)
        return JsonResponse(data={'status': 'No_Post_Files'}, safe=False)
    return JsonResponse(data={'status': 'No_Post_Request'}, safe=False)


@is_fleet_login
def CarAllApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "GET":
        cars = Car.objects.filter(fleet_owner=fleet_obj)
        cars_list = [
            {
                "id": car.id,
                "nfc_tag": car.nfc_tag,
                "plate_number": car.plate_number,
                "car_type": car.car_type,
                "timestamp": timezone.localtime(car.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
            }
            for car in cars
        ]
        return JsonResponse(data=cars_list, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


@is_fleet_login
def CarSingleApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "GET":
        car_id = request.GET.get('car_id', None)
        car = Car.objects.get(id=car_id)
        car_details = {
            "id": car.id,
            "nfc_tag": car.nfc_tag,
            "plate_number": car.plate_number,
            "car_type": car.car_type,
            "timestamp": timezone.localtime(car.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
        }
        # log user action
        UserLog.objects.create(
            user=fleet_obj, action='r',
            table='Car',
            description=f'Fetched {car.nfc_tag} | {car.plate_number} | {car.car_type}'
        )
        return JsonResponse(data=car_details, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


@is_fleet_login
def CarEditApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "POST":
        car_id = request.POST.get('car_id', None)
        e_nfc_tag = request.POST.get('e_nfc_tag', None)
        e_plate_number = request.POST.get('e_plate_number', None)
        e_car_type = request.POST.get('e_car_type', None)

        check_car = Car.objects.exclude(
            id=car_id).filter(
            nfc_tag=e_nfc_tag,
            plate_number=e_plate_number,
            car_type=e_car_type,
            fleet_owner=fleet_obj
        )
        if check_car.exists():
            return JsonResponse(data={'status': 'exists'}, safe=False)
        try:
            car_obj = Car.objects.get(id=car_id)
            car_obj.nfc_tag = e_nfc_tag
            car_obj.plate_number = e_plate_number
            car_obj.car_type = e_car_type
            car_obj.save()
            # log user action
            UserLog.objects.create(
                user=fleet_obj, action='c',
                table='Car',
                description=f'Edited {car_obj.nfc_tag} | {car_obj.plate_number} | {car_obj.car_type}'
            )
            return JsonResponse(data={'status': 'updated'}, safe=False)
        except Exception as es:
            return JsonResponse(data={'status': 'car_error'}, safe=False)
    return JsonResponse(data={'status': 'No Post'}, safe=False)


@is_fleet_login
def CarDeleteApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "POST":
        cars_ids = request.POST.getlist('cars_ids', None)
        for cid in cars_ids:
            Car.objects.filter(id=cid).delete()
        # log user action
        UserLog.objects.create(
            user=fleet_obj, action='d',
            table='Car',
            description=f"Deleted Holiday ID's {cars_ids}"
        )
        return JsonResponse(data={'status': 'deleted'}, safe=False)
    return JsonResponse(data={'status': 'No_Post'}, safe=False)


@is_fleet_login
def DriverView(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    context = {
        'user': fleet_obj,
    }
    return render(request, 'fleetpanal/FleetDriver.html', context)


@is_fleet_login
def DriverViewApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "GET":
        page = int(request.GET.get('page', 1))  # Default to page 1
        size = int(request.GET.get('size', 10))  # Default to 10 items per page

        drivers = Driver.objects.filter(fleet_owner=fleet_obj)
        paginator = Paginator(drivers, size)
        # current_page = paginator.page(
        #     page) if paginator.num_pages >= page else paginator.page(1)
        if page == 1:
            current_page = paginator.page(paginator.num_pages)
        else:
            page_num = (paginator.num_pages+1)-page
            if paginator.num_pages >= page_num:
                current_page = paginator.page((paginator.num_pages+1)-page)
            else:
                current_page = paginator.page(paginator.num_pages)

        data = [
            {
                'id': driver.id,
                'username': driver.username,
                'first_name': driver.first_name,
                'last_name': driver.last_name,
                'age': driver.age,
                'phone_number': driver.phone_number,
                'national_id': driver.national_id,
                'first_login': driver.first_login,
                'is_activated': driver.is_activated,
                'image': driver.image.url if driver.image else '/static/img/avater.png',
                'timestamp': timezone.localtime(driver.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
            }
            for driver in current_page.object_list
        ]

        return JsonResponse({
            'data': sorted(data, key=lambda user: user['timestamp'], reverse=True),
            'last_page': paginator.num_pages
        }, safe=False)
    return JsonResponse({'status': 'No Get'}, safe=False)


@is_fleet_login
def DriverAddApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "POST":
        first_name = request.POST.get('first_name', None)
        last_name = request.POST.get('last_name', None)
        age = request.POST.get('age', None)
        phone_number = request.POST.get('phone_number', None)
        national_id = request.POST.get('national_id', None)
        is_activated = request.POST.get('is_activated', None)
        password = request.POST.get('password', None)
        first_login = request.POST.get('first_login', None)

        check_driver = Driver.objects.filter(
            first_name=first_name,
            last_name=last_name,
            age=age,
            phone_number=phone_number,
            national_id=national_id,
            username=f'{first_name.upper()[0]}{last_name.upper()[0]}{national_id[-7:]}',
            fleet_owner=fleet_obj
        )
        if check_driver.exists():
            return JsonResponse(data={'status': 'exists'}, safe=False)
        new_driver = Driver.objects.create(
            first_name=first_name,
            last_name=last_name,
            age=age,
            phone_number=phone_number,
            national_id=national_id,
            is_activated=True if is_activated == 'true' else False,
            username=f'{first_name.upper()[0]}{last_name.upper()[0]}{national_id[-7:]}',
            first_login=True if first_login == 'true' else False,
            password=make_password(
                password) if password else make_password('qwerty123456'),
            fleet_owner=fleet_obj
        )
        if request.FILES:
            profile_picture = request.FILES.get('profile_picture', None)
            if profile_picture:
                new_driver.image = profile_picture
                new_driver.save()
        # log user action
        UserLog.objects.create(
            user=fleet_obj, action='a',
            table='Driver',
            description=f'Added {new_driver.first_name} {new_driver.last_name} | {new_driver.national_id} | {new_driver.age} | {new_driver.phone_number} | {new_driver.username}'
        )
        return JsonResponse(data={'status': 'added'}, safe=False)
    return JsonResponse(data={'status': 'No Post'}, safe=False)


@is_fleet_login
def DriverAllApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "GET":
        drivers = Driver.objects.filter(fleet_owner=fleet_obj)
        drivers_list = [
            {
                "id": driver.id,
                "first_name": driver.first_name,
                "last_name": driver.last_name,
                "username": driver.username,
                "age": driver.age,
                "phone_number": driver.phone_number,
                "national_id": driver.national_id,
                "is_activated": driver.is_activated,
                "first_login": driver.first_login,
                "timestamp": timezone.localtime(driver.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
            }
            for driver in drivers
        ]
        return JsonResponse(data=drivers_list, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


@is_fleet_login
def DriverSingleApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "GET":
        driver_id = request.GET.get('driver_id', None)
        driver = Driver.objects.get(id=driver_id)
        driver_details = {
            "id": driver.id,
            "first_name": driver.first_name,
            "last_name": driver.last_name,
            "age": driver.age,
            "phone_number": driver.phone_number,
            "national_id": driver.national_id,
            "username": driver.username,
            "imageUrl": driver.image.url if driver.image else '',
            "imageAlt": driver.image.file.name if driver.image else '',
            "timestamp": timezone.localtime(driver.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
            "is_activated": driver.is_activated,
            "first_login": driver.first_login,
        }
        # log user action
        UserLog.objects.create(
            user=fleet_obj, action='r',
            table='Driver',
            description=f'Fetched {driver.first_name} {driver.last_name} | {driver.national_id} | {driver.age} | {driver.phone_number}'
        )
        return JsonResponse(data=driver_details, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


@is_fleet_login
def DriverEditApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "POST":
        driver_id = request.POST.get('driver_id', None)
        e_first_name = request.POST.get('e_first_name', None)
        e_last_name = request.POST.get('e_last_name', None)
        e_age = request.POST.get('e_age', None)
        e_phone_number = request.POST.get('e_phone_number', None)
        e_national_id = request.POST.get('e_national_id', None)
        e_is_activated = request.POST.get('e_is_activated', None)
        e_first_login = request.POST.get('e_first_login', None)
        e_pp_delete_flag = request.POST.get('e_pp_delete_flag', None)
        e_profile_picture = request.FILES.get('e_profile_picture', None)

        check_driver = Driver.objects.exclude(
            id=driver_id).filter(
            first_name=e_first_name,
            last_name=e_last_name,
            age=e_age,
            phone_number=e_phone_number,
            national_id=e_national_id,
            username=f'{e_first_name.upper()[0]}{e_last_name.upper()[0]}{e_national_id[-7:]}',
            fleet_owner=fleet_obj
        )
        if check_driver.exists():
            return JsonResponse(data={'status': 'exists'}, safe=False)
        try:
            driver_obj = Driver.objects.get(id=driver_id)
            driver_obj.username = f'{e_first_name.upper()[0]}{e_last_name.upper()[0]}{e_national_id[-7:]}'
            driver_obj.first_name = e_first_name
            driver_obj.last_name = e_last_name
            driver_obj.age = e_age
            driver_obj.phone_number = e_phone_number
            driver_obj.national_id = e_national_id
            if e_first_login == 'true':
                driver_obj.password = make_password('qwerty123456')
            driver_obj.is_activated = True if e_is_activated == 'true' else False
            driver_obj.first_login = True if e_first_login == 'true' else False
            print(e_profile_picture)
            print(e_pp_delete_flag)

            if e_pp_delete_flag != 'current':
                if driver_obj.image:
                    file_path = driver_obj.image.path
                    if default_storage.exists(file_path):
                        default_storage.delete(file_path)
                driver_obj.image = e_profile_picture
                driver_obj.save()
            else:
                driver_obj.save()

            # log user action
            UserLog.objects.create(
                user=fleet_obj, action='c',
                table='Driver',
                description=f'Edited {driver_obj.first_name} {driver_obj.last_name} | {driver_obj.national_id} | {driver_obj.age} | {driver_obj.phone_number}'
            )
            return JsonResponse(data={'status': 'updated'}, safe=False)
        except Exception as es:
            return JsonResponse(data={'status': 'driver_error'}, safe=False)
    return JsonResponse(data={'status': 'No Post'}, safe=False)


@is_fleet_login
def DriverDeleteApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "POST":
        drivers_ids = request.POST.getlist('drivers_ids', None)
        for did in drivers_ids:
            Driver.objects.filter(id=did).delete()
        # log user action
        UserLog.objects.create(
            user=fleet_obj, action='d',
            table='Driver',
            description=f"Deleted Driver ID's {drivers_ids}"
        )
        return JsonResponse(data={'status': 'deleted'}, safe=False)
    return JsonResponse(data={'status': 'No_Post'}, safe=False)


@is_fleet_login
def FleetView(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    context = {
        'user': fleet_obj,
    }
    return render(request, 'fleetpanal/FleetDetails.html', context)


@is_fleet_login
def FleetViewApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "GET":
        page = int(request.GET.get('page', 1))  # Default to page 1
        size = int(request.GET.get('size', 10))  # Default to 10 items per page

        cars = Car.objects.filter(fleet_owner=fleet_obj)
        paginator = Paginator(cars, size)
        # current_page = paginator.page(
        #     page) if paginator.num_pages >= page else paginator.page(1)
        if page == 1:
            current_page = paginator.page(paginator.num_pages)
        else:
            page_num = (paginator.num_pages+1)-page
            if paginator.num_pages >= page_num:
                current_page = paginator.page((paginator.num_pages+1)-page)
            else:
                current_page = paginator.page(paginator.num_pages)

        data = [
            {
                'id': car.id,
                'nfc_tag': car.nfc_tag,
                'plate_number': car.plate_number,
                'car_type': car.car_type,
                'limits': car.car_car_limit.count(),

                'holidays': car.car_car_holiday.count(),
                'drivers': car.car_car_driver.count(),
                'products': car.car_car_product.count(),
                'stations': car.car_car_station.count(),

                'timestamp': timezone.localtime(car.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
            }
            for car in current_page.object_list
        ]
        print(data)
        return JsonResponse({
            'data': sorted(data, key=lambda user: user['timestamp'], reverse=True),
            'last_page': paginator.num_pages
        }, safe=False)
    return JsonResponse({'status': 'No Get'}, safe=False)


def FleetViewOffCanvasApi(request):
    if request.method == "GET":
        car_id = request.GET.get('car_id', None)

        car = Car.objects.get(id=car_id)

        data = {
            'id': car.id,

            'nfc_tag': car.nfc_tag,
            'plate_number': car.plate_number,
            'car_type': car.car_type,

            'limits': [
                {
                    'limit': carLimit.limit.limit,
                    'type': carLimit.limit.type,
                    'value': carLimit.value,
                    'base': carLimit.base,
                }
                for carLimit in car.car_car_limit.all()
            ],

            'holidays': [
                {
                    'name': carHoliday.holiday.name,
                    'from_day': carHoliday.holiday.holiday_from.strftime("%d"),
                    'from_month': carHoliday.holiday.holiday_from.strftime("%b %Y"),
                    'to_day': carHoliday.holiday.holiday_to.strftime("%d"),
                    'to_month': carHoliday.holiday.holiday_to.strftime("%b %Y"),
                    'status': 'active' if carHoliday.status else 'inactive',
                }
                for carHoliday in car.car_car_holiday.all()
            ],

            'drivers': [
                {
                    'full_name': f"{carDriver.driver.first_name} {carDriver.driver.last_name}",
                    'age': carDriver.driver.age,
                    'phone_number': carDriver.driver.phone_number,
                    'national_id': carDriver.driver.national_id,
                    'imageUrl': carDriver.driver.image.url if carDriver.driver.image else '/static/img/avater.png',
                    'imageAlt': carDriver.driver.image.name if carDriver.driver.image else 'avater.png',
                    'is_activated': carDriver.driver.is_activated,
                }
                for carDriver in car.car_car_driver.all()
            ],


            'products': [
                {
                    'number': carProduct.product.number,
                    'name': carProduct.product.name,
                    'price': carProduct.product.price,
                }
                for carProduct in car.car_car_product.all()
            ],

            'stations': [
                {
                    'station_code': carStation.station.fusion.station_code if carStation.station.fusion else None,
                    'station_name': carStation.station.fusion.station_name if carStation.station.fusion else None,
                    'long': carStation.station.long,
                    'lat': carStation.station.lat,
                    'last_connection': carStation.station.last_connection.strftime("%Y-%m-%d %H:%M:%S"),
                    'governorate': carStation.station.governorate.name if carStation.station.governorate else None,
                    'central_area': carStation.station.central_area.name if carStation.station.governorate else None,
                }
                for carStation in car.car_car_station.all()
            ],

            'timestamp': timezone.localtime(car.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
        }
        print(data)
        return JsonResponse({'data': data}, safe=False)
    return JsonResponse({'status': 'No Get'}, safe=False)


@is_fleet_login
def FleetCarGetAllApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "GET":
        cars = Car.objects.filter(fleet_owner=fleet_obj)
        cars_list = [
            {
                "id": car.id,
                "nfc_tag": car.nfc_tag,
                "plate_number": car.plate_number,
                "car_type": car.car_type,
                "timestamp": timezone.localtime(car.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
            }
            for car in cars
        ]
        return JsonResponse(data=cars_list, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


@is_fleet_login
def FleetLimitGetAllApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "GET":
        limits = Limit.objects.filter(fleet_owner=fleet_obj)
        limits_list = [
            {
                "id": limit.id,
                "limit": limit.limit,
                "type": limit.type,
                "timestamp": timezone.localtime(limit.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
            }
            for limit in limits
        ]
        return JsonResponse(data=limits_list, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


def FleetLimitGetSingleApi(request):
    if request.method == "GET":
        car_id = request.GET.get('car_id', None)
        limits = CarLimit.objects.select_related('limit').filter(car_id=car_id)
        if not limits.exists():
            return JsonResponse(data={'status': 'not_exists'}, safe=False)
        limits_list = [
            {
                "id": carLimit.id,
                "limit_id": carLimit.limit.id,
                "limit": carLimit.limit.limit,
                "type": carLimit.limit.type,
                "value": carLimit.value,
                "base": carLimit.base,
                "timestamp": timezone.localtime(carLimit.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
            }
            for carLimit in limits
        ]
        return JsonResponse(data=limits_list, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


@is_fleet_login
def FleetLimitDeleteApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "GET":
        limit_id = request.GET.get('limit_id', None)
        limit_value = request.GET.get('limit_value', None)
        CarLimit.objects.filter(
            limit_id=limit_id, value=limit_value, fleet_owner=fleet_obj).delete()
        return JsonResponse(data={'status': 'deleted'}, safe=False)
    return JsonResponse(data={'status': 'No GET'}, safe=False)


@is_fleet_login
def FleetLimitAddApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "POST":
        car_id = request.POST.get('car_id', None)
        limits = request.POST.getlist('limits', None)
        temp_limit_list = []
        for limit in limits:
            limit_id = limit.split(',')[0]
            limit_value = limit.split(',')[1]
            limit_name = limit.split(',')[2]
            # print(limit_id)
            # print(limit_value)
            # print(limit_name)
            # check
            # limit_obj = Limit.objects.get(id=limit_id)
            check_car_limit = CarLimit.objects.select_related(
                'limit').filter(car_id=car_id, fleet_owner=fleet_obj, limit__limit=limit_name)
            print(check_car_limit)
            if check_car_limit.exists():
                check_car_limit.delete()
            temp_limit_list.append(
                CarLimit(
                    car_id=car_id,
                    limit_id=limit_id,
                    value=float(limit_value),
                    base=float(limit_value),
                    fleet_owner=fleet_obj
                )
            )
        CarLimit.objects.bulk_create(temp_limit_list)
        # log user action
        UserLog.objects.create(
            user=fleet_obj, action='a',
            table='CarLimit',
            description=f'Added limits [limit_id, limit_value] {limits} for car id {car_id}'
        )
        return JsonResponse(data={'status': 'added'}, safe=False)
    return JsonResponse(data={'status': 'No Post'}, safe=False)


@is_fleet_login
def FleetHolidayGetAllApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "GET":
        holidays = Holiday.objects.filter(fleet_owner=fleet_obj)
        holidays_list = [
            {
                "id": holiday.id,
                "name": holiday.name,
                "holiday_from": holiday.holiday_from.strftime("%d-%b-%Y"),
                "holiday_to": holiday.holiday_to.strftime("%d-%b-%Y"),
                "timestamp": timezone.localtime(holiday.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
            }
            for holiday in holidays
        ]
        return JsonResponse(data=holidays_list, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


def FleetHolidayGetSingleApi(request):
    if request.method == "GET":
        car_id = request.GET.get('car_id', None)
        holidays = CarHoliday.objects.select_related(
            'holiday').filter(car_id=car_id)
        if not holidays.exists():
            return JsonResponse(data={'status': 'not_exists'}, safe=False)
        holidays_list = [
            {
                "id": carHoliday.id,
                "holiday_id": carHoliday.holiday.id,
                "name": carHoliday.holiday.name,
                'from_day': carHoliday.holiday.holiday_from.strftime("%d"),
                'from_month': carHoliday.holiday.holiday_from.strftime("%b %Y"),
                'to_day': carHoliday.holiday.holiday_to.strftime("%d"),
                'to_month': carHoliday.holiday.holiday_to.strftime("%b %Y"),
                "status": 'active' if carHoliday.status else 'inactive',
                "timestamp": timezone.localtime(carHoliday.holiday.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
            }
            for carHoliday in holidays
        ]
        return JsonResponse(data=holidays_list, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


@is_fleet_login
def FleetHolidayDeleteApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "GET":
        car_id = request.GET.get('car_id', None)
        holiday_id = request.GET.get('holiday_id', None)
        CarHoliday.objects.filter(
            id=holiday_id, car_id=car_id, fleet_owner=fleet_obj).delete()
        return JsonResponse(data={'status': 'deleted'}, safe=False)
    return JsonResponse(data={'status': 'No GET'}, safe=False)


@is_fleet_login
def FleetHolidayAddApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "POST":
        car_id = request.POST.get('car_id', None)
        holidays = request.POST.getlist('holidays', None)
        temp_holiday_list = []
        for holiday in holidays:
            holiday_id = holiday.split(',')[0]
            holiday_status = holiday.split(',')[1]
            temp_holiday_list.append(
                CarHoliday(
                    car_id=car_id,
                    holiday_id=holiday_id,
                    status=True if holiday_status == 'active' else False,
                    fleet_owner=fleet_obj
                )
            )
        CarHoliday.objects.bulk_create(temp_holiday_list)
        # log user action
        UserLog.objects.create(
            user=fleet_obj, action='a',
            table='CarHoliday',
            description=f'Added Holidays [holiday_id, holiday_status] {holidays} for car id {car_id}'
        )
        return JsonResponse(data={'status': 'added'}, safe=False)
    return JsonResponse(data={'status': 'No Post'}, safe=False)


def FleetProductGetAllApi(request):
    if request.method == "GET":
        products = Product.objects.all()
        products_list = [
            {
                "id": product.id,
                "number": product.number,
                "name": product.name,
                "price": product.price,
                "timestamp": timezone.localtime(product.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
            }
            for product in products
        ]
        return JsonResponse(data=products_list, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


def FleetProductGetSingleApi(request):
    if request.method == "GET":
        car_id = request.GET.get('car_id', None)
        check_product = CarProduct.objects.select_related(
            'product').filter(car_id=car_id)
        if not check_product.exists():
            return JsonResponse(data={'status': 'not_exists'}, safe=False)
        carProduct = check_product.first()
        products_list = {
            "id": carProduct.id,
            "product_id": carProduct.product.id,
            "number": carProduct.product.number,
            "name": carProduct.product.name,
            "price": carProduct.product.price,
            "timestamp": timezone.localtime(carProduct.product.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
        }
        return JsonResponse(data=products_list, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


@is_fleet_login
def FleetProductDeleteApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "GET":
        car_id = request.GET.get('car_id', None)
        product_id = request.GET.get('product_id', None)
        CarProduct.objects.filter(
            id=product_id, car_id=car_id, fleet_owner=fleet_obj).delete()
        return JsonResponse(data={'status': 'deleted'}, safe=False)
    return JsonResponse(data={'status': 'No GET'}, safe=False)


@is_fleet_login
def FleetProductAddApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "POST":
        car_id = request.POST.get('car_id', None)
        product_id = request.POST.get('product_id', None)
        CarProduct.objects.filter(
            car_id=car_id,
            fleet_owner=fleet_obj
        ).update(product_id=product_id)
        # log user action
        UserLog.objects.create(
            user=fleet_obj, action='c',
            table='CarProduct',
            description=f'Changing to product id {product_id} for car id {car_id}'
        )
        return JsonResponse(data={'status': 'added'}, safe=False)
    return JsonResponse(data={'status': 'No Post'}, safe=False)


def FleetStationGetAllApi(request):
    if request.method == "GET":
        stations = Station.objects.select_related(
            'fusion', 'governorate', 'central_area').all()
        stations_list = [
            {
                "id": station.id,
                "station_code": station.fusion.station_code if station.fusion else '',
                "station_name": station.fusion.station_name if station.fusion else '',
                "long": station.long if station.long else 0.0,
                "lat": station.lat if station.lat else 0.0,
                "central_area": station.central_area.name if station.central_area else 'Null',
                "governorate": station.governorate.name if station.governorate else 'Null',
                "timestamp": timezone.localtime(station.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
            }
            for station in stations
        ]
        return JsonResponse(data=stations_list, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


def FleetStationGetSingleApi(request):
    if request.method == "GET":
        car_id = request.GET.get('car_id', None)
        stations = CarStation.objects.select_related(
            'station').filter(car_id=car_id)
        if not stations.exists():
            return JsonResponse(data={'status': 'not_exists'}, safe=False)
        stations_list = [
            {
                "id": carStation.id,
                "station_id": carStation.station.id,
                "station_code": carStation.station.fusion.station_code if carStation.station.fusion else '',
                "station_name": carStation.station.fusion.station_name if carStation.station.fusion else '',
                "long": carStation.station.long if carStation.station else 0.0,
                "lat": carStation.station.lat if carStation.station else 0.0,
                "central_area": carStation.station.central_area.name if carStation.station.central_area else 'Null',
                "governorate": carStation.station.governorate.name if carStation.station.governorate else 'Null',
                "timestamp": timezone.localtime(carStation.station.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
            }
            for carStation in stations
        ]
        return JsonResponse(data=stations_list, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


@is_fleet_login
def FleetStationDeleteApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "GET":
        car_id = request.GET.get('car_id', None)
        station_id = request.GET.get('station_id', None)
        CarStation.objects.filter(
            id=station_id, car_id=car_id, fleet_owner=fleet_obj).delete()
        return JsonResponse(data={'status': 'deleted'}, safe=False)
    return JsonResponse(data={'status': 'No GET'}, safe=False)


@is_fleet_login
def FleetStationAddApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "POST":
        car_id = request.POST.get('car_id', None)
        stations = request.POST.getlist('stations', None)
        temp_station_list = []
        for station in stations:
            temp_station_list.append(
                CarStation(
                    car_id=car_id,
                    station_id=int(station),
                    fleet_owner=fleet_obj
                )
            )
        CarStation.objects.bulk_create(temp_station_list)
        # log user action
        UserLog.objects.create(
            user=fleet_obj, action='a',
            table='CarStation',
            description=f'Added Stations {stations} for car id {car_id}'
        )
        return JsonResponse(data={'status': 'added'}, safe=False)
    return JsonResponse(data={'status': 'No Post'}, safe=False)


@is_fleet_login
def FleetDriverGetAllApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "GET":
        drivers = Driver.objects.filter(fleet_owner=fleet_obj)
        drivers_list = [
            {
                "id": driver.id,
                'full_name': f"{driver.first_name} {driver.last_name}",
                'age': driver.age,
                'phone_number': driver.phone_number,
                'national_id': driver.national_id,
                'imageUrl': driver.image.url if driver.image else '/static/img/avater.png',
                'imageAlt': driver.image.name if driver.image else 'avater.png',
                'is_activated': driver.is_activated,
                "timestamp": timezone.localtime(driver.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
            }
            for driver in drivers
        ]
        return JsonResponse(data=drivers_list, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


def FleetDriverGetSingleApi(request):
    if request.method == "GET":
        car_id = request.GET.get('car_id', None)
        drivers = CarDriver.objects.select_related(
            'driver').filter(car_id=car_id)
        if not drivers.exists():
            return JsonResponse(data={'status': 'not_exists'}, safe=False)
        drivers_list = [
            {
                "id": carDriver.id,
                "driver_id": carDriver.driver.id,
                'full_name': f"{carDriver.driver.first_name} {carDriver.driver.last_name}",
                'age': carDriver.driver.age,
                'phone_number': carDriver.driver.phone_number,
                'national_id': carDriver.driver.national_id,
                'imageUrl': carDriver.driver.image.url if carDriver.driver.image else '/static/img/avater.png',
                'imageAlt': carDriver.driver.image.name if carDriver.driver.image else 'avater.png',
                'is_activated': carDriver.driver.is_activated,
                "timestamp": timezone.localtime(carDriver.driver.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
            }
            for carDriver in drivers
        ]
        return JsonResponse(data=drivers_list, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


@is_fleet_login
def FleetDriverDeleteApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "GET":
        car_id = request.GET.get('car_id', None)
        driver_id = request.GET.get('driver_id', None)
        CarDriver.objects.filter(
            id=driver_id, car_id=car_id, fleet_owner=fleet_obj).delete()
        return JsonResponse(data={'status': 'deleted'}, safe=False)
    return JsonResponse(data={'status': 'No GET'}, safe=False)


@is_fleet_login
def FleetDriverAddApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "POST":
        car_id = request.POST.get('car_id', None)
        drivers = request.POST.getlist('drivers', None)
        temp_driver_list = []
        for driver in drivers:
            temp_driver_list.append(
                CarDriver(
                    car_id=car_id,
                    driver_id=driver,
                    fleet_owner=fleet_obj
                )
            )
        CarDriver.objects.bulk_create(temp_driver_list)
        # log user action
        UserLog.objects.create(
            user=fleet_obj, action='a',
            table='CarDriver',
            description=f'Added Drivers {drivers} for car id {car_id}'
        )
        return JsonResponse(data={'status': 'added'}, safe=False)
    return JsonResponse(data={'status': 'No Post'}, safe=False)


@is_fleet_login
def TransactionAllView(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    # products = Product.objects.all()
    context = {
        'user': fleet_obj,
        # 'products': products,
    }
    return render(request, 'fleetpanal/FleetTransactionAll.html', context)


@is_fleet_login
def TransactionAllViewApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "GET":
        page = int(request.GET.get('page', 1))  # Default to page 1
        size = int(request.GET.get('size', 10))  # Default to 10 items per page
        stations_ids = UserGroup.objects.filter(
            users=fleet_obj).values_list('stations', flat=True)
        # print(stations_ids)
        transactions_list = FleetDetail.objects.select_related('transaction', 'driver', 'car',
                                                               'transaction__station', 'transaction__pump',
                                                               'transaction__nozzle', 'transaction__product').filter(
            (
                Q(transaction__station_id__in=stations_ids) |
                Q(transaction__isnull=True)
            ) &
            Q(fleet_owner=fleet_obj)
        )
        # print(transactions)
        paginator = Paginator(transactions_list, size)
        # current_page = paginator.page(
        #     page) if paginator.num_pages >= page else paginator.page(1)
        if page == 1:
            current_page = paginator.page(paginator.num_pages)
        else:
            page_num = (paginator.num_pages+1)-page
            if paginator.num_pages >= page_num:
                current_page = paginator.page((paginator.num_pages+1)-page)
            else:
                current_page = paginator.page(paginator.num_pages)

        data = [
            {
                'id': trx.transaction.id if trx.transaction else '',
                'seq_no': trx.transaction.seq_no if trx.transaction else '',
                'fusion_sale': trx.transaction.fusion_sale if trx.transaction else '',
                'volume': trx.transaction.volume if trx.transaction else '',
                'unit_price': trx.transaction.unit_price if trx.transaction else '',
                'amount': trx.transaction.amount if trx.transaction else '',
                'unit_measure': trx.transaction.unit_measure if trx.transaction else '',
                'tips': trx.transaction.tips if trx.transaction else '',
                'date': timezone.localtime(trx.transaction.date).strftime("%Y-%m-%d %H:%M:%S") if trx.transaction else '',
                'payment_type': trx.transaction.payment_type if trx.transaction else '',
                'is_taxed': trx.transaction.is_taxed if trx.transaction else '',
                'pos': trx.transaction.pos.android_id if trx.transaction else '',
                'product': trx.transaction.product.name if trx.transaction else '',
                'nozzle': f'Nozzle {trx.transaction.nozzle.number}' if trx.transaction else '',
                'pump': f'Pump {trx.transaction.pump.number}' if trx.transaction else '',
                'station': f'{trx.transaction.station.fusion.station_code}-{trx.transaction.station.fusion.station_name}' if trx.transaction else '',
                'transaction_timestamp': timezone.localtime(trx.transaction.timestamp).strftime("%Y-%m-%d %H:%M:%S") if trx.transaction else '',

                'kilometer': trx.kilometer.url if trx.kilometer else '',
                'driver_name': f"{trx.driver.first_name} {trx.driver.last_name}",
                'driver_age': trx.driver.age if trx.driver.age else '',
                'driver_phone_number': trx.driver.phone_number if trx.driver.phone_number else '',
                'driver_national_id': trx.driver.national_id if trx.driver.national_id else '',
                'driver_username': trx.driver.username if trx.driver.username else '',
                'driver_status': 'Active' if trx.driver.is_activated else 'Inactive',
                'nfc_tag': trx.car.nfc_tag if trx.car.nfc_tag else '',
                'plate_number': trx.car.plate_number if trx.car.plate_number else '',
                'car_type': trx.car.car_type if trx.car.car_type else '',
                'is_completed': trx.is_completed,
                'details_timestamp': timezone.localtime(trx.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
            }
            for trx in current_page.object_list
        ]
        # print('testtttttttttttt', data)
        return JsonResponse({
            'data': data,
            'last_page': paginator.num_pages
        }, safe=False)
    return JsonResponse({'status': 'No Get'}, safe=False)


@is_fleet_login
def TransactionDailyView(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    context = {
        'user': fleet_obj,
    }
    return render(request, 'fleetpanal/FleetTransactionDaily.html', context)


@is_fleet_login
def TransactionDailyViewApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "GET":
        page = int(request.GET.get('page', 1))  # Default to page 1
        size = int(request.GET.get('size', 10))  # Default to 10 items per page

        # Get station IDs accessible to the fleet owner
        stations_ids = UserGroup.objects.filter(
            users=fleet_obj).values_list('stations', flat=True)

        # Query FleetDetails, joining with Transaction
        transactions_summary = (
            FleetDetail.objects.select_related(
                'transaction', 'transaction__station', 'transaction__product'
            )
            .filter(
                fleet_owner=fleet_obj,
                transaction__station__id__in=stations_ids
            )
            .annotate(transaction_date=TruncDate('transaction__date'))
            .values(
                'transaction_date',
                'transaction__product__name',
                'transaction__product__price',
                'transaction__station__fusion__station_code'
            )
            .annotate(
                transaction_count=Count('transaction__id'),
                total_volume=Sum('transaction__volume'),
                total_amount=Sum('transaction__amount'),
                total_tips=Sum('transaction__tips')
            )
            .order_by('transaction_date', 'transaction__product__name')
        )

        # Pagination
        paginator = Paginator(transactions_summary, size)
        if page == 1:
            current_page = paginator.page(paginator.num_pages)
        else:
            page_num = (paginator.num_pages + 1) - page
            current_page = paginator.page(
                page_num if paginator.num_pages >= page_num else paginator.num_pages)

        # Format response
        data = [
            {
                'station': summary['transaction__station__fusion__station_code'],
                'date': summary['transaction_date'].strftime("%Y-%m-%d"),
                'product': summary['transaction__product__name'],
                'price': summary['transaction__product__price'],
                'transactions': summary['transaction_count'],
                'volume': summary['total_volume'],
                'money': summary['total_amount'],
                'tips': summary['total_tips'],
            }
            for summary in current_page.object_list
        ]

        return JsonResponse({
            'data': data,
            'last_page': paginator.num_pages
        }, safe=False)

    return JsonResponse({'status': 'No Get'}, safe=False)


@is_fleet_login
def TransactionMonthlyView(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    # products = Product.objects.all()
    context = {
        'user': fleet_obj,
        # 'products': products,
    }
    return render(request, 'fleetpanal/FleetTransactionMonthly.html', context)


@is_fleet_login
def TransactionMonthlyViewApi(request):
    fleet_obj = Token.objects.get(
        token=request.session.get('fleet_token')).user
    if request.method == "GET":
        page = int(request.GET.get('page', 1))  # Default to page 1
        size = int(request.GET.get('size', 10))  # Default to 10 items per page

        # Get station IDs accessible to the fleet owner
        stations_ids = UserGroup.objects.filter(
            users=fleet_obj).values_list('stations', flat=True)

        # Query FleetDetails, joining with Transaction
        transactions_summary = (
            FleetDetail.objects.select_related(
                'transaction', 'transaction__station', 'transaction__product'
            )
            .filter(
                fleet_owner=fleet_obj,
                transaction__station__id__in=stations_ids
            )
            .annotate(transaction_date=TruncMonth('transaction__date'))
            .values(
                'transaction_date',
                'transaction__product__name',
                'transaction__product__price',
                'transaction__station__fusion__station_code'
            )
            .annotate(
                transaction_count=Count('transaction__id'),
                total_volume=Sum('transaction__volume'),
                total_amount=Sum('transaction__amount'),
                total_tips=Sum('transaction__tips')
            )
            .order_by('transaction_date', 'transaction__product__name')
        )

        # Pagination
        paginator = Paginator(transactions_summary, size)
        if page == 1:
            current_page = paginator.page(paginator.num_pages)
        else:
            page_num = (paginator.num_pages + 1) - page
            current_page = paginator.page(
                page_num if paginator.num_pages >= page_num else paginator.num_pages)

        # Format response
        data = [
            {
                'station': summary['transaction__station__fusion__station_code'],
                'date': summary['transaction_date'].strftime("%Y-%m"),
                'product': summary['transaction__product__name'],
                'price': summary['transaction__product__price'],
                'transactions': summary['transaction_count'],
                'volume': summary['total_volume'],
                'money': summary['total_amount'],
                'tips': summary['total_tips'],
            }
            for summary in current_page.object_list
        ]

        return JsonResponse({
            'data': data,
            'last_page': paginator.num_pages
        }, safe=False)

    return JsonResponse({'status': 'No Get'}, safe=False)


# APIs For Flutter APK
@csrf_exempt
def DriverLoginApi(request):
    if request.method == "POST":
        data = json.loads(request.body)
        username = data.get('username', None)
        password = data.get('password', None)
        print(username)
        print(password)
        try:
            driver = Driver.objects.get(username=username)
            print(driver)
            password_checher = check_password(password, driver.password)
            print(password_checher)
            if password_checher:
                data = {
                    'id': driver.id,
                    'first_name': driver.first_name,
                    'last_name': driver.last_name,
                    'age': driver.age,
                    'phone_number': driver.phone_number,
                    'national_id': driver.national_id,
                    'username': driver.username,
                    'first_login': driver.first_login,
                    'is_activated': driver.is_activated,
                    'image': driver.image.url if driver.image else None,
                    'fleet_owner_id': str(driver.fleet_owner.id),
                    'fleet_owner': f'{driver.fleet_owner.first_name} {driver.fleet_owner.last_name}',
                    'timestamp': timezone.localtime(driver.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
                }
                # log user action
                UserLog.objects.create(
                    action='r',
                    table='Driver',
                    description=f"Fetched Driver Data with username {username}"
                )
                return JsonResponse(data={'status': 'done', 'message': data}, safe=False)
            else:
                # log user action
                UserLog.objects.create(
                    action='r',
                    table='Driver',
                    description=f"Invalid credentials, Fetched Driver Data with username {username}"
                )
                return JsonResponse(data={'status': 'error', 'message': 'Invalid credentials'}, safe=False)
        except Driver.DoesNotExist as ex:
            print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': str(ex)}, safe=False)
        except Exception as ex:
            print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': str(ex)}, safe=False)
    return JsonResponse(data={'status': 'No Post request'}, safe=False)


@csrf_exempt
def DriverChangePasswordFirstLoginApi(request):
    if request.method == "POST":
        data = json.loads(request.body)
        driver_id = data.get('driver_id', None)
        new_password = data.get('new_password', None)
        try:
            driver = Driver.objects.get(id=driver_id)
            driver.password = make_password(new_password)
            driver.first_login = False
            driver.save()
            # log user action
            UserLog.objects.create(
                action='c',
                table='Driver',
                description=f"Driver ID {driver_id} changed password on first login"
            )
            return JsonResponse(data={'status': 'done', 'message': 'changed successfully'}, safe=False)
        except Driver.DoesNotExist as ex:
            print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': str(ex)}, safe=False)
        except Exception as ex:
            print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': str(ex)}, safe=False)
    return JsonResponse(data={'status': 'No Post request'}, safe=False)


@csrf_exempt
def DriverForgetPasswordApi(request):
    if request.method == "POST":
        data = json.loads(request.body)
        username = data.get('username', None)
        new_password = data.get('new_password', None)
        try:
            driver = Driver.objects.get(username=username)
            driver.password = make_password(new_password)
            driver.save()
            # log user action
            UserLog.objects.create(
                action='c',
                table='Driver',
                description=f"Driver Username {username} changed password"
            )
            return JsonResponse(data={'status': 'done', 'message': 'changed successfully'}, safe=False)
        except Driver.DoesNotExist:
            # print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': f'Driver {username} does not exist'}, safe=False)
        except Exception as ex:
            print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': str(ex)}, safe=False)
    return JsonResponse(data={'status': 'No Post request'}, safe=False)


@csrf_exempt
def DriverUpdateProfileApi(request):
    if request.method == "POST":
        # print(request.FILES)
        # data = json.loads(request.body)
        driver_id = request.POST.get('driver_id', None)
        first_name = request.POST.get('first_name', None)
        last_name = request.POST.get('last_name', None)
        age = request.POST.get('age', None)
        phone_number = request.POST.get('phone_number', None)
        national_id = request.POST.get('national_id', None)
        password = request.POST.get('password', None)

        print(driver_id)
        print(first_name)
        print(last_name)
        print(age)
        print(phone_number)
        print(national_id)
        print(password)
        try:
            if not (driver_id and first_name and last_name and national_id):
                return JsonResponse(data={'status': 'error', 'message': f'Missing data driver_id, first_name, last_name, national_id'}, safe=False)

            driver_check = Driver.objects.exclude(id=int(driver_id)).filter(
                first_name=first_name, last_name=last_name, national_id=national_id)
            if driver_check.exists():
                return JsonResponse(data={'status': 'error', 'message': f'Sorry, Driver {first_name} {last_name} | {national_id} already exists'}, safe=False)

            username = f'{first_name.upper()[0]}{last_name.upper()[0]}{national_id[-7:]}'
            driver = Driver.objects.get(id=driver_id)
            driver.first_name = first_name
            driver.last_name = last_name
            driver.national_id = national_id
            if age:
                driver.age = age
            if phone_number:
                driver.phone_number = phone_number
            if username:
                driver.username = username
            if password:
                driver.password = make_password(password)
            if request.FILES:
                image = request.FILES.get('image', None)
                print(image)
                if image:
                    driver.image = image
            driver.save()

            # log user action
            UserLog.objects.create(
                action='c',
                table='Driver',
                description=f"Driver {username} updated profile successfully"
            )
            return JsonResponse(data={'status': 'done', 'message': {
                'driver_id': driver.id,
                'first_name': driver.first_name,
                'last_name': driver.last_name,
                'national_id': driver.national_id,
                'username': driver.username,
                'age': driver.age,
                'phone_number': driver.phone_number,
                'image': driver.image.url,
                'fleet_owner': f'{driver.fleet_owner.first_name} {driver.fleet_owner.last_name}',
            }}, safe=False)
        except Driver.DoesNotExist as ex:
            print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': str(ex)}, safe=False)
        except json.JSONDecodeError as ex:
            print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': str(ex)}, safe=False)
        except Exception as ex:
            print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': str(ex)}, safe=False)
    return JsonResponse(data={'status': 'No Post request'}, safe=False)


@csrf_exempt
def DriverCarInfoApi(request):
    if request.method == "POST":
        data = json.loads(request.body)
        driver_id = data.get('driver_id', None)
        print(driver_id)
        try:
            driver_cars = CarDriver.objects.select_related(
                'driver', 'car').filter(driver_id=driver_id)
            data = [
                {
                    'id': carDriver.car.id,
                    'nfc_tag': carDriver.car.nfc_tag,
                    'plate_number': carDriver.car.plate_number,
                    'car_type': carDriver.car.car_type,
                    'fleet_owner': f'{carDriver.car.fleet_owner.first_name} {carDriver.car.fleet_owner.last_name}',
                }
                for carDriver in driver_cars
            ]
            # log user action
            UserLog.objects.create(
                action='r',
                table='CarDriver',
                description=f"Fetching cars for driver id {driver_id}"
            )
            return JsonResponse(data={'status': 'done', 'message': data}, safe=False)
        except CarDriver.DoesNotExist:
            # print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': f'Driver cars does not exist'}, safe=False)
        except Exception as ex:
            print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': str(ex)}, safe=False)
    return JsonResponse(data={'status': 'No Post request'}, safe=False)


@csrf_exempt
def DriverCarInfoByIdApi(request):
    if request.method == "POST":
        data = json.loads(request.body)
        car_id = data.get('car_id', None)
        print(car_id)
        try:
            car_obj = Car.objects.get(id=int(car_id))
            data = {
                'id': car_obj.id,
                'nfc_tag': car_obj.nfc_tag,
                'plate_number': car_obj.plate_number,
                'car_type': car_obj.car_type,
                'fleet_owner': f'{car_obj.fleet_owner.first_name} {car_obj.fleet_owner.last_name}',
            }
            # log user action
            UserLog.objects.create(
                action='r',
                table='Car',
                description=f"Fetching car details for id {car_id}"
            )
            return JsonResponse(data={'status': 'done', 'message': data}, safe=False)
        except Car.DoesNotExist:
            # print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': f'car details does not exist'}, safe=False)
        except Exception as ex:
            print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': str(ex)}, safe=False)
    return JsonResponse(data={'status': 'No Post request'}, safe=False)


@csrf_exempt
def DriverCarLimitApi(request):
    if request.method == "POST":
        data = json.loads(request.body)
        car_id = data.get('car_id', None)
        try:
            car_limits = CarLimit.objects.select_related(
                'car', 'limit').filter(car_id=car_id)
            data = [
                {
                    'id': carLimit.limit.id,
                    'limit': carLimit.limit.limit,
                    'type': carLimit.limit.type,
                    'value': carLimit.value,
                    'base': carLimit.base,
                    'fleet_owner': f'{carLimit.limit.fleet_owner.first_name} {carLimit.limit.fleet_owner.last_name}',
                }
                for carLimit in car_limits
            ]
            # log user action
            UserLog.objects.create(
                action='r',
                table='CarLimit',
                description=f"Fetching limits for car id {car_id}"
            )
            return JsonResponse(data={'status': 'done', 'message': data}, safe=False)
        except CarLimit.DoesNotExist:
            # print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': f'Car limits does not exist'}, safe=False)
        except Exception as ex:
            print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': str(ex)}, safe=False)
    return JsonResponse(data={'status': 'No Post request'}, safe=False)


@csrf_exempt
def DriverCarHoildayApi(request):
    if request.method == "POST":
        data = json.loads(request.body)
        car_id = data.get('car_id', None)
        try:
            car_holidays = CarHoliday.objects.select_related(
                'car', 'holiday').filter(car_id=car_id)
            data = [
                {
                    'id': carHoliday.holiday.id,
                    'name': carHoliday.holiday.name,
                    'holiday_from_day': carHoliday.holiday.holiday_from.strftime("%d"),
                    'holiday_from_month': carHoliday.holiday.holiday_from.strftime("%b"),
                    'holiday_from_year': carHoliday.holiday.holiday_from.strftime("%Y"),
                    'holiday_to_day': carHoliday.holiday.holiday_to.strftime("%d"),
                    'holiday_to_month': carHoliday.holiday.holiday_to.strftime("%b"),
                    'holiday_to_year': carHoliday.holiday.holiday_to.strftime("%Y"),
                    'status': 'active' if carHoliday.status else 'inactive',
                    'fleet_owner': f'{carHoliday.holiday.fleet_owner.first_name} {carHoliday.holiday.fleet_owner.last_name}',
                }
                for carHoliday in car_holidays
            ]
            # log user action
            UserLog.objects.create(
                action='r',
                table='CarHoliday',
                description=f"Fetching holidays for car id {car_id}"
            )
            return JsonResponse(data={'status': 'done', 'message': data}, safe=False)
        except CarHoliday.DoesNotExist:
            # print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': f'Car holidays does not exist'}, safe=False)
        except Exception as ex:
            print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': str(ex)}, safe=False)
    return JsonResponse(data={'status': 'No Post request'}, safe=False)


@csrf_exempt
def DriverCarProductApi(request):
    if request.method == "POST":
        data = json.loads(request.body)
        car_id = data.get('car_id', None)
        try:
            car_products = CarProduct.objects.select_related(
                'car', 'product').filter(car_id=car_id)
            data = [
                {
                    'id': carProduct.product.id,
                    'number': carProduct.product.number,
                    'name': carProduct.product.name,
                    'price': carProduct.product.price,
                    'unit': 'EGP',
                    'fleet_owner': f'{carProduct.fleet_owner.first_name} {carProduct.fleet_owner.last_name}',
                }
                for carProduct in car_products
            ]
            # log user action
            UserLog.objects.create(
                action='r',
                table='CarProduct',
                description=f"Fetching products for car id {car_id}"
            )
            return JsonResponse(data={'status': 'done', 'message': data}, safe=False)
        except CarProduct.DoesNotExist:
            # print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': f'Car products does not exist'}, safe=False)
        except Exception as ex:
            print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': str(ex)}, safe=False)
    return JsonResponse(data={'status': 'No Post request'}, safe=False)


@csrf_exempt
def DriverCarStationApi(request):
    if request.method == "POST":
        data = json.loads(request.body)
        car_id = data.get('car_id', None)
        try:
            car_stations = CarStation.objects.select_related('station',
                                                             'station__governorate',
                                                             'station__central_area',
                                                             'station__fusion').filter(car_id=car_id)
            data = [
                {
                    'id': carStation.station.id,
                    'station_code': carStation.station.fusion.station_code,
                    'station_name': carStation.station.fusion.station_name,
                    'long': carStation.station.long if carStation.station else 0.0,
                    'lat': carStation.station.lat if carStation.station else 0.0,
                    'governorate': carStation.station.governorate.name if carStation.station.governorate else '',
                    'central_area': carStation.station.central_area.name if carStation.station.central_area else '',
                    'fleet_owner': f'{carStation.fleet_owner.first_name} {carStation.fleet_owner.last_name}',
                }
                for carStation in car_stations
            ]
            # log user action
            UserLog.objects.create(
                action='r',
                table='CarStation',
                description=f"Fetching stations for car id {car_id}"
            )
            return JsonResponse(data={'status': 'done', 'message': data}, safe=False)
        except CarStation.DoesNotExist:
            # print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': f'Car stations does not exist'}, safe=False)
        except Exception as ex:
            print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': str(ex)}, safe=False)
    return JsonResponse(data={'status': 'No Post request'}, safe=False)


@csrf_exempt
def DriverCarGetTransactionsByLimitApi(request):
    if request.method == "GET":
        car_id = request.GET.get('car_id', None)
        driver_national_id = request.GET.get('driver_national_id', None)
        limit = request.GET.get('limit', 5)
        try:
            transactions_list = FleetDetail.objects.select_related(
                'car', 'driver', 'transaction', 'transaction__station', 'transaction__station__fusion').filter(
                    car_id=car_id, driver__national_id=driver_national_id, transaction__isnull=False).order_by('-timestamp')[:int(limit)]
            # print(transactions_list)
            data = [
                {
                    'station_code': fleet_trx.transaction.station.fusion.station_code,
                    'station_name': fleet_trx.transaction.station.fusion.station_name,
                    'volume': fleet_trx.transaction.volume,
                    'amount': fleet_trx.transaction.amount,
                    'timestamp': timezone.localtime(fleet_trx.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
                }
                for fleet_trx in transactions_list
            ]
            # log user action
            UserLog.objects.create(
                action='r',
                table='FleetDetail',
                description=f"Fetching fleet transactions for car id {car_id} and driver national id {driver_national_id}"
            )
            return JsonResponse(data={'status': 'done', 'message': data}, safe=False)
        except FleetDetail.DoesNotExist:
            # print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': f'Car fleet transactions does not exist'}, safe=False)
        except Exception as ex:
            print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': str(ex)}, safe=False)
    return JsonResponse(data={'status': 'No Post request'}, safe=False)


@csrf_exempt
def DriverCarGetAllTransactionsApi(request):
    if request.method == "GET":
        car_id = request.GET.get('car_id', None)
        driver_national_id = request.GET.get('driver_national_id', None)
        try:
            transactions_list = FleetDetail.objects.select_related(
                'transaction',
                'transaction__pos',
                'transaction__product',
                'transaction__nozzle',
                'transaction__nozzle__product',
                'transaction__pump',
                'transaction__shift',
                'transaction__shift__supervisor',
                'transaction__station',
                'transaction__station__fusion',
                'transaction__station__governorate',
                'transaction__station__central_area',
                'driver',
                'car',
                'fleet_owner'
            ).filter(
                car_id=car_id, driver__national_id=driver_national_id, transaction__isnull=False).order_by('-timestamp')
            # print(transactions_list)
            data = [
                {
                    'transaction_seq_no': fleet_trx.transaction.seq_no,
                    'transaction_fusion_sale': fleet_trx.transaction.fusion_sale,
                    'transaction_volume': fleet_trx.transaction.volume,
                    'transaction_unit_price': fleet_trx.transaction.unit_price,
                    'transaction_amount': fleet_trx.transaction.amount,
                    'transaction_unit_measure': fleet_trx.transaction.unit_measure,
                    'transaction_tips': fleet_trx.transaction.tips,
                    'transaction_date': timezone.localtime(fleet_trx.transaction.date).strftime("%Y-%m-%d %H:%M:%S"),
                    'transaction_payment_type': fleet_trx.transaction.payment_type,
                    'transaction_is_taxed': fleet_trx.transaction.is_taxed,
                    'transaction_pos_android_id': fleet_trx.transaction.pos.android_id,
                    'transaction_product_number': fleet_trx.transaction.product.number,
                    'transaction_product_name': fleet_trx.transaction.product.name,
                    'transaction_product_price': fleet_trx.transaction.product.price,
                    'transaction_nozzle_number': fleet_trx.transaction.nozzle.number,
                    'transaction_pump_number': fleet_trx.transaction.pump.number,
                    'transaction_shift_shift_num': fleet_trx.transaction.shift.shift_num,
                    'transaction_shift_start_date': timezone.localtime(fleet_trx.transaction.shift.start_date).strftime("%Y-%m-%d %H:%M:%S") if fleet_trx.transaction.shift.start_date else '',
                    'transaction_shift_end_date': timezone.localtime(fleet_trx.transaction.shift.end_date).strftime("%Y-%m-%d %H:%M:%S") if fleet_trx.transaction.shift.end_date else '',
                    'transaction_shift_total_amount': fleet_trx.transaction.shift.total_amount,
                    'transaction_shift_total_tips': fleet_trx.transaction.shift.total_tips,
                    'transaction_shift_total': fleet_trx.transaction.shift.total,
                    'transaction_shift_total_transactions': fleet_trx.transaction.shift.total_transactions,
                    'transaction_shift_supervisor': f'{fleet_trx.transaction.shift.supervisor.first_name} {fleet_trx.transaction.shift.supervisor.last_name}',
                    'transaction_shift_status': fleet_trx.transaction.shift.status,
                    'transaction_station_fusion_station_code': fleet_trx.transaction.station.fusion.station_code,
                    'transaction_station_fusion_station_name': fleet_trx.transaction.station.fusion.station_name,
                    'transaction_station_fusion_ip': fleet_trx.transaction.station.fusion.ip,
                    'transaction_station_fusion_port': fleet_trx.transaction.station.fusion.port,
                    'transaction_station_long': fleet_trx.transaction.station.long,
                    'transaction_station_lat': fleet_trx.transaction.station.lat,
                    'transaction_station_last_connection': timezone.localtime(fleet_trx.transaction.station.last_connection).strftime("%Y-%m-%d %H:%M:%S"),
                    'transaction_station_governorate_name': fleet_trx.transaction.station.governorate.name,
                    'transaction_station_central_area_name': fleet_trx.transaction.station.central_area.name,
                    'transaction_timestamp': timezone.localtime(fleet_trx.transaction.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
                    'kilometer': fleet_trx.kilometer.url if fleet_trx.kilometer else '',
                    'driver_first_name': fleet_trx.driver.first_name,
                    'driver_last_name': fleet_trx.driver.last_name,
                    'driver_age': fleet_trx.driver.age,
                    'driver_phone_number': fleet_trx.driver.phone_number,
                    'driver_national_id': fleet_trx.driver.national_id,
                    'driver_username': fleet_trx.driver.username,
                    'driver_is_activated': fleet_trx.driver.is_activated,
                    'driver_first_login': fleet_trx.driver.first_login,
                    'driver_image': fleet_trx.driver.image.url if fleet_trx.driver.image else '',
                    'car_nfc_tag': fleet_trx.car.nfc_tag,
                    'car_plate_number': fleet_trx.car.plate_number,
                    'car_car_type': fleet_trx.car.car_type,
                    'is_completed': fleet_trx.is_completed,
                    'fleet_owner_first_name': fleet_trx.fleet_owner.first_name,
                    'fleet_owner_last_name': fleet_trx.fleet_owner.last_name,
                    'fleet_owner_email': fleet_trx.fleet_owner.email,
                    'fleet_owner_image': fleet_trx.fleet_owner.image.url if fleet_trx.fleet_owner.image else '',
                    'fleet_owner_add_date': timezone.localtime(fleet_trx.fleet_owner.add_date).strftime("%Y-%m-%d %H:%M:%S"),
                    'fleet_owner_first_login': fleet_trx.fleet_owner.first_login,
                    'fleet_owner_is_locked': fleet_trx.fleet_owner.is_locked,
                    'fleet_owner_attempts': fleet_trx.fleet_owner.attempts,
                    'timestamp': timezone.localtime(fleet_trx.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
                }
                for fleet_trx in transactions_list
            ]
            # log user action
            UserLog.objects.create(
                action='r',
                table='FleetDetail',
                description=f"Fetching fleet transactions for car id {car_id} and driver national id {driver_national_id}"
            )
            return JsonResponse(data={'status': 'done', 'message': data}, safe=False)
        except FleetDetail.DoesNotExist:
            # print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': f'Car fleet transactions does not exist'}, safe=False)
        except Exception as ex:
            print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': str(ex)}, safe=False)
    return JsonResponse(data={'status': 'No Post request'}, safe=False)


@csrf_exempt
def DriverCarFleetSupportApi(request):
    if request.method == "GET":
        fleet_owner_id = request.GET.get('fleet_owner_id', None)
        print(fleet_owner_id)
        try:
            fleet_support_obj = FleetSupport.objects.select_related(
                'fleet_owner').get(fleet_owner_id=fleet_owner_id)
            print(fleet_support_obj)
            data = {
                'id': fleet_support_obj.id,
                'email': fleet_support_obj.email if fleet_support_obj.email else '',
                'phone_1': fleet_support_obj.phone_1 if fleet_support_obj.phone_1 else '',
                'phone_2': fleet_support_obj.phone_2 if fleet_support_obj.phone_2 else '',
                'fax': fleet_support_obj.fax if fleet_support_obj.fax else '',
                'fleet_owner_id': fleet_support_obj.fleet_owner.id if fleet_support_obj.fleet_owner else '',
                'fleet_owner': f'{fleet_support_obj.fleet_owner.first_name} {fleet_support_obj.fleet_owner.last_name}' if fleet_support_obj.fleet_owner else '',
                'timestamp': timezone.localtime(fleet_support_obj.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
            }
            # log user action
            UserLog.objects.create(
                action='r',
                table='FleetSupport',
                description=f"Fetching fleet support details for fleet owner id {fleet_owner_id}"
            )
            return JsonResponse(data={'status': 'done', 'message': data}, safe=False)
        except FleetSupport.DoesNotExist:
            # print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': f'Car fleet support details does not exist'}, safe=False)
        except Exception as ex:
            print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': str(ex)}, safe=False)
    return JsonResponse(data={'status': 'No Post request'}, safe=False)


@csrf_exempt
def POSCarDetailsApi(request):
    if request.method == "POST":
        data = json.loads(request.body)
        print(data)
        try:
            print('nfc_tag = ', data.get('nfc_tag'))
            nfc_tag = data.get('nfc_tag')
            if nfc_tag is None or nfc_tag == '':
                return JsonResponse(data={'status': 'error', 'message': 'Car NFC Tag in None or Empty'}, safe=False)
            car_obj = Car.objects.get(nfc_tag=nfc_tag)
            check_current_balance = FleetBalance.objects.filter(
                fleet_owner=car_obj.fleet_owner)
            current_balance = 0.00
            if check_current_balance.exists():
                current_balance = check_current_balance.first().current
            data = {
                'car_details': {
                    "id": car_obj.id,
                    "nfc_tag": car_obj.nfc_tag,
                    "plate_number": f"{car_obj.plate_number}",
                    "car_type": car_obj.car_type,
                    "fleet_owner": f'{car_obj.fleet_owner.first_name}{car_obj.fleet_owner.last_name}',
                    "current_balance": current_balance,
                    "timestamp": timezone.localtime(car_obj.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
                },
                'limits': [
                    {
                        'car_id': limit.car.id,
                        'limit': limit.limit.limit,
                        'limit_type': limit.limit.type,
                        'limit_value': limit.value,
                        'fleet_owner': limit.fleet_owner.id,
                        'timestamp': timezone.localtime(limit.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
                    }
                    for limit in car_obj.car_car_limit.all()
                ],
                'holidays': [
                    {
                        'car_id': holiday.car.id,
                        'holiday_name': holiday.holiday.name,
                        'holiday_from': holiday.holiday.holiday_from.strftime("%Y-%m-%d"),
                        'holiday_to': holiday.holiday.holiday_to.strftime("%Y-%m-%d"),
                        'status': holiday.status,
                        'fleet_owner': holiday.fleet_owner.id,
                        'timestamp': timezone.localtime(holiday.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
                    }
                    for holiday in car_obj.car_car_holiday.all()
                ],
                'products': [
                    {
                        'car_id': product.car.id,
                        'product_number': product.product.number,
                        'product_name': product.product.name,
                        'product_price': product.product.price,
                        'fleet_owner': product.fleet_owner.id,
                        'timestamp': timezone.localtime(product.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
                    }
                    for product in car_obj.car_car_product.all()
                ],
                'stations': [
                    {
                        'car_id': station.car.id,
                        'station_code': station.station.fusion.station_code,
                        'station_name': station.station.fusion.station_name,
                        'station_long': station.station.long if station.station.long else '',
                        'station_lat': station.station.lat if station.station.lat else '',
                        'station_last_connection': timezone.localtime(station.station.last_connection).strftime("%Y-%m-%d %H:%M:%S"),
                        'station_governorate': station.station.governorate.name if station.station.governorate else '',
                        'station_central_area': station.station.central_area.name if station.station.central_area else '',
                        'timestamp': timezone.localtime(station.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
                    }
                    for station in car_obj.car_car_station.all()
                ],
                'drivers': [
                    {
                        'car_id': driver.car.id,
                        'first_name': driver.driver.first_name,
                        'last_name': driver.driver.last_name,
                        'age': driver.driver.age if driver.driver.age else '',
                        'phone_number': driver.driver.phone_number if driver.driver.phone_number else '',
                        'national_id': driver.driver.national_id,
                        'username': driver.driver.username,
                        'is_activated': driver.driver.is_activated,
                        'first_login': driver.driver.first_login,
                        'image': driver.driver.image.url if driver.driver.image else '',
                        'timestamp': timezone.localtime(driver.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
                    }
                    for driver in car_obj.car_car_driver.all()
                ],
            }
            print(data)
            return JsonResponse(data=data, safe=False)
        except Exception as ex:
            print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': str(ex)}, safe=False)
    return JsonResponse(data={'status': 'No Post request'}, safe=False)


@csrf_exempt
@transaction.atomic
def POSAddFleetTransactionDetailsApi(request):
    if request.method == "POST":
        try:
            driver_id = request.POST.get('driver_id', None)
            nfc_tag = request.POST.get('nfc_tag', None)
            print('driver_id = ', driver_id)
            print('nfc_tag = ', nfc_tag)
            if driver_id is None or driver_id == '':
                return JsonResponse(data={'status': 'error', 'message': 'Driver ID in None or Empty'}, safe=False)
            if nfc_tag is None or nfc_tag == '':
                return JsonResponse(data={'status': 'error', 'message': 'Car NFC Tag in None or Empty'}, safe=False)

            car_check = Car.objects.filter(nfc_tag=nfc_tag)
            if not car_check.exists():
                return JsonResponse(data={'status': 'error', 'message': 'Car not found'}, safe=False)

            driver_check = Driver.objects.filter(id=driver_id)
            if not driver_check.exists():
                return JsonResponse(data={'status': 'error', 'message': 'Driver not found'}, safe=False)

            fleet_details = FleetDetail.objects.create(
                driver=driver_check.first(),
                car=car_check.first(),
                is_completed=False,
                fleet_owner=car_check.first().fleet_owner,
            )

            if request.FILES:
                kilometer = request.FILES.get('kilometer', None)
                print('kilometer = ', kilometer)
                if kilometer:
                    fleet_details.kilometer = kilometer
                    fleet_details.save()

            data = {
                'fleet_details_id': fleet_details.id,
            }
            print(data)
            return JsonResponse(data=data, safe=False)
        except Exception as ex:
            print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': str(ex)}, safe=False)
    return JsonResponse(data={'status': 'No Post request'}, safe=False)


@csrf_exempt
# @transaction.atomic
def POSFinishFleetTransactionDetailsApi(request):
    if request.method == "POST":
        data = json.loads(request.body)
        try:
            fleet_details_id = data.get('fleet_details_id', None)
            seq_no = data.get('seq_no', None)
            print('fleet_details_id = ', fleet_details_id)
            print('seq_no = ', seq_no)
            if fleet_details_id is None or fleet_details_id == '':
                return JsonResponse(data={'status': 'error', 'message': 'Fleet Details ID in None or Empty'}, safe=False)
            if seq_no is None or seq_no == '':
                return JsonResponse(data={'status': 'error', 'message': 'seq_no in None or Empty'}, safe=False)

            fleet_details_check = FleetDetail.objects.filter(
                id=int(fleet_details_id))
            if not fleet_details_check.exists():
                return JsonResponse(data={'status': 'error', 'message': 'fleet details not found'}, safe=False)

            seq_no_check = Transaction.objects.filter(seq_no=int(seq_no))
            if not seq_no_check.exists():
                return JsonResponse(data={'status': 'error', 'message': 'Transaction not found'}, safe=False)

            fleet_details_check.update(
                transaction=seq_no_check.first(),
                is_completed=True,
            )
            fleet_details_obj = fleet_details_check.first()
            car_obj = fleet_details_obj.car
            limits_list = CarLimit.objects.select_related(
                'limit').filter(car=car_obj)
            trx_obj = fleet_details_obj.transaction
            print('car_obj= ', car_obj)
            print('limits_list= ', limits_list)
            print('trx_obj= ', trx_obj)
            for limit in limits_list:
                print('trx_obj.amount = ', trx_obj.amount)
                print('trx_obj.volume = ', trx_obj.volume)
                print('limit.limit.limit = ', limit.limit.limit)
                print('limit.limit.type = ', limit.limit.type)
                print('limit.value = ', limit.value)
                if limit.limit.limit == 'Daily':
                    if limit.limit.type == 'Money':
                        if float(trx_obj.amount) <= limit.value:
                            limit.value -= float(trx_obj.amount)
                    if limit.limit.type == 'Liter':
                        if float(trx_obj.volume) <= limit.value:
                            limit.value -= float(trx_obj.volume)
                    if limit.limit.type == 'Transaction':
                        if limit.value >= 1:
                            limit.value -= 1
                if limit.limit.limit == 'Weekly':
                    if limit.limit.type == 'Money':
                        if float(trx_obj.amount) <= limit.value:
                            limit.value -= float(trx_obj.amount)
                    if limit.limit.type == 'Liter':
                        if float(trx_obj.volume) <= limit.value:
                            limit.value -= float(trx_obj.volume)
                    if limit.limit.type == 'Transaction':
                        if limit.value >= 1:
                            limit.value -= 1
                if limit.limit.limit == 'Monthly':
                    if limit.limit.type == 'Money':
                        if float(trx_obj.amount) <= limit.value:
                            limit.value -= float(trx_obj.amount)
                    if limit.limit.type == 'Liter':
                        if float(trx_obj.volume) <= limit.value:
                            limit.value -= float(trx_obj.volume)
                    if limit.limit.type == 'Transaction':
                        if limit.value >= 1:
                            limit.value -= 1
                limit.save()
            check_fleet_balance = FleetBalance.objects.filter(
                fleet_owner=fleet_details_obj.fleet_owner)
            if not check_fleet_balance.exists():
                return JsonResponse(data={'status': 'error', 'message': 'Balance not found'}, safe=False)
            else:
                balance_obj = check_fleet_balance.first()
                old_current_balance = balance_obj.current
                new_current_balance = old_current_balance - trx_obj.amount
                check_fleet_balance.update(current=new_current_balance)
            print(data)
            return JsonResponse(data={'status': 'done', 'message': 'submitted successfully'}, safe=False)
        except Exception as ex:
            print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': str(ex)}, safe=False)
    return JsonResponse(data={'status': 'No Post request'}, safe=False)
