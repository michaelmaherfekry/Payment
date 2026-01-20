from datetime import datetime, timedelta
import json
from django.http import HttpResponseRedirect, JsonResponse
from django.shortcuts import render
from adminpanal.models import *
from .decorators import is_manager_login
from account.models import *
from merchantpanal.models import *
from .models import *
from django.core.paginator import Paginator
from django.db.models.functions import TruncDate, TruncMonth
from django.db.models import Count, Case, When, IntegerField, Sum, F, Q
from django.views.decorators.csrf import csrf_exempt
from django.utils import timezone
# Create your views here.


@is_manager_login
def InitView(request):
    return HttpResponseRedirect('/managerpanal/dashboard/')


@is_manager_login
def DashboardView(request):
    manager_obj = Token.objects.get(
        token=request.session.get('manager_token')).user
    context = {
        'user': manager_obj,
    }
    return render(request, 'managerpanal/ManagerDashboard.html', context)


# @is_manager_login
# def DashboardShiftCurrentApi(request):
#     manager_obj = Token.objects.get(
#         token=request.session.get('manager_token')).user
#     if request.method == "GET":
#         stations = UserGroup.objects.get(users=manager_obj).stations.all()
#         # print(stations.first())
#         # print(datetime.now().date())
#         shifts = Shift.objects.filter(station=stations.first(), start_date__date=datetime.now().date(), status='opened')
#         # print(shifts)
#         shift_details = {
#             'shift': {},
#             'transactions': {}
#         }
#         if shifts.exists():
#             shift = shifts.first()
#             shift_details['shift'] = {
#                 'id': shift.id,
#                 'shift_num':shift.shift_num,
#                 'start_date':shift.start_date.strftime("%d-%m-%Y"),
#                 'start_time':shift.start_date.strftime("%H:%M:%S"),
#                 'end_date':shift.end_date.strftime("%d-%m-%Y") if shift.end_date else '**-**-****',
#                 'end_time':shift.end_date.strftime("%H:%M:%S") if shift.end_date else '**:**:**',
#                 'total_tips':shift.total_tips,
#                 'total_amount':shift.total_amount,
#                 'total_transactions':shift.total_transactions,
#                 'supervisor_name':f'{shift.supervisor.first_name} {shift.supervisor.last_name}',
#                 'supervisor_type': f'@{shift.supervisor.role.type}',
#                 'status':shift.status,
#             }
#             # status = DashboardShiftCurrentPumpsMixinApi(request, shift.id)
#             # print(status)
#             shift_details['transactions'] = DashboardShiftCurrentPumpsMixinApi(request, shift.id)
#             print(shift_details)
#             return JsonResponse(data=shift_details, safe=False)
#     return JsonResponse(data={'status': 'No Get'}, safe=False)


@is_manager_login
def DashboardShiftCurrentApi(request):
    manager_obj = Token.objects.get(
        token=request.session.get('manager_token')).user
    if request.method == "GET":
        stations = UserGroup.objects.get(users=manager_obj).stations.all()
        # print(stations.first())
        # print(datetime.now().date())
        shift = Shift.objects.filter(
            Q(station=stations.first()) &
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
                'shift_num':shift.shift_num,
                'start_date':timezone.localtime(shift.start_date).strftime("%d-%m-%Y"),
                'start_time':timezone.localtime(shift.start_date).strftime("%H:%M:%S"),
                'end_date':timezone.localtime(shift.end_date).strftime("%d-%m-%Y") if shift.end_date else '**-**-****',
                'end_time':timezone.localtime(shift.end_date).strftime("%H:%M:%S") if shift.end_date else '**:**:**',
                'total_tips':shift.total_tips,
                'total_amount':shift.total_amount,
                'total_transactions':shift.total_transactions,
                'supervisor_name':f'{shift.supervisor.first_name} {shift.supervisor.last_name}',
                'supervisor_type': f'@{shift.supervisor.role.type}',
                'status':shift.status,
            }
            # status = DashboardShiftCurrentPumpsMixinApi(request, shift.id)
            # print(status)
            shift_details['transactions'] = DashboardShiftCurrentPumpsMixinApi(request, shift.id)
            print(shift_details)
            return JsonResponse(data=shift_details, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)

@is_manager_login
def DashboardShiftByNumberApi(request):
    manager_obj = Token.objects.get(
        token=request.session.get('manager_token')).user
    if request.method == "GET":
        shift_num = request.GET.get('shift_num', None)
        route = request.GET.get('route', None)
        stations = UserGroup.objects.get(users=manager_obj).stations.all()
        # print(stations.first())
        # print(datetime.now().date())
        if route == 'prev':
            # shift = Shift.objects.exclude(shift_num=shift_num).filter(station=stations.first(), start_date__date=datetime.now().date()).order_by('shift_num').first()
            # Get the previous shift by finding the largest shift_num less than the current one
            shift = Shift.objects.filter(
                Q(station=stations.first()) &
                Q(shift_num__lt=shift_num) &  # Less than the current shift_num
                (Q(start_date__date=timezone.now().date()) |
                Q(end_date__isnull=True) |
                Q(end_date__date=timezone.now().date()))
                # start_date__date=datetime.now().date(),
            ).order_by('-shift_num').first()  # Order by shift_num descending to get the closest smaller one

        if route == 'next':
            # shift = Shift.objects.exclude(shift_num=shift_num).filter(station=stations.first(), start_date__date=datetime.now().date()).order_by('-shift_num').first()
            # Get the next shift by finding the smallest shift_num greater than the current one
            shift = Shift.objects.filter(
                Q(station=stations.first()) &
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
                'shift_num':shift.shift_num,
                'start_date':timezone.localtime(shift.start_date).strftime("%d-%m-%Y"),
                'start_time':timezone.localtime(shift.start_date).strftime("%H:%M:%S"),
                'end_date':timezone.localtime(shift.end_date).strftime("%d-%m-%Y") if shift.end_date else '**-**-****',
                'end_time':timezone.localtime(shift.end_date).strftime("%H:%M:%S") if shift.end_date else '**:**:**',
                'total_tips':shift.total_tips,
                'total_amount':shift.total_amount,
                'total_transactions':shift.total_transactions,
                'supervisor_name':f'{shift.supervisor.first_name} {shift.supervisor.last_name}',
                'supervisor_type': f'@{shift.supervisor.role.type}',
                'status':shift.status,
            }
            # status = DashboardShiftCurrentPumpsMixinApi(request, shift.id)
            # print(status)
            shift_details['transactions'] = DashboardShiftCurrentPumpsMixinApi(request, shift.id)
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
    pumps = transactions.values('pump__number').annotate(tips=Sum('tips'), amount=Sum('amount'))
    # print(pumps)
    for pump in pumps:
        products = transactions.select_related('pump').filter(pump__number=pump['pump__number']).values('product__name').annotate(volume=Sum('volume'), amount=Sum('amount'))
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


@is_manager_login
def DashboardProductAllApi(request):
    manager_obj = Token.objects.get(
        token=request.session.get('manager_token')).user
    if request.method == "GET":
        stations = UserGroup.objects.get(users=manager_obj).stations.all()
        # Fetch the products linked to the stations in the group
        products = Product.objects.filter(
            NozzleProduct__station__in=stations  # `nozzleproduct` is the related_name from Product to Nozzle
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


@is_manager_login
def DashboardTotalsApi(request):
    manager_obj = Token.objects.get(
        token=request.session.get('manager_token')).user
    if request.method == "GET":
        merchant_group = UserGroup.objects.get(users=manager_obj)
        
        total_transactions = Transaction.objects.filter(
            station__in=merchant_group.stations.all()
        ).distinct().count()
        total_users = merchant_group.users.count()
        total_stations = merchant_group.stations.count()
        total_poses = Pos.objects.filter(
            station__in=merchant_group.stations.all()
        ).distinct().count()
        totals_list = {
            "total_transactions": total_transactions,
            "total_users": total_users,
            "total_stations": total_stations,
            "total_poses": total_poses,
        }
        return JsonResponse(data=totals_list, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)


@is_manager_login
def DashboardStationsAllApi(request):
    manager_obj = Token.objects.get(
        token=request.session.get('manager_token')).user
    if request.method == "GET":
        stations = UserGroup.objects.get(users=manager_obj).stations.select_related('fusion').all()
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


@is_manager_login
def DashboardStationsStatusApi(request):
    manager_obj = Token.objects.get(
        token=request.session.get('manager_token')).user
    if request.method == "GET":
        stations = UserGroup.objects.get(users=manager_obj).stations.select_related('fusion').all()
        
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

@is_manager_login
def DashboardPOSesStatusApi(request):
    manager_obj = Token.objects.get(
        token=request.session.get('manager_token')).user
    if request.method == "GET":
        stations = UserGroup.objects.get(users=manager_obj).stations.all()
        poses = Pos.objects.select_related('station__fusion').filter(
            station__in=stations
        ).distinct()
        
        offline_threshold = timezone.now() - timedelta(minutes=15)
        
        counts = poses.aggregate(
            online=Count(Case(
                When(last_connection__gte=offline_threshold, then=1),
                output_field=IntegerField(),
            )),
            offline=Count(Case(
                When(last_connection__lt=offline_threshold, then=1),
                output_field=IntegerField(),
            )),
        )

        online_poses_count = counts['online']
        offline_poses_count = counts['offline']

        print(f"Online poses: {online_poses_count}")
        print(f"Offline poses: {offline_poses_count}")
        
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


@is_manager_login
def DashboardStationsTopThreeApi(request):
    manager_obj = Token.objects.get(
        token=request.session.get('manager_token')).user
    if request.method == "GET":
        stations = UserGroup.objects.get(users=manager_obj).stations.all()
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
            .annotate(total_sales_yesterday=Sum('amount'))  # Sum sales for yesterday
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
                percent_change = ((sales_today - sales_yesterday) / sales_yesterday) * 100
            else:
                percent_change = 100.0  # If no sales yesterday, assume 100% growth

            # Only include stations with non-negative percentage change
            if percent_change >= 0:
                results.append({
                    'station_name': station_name,
                    'sales': sales_today,
                    'percentage': round(percent_change, 2),  # Round to 2 decimal places
                })

        # Sort by sales descending and get the top 3
        top_three_stations = sorted(results, key=lambda x: x['sales'], reverse=True)[:3]

        return JsonResponse(data=top_three_stations, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)




@is_manager_login
def AttendantsView(request):
    manager_obj = Token.objects.get(
        token=request.session.get('manager_token')).user
    context = {
        'user': manager_obj,
    }
    return render(request, 'managerpanal/ManagerAttendants.html', context)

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
                    "id":supervisor.id if supervisor else '',
                    "type": supervisor.type if supervisor else '',
                },
                {
                    "id":attendant.id if attendant else '',
                    "type": attendant.type if attendant else '',
                },
            ]
            return JsonResponse(data=role_list, safe=False)
        except UserType.DoesNotExist:
            return JsonResponse(data= {'status': 'user type does not exists'}, safe=False)
    return JsonResponse(data={'status': 'No Get'}, safe=False)

@is_manager_login
def AttendantsAddApi(request):
    manager_obj = Token.objects.get(
        token=request.session.get('manager_token')).user
    merchant_station = UserGroup.objects.get(users=manager_obj).stations.first()
    if request.method == "POST":
        first_name = request.POST.get('first_name', None)
        last_name = request.POST.get('last_name', None)
        role = request.POST.get('role', None)
        pin = request.POST.get('pin', None)
        check_attendant = Attendant.objects.filter(first_name=first_name, last_name=last_name, pin=pin, role_id=role, station=merchant_station)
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

@is_manager_login
def AttendantsAllApi(request):
    manager_obj = Token.objects.get(
        token=request.session.get('manager_token')).user
    merchant_station = UserGroup.objects.get(users=manager_obj).stations.first()
    if request.method == "GET":
        attendants = Attendant.objects.select_related('role', 'station').filter(station=merchant_station)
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
        
        check_attendant = Attendant.objects.exclude(id=attendant_id).filter(first_name=e_first_name, last_name=e_last_name, role_id=e_role, pin=e_pin)
        if check_attendant.exists():
            return JsonResponse(data={'status': 'exists'}, safe=False)
        try:
            attendant_obj = Attendant.objects.get(id=attendant_id)
            attendant_obj.first_name=e_first_name
            attendant_obj.last_name=e_last_name
            attendant_obj.role_id=e_role
            attendant_obj.pin=e_pin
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



@is_manager_login
def ShiftsView(request):
    manager_obj = Token.objects.get(
        token=request.session.get('manager_token')).user
    context = {
        'user': manager_obj,
    }
    return render(request, 'managerpanal/ManagerShifts.html', context)


@is_manager_login
def ShiftsViewApi(request):
    manager_obj = Token.objects.get(
        token=request.session.get('manager_token')).user
    if request.method == "GET":
        page = int(request.GET.get('page', 1))  # Default to page 1
        size = int(request.GET.get('size', 10))  # Default to 10 items per page
        stations_ids = UserGroup.objects.filter(
            users=manager_obj).values_list('stations', flat=True)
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




# @csrf_exempt
# def POSTransactionApi(request):
#     if request.method == "POST":
#         data = json.loads(request.body)
#         print(data)
#         try:
#             print('seq_no = ', data.get('seq_no'))
#             print('fusion_sale = ', data.get('fusion_sale'))
#             print('volume = ', data.get('volume'))
#             print('unit_price = ', data.get('unit_price'))
#             print('amount = ', data.get('amount'))
#             print('unit_measure = ', data.get('unit_measure'))
#             print('tips = ', data.get('tips'))
#             print('date = ', data.get('date'))
#             print('payment_type = ', data.get('payment_type'))
#             print('is_taxed = ', data.get('is_taxed'))
#             print('pos = ', data.get('pos'))
#             print('product = ', data.get('product'))
#             print('nozzle = ', data.get('nozzle'))
#             print('pump = ', data.get('pump'))
#             print('station = ', data.get('station'))
#             station_obj = Station.objects.select_related(
#                 'fusion').get(fusion__station_code=data.get('station'))
#             pump_obj = Pump.objects.get(
#                 number=data.get('pump'), station=station_obj)
#             nozzle_obj = Nozzle.objects.select_related('product').get(
#                 number=data.get('nozzle'), pump=pump_obj, station=station_obj)
#             product_obj = nozzle_obj.product.name
#             pos_obj = Pos.objects.get(android_id=data.get(
#                 'pos'), pumps=pump_obj, station=station_obj)

#             Transaction.objects.create(
#                 seq_no=data.get('seq_no'),
#                 fusion_sale=data.get('fusion_sale') if data.get('fusion_sale') else 0,
#                 volume=data.get('volume'),
#                 unit_price=data.get('unit_price'),
#                 amount=data.get('amount'),
#                 unit_measure=data.get('unit_measure') if data.get('unit_measure') else 'liters',
#                 tips=data.get('tips'),
#                 date=data.get('date'),
#                 payment_type=data.get('payment_type'),
#                 is_taxed=True if data.get('is_taxed') == 'True' else False,
#                 pos=pos_obj,
#                 product=nozzle_obj.product,
#                 nozzle=nozzle_obj,
#                 pump=pump_obj,
#                 station=station_obj,
#             )

#             print('station_obj = ', station_obj)
#             print('pump_obj = ', pump_obj)
#             print('nozzle_obj = ', nozzle_obj)
#             print('product_obj = ', product_obj)
#             print('pos_obj = ', pos_obj)
#             return JsonResponse(data={'status': 'added successfully'}, safe=False)
#         except Exception as ex:
#             print('exception', ex)
#             return JsonResponse(data={'status': 'error', 'message': str(ex)}, safe=False)
#     return JsonResponse(data={'status': 'No Post request'}, safe=False)


# @csrf_exempt
# def POSTransactionsApi(request):
#     if request.method == "POST":
#         data = json.loads(request.body)
#         print(data)
#         try:
#             if len(data) > 0:
#                 trx_list = []
#                 for item in data:
#                     print('seq_no = ', item.get('seq_no'))
#                     print('fusion_sale = ', item.get('fusion_sale'))
#                     print('volume = ', item.get('volume'))
#                     print('unit_price = ', item.get('unit_price'))
#                     print('amount = ', item.get('amount'))
#                     print('unit_measure = ', item.get('unit_measure'))
#                     print('tips = ', item.get('tips'))
#                     print('date = ', item.get('date'))
#                     print('payment_type = ', item.get('payment_type'))
#                     print('is_taxed = ', item.get('is_taxed'))
#                     print('pos = ', item.get('pos'))
#                     print('product = ', item.get('product'))
#                     print('nozzle = ', item.get('nozzle'))
#                     print('pump = ', item.get('pump'))
#                     print('station = ', item.get('station'))
#                     station_obj = Station.objects.select_related(
#                         'fusion').get(fusion__station_code=item.get('station'))
#                     pump_obj = Pump.objects.get(
#                         number=item.get('pump'), station=station_obj)
#                     nozzle_obj = Nozzle.objects.select_related('product').get(
#                         number=item.get('nozzle'), pump=pump_obj, station=station_obj)
#                     pos_obj = Pos.objects.get(android_id=item.get(
#                         'pos'), pumps=pump_obj, station=station_obj)
#                     trx_list.append(
#                         Transaction(
#                             seq_no=item.get('seq_no'),
#                             fusion_sale=item.get('fusion_sale') if item.get('fusion_sale') else 0,
#                             volume=item.get('volume'),
#                             unit_price=item.get('unit_price'),
#                             amount=item.get('amount'),
#                             unit_measure=item.get('unit_measure') if item.get('unit_measure') else 'liters',
#                             tips=item.get('tips'),
#                             date=item.get('date'),
#                             payment_type=item.get('payment_type'),
#                             is_taxed=True if item.get('is_taxed') == 'True' else False,
#                             pos=pos_obj,
#                             product=nozzle_obj.product,
#                             nozzle=nozzle_obj,
#                             pump=pump_obj,
#                             station=station_obj,
#                         )
#                     )
#                 Transaction.objects.bulk_create(trx_list)
#                 return JsonResponse(data={'status': 'added successfully'}, safe=False)
#             else:
#                 return JsonResponse(data={'status': 'no data'}, safe=False)
#         except Exception as ex:
#             print('exception', ex)
#             return JsonResponse(data={'status': 'error', 'message': str(ex)}, safe=False)
#     return JsonResponse(data={'status': 'No Post request'}, safe=False)


@is_manager_login
def SalesAllView(request):
    manager_obj = Token.objects.get(
        token=request.session.get('manager_token')).user
    # products = Product.objects.all()
    context = {
        'user': manager_obj,
        # 'products': products,
    }
    return render(request, 'managerpanal/ManagerSalesAll.html', context)

@is_manager_login
def SalesAllViewApi(request):
    manager_obj = Token.objects.get(
        token=request.session.get('manager_token')).user
    if request.method == "GET":
        page = int(request.GET.get('page', 1))  # Default to page 1
        size = int(request.GET.get('size', 10))  # Default to 10 items per page
        stations_ids = UserGroup.objects.filter(users=manager_obj).values_list('stations', flat=True)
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


@is_manager_login
def SalesDailyView(request):
    manager_obj = Token.objects.get(
        token=request.session.get('manager_token')).user
    context = {
        'user': manager_obj,
    }
    return render(request, 'managerpanal/ManagerSalesDaily.html', context)

@is_manager_login
def SalesDailyViewApi(request):
    manager_obj = Token.objects.get(
        token=request.session.get('manager_token')).user
    if request.method == "GET":
        page = int(request.GET.get('page', 1))  # Default to page 1
        size = int(request.GET.get('size', 10))  # Default to 10 items per page
        stations_ids = UserGroup.objects.filter(users=manager_obj).values_list('stations', flat=True)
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


@is_manager_login
def SalesMonthlyView(request):
    manager_obj = Token.objects.get(
        token=request.session.get('manager_token')).user
    # products = Product.objects.all()
    context = {
        'user': manager_obj,
        # 'products': products,
    }
    return render(request, 'managerpanal/ManagerSalesMonthly.html', context)

@is_manager_login
def SalesMonthlyViewApi(request):
    manager_obj = Token.objects.get(
        token=request.session.get('manager_token')).user
    if request.method == "GET":
        page = int(request.GET.get('page', 1))  # Default to page 1
        size = int(request.GET.get('size', 10))  # Default to 10 items per page
        stations_ids = UserGroup.objects.filter(users=manager_obj).values_list('stations', flat=True)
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
