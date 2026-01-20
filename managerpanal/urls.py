from django.urls import path
from .views import *

urlpatterns = [
    path('', InitView, name='InitView'),
    path('dashboard/', DashboardView, name='DashboardView'),
    path('dashboard/shift/current/api/', DashboardShiftCurrentApi, name='DashboardShiftCurrentApi'),
    path('dashboard/shift/by/number/api/', DashboardShiftByNumberApi, name='DashboardShiftByNumberApi'),
    # path('dashboard/product/all/api/', DashboardProductAllApi, name='DashboardProductAllApi'),
    # path('dashboard/totals/api/', DashboardTotalsApi, name='DashboardTotalsApi'),
    # path('dashboard/stations/all/api/', DashboardStationsAllApi, name='DashboardStationsAllApi'),
    # path('dashboard/stations/status/api/', DashboardStationsStatusApi, name='DashboardStationsStatusApi'),
    # path('dashboard/poses/status/api/', DashboardPOSesStatusApi, name='DashboardPOSesStatusApi'),
    # path('dashboard/stations/top/three/api/', DashboardStationsTopThreeApi, name='DashboardStationsTopThreeApi'),
    
    path('attendants/', AttendantsView, name='AttendantsView'),
    path('attendants/view/api/', AttendantsViewApi, name='AttendantsViewApi'),
    path('attendants/roles/api/', AttendantsRolesApi, name='AttendantsRolesApi'),
    path('attendants/add/api/', AttendantsAddApi, name='AttendantsAddApi'),
    path('attendants/all/api/', AttendantsAllApi, name='AttendantsAllApi'),
    path('attendants/single/api/', AttendantsSingleApi, name='AttendantsSingleApi'),
    path('attendants/edit/api/', AttendantsEditApi, name='AttendantsEditApi'),
    path('attendants/delete/api/', AttendantsDeleteApi, name='AttendantsDeleteApi'),
    
    path('shifts/', ShiftsView, name='ShiftsView'),
    path('shifts/view/api/', ShiftsViewApi, name='ShiftsViewApi'),
    
    # path('pos/transaction/api/', POSTransactionApi, name='POSTransactionApi'),
    # path('pos/transactions/api/', POSTransactionsApi, name='POSTransactionsApi'),
    
    path('sales/all/', SalesAllView, name='SalesAllView'),
    path('sales/all/view/api/', SalesAllViewApi, name='SalesAllViewApi'),
    
    path('sales/daily/', SalesDailyView, name='SalesDailyView'),
    path('sales/daily/view/api/', SalesDailyViewApi, name='SalesDailyViewApi'),
    
    path('sales/monthly/', SalesMonthlyView, name='SalesMonthlyView'),
    path('sales/monthly/view/api/', SalesMonthlyViewApi, name='SalesMonthlyViewApi'),
]