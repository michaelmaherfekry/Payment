from datetime import datetime, timedelta
import json
from django.http import HttpResponseRedirect, JsonResponse
from django.shortcuts import render

from adminpanal.models import *
from .decorators import is_merchant_login
from account.models import *
from .models import *
from managerpanal.models import *
from django.core.paginator import Paginator
from django.db.models.functions import TruncDate, TruncMonth
from django.db.models import Count, Case, When, IntegerField, Sum, F, Q
from django.views.decorators.csrf import csrf_exempt
from django.db import transaction
from django.utils import timezone
# Create your views here.


@is_merchant_login
def InitView(request):
    return HttpResponseRedirect('/merchantpanal/dashboard/')


@is_merchant_login
def DashboardView(request):
    merchant_obj = Token.objects.get(
        token=request.session.get('merchant_token')).user
    context = {
        'user': merchant_obj,
    }
    return render(request, 'merchantpanal/MerchantDashboard.html', context)


def DashboardShiftCurrentApi(request):
    if request.method == "GET":
        station_code = request.GET.get('station_code', None)
        # stations = UserGroup.objects.get(users=merchant_obj).stations.all()
        # print(stations.first())
        # print(datetime.now().date())
        shift = Shift.objects.select_related('station').filter(
            Q(station__fusion__station_code=station_code) &
            (Q(start_date__date=timezone.now().date()) |
            Q(end_date__isnull=True) | 
            Q(end_date__date=timezone.now().date()))
        ).order_by('-timestamp').first()
        print(shift)
        if shift is not None:
            shift_details = {
                'shift': {},
                'transactions': {}
            }
            shift_details['shift'] = {
                'id': shift.id,
                'station_num': shift.station.fusion.station_code,
                'shift_num': shift.shift_num,
                'start_date': timezone.localtime(shift.start_date).strftime("%d-%m-%Y"),
                'start_time': timezone.localtime(shift.start_date).strftime("%H:%M:%S"),
                'end_date': timezone.localtime(shift.end_date).strftime("%d-%m-%Y") if shift.end_date else '**-**-****',
                'end_time': timezone.localtime(shift.end_date).strftime("%H:%M:%S") if shift.end_date else '**:**:**',
                'total_tips': shift.total_tips,
                'total_amount': shift.total_amount,
                'total_transactions': shift.total_transactions,
                'supervisor_name': f'{shift.supervisor.first_name} {shift.supervisor.last_name}',
                'supervisor_type': f'@{shift.supervisor.role.type}',
                'status': shift.status,
            }
            # status = DashboardShiftCurrentPumpsMixinApi(request, shift.id)
            # print(status)
            shift_details['transactions'] = DashboardShiftCurrentPumpsMixinApi(
                request, shift.id)
            print(shift_details)
            return JsonResponse(data=shift_details, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


def DashboardShiftByNumberApi(request):
    if request.method == "GET":
        station_num = request.GET.get('station_num', None)
        shift_num = request.GET.get('shift_num', None)
        route = request.GET.get('route', None)
        # stations = UserGroup.objects.get(users=merchant_obj).stations.all()
        print(station_num)
        print(shift_num)
        print(route)
        # print(datetime.now().date())
        if route == 'prev':
            # shift = Shift.objects.exclude(shift_num=shift_num).filter(station=stations.first(), start_date__date=datetime.now().date()).order_by('shift_num').first()
            # Get the previous shift by finding the largest shift_num less than the current one
            shift = Shift.objects.select_related('station').filter(
                Q(station__fusion__station_code=station_num) &
                Q(shift_num__lt=shift_num) &  # Less than the current shift_num
                (Q(start_date__date=timezone.now().date()) |
                Q(end_date__isnull=True) |
                Q(end_date__date=timezone.now().date()))
                # start_date__date=datetime.now().date(),
            ).order_by('-shift_num').first()  # Order by shift_num descending to get the closest smaller one

        if route == 'next':
            # shift = Shift.objects.exclude(shift_num=shift_num).filter(station=stations.first(), start_date__date=datetime.now().date()).order_by('-shift_num').first()
            # Get the next shift by finding the smallest shift_num greater than the current one
            shift = Shift.objects.select_related('station').filter(
                Q(station__fusion__station_code=station_num) &
                Q(shift_num__gt=shift_num) &  # Greater than the current shift_num
                (Q(start_date__date=timezone.now().date()) |
                Q(end_date__isnull=True) |
                Q(end_date__date=timezone.now().date()))
            ).order_by('shift_num').first()  # Order by shift_num ascending to get the closest larger one
        if shift is not None:
            # print(shifts)
            shift_details = {
                'shift': {},
                'transactions': {}
            }
            shift_details['shift'] = {
                'id': shift.id,
                'station_num': shift.station.fusion.station_code,
                'shift_num': shift.shift_num,
                'start_date': timezone.localtime(shift.start_date).strftime("%d-%m-%Y"),
                'start_time': timezone.localtime(shift.start_date).strftime("%H:%M:%S"),
                'end_date': timezone.localtime(shift.end_date).strftime("%d-%m-%Y") if shift.end_date else '**-**-****',
                'end_time': timezone.localtime(shift.end_date).strftime("%H:%M:%S") if shift.end_date else '**:**:**',
                'total_tips': shift.total_tips,
                'total_amount': shift.total_amount,
                'total_transactions': shift.total_transactions,
                'supervisor_name': f'{shift.supervisor.first_name} {shift.supervisor.last_name}',
                'supervisor_type': f'@{shift.supervisor.role.type}',
                'status': shift.status,
            }
            # status = DashboardShiftCurrentPumpsMixinApi(request, shift.id)
            # print(status)
            shift_details['transactions'] = DashboardShiftCurrentPumpsMixinApi(
                request, shift.id)
            print(shift_details)
            return JsonResponse(data=shift_details, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


def DashboardShiftCurrentPumpsMixinApi(request, shift_id):
    # print(shift_id)
    transactions = Transaction.objects.filter(shift_id=shift_id)
    details = {
        'cash': transactions.filter(payment_type='Cash').count(),
        'bank': transactions.filter(payment_type='Bank').count(),
        'fleet': transactions.filter(payment_type='Fleet').count(),
        'pumps': [],
    }
    pumps = transactions.values('pump__number').annotate(
        tips=Sum('tips'), amount=Sum('amount'))
    # print(pumps)
    for pump in pumps:
        products = transactions.select_related('pump').filter(pump__number=pump['pump__number']).values(
            'product__name').annotate(volume=Sum('volume'), amount=Sum('amount'))
        details['pumps'].append({
            'pump': pump['pump__number'],
            'tips': pump['tips'],
            'amount': pump['amount'],
            'products': [
                {
                    'name': product['product__name'],
                    'volume': product['volume'],
                    'amount': product['amount'],
                }
                for product in products
            ],
        })
    # print(details)
    return details


@is_merchant_login
def DashboardProductAllApi(request):
    merchant_obj = Token.objects.get(
        token=request.session.get('merchant_token')).user
    if request.method == "GET":
        stations = UserGroup.objects.get(users=merchant_obj).stations.all()
        # Fetch the products linked to the stations in the group
        products = Product.objects.filter(
            # `nozzleproduct` is the related_name from Product to Nozzle
            NozzleProduct__station__in=stations
        ).distinct()
        product_list = [
            {
                "name": product.name,
                "price": product.price,
            }
            for product in products
        ]
        return JsonResponse(data=product_list, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


@is_merchant_login
def DashboardTotalsApi(request):
    merchant_obj = Token.objects.get(
        token=request.session.get('merchant_token')).user
    if request.method == "GET":
        merchant_group = UserGroup.objects.get(users=merchant_obj)

        # total_transactions = Transaction.objects.filter(
        #     station__in=merchant_group.stations.all()
        # ).distinct().count()
        # total_users = merchant_group.users.count()
        # total_stations = merchant_group.stations.count()
        # total_poses = Pos.objects.filter(
        #     station__in=merchant_group.stations.all()
        # ).distinct().count()
        shifts = Shift.objects.filter(
            Q(station__in=merchant_group.stations.all()) &
            (Q(start_date__date=timezone.now().date()) |
            Q(end_date__isnull=True) |
            Q(end_date__date=timezone.now().date()))
        )
        # Calculate the sum of total tips and total amounts
        tips_and_amounts = Transaction.objects.filter(
            shift__in=shifts
        ).aggregate(
            # Assuming 'tip' is a field in the Transaction model
            total_tips=Sum('tips'),
            # Assuming 'amount' is a field in the Transaction model
            total_amount=Sum('amount'),
            # Assuming 'id' is a field in the Transaction model
            total_trx=Count('id')
        )

        totals_list = {
            # "total_transactions": total_transactions,
            # "total_users": total_users,
            # "total_stations": total_stations,
            # "total_poses": total_poses,
            # Default to 0 if None
            "total_tips": tips_and_amounts['total_tips'] or 0,
            # Default to 0 if None
            "total_amount": tips_and_amounts['total_amount'] or 0,
            # Default to 0 if None
            "total_trx": tips_and_amounts['total_trx'] or 0,
            # Default to 0 if None
            "total": (tips_and_amounts['total_tips']+tips_and_amounts['total_amount']) if tips_and_amounts['total_amount'] else 0,
        }
        return JsonResponse(data=totals_list, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


@is_merchant_login
def DashboardStationsAllApi(request):
    merchant_obj = Token.objects.get(
        token=request.session.get('merchant_token')).user
    if request.method == "GET":
        stations = UserGroup.objects.get(
            users=merchant_obj).stations.select_related('fusion').all()
        stations_list = [
            {
                "name": station.fusion.station_name,
                "lat": station.lat,
                "lng": station.long,
            }
            for station in stations
        ]
        return JsonResponse(data=stations_list, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


@is_merchant_login
def DashboardStationsStatusApi(request):
    merchant_obj = Token.objects.get(
        token=request.session.get('merchant_token')).user
    if request.method == "GET":
        stations = UserGroup.objects.get(
            users=merchant_obj).stations.select_related('fusion').all()

        offline_threshold = timezone.now() - timedelta(minutes=15)

        counts = stations.aggregate(
            online=Count(Case(
                When(last_connection__gte=offline_threshold, then=1),
                output_field=IntegerField(),
            )),
            offline=Count(Case(
                When(last_connection__lt=offline_threshold, then=1),
                output_field=IntegerField(),
            )),
        )

        online_stations_count = counts['online']
        offline_stations_count = counts['offline']

        print(f"Online stations: {online_stations_count}")
        print(f"Offline stations: {offline_stations_count}")

        data = {
            'series': [
                counts['online'],
                counts['offline'],
            ],
            'labels': [
                'online',
                'offline'
            ],
        }
        return JsonResponse(data=data, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


# @is_merchant_login
# def DashboardPOSesStatusApi(request):
#     merchant_obj = Token.objects.get(
#         token=request.session.get('merchant_token')).user
#     if request.method == "GET":
#         stations = UserGroup.objects.get(users=merchant_obj).stations.all()
#         poses = Pos.objects.select_related('station__fusion').filter(
#             station__in=stations
#         ).distinct()

#         offline_threshold = datetime.now() - timedelta(minutes=15)

#         counts = poses.aggregate(
#             online=Count(Case(
#                 When(last_connection__gte=offline_threshold, then=1),
#                 output_field=IntegerField(),
#             )),
#             offline=Count(Case(
#                 When(last_connection__lt=offline_threshold, then=1),
#                 output_field=IntegerField(),
#             )),
#         )

#         online_poses_count = counts['online']
#         offline_poses_count = counts['offline']

#         print(f"Online poses: {online_poses_count}")
#         print(f"Offline poses: {offline_poses_count}")

#         data = {
#             'series': [
#                 counts['online'],
#                 counts['offline'],
#             ],
#             'labels': [
#                 'online',
#                 'offline'
#             ],
#         }
#         return JsonResponse(data=data, safe=False)
#     return JsonResponse(data={'status': 'No Get'}, safe=False)

@is_merchant_login
def DashboardTopSalesStationsApi(request):
    merchant_obj = Token.objects.get(
        token=request.session.get('merchant_token')).user

    if request.method == "GET":
        # Fetch stations for the merchant
        stations = UserGroup.objects.get(users=merchant_obj).stations.all()

        shifts = Shift.objects.filter(
            Q(station__in=stations) &
            (Q(start_date__date=timezone.now().date()) |
            Q(end_date__isnull=True) |
            Q(end_date__date=timezone.now().date()))
        )
        # Fetch stations with their sales totals, order by total sales descending
        stations_sales = Transaction.objects.filter(
            shift__in=shifts
        ).values('station__fusion__station_name').annotate(
            # Replace 'amount' with the actual sales field
            total_sales=Sum('amount')
        ).order_by('-total_sales')

        # Format data for pie chart: series and labels
        sales_data = {
            'series': [station['total_sales'] for station in stations_sales],
            'labels': [station['station__fusion__station_name'] for station in stations_sales],
        }

        return JsonResponse(data=sales_data, safe=False)

    return JsonResponse(data={'status': 'No Get'}, safe=False)


@is_merchant_login
def DashboardStationsDetailsApi(request):
    merchant_obj = Token.objects.get(
        token=request.session.get('merchant_token')).user
    if request.method == "GET":
        stations = UserGroup.objects.get(
            users=merchant_obj).stations.select_related('fusion').all()
        offline_threshold = timezone.now() - timedelta(minutes=15)
        stations_list = [
            {
                "id": station.id,
                "name": station.fusion.station_name,
                "code": station.fusion.station_code,
                "last_connection": timezone.localtime(station.last_connection).strftime("%Y-%m-%d %H:%M:%S"),
                "status": 'ONLINE' if station.last_connection >= offline_threshold else 'CLOSED',
            }
            for station in stations
        ]
        return JsonResponse(data=stations_list, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


@is_merchant_login
def DashboardStationsTopThreeApi(request):
    merchant_obj = Token.objects.get(
        token=request.session.get('merchant_token')).user
    if request.method == "GET":
        stations = UserGroup.objects.get(users=merchant_obj).stations.all()
        # Get today's and yesterday's date range
        now = timezone.now()
        start_of_today = timezone.make_aware(datetime(now.year, now.month, now.day))
        start_of_yesterday = start_of_today - timedelta(days=1)
        end_of_yesterday = start_of_today - timedelta(seconds=1)

        # Fetch sales data for today
        today_sales = (
            Transaction.objects
            .filter(station__in=stations)
            .filter(date__gte=start_of_today)
            .values('station__fusion__station_name')  # Group by station name
            .annotate(total_sales_today=Sum('amount'))  # Sum sales for today
        )

        # Fetch sales data for yesterday
        yesterday_sales = (
            Transaction.objects
            .filter(station__in=stations)
            .filter(date__range=(start_of_yesterday, end_of_yesterday))
            .values('station__fusion__station_name')  # Group by station name
            # Sum sales for yesterday
            .annotate(total_sales_yesterday=Sum('amount'))
        )

        # Prepare a dictionary for quick lookup of yesterday's sales
        yesterday_sales_dict = {
            sale['station__fusion__station_name']: sale['total_sales_yesterday'] for sale in yesterday_sales
        }

        # Calculate the percentage change and prepare the result
        results = []
        for sale in today_sales:
            station_name = sale['station__fusion__station_name']
            sales_today = sale['total_sales_today']
            sales_yesterday = yesterday_sales_dict.get(station_name, 0)

            # Calculate percentage change
            if sales_yesterday > 0:
                percent_change = (
                    (sales_today - sales_yesterday) / sales_yesterday) * 100
            else:
                percent_change = 100.0  # If no sales yesterday, assume 100% growth

            # Only include stations with non-negative percentage change
            if percent_change >= 0:
                results.append({
                    'station_name': station_name,
                    'sales': sales_today,
                    # Round to 2 decimal places
                    'percentage': round(percent_change, 2),
                })

        # Sort by sales descending and get the top 3
        top_three_stations = sorted(
            results, key=lambda x: x['sales'], reverse=True)[:3]

        return JsonResponse(data=top_three_stations, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


@is_merchant_login
def ShiftsView(request):
    merchant_obj = Token.objects.get(
        token=request.session.get('merchant_token')).user
    context = {
        'user': merchant_obj,
    }
    return render(request, 'merchantpanal/MerchantShifts.html', context)


@is_merchant_login
def ShiftsViewApi(request):
    merchant_obj = Token.objects.get(
        token=request.session.get('merchant_token')).user
    if request.method == "GET":
        page = int(request.GET.get('page', 1))  # Default to page 1
        size = int(request.GET.get('size', 10))  # Default to 10 items per page
        stations_ids = UserGroup.objects.filter(
            users=merchant_obj).values_list('stations', flat=True)
        shifts = Shift.objects.filter(station_id__in=stations_ids)

        paginator = Paginator(shifts, size)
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
                'shift_num': shift.shift_num,
                'start_date': timezone.localtime(shift.start_date).strftime("%Y-%m-%d %H:%M:%S"),
                'end_date': timezone.localtime(shift.end_date).strftime("%Y-%m-%d %H:%M:%S") if shift.end_date else '****-**-** **:**:**',
                'total_amount': shift.total_amount,
                'total_tips': shift.total_tips,
                'total': shift.total,
                'total_transactions': shift.total_transactions,
                'supervisor': f"{shift.supervisor.first_name} {shift.supervisor.last_name}",
                'status': shift.status,
                'station': shift.station.fusion.station_name,
                'timestamp': timezone.localtime(shift.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
            }
            for shift in current_page.object_list
        ]

        return JsonResponse({
            'data': data,
            'last_page': paginator.num_pages
        }, safe=False)
    return JsonResponse({'status': 'No Get'}, safe=False)


@is_merchant_login
def AttendantsView(request):
    merchant_obj = Token.objects.get(
        token=request.session.get('merchant_token')).user
    context = {
        'user': merchant_obj,
    }
    return render(request, 'merchantpanal/MerchantAttendants.html', context)


def AttendantsViewApi(request):
    if request.method == "GET":
        page = int(request.GET.get('page', 1))  # Default to page 1
        size = int(request.GET.get('size', 10))  # Default to 10 items per page

        attendants = Attendant.objects.all()
        paginator = Paginator(attendants, size)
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
                'id': attendant.id,
                'first_name': attendant.first_name,
                'last_name': attendant.last_name,
                'pin': attendant.pin,
                'role': attendant.role.type if attendant.role else 'No Role',
                'timestamp': timezone.localtime(attendant.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
            }
            for attendant in current_page.object_list
        ]

        return JsonResponse({
            'data': data,
            'last_page': paginator.num_pages
        }, safe=False)
    return JsonResponse({'status': 'No Get'}, safe=False)


def AttendantsRolesApi(request):
    if request.method == "GET":
        try:
            supervisor = UserType.objects.get(id=4)
            attendant = UserType.objects.get(id=5)
            role_list = [
                {
                    "id": supervisor.id if supervisor else '',
                    "type": supervisor.type if supervisor else '',
                },
                {
                    "id": attendant.id if attendant else '',
                    "type": attendant.type if attendant else '',
                },
            ]
            return JsonResponse(data=role_list, safe=False)
        except UserType.DoesNotExist:
            return JsonResponse(data={'status': 'user type does not exists'}, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


@is_merchant_login
def AttendantsAddApi(request):
    merchant_obj = Token.objects.get(
        token=request.session.get('merchant_token')).user
    merchant_station = UserGroup.objects.get(
        users=merchant_obj).stations.first()
    if request.method == "POST":
        first_name = request.POST.get('first_name', None)
        last_name = request.POST.get('last_name', None)
        role = request.POST.get('role', None)
        pin = request.POST.get('pin', None)
        check_attendant = Attendant.objects.filter(
            first_name=first_name, last_name=last_name, role_id=role, station=merchant_station)
        if check_attendant.exists():
            return JsonResponse(data={'status': 'exists'}, safe=False)
        Attendant.objects.create(
            first_name=first_name,
            last_name=last_name,
            role_id=role,
            pin=pin,
            station=merchant_station
        )
        return JsonResponse(data={'status': 'added'}, safe=False)
    return JsonResponse(data={'status': 'No Post'}, safe=False)


@is_merchant_login
def AttendantsAllApi(request):
    merchant_obj = Token.objects.get(
        token=request.session.get('merchant_token')).user
    merchant_station = UserGroup.objects.get(
        users=merchant_obj).stations.first()
    if request.method == "GET":
        attendants = Attendant.objects.select_related(
            'role', 'station').filter(station=merchant_station)
        attendants_list = [
            {
                "id": attendant.id,
                "first_name": attendant.first_name,
                "last_name": attendant.last_name,
                "role": attendant.role.type,
                "station": attendant.station.fusion.station_name,
            }
            for attendant in attendants
        ]
        return JsonResponse(data=attendants_list, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


def AttendantsSingleApi(request):
    if request.method == "GET":
        attendant_id = request.GET.get('attendant_id', None)
        attendant = Attendant.objects.get(id=attendant_id)
        attendant_details = {
            "id": attendant.id,
            "first_name": attendant.first_name,
            "last_name": attendant.last_name,
            "role": attendant.role.id,
            "num_1": attendant.pin[0],
            "num_2": attendant.pin[1],
            "num_3": attendant.pin[2],
            "num_4": attendant.pin[3],
        }
        return JsonResponse(data=attendant_details, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


def AttendantsEditApi(request):
    if request.method == "POST":
        attendant_id = request.POST.get('attendant_id', None)
        e_first_name = request.POST.get('e_first_name', None)
        e_last_name = request.POST.get('e_last_name', None)
        e_role = request.POST.get('e_role', None)
        e_pin = request.POST.get('e_pin', None)

        check_attendant = Attendant.objects.exclude(id=attendant_id).filter(
            first_name=e_first_name, last_name=e_last_name, role_id=e_role, pin=e_pin)
        if check_attendant.exists():
            return JsonResponse(data={'status': 'exists'}, safe=False)
        try:
            attendant_obj = Attendant.objects.get(id=attendant_id)
            attendant_obj.first_name = e_first_name
            attendant_obj.last_name = e_last_name
            attendant_obj.role_id = e_role
            attendant_obj.pin = e_pin
            attendant_obj.save()
            return JsonResponse(data={'status': 'updated'}, safe=False)
        except Exception as es:
            return JsonResponse(data={'status': 'user_error'}, safe=False)
    return JsonResponse(data={'status': 'No Post'}, safe=False)


def AttendantsDeleteApi(request):
    if request.method == "POST":
        attendants_ids = request.POST.getlist('attendants_ids', None)
        for aid in attendants_ids:
            Attendant.objects.filter(id=aid).delete()
        return JsonResponse(data={'status': 'deleted'}, safe=False)
    return JsonResponse(data={'status': 'No_Post'}, safe=False)


@csrf_exempt
def POSShiftApi(request):
    if request.method == "POST":
        data = json.loads(request.body)
        print(data)
        try:
            if len(data) > 0:
                print('shift_num====> ', data.get('shift_num'))
                print('start_date====> ', data.get('start_date'))
                print('end_date====> ', data.get('end_date'))
                print('total_amount====> ', data.get('total_amount'))
                print('total_tips====> ', data.get('total_tips'))
                print('total====> ', data.get('total'))
                print('total_transactions====> ',
                      data.get('total_transactions'))
                print('supervisor====> ', data.get('supervisor'))
                print('status====> ', data.get('status'))
                print('station====> ', data.get('station'))
                # print('android_id====> ', data.get('android_id'))
                # start_date_obj = datetime.strptime(
                #     data.get('start_date'), "%Y-%m-%d %H:%M:%S.%f")
                start_date_obj = datetime.strptime(
                    data.get('start_date'), "%Y-%m-%d %H:%M:%S")
                if data.get('end_date') != '':
                    end_date_obj = datetime.strptime(
                        data.get('end_date'), "%Y-%m-%d %H:%M:%S")
                else:
                    end_date_obj = None
                print(start_date_obj)
                print(end_date_obj)
                station_obj = Station.objects.select_related(
                    'fusion').get(fusion__station_code=data.get('station'))
                # pos_obj = Pos.objects.get(android_id=data.get(
                #     'android_id'), station=station_obj)
                supervisor_obj = Attendant.objects.get(
                    id=data.get('supervisor'))
                check_opened_shift = Shift.objects.filter(status='opened', station=station_obj)
                if check_opened_shift.exists():
                    return JsonResponse(data={'status': 'added successfully', 'shift_num': check_opened_shift.first().shift_num}, safe=False)
                if (data.get('status') == 'opened'):
                    check_shift = Shift.objects.filter(shift_num=data.get('shift_num'), station=station_obj)
                    if not check_shift.exists():
                        shift_obj = Shift.objects.create(
                            # shift_num=data.get('shift_num'),
                            start_date=start_date_obj,
                            end_date=end_date_obj,
                            total_amount=float(data.get('total_amount')),
                            total_tips=float(data.get('total_tips')),
                            total=float(data.get('total')),
                            total_transactions=data.get('total_transactions'),
                            supervisor=supervisor_obj,
                            status=data.get('status'),
                            station=station_obj,
                        )
                        shift_obj.shift_num = str(shift_obj.id + 1)
                        shift_obj.save()
                    return JsonResponse(data={'status': 'added successfully', 'shift_num': shift_obj.shift_num}, safe=False)
                else:
                    Shift.objects.filter(shift_num=data.get(
                        'shift_num')).update(status=data.get('status'))
                    return JsonResponse(data={'status': 'updated successfully'}, safe=False)
            else:
                return JsonResponse(data={'status': 'no data'}, safe=False)
        except Exception as ex:
            print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': str(ex)}, safe=False)
    return JsonResponse(data={'status': 'No Post request'}, safe=False)


@csrf_exempt
def POSShiftCloseRequestApi(request):
    if request.method == "POST":
        data = json.loads(request.body)
        print(data)
        try:
            if len(data) > 0:
                print('close shift_num====> ', data.get('shift_num'))
                print('close android_id====> ', data.get('android_id'))
                
                pos_obj = Pos.objects.get(android_id=data.get('android_id'))
                shift_obj = Shift.objects.select_related('station').get(shift_num=data.get('shift_num'))
                poses_count = Pos.objects.filter(station=pos_obj.station).count()
                check_close = ShiftCloseRequest.objects.filter(shift=shift_obj)
                if check_close.exists():
                    close_req_obj = check_close.first()
                    if pos_obj not in close_req_obj.pos.all():
                        close_req_obj.pos.add(pos_obj)
                        close_req_obj.requests+=1
                        close_req_obj.save()
                        print(f'pos added {pos_obj}')
                        if poses_count == close_req_obj.requests:
                            shift_obj.status = 'closed'
                            shift_obj.end_date = timezone.now()
                            shift_obj.save()
                            print(f'pos equals {shift_obj}')
                else:
                    close_req_obj = ShiftCloseRequest.objects.create(
                        shift=shift_obj,
                        requests=1
                    )
                    close_req_obj.pos.add(pos_obj)
                    if poses_count == close_req_obj.requests:
                            shift_obj.status = 'closed'
                            shift_obj.end_date = timezone.now()
                            shift_obj.save()
                            print(f'pos equals {shift_obj}')
                return JsonResponse(data={'status': 'updated successfully'}, safe=False)
            else:
                return JsonResponse(data={'status': 'no data'}, safe=False)
        except Exception as ex:
            print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': str(ex)}, safe=False)
    return JsonResponse(data={'status': 'No Post request'}, safe=False)


def POSShiftCheckStatusApi(request):
    if request.method == "GET":
        shift_num = request.GET.get('shift_num', None)
        print(shift_num)
        try:
            print('check shift_num====> ', shift_num)
            shift_obj = Shift.objects.select_related('station').get(shift_num=shift_num)
            close_shift_obj = ShiftCloseRequest.objects.get(shift=shift_obj)
            poses_count = Pos.objects.filter(station=shift_obj.station).count()
            data = {}
            if poses_count == close_shift_obj.requests:
                data['status'] = True
                data['poses'] = 0
            if poses_count > close_shift_obj.requests:
                data['status'] = False
                data['poses'] = poses_count - close_shift_obj.requests
            return JsonResponse(data=data, safe=False)
        except Shift.DoesNotExist:
            return JsonResponse(data={'status': 'shift_error'}, safe=False)
        except ShiftCloseRequest.DoesNotExist:
            return JsonResponse(data={'status': 'close_error'}, safe=False)
        except Exception as ex:
            print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': str(ex)}, safe=False)
    return JsonResponse(data={'status': 'No GET request'}, safe=False)


@csrf_exempt
def POSShiftsApi(request):
    if request.method == "POST":
        data = json.loads(request.body)
        print(data)
        try:
            if len(data) > 0:
                shifts_list_add = []
                shifts_list_update = []
                for item in data:
                    print('shift_num====> ', item.get('shift_num'))
                    print('start_date====> ', item.get('start_date'))
                    print('end_date====> ', item.get('end_date'))
                    print('total_amount====> ', item.get('total_amount'))
                    print('total_tips====> ', item.get('total_tips'))
                    print('total====> ', item.get('total'))
                    print('total_transactions====> ',
                          item.get('total_transactions'))
                    print('supervisor====> ', item.get('supervisor'))
                    print('status====> ', item.get('status'))
                    print('station====> ', item.get('station'))
                    start_date_obj = datetime.strptime(
                        item.get('start_date'), "%Y-%m-%d %H:%M:%S")
                    if item.get('end_date') != '':
                        end_date_obj = datetime.strptime(
                            item.get('end_date'), "%Y-%m-%d %H:%M:%S")
                    else:
                        end_date_obj = None
                    print(start_date_obj)
                    print(end_date_obj)
                    station_obj = Station.objects.select_related(
                        'fusion').get(fusion__station_code=item.get('station'))
                    supervisor_obj = Attendant.objects.get(
                        id=item.get('supervisor'))

                    if (item.get('status') == 'opened'):
                        shift_check = Shift.objects.filter(
                            shift_num=item.get('shift_num'))
                        if shift_check.exists():
                            if item.get('total_transactions') != 0:
                                shifts_list_update.append({'shift_num': item.get('shift_num'),
                                    #    'end_date': end_date_obj,
                                    #    'status': item.get('status'),
                                    'total_amount': float(item.get('total_amount')),
                                    'total_tips': float(item.get('total_tips')),
                                    'total': float(item.get('total')),
                                    'total_transactions': item.get('total_transactions')})
                        else:
                            shifts_list_add.append(
                                Shift(
                                    shift_num=item.get('shift_num'),
                                    start_date=start_date_obj,
                                    end_date=end_date_obj,
                                    total_amount=float(
                                        item.get('total_amount')),
                                    total_tips=float(item.get('total_tips')),
                                    total=float(item.get('total')),
                                    total_transactions=item.get(
                                        'total_transactions'),
                                    supervisor=supervisor_obj,
                                    status=item.get('status'),
                                    station=station_obj,
                                )
                            )
                    else:
                        shift_check = Shift.objects.filter(
                            shift_num=item.get('shift_num'))
                        if shift_check.exists():
                            shifts_list_update.append({'shift_num': item.get('shift_num'),
                                                    #    'end_date': end_date_obj,
                                                    #    'status': item.get('status'),
                                                       'total_amount': float(item.get('total_amount')),
                                                       'total_tips': float(item.get('total_tips')),
                                                       'total': float(item.get('total')),
                                                       'total_transactions': item.get('total_transactions')})
                        # else:
                        #     shifts_list_add.append(
                        #         Shift(
                        #             shift_num=item.get('shift_num'),
                        #             start_date=start_date_obj,
                        #             end_date=end_date_obj,
                        #             total_amount=float(
                        #                 item.get('total_amount')),
                        #             total_tips=float(item.get('total_tips')),
                        #             total=float(item.get('total')),
                        #             total_transactions=item.get(
                        #                 'total_transactions'),
                        #             supervisor=supervisor_obj,
                        #             status=item.get('status'),
                        #             station=station_obj,
                        #         )
                        #     )
                print(shifts_list_add)
                print(shifts_list_update)
                if len(shifts_list_update) > 0:
                    for shift in shifts_list_update:
                        Shift.objects.filter(shift_num=shift['shift_num']).update(
                            # end_date=shift['end_date'], status=shift['status'],
                            total_amount=shift['total_amount'],
                            total_tips=shift['total_tips'],
                            total=shift['total'],
                            total_transactions=shift['total_transactions'])

                if len(shifts_list_add) > 0:
                    Shift.objects.bulk_create(shifts_list_add)

                return JsonResponse(data={'status': 'added successfully'}, safe=False)
            else:
                return JsonResponse(data={'status': 'no data'}, safe=False)
        except Exception as ex:
            print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': str(ex)}, safe=False)
    return JsonResponse(data={'status': 'No Post request'}, safe=False)


@csrf_exempt
@transaction.atomic
def POSTransactionApi(request):
    if request.method == "POST":
        data = json.loads(request.body)
        print(data)
        try:
            # print('seq_no = ', data.get('seq_no'))
            # print('fusion_sale = ', data.get('fusion_sale'))
            # print('volume = ', data.get('volume'))
            # print('unit_price = ', data.get('unit_price'))
            # print('amount = ', data.get('amount'))
            # print('unit_measure = ', data.get('unit_measure'))
            # print('tips = ', data.get('tips'))
            # print('date = ', data.get('date'))
            # print('payment_type = ', data.get('payment_type'))
            # print('is_taxed = ', data.get('is_taxed'))
            # print('pos = ', data.get('pos'))
            # print('product = ', data.get('product'))
            # print('nozzle = ', data.get('nozzle'))
            # print('pump = ', data.get('pump'))
            # print('shift_num = ', data.get('shift'))
            # print('station = ', data.get('station'))
            station_obj = Station.objects.select_related(
                'fusion').get(fusion__station_code=data.get('station'))
            pump_obj = Pump.objects.get(
                number=data.get('pump'), station=station_obj)
            nozzle_obj = Nozzle.objects.select_related('product').get(
                number=data.get('nozzle'), pump=pump_obj, station=station_obj)
            product_obj = nozzle_obj.product.name
            pos_obj = Pos.objects.get(android_id=data.get(
                'pos'), pumps=pump_obj, station=station_obj)
            shift_obj = Shift.objects.get(shift_num=data.get('shift'))
            
            check_trx = Transaction.objects.filter(seq_no=int(data.get('seq_no')))
            if check_trx.exists():
                return JsonResponse(data={'status': 'error', 'message': f"The transaction with seq_no = {data.get('seq_no')} already added successfully"}, safe=False)
            
            trx_obj = Transaction.objects.create(
                seq_no=data.get('seq_no'),
                fusion_sale=data.get('fusion_sale') if data.get(
                    'fusion_sale') else 0,
                volume=data.get('volume'),
                unit_price=data.get('unit_price'),
                amount=data.get('amount'),
                unit_measure=data.get('unit_measure') if data.get(
                    'unit_measure') else 'liters',
                tips=data.get('tips') if data.get('tips') else 0,
                date=data.get('date'),
                payment_type=data.get('payment_type'),
                is_taxed=True if data.get('is_taxed') == 'True' else False,
                pos=pos_obj,
                product=nozzle_obj.product,
                nozzle=nozzle_obj,
                pump=pump_obj,
                shift=shift_obj,
                station=station_obj,
            )
            shift_obj.total_amount += float(trx_obj.amount)
            shift_obj.total_tips += float(trx_obj.tips)
            shift_obj.total += (float(trx_obj.amount) + float(trx_obj.tips))
            shift_obj.total_transactions = int(
                shift_obj.total_transactions) + 1
            shift_obj.save()
            # print('station_obj = ', station_obj)
            # print('pump_obj = ', pump_obj)
            # print('nozzle_obj = ', nozzle_obj)
            # print('product_obj = ', product_obj)
            # print('pos_obj = ', pos_obj)
            return JsonResponse(data={'status': 'added successfully'}, safe=False)
        except Exception as ex:
            print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': str(ex)}, safe=False)
    return JsonResponse(data={'status': 'No Post request'}, safe=False)


@csrf_exempt
def POSTransactionsApi(request):
    if request.method == "POST":
        data = json.loads(request.body)
        print(data)
        try:
            if len(data) > 0:
                trx_list = []
                for item in data:
                    print('seq_no = ', item.get('seq_no'))
                    print('fusion_sale = ', item.get('fusion_sale'))
                    print('volume = ', item.get('volume'))
                    print('unit_price = ', item.get('unit_price'))
                    print('amount = ', item.get('amount'))
                    print('unit_measure = ', item.get('unit_measure'))
                    print('tips = ', item.get('tips'))
                    print('date = ', item.get('date'))
                    print('payment_type = ', item.get('payment_type'))
                    print('is_taxed = ', item.get('is_taxed'))
                    print('pos = ', item.get('pos'))
                    print('product = ', item.get('product'))
                    print('nozzle = ', item.get('nozzle'))
                    print('pump = ', item.get('pump'))
                    print('shift_num = ', item.get('shift'))
                    print('station = ', item.get('station'))
                    station_obj = Station.objects.select_related(
                        'fusion').get(fusion__station_code=item.get('station'))
                    pump_obj = Pump.objects.get(
                        number=item.get('pump'), station=station_obj)
                    nozzle_obj = Nozzle.objects.select_related('product').get(
                        number=item.get('nozzle'), pump=pump_obj, station=station_obj)
                    pos_obj = Pos.objects.get(android_id=item.get(
                        'pos'), pumps=pump_obj, station=station_obj)
                    shift_obj = Shift.objects.get(shift_num=item.get('shift'))
                    trx_check = Transaction.objects.filter(
                        seq_no=item.get('seq_no'))
                    if not trx_check.exists():
                        trx_list.append(
                            Transaction(
                                seq_no=item.get('seq_no'),
                                fusion_sale=item.get('fusion_sale') if item.get(
                                    'fusion_sale') else 0,
                                volume=item.get('volume'),
                                unit_price=item.get('unit_price'),
                                amount=item.get('amount'),
                                unit_measure=item.get('unit_measure') if item.get(
                                    'unit_measure') else 'liters',
                                tips=item.get('tips') if item.get(
                                    'tips') else 0,
                                date=item.get('date'),
                                payment_type=item.get('payment_type'),
                                is_taxed=True if item.get(
                                    'is_taxed') == 'True' else False,
                                pos=pos_obj,
                                product=nozzle_obj.product,
                                nozzle=nozzle_obj,
                                pump=pump_obj,
                                shift=shift_obj,
                                station=station_obj,
                            )
                        )
                Transaction.objects.bulk_create(trx_list)
                return JsonResponse(data={'status': 'added successfully'}, safe=False)
            else:
                return JsonResponse(data={'status': 'no data'}, safe=False)
        except Exception as ex:
            print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': str(ex)}, safe=False)
    return JsonResponse(data={'status': 'No Post request'}, safe=False)


@csrf_exempt
def POSTransactionsUpdateIsTaxedApi(request):
    if request.method == "POST":
        data = json.loads(request.body)
        print(data)
        try:
            if len(data) > 0:
                for item in list(data['seq_nums']):
                    print('seq_no = ', item)
                    trx_check = Transaction.objects.filter(seq_no=item)
                    if trx_check.exists():
                        trx_check.update(is_taxed=True)
                return JsonResponse(data={'status': 'updated successfully'}, safe=False)
            else:
                return JsonResponse(data={'status': 'no data'}, safe=False)
        except Exception as ex:
            print('exception', ex)
            return JsonResponse(data={'status': 'error', 'message': str(ex)}, safe=False)
    return JsonResponse(data={'status': 'No Post request'}, safe=False)


@is_merchant_login
def SalesAllView(request):
    merchant_obj = Token.objects.get(
        token=request.session.get('merchant_token')).user
    # products = Product.objects.all()
    context = {
        'user': merchant_obj,
        # 'products': products,
    }
    return render(request, 'merchantpanal/MerchantSalesAll.html', context)


@is_merchant_login
def SalesAllViewApi(request):
    merchant_obj = Token.objects.get(
        token=request.session.get('merchant_token')).user
    if request.method == "GET":
        page = int(request.GET.get('page', 1))  # Default to page 1
        size = int(request.GET.get('size', 10))  # Default to 10 items per page
        stations_ids = UserGroup.objects.filter(
            users=merchant_obj).values_list('stations', flat=True)
        transactions = Transaction.objects.select_related(
            'station', 'pump', 'nozzle', 'product').filter(station_id__in=stations_ids)
        paginator = Paginator(transactions, size)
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
                'id': trx.id,
                'seq_no': trx.seq_no,
                'fusion_sale': trx.fusion_sale,
                'volume': trx.volume,
                'unit_price': trx.unit_price,
                'amount': trx.amount,
                'unit_measure': trx.unit_measure,
                'tips': trx.tips,
                'date': timezone.localtime(trx.date).strftime("%Y-%m-%d %H:%M:%S"),
                'payment_type': trx.payment_type,
                'is_taxed': trx.is_taxed,
                'pos': trx.pos.android_id,
                'product': trx.product.name,
                'nozzle': f'Nozzle {trx.nozzle.number}',
                'pump': f'Pump {trx.pump.number}',
                'station': f'{trx.station.fusion.station_code}-{trx.station.fusion.station_name}',
                'timestamp': timezone.localtime(trx.timestamp).strftime("%Y-%m-%d %H:%M:%S"),
            }
            for trx in current_page.object_list
        ]

        return JsonResponse({
            'data': data,
            'last_page': paginator.num_pages
        }, safe=False)
    return JsonResponse({'status': 'No Get'}, safe=False)


@is_merchant_login
def SalesDailyView(request):
    merchant_obj = Token.objects.get(
        token=request.session.get('merchant_token')).user
    context = {
        'user': merchant_obj,
    }
    return render(request, 'merchantpanal/MerchantSalesDaily.html', context)


@is_merchant_login
def SalesDailyViewApi(request):
    merchant_obj = Token.objects.get(
        token=request.session.get('merchant_token')).user
    if request.method == "GET":
        page = int(request.GET.get('page', 1))  # Default to page 1
        size = int(request.GET.get('size', 10))  # Default to 10 items per page
        stations_ids = UserGroup.objects.filter(
            users=merchant_obj).values_list('stations', flat=True)
        transactions_summary = (
            Transaction.objects
            .filter(station_id__in=stations_ids)
            # Truncate datetime to date
            .annotate(transaction_date=TruncDate('date'))
            # Group by truncated date and product
            .values('transaction_date', 'product__name', 'product__price', 'station__fusion__station_code')
            .annotate(
                transaction_count=Count('id'),  # Count transactions
                total_volume=Sum('volume'),  # Sum of volume
                total_amount=Sum('amount'),  # Sum of amount
                total_tips=Sum('tips')  # Sum of amount
            )
            # Order by date and product
            .order_by('transaction_date', 'product__name')
        )

        paginator = Paginator(transactions_summary, size)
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
                'station': summary['station__fusion__station_code'],
                'date': summary['transaction_date'].strftime("%Y-%m-%d"),
                'product': summary['product__name'],
                'price': summary['product__price'],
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


@is_merchant_login
def SalesMonthlyView(request):
    merchant_obj = Token.objects.get(
        token=request.session.get('merchant_token')).user
    # products = Product.objects.all()
    context = {
        'user': merchant_obj,
        # 'products': products,
    }
    return render(request, 'merchantpanal/MerchantSalesMonthly.html', context)


@is_merchant_login
def SalesMonthlyViewApi(request):
    merchant_obj = Token.objects.get(
        token=request.session.get('merchant_token')).user
    if request.method == "GET":
        page = int(request.GET.get('page', 1))  # Default to page 1
        size = int(request.GET.get('size', 10))  # Default to 10 items per page
        stations_ids = UserGroup.objects.filter(
            users=merchant_obj).values_list('stations', flat=True)
        transactions_summary = (
            Transaction.objects
            .filter(station_id__in=stations_ids)
            # Truncate datetime to date
            .annotate(transaction_date=TruncMonth('date'))
            # Group by truncated date and product
            .values('transaction_date', 'product__name', 'product__price', 'station__fusion__station_code')
            .annotate(
                transaction_count=Count('id'),  # Count transactions
                total_volume=Sum('volume'),  # Sum of volume
                total_amount=Sum('amount'),  # Sum of amount
                total_tips=Sum('tips')  # Sum of amount
            )
            # Order by date and product
            .order_by('transaction_date', 'product__name')
        )

        paginator = Paginator(transactions_summary, size)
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
                'station': summary['station__fusion__station_code'],
                'date': summary['transaction_date'].strftime("%Y-%m"),
                'product': summary['product__name'],
                'price': summary['product__price'],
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
