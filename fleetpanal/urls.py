from django.urls import path
from .views import *

urlpatterns = [
    path('', InitView, name='InitView'),
    path('dashboard/', DashboardView, name='DashboardView'),
    
    path('balance/api/', BalanceApi, name='BalanceApi'),

    path('limit/', LimitView, name='LimitView'),
    path('limit/view/api/', LimitViewApi, name='LimitViewApi'),
    path('limit/add/api/', LimitAddApi, name='LimitAddApi'),
    path('limit/all/api/', LimitAllApi, name='LimitAllApi'),
    path('limit/single/api/', LimitSingleApi, name='LimitSingleApi'),
    path('limit/edit/api/', LimitEditApi, name='LimitEditApi'),
    path('limit/delete/api/', LimitDeleteApi, name='LimitDeleteApi'),

    path('holiday/', HolidayView, name='HolidayView'),
    path('holiday/view/api/', HolidayViewApi, name='HolidayViewApi'),
    path('holiday/add/api/', HolidayAddApi, name='HolidayAddApi'),
    path('holiday/all/api/', HolidayAllApi, name='HolidayAllApi'),
    path('holiday/single/api/', HolidaySingleApi, name='HolidaySingleApi'),
    path('holiday/edit/api/', HolidayEditApi, name='HolidayEditApi'),
    path('holiday/delete/api/', HolidayDeleteApi, name='HolidayDeleteApi'),

    path('car/', CarView, name='CarView'),
    path('car/view/api/', CarViewApi, name='CarViewApi'),
    path('car/add/api/', CarAddApi, name='CarAddApi'),
    path('car/add/file/api/', CarAddFileApi, name='CarAddFileApi'),
    path('car/all/api/', CarAllApi, name='CarAllApi'),
    path('car/single/api/', CarSingleApi, name='CarSingleApi'),
    path('car/edit/api/', CarEditApi, name='CarEditApi'),
    path('car/delete/api/', CarDeleteApi, name='CarDeleteApi'),


    path('driver/', DriverView, name='DriverView'),
    path('driver/view/api/', DriverViewApi, name='DriverViewApi'),
    path('driver/add/api/', DriverAddApi, name='DriverAddApi'),
    path('driver/all/api/', DriverAllApi, name='DriverAllApi'),
    path('driver/single/api/', DriverSingleApi, name='DriverSingleApi'),
    path('driver/edit/api/', DriverEditApi, name='DriverEditApi'),
    path('driver/delete/api/', DriverDeleteApi, name='DriverDeleteApi'),



    path('fleet/', FleetView, name='FleetView'),
    path('fleet/view/api/', FleetViewApi, name='FleetViewApi'),
    path('fleet/view/offcanvas/api/', FleetViewOffCanvasApi, name='FleetViewOffCanvasApi'),

    path('fleet/car/get/all/api/', FleetCarGetAllApi, name='FleetCarGetAllApi'),
    path('fleet/limit/get/all/api/', FleetLimitGetAllApi, name='FleetLimitGetAllApi'),
    path('fleet/limit/get/single/api/', FleetLimitGetSingleApi, name='FleetLimitGetSingleApi'),
    path('fleet/limit/delete/api/', FleetLimitDeleteApi, name='FleetLimitDeleteApi'),
    path('fleet/limit/add/api/', FleetLimitAddApi, name='FleetLimitAddApi'),
    
    path('fleet/holiday/get/all/api/', FleetHolidayGetAllApi, name='FleetHolidayGetAllApi'),
    path('fleet/holiday/get/single/api/', FleetHolidayGetSingleApi, name='FleetHolidayGetSingleApi'),
    path('fleet/holiday/delete/api/', FleetHolidayDeleteApi, name='FleetHolidayDeleteApi'),
    path('fleet/holiday/add/api/', FleetHolidayAddApi, name='FleetHolidayAddApi'),

    path('fleet/product/get/all/api/', FleetProductGetAllApi, name='FleetProductGetAllApi'),
    path('fleet/product/get/single/api/', FleetProductGetSingleApi, name='FleetProductGetSingleApi'),
    path('fleet/product/delete/api/', FleetProductDeleteApi, name='FleetProductDeleteApi'),
    path('fleet/product/add/api/', FleetProductAddApi, name='FleetProductAddApi'),

    path('fleet/station/get/all/api/', FleetStationGetAllApi, name='FleetStationGetAllApi'),
    path('fleet/station/get/single/api/', FleetStationGetSingleApi, name='FleetStationGetSingleApi'),
    path('fleet/station/delete/api/', FleetStationDeleteApi, name='FleetStationDeleteApi'),
    path('fleet/station/add/api/', FleetStationAddApi, name='FleetStationAddApi'),

    path('fleet/driver/get/all/api/', FleetDriverGetAllApi, name='FleetDriverGetAllApi'),
    path('fleet/driver/get/single/api/', FleetDriverGetSingleApi, name='FleetDriverGetSingleApi'),
    path('fleet/driver/delete/api/', FleetDriverDeleteApi, name='FleetDriverDeleteApi'),
    path('fleet/driver/add/api/', FleetDriverAddApi, name='FleetDriverAddApi'),
    
    
    path('transaction/all/', TransactionAllView, name='TransactionAllView'),
    path('transaction/all/view/api/', TransactionAllViewApi, name='TransactionAllViewApi'),
    
    path('transaction/daily/', TransactionDailyView, name='TransactionDailyView'),
    path('transaction/daily/view/api/', TransactionDailyViewApi, name='TransactionDailyViewApi'),
    
    path('transaction/monthly/', TransactionMonthlyView, name='TransactionMonthlyView'),
    path('transaction/monthly/view/api/', TransactionMonthlyViewApi, name='TransactionMonthlyViewApi'),
    
    
    
    # mobile apis for driver app
    path('mobile/driver/login/api/', DriverLoginApi, name='DriverLoginApi'),
    path('mobile/driver/change/password/first/login/api/', DriverChangePasswordFirstLoginApi, name='DriverChangePasswordFirstLoginApi'),
    path('mobile/driver/forget/password/api/', DriverForgetPasswordApi, name='DriverForgetPasswordApi'),
    path('mobile/driver/update/profile/api/', DriverUpdateProfileApi, name='DriverUpdateProfileApi'),
    path('mobile/driver/car/info/api/', DriverCarInfoApi, name='DriverCarInfoApi'),
    path('mobile/driver/car/info/by/id/api/', DriverCarInfoByIdApi, name='DriverCarInfoByIdApi'),
    path('mobile/driver/car/limit/api/', DriverCarLimitApi, name='DriverCarLimitApi'),
    path('mobile/driver/car/holiday/api/', DriverCarHoildayApi, name='DriverCarHoildayApi'),
    path('mobile/driver/car/product/api/', DriverCarProductApi, name='DriverCarProductApi'),
    path('mobile/driver/car/station/api/', DriverCarStationApi, name='DriverCarStationApi'),
    path('mobile/driver/car/get/transactions/by/limit/api/', DriverCarGetTransactionsByLimitApi, name='DriverCarGetTransactionsByLimitApi'),
    path('mobile/driver/car/get/all/transactions/api/', DriverCarGetAllTransactionsApi, name='DriverCarGetAllTransactionsApi'),
    path('mobile/driver/car/get/fleet/support/api/', DriverCarFleetSupportApi, name='DriverCarFleetSupportApi'),
    
    # mobile apis for pos app
    path('pos/car/details/api/', POSCarDetailsApi, name='POSCarDetailsApi'),
    path('pos/add/fleet/transaction/details/api/', POSAddFleetTransactionDetailsApi, name='POSAddFleetTransactionDetailsApi'),
    path('pos/finish/fleet/transaction/details/api/', POSFinishFleetTransactionDetailsApi, name='POSFinishFleetTransactionDetailsApi'),
]


