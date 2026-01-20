//define column header menu as column visibility toggle
var headerMenu = function () {
    var menu = [];
    var columns = this.getColumns();

    for (let column of columns) {

        //create checkbox element using font awesome icons
        let icon = document.createElement("i");
        icon.classList.add("fas");
        icon.classList.add(column.isVisible() ? "fa-check-square" : "fa-square");

        //build label
        let label = document.createElement("span");
        let title = document.createElement("span");

        title.textContent = " " + column.getDefinition().title;

        label.appendChild(icon);
        label.appendChild(title);

        //create menu item
        menu.push({
            label: label,
            action: function (e) {
                //prevent menu closing
                e.stopPropagation();

                //toggle current column visibility
                column.toggle();

                //change menu item icon
                if (column.isVisible()) {
                    icon.classList.remove("fa-square");
                    icon.classList.add("fa-check-square");
                } else {
                    icon.classList.remove("fa-check-square");
                    icon.classList.add("fa-square");
                }
            }
        });
    }

    return menu;
};

//Define variables for input elements
var fieldSEl = document.getElementById("sort_field");
var dirEl = document.getElementById("sort_direction");

// Define variables for input elements
var fieldEl = document.getElementById("filter_field");
var typeEl = document.getElementById("filter_type");
var valueEl = document.getElementById("filter_value");
var filtersContainer = document.getElementById("filters_container");

// Array to store applied filters
var filters = [];

// Apply all filters to the table
function applyFilters() {
    table.clearFilter(); // Clear existing filters
    filters.forEach(filter => {
        table.setFilter(filter.field, filter.type, filter.value);
    });
}

// Add a new filter and display it
function addFilter() {
    var filterVal = fieldEl.value;
    var typeVal = typeEl.value;
    var valueVal = valueEl.value;

    if (filterVal && typeVal && valueVal) {
        // Add new filter to the filters array
        filters.push({ field: filterVal, type: typeVal, value: valueVal });

        // Display the applied filter
        var filterDiv = document.createElement("div");
        filterDiv.className = "alert alert-success-dark d-flex justify-content-between align-items-center mb-2";
        filterDiv.innerHTML = `
            <span><strong>${filterVal}</strong> ${typeVal} <strong>${valueVal}</strong></span>
            <button class="btn btn-sm btn-danger remove-filter">Remove</button>
        `;
        filtersContainer.appendChild(filterDiv);

        // Attach remove filter functionality
        filterDiv.querySelector(".remove-filter").addEventListener("click", function () {
            // Remove the filter from the array
            filters = filters.filter(f => !(f.field === filterVal && f.type === typeVal && f.value === valueVal));
            // Remove the filter from the DOM
            filterDiv.remove();
            // Reapply remaining filters
            applyFilters();
        });

        // Apply filters to the table
        applyFilters();

        // Clear input fields
        fieldEl.value = "";
        typeEl.value = "";
        valueEl.value = "";
    } else {
        $.notify({
            icon: 'fas fa-filter',
            title: 'Filteration Error!',
            message: 'Please fill all filter fields before adding a filter.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
    }
}

// Clear all filters
document.getElementById("filter_clear").addEventListener("click", function () {
    filters = [];
    filtersContainer.innerHTML = "";
    table.clearFilter();
});

// Add event listener for "Add Filter" button
document.getElementById("filter_add").addEventListener("click", addFilter);

function drawDrivers(drivers, is_loading) {
    drivers_list = ``;
    if (is_loading) {
        drivers_list = `
            <div class="carousel-item active" data-bs-interval="5000">
                <div class="row justify-content-center align-items-center">
                    <div class="col-8">
                        <div class="card card-green-dark bg-secondary-gradient">
                            <div class="card-body bubble-shadow">
                                <div class="row mb-4">
                                    <div class="col-4 avatar avatar-offline avatar-xl p-0 ms-3">
                                        <span class="avatar-img rounded-circle placeholder"></span>
                                    </div>
                                    <div class="col-8">
                                        <span class="text-small text-uppercase fw-bold placeholder col-6 rounded"></span>
                                        <span class="fw-bold mb-1 placeholder col-12 rounded"></h3>
                                    </div>
                                </div>
                                <div class="row pt-2 pb-2">
                                    <div class="col-8 pe-0">
                                        <span class="fw-bold mb-1 placeholder col-12 rounded"></span>
                                        <span class="placeholder col-2 rounded me-2"></span>
                                        <span class="placeholder col-8 rounded"></span>
                                    </div>
                                    <div class="col-4 ps-0 text-end">
                                        <span class="placeholder col-8 rounded"></span>
                                        <span class="placeholder col-6 rounded"></span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="carousel-item" data-bs-interval="5000">
                <div class="row justify-content-center align-items-center">
                    <div class="col-8">
                        <div class="card card-green-dark bg-secondary-gradient">
                            <div class="card-body bubble-shadow">
                                <div class="row mb-4">
                                    <div class="col-4 avatar avatar-offline avatar-xl p-0 ms-3">
                                        <span class="avatar-img rounded-circle placeholder"></span>
                                    </div>
                                    <div class="col-8">
                                        <span class="text-small text-uppercase fw-bold placeholder col-6 rounded"></span>
                                        <span class="fw-bold mb-1 placeholder col-12 rounded"></h3>
                                    </div>
                                </div>
                                <div class="row pt-2 pb-2">
                                    <div class="col-8 pe-0">
                                        <span class="fw-bold mb-1 placeholder col-12 rounded"></span>
                                        <span class="placeholder col-2 rounded me-2"></span>
                                        <span class="placeholder col-8 rounded"></span>
                                    </div>
                                    <div class="col-4 ps-0 text-end">
                                        <span class="placeholder col-8 rounded"></span>
                                        <span class="placeholder col-6 rounded"></span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    } else {
        if (drivers.length == 0) {
            drivers_list = `
                <h4 class="text-center">No Drivers Found</h4>
            `;
        }
        else {
            drivers.forEach((driver, index) => {
                // console.log(index);
                drivers_list += `
                    <div class="carousel-item ${index == 0 ? 'active' : ''}" data-bs-interval="5000">
                        <div class="row justify-content-center align-items-center">
                            <div class="col-8">
                                <div class="card card-green-dark bg-secondary-gradient">
                                    <div class="card-body bubble-shadow">
                                        <div class="row mb-4">
                                            <div class="col-4 avatar ${driver.is_activated ? 'avatar-online' : 'avatar-offline'} avatar-xl p-0 ms-3">
                                                <img class="avatar-img rounded-circle" src="${driver.imageUrl}" alt="${driver.imageAlt}">
                                            </div>
                                            <div class="col-8">
                                                <div class="text-small text-uppercase fw-bold op-8">
                                                    National ID
                                                </div>
                                                <h3 class="fw-bold mb-1">${driver.national_id}</h3>
                                            </div>
                                        </div>
                                        <div class="row pt-2 pb-2">
                                            <div class="col-8 pe-0">
                                                <h3 class="fw-bold mb-1">${driver.full_name}</h3>
                                                <div class="text-small text-uppercase fw-bold op-8">
                                                    <i class="fa-solid fa-mobile-screen me-2"></i> ${driver.phone_number}
                                                </div>
                                            </div>
                                            <div class="col-4 ps-0 text-end">
                                                <h3 class="fw-bold mb-1">${driver.age}</h3>
                                                <div class="text-small text-uppercase fw-bold op-8">
                                                    Age
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            });
        }
    }
    $('#carouselExampleInterval .carousel-inner').html(drivers_list);
}
function drawCarInfo(car_info, is_loading) {
    if (is_loading) {
        car_info_temp = `
            <div class="col-8 d-flex justify-content-center align-items-center p-2">
                <div class="card w-100 mb-0">
                    <div class="card-body bg-green-dark text-white d-flex justify-content-center align-items-center flex-column"
                        style="border-radius: 8px;">
                        <div class="row w-100 justify-content-center align-items-center">
                            <div class="col-4 p-0 d-flex justify-content-center align-items-center">
                                <span class="placeholder col-10 rounded fs-1"></span>
                            </div>
                            <div class="col-8 p-0 d-flex justify-content-center align-items-center">
                                <span class="placeholder col-10 rounded fs-1"></span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="col-4 d-flex justify-content-center align-items-center p-2">
                <div class="card w-100 mb-0">
                    <div class="card-body p-0 d-flex justify-content-center align-items-center flex-column"
                        style="border-radius: 8px;">
                        <div class="row w-100 bg-green-dark" style="border-top-right-radius: 8px; border-top-left-radius: 8px;">
                            <div class="col-12" style="height: 25px;"></div>
                        </div>
                        <div class="row w-100 justify-content-center align-items-center">
                            <div class="col-5 p-0 d-flex justify-content-start align-items-center">
                                <span class="placeholder col-10 rounded fs-2"></span>
                            </div>
                            <div class="col-2 p-0" style="height: 50px;background-color: #176e38;width: 5px;"></div>
                            <div class="col-5 p-0 d-flex justify-content-end align-items-center">
                                <span class="placeholder col-10 rounded fs-2"></span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="col-12 d-flex justify-content-center align-items-center p-2">
                <div class="card w-100 mb-0">
                    <div class="card-body bg-green-dark text-white d-flex justify-content-center align-items-center flex-column"
                        style="border-radius: 8px;">
                        <div class="row w-100 justify-content-center align-items-center">
                            <div class="row w-100 justify-content-center align-items-center">
                                <div class="col-2 p-0 d-flex justify-content-center align-items-center">
                                    <span class="placeholder col-12 rounded fs-1"></span>
                                </div>
                                <div class="col-10 p-0 d-flex justify-content-center align-items-center">
                                    <span class="placeholder col-10 rounded fs-1"></span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    } else {
        if (car_info.length == 0) {
            car_info_temp = `
                <h4 class="text-center">No Car Information Found</h4>
            `;
        } else {
            car_info_temp = `
                <div class="col-8 d-flex justify-content-center align-items-center p-2">
                    <div class="card w-100 mb-0">
                        <div class="card-body bg-green-dark text-white d-flex justify-content-center align-items-center flex-column"
                            style="border-radius: 8px;">
                            <div class="row w-100 justify-content-center align-items-center">
                                <div class="col-4 p-0 d-flex justify-content-center align-items-center">
                                    <h1 class="m-0" style="font-weight: bold;font-size: 25px;">ID ${car_info.id}</h1>
                                </div>
                                <div class="col-8 p-0 d-flex justify-content-center align-items-center">
                                    <h1 class="m-0" style="font-weight: bold;font-size: 25px;">${car_info.car_type}</h1>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-4 d-flex justify-content-center align-items-center p-2">
                    <div class="card w-100 mb-0">
                        <div class="card-body p-0 d-flex justify-content-center align-items-center flex-column"
                            style="border-radius: 8px;">
                            <div class="row w-100 bg-green-dark" style="border-top-right-radius: 8px; border-top-left-radius: 8px;">
                                <div class="col-12" style="height: 25px;"></div>
                            </div>
                            <div class="row w-100 justify-content-center align-items-center">
                                <div class="col-5 p-0 d-flex justify-content-start align-items-center">
                                    <h1 class="m-0" style="font-weight: bold;font-size: 25px;">${car_info.plate_number.split(' ')[1]}</h1>
                                </div>
                                <div class="col-2 p-0" style="height: 50px;background-color: #176e38;width: 5px;"></div>
                                <div class="col-5 p-0 d-flex justify-content-end align-items-center">
                                    <h1 class="m-0" style="font-weight: bold;font-size: 20px;">${car_info.plate_number.split(' ')[0].split('').join(' ')}</h1>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-12 d-flex justify-content-center align-items-center p-2">
                    <div class="card w-100 mb-0">
                        <div class="card-body bg-green-dark text-white d-flex justify-content-center align-items-center flex-column"
                            style="border-radius: 8px;">
                            <div class="row w-100 justify-content-center align-items-center">
                                <div class="row w-100 justify-content-center align-items-center">
                                    <div class="col-2 p-0 d-flex justify-content-center align-items-center">
                                        <h1 class="m-0" style="font-weight: bold;font-size: 25px;"><i class="fas fa-qrcode me-2"></i></h1>
                                    </div>
                                    <div class="col-10 p-0 d-flex justify-content-center align-items-center">
                                        <h1 class="m-0" style="font-weight: bold;font-size: 25px;">${car_info.nfc_tag}</h1>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }
    }
    $('.car-info').html(car_info_temp);
}
function drawLimits(limits, is_loading) {
    limits_list = ``;
    if (is_loading) {
        limits_list = `
            <div class="col-4 d-flex justify-content-center align-items-center p-2">
                <div class="card w-100 mb-0">
                    <div class="card-body bg-green-dark" style="border-radius: 8px;color: white;">
                        <div class="row mb-2">
                            <div class="col-12 d-flex justify-content-start align-items-center">
                                <span class="placeholder col-8 rounded"></span>
                            </div>
                        </div>
                        <div class="row mb-2">
                            <div class="col-12 d-flex justify-content-center align-items-center">
                                <span class="placeholder col-10 rounded" style="font-size: 5.5rem;"></span>
                            </div>
                        </div>
                        <div class="row">
                            <div class="col-6 d-flex justify-content-start align-items-center">
                                <span class="placeholder col-4 rounded"></span>
                            </div>
                            <div class="col-6 d-flex justify-content-end align-items-center">
                                <span class="placeholder col-4 rounded"></span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="col-4 d-flex justify-content-center align-items-center p-2">
                <div class="card w-100 mb-0">
                    <div class="card-body bg-green-dark" style="border-radius: 8px;color: white;">
                        <div class="row mb-2">
                            <div class="col-12 d-flex justify-content-start align-items-center">
                                <span class="placeholder col-8 rounded"></span>
                            </div>
                        </div>
                        <div class="row mb-2">
                            <div class="col-12 d-flex justify-content-center align-items-center">
                                <span class="placeholder col-10 rounded" style="font-size: 5.5rem;"></span>
                            </div>
                        </div>
                        <div class="row">
                            <div class="col-6 d-flex justify-content-start align-items-center">
                                <span class="placeholder col-4 rounded"></span>
                            </div>
                            <div class="col-6 d-flex justify-content-end align-items-center">
                                <span class="placeholder col-4 rounded"></span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="col-4 d-flex justify-content-center align-items-center p-2">
                <div class="card w-100 mb-0">
                    <div class="card-body bg-green-dark" style="border-radius: 8px;color: white;">
                        <div class="row mb-2">
                            <div class="col-12 d-flex justify-content-start align-items-center">
                                <span class="placeholder col-8 rounded"></span>
                            </div>
                        </div>
                        <div class="row mb-2">
                            <div class="col-12 d-flex justify-content-center align-items-center">
                                <span class="placeholder col-10 rounded" style="font-size: 5.5rem;"></span>
                            </div>
                        </div>
                        <div class="row">
                            <div class="col-6 d-flex justify-content-start align-items-center">
                                <span class="placeholder col-4 rounded"></span>
                            </div>
                            <div class="col-6 d-flex justify-content-end align-items-center">
                                <span class="placeholder col-4 rounded"></span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    } else {
        if (limits.length == 0) {
            limits_list = `
                <h4 class="text-center">No Limits Found</h4>
            `;
        } else {
            limits.forEach((limit, index) => {
                // console.log(limit);
                limits_list += `
                    <div class="col-4 d-flex justify-content-center align-items-center p-2">
                        <div class="card w-100 mb-0">
                            <div class="card-body bg-green-dark" style="border-radius: 8px;color: white;">
                                <div class="row mb-2">
                                    <div class="col-12 d-flex justify-content-start align-items-center">
                                        <h5 class="m-0">${limit.limit.toUpperCase()}</h5>
                                    </div>
                                </div>
                                <div class="row mb-2">
                                    <div class="col-12 d-flex justify-content-center align-items-center">
                                        <h1 class="m-0" style="font-weight: bold;font-size: 24px;">${limit.value.toFixed(2)}</h1>
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="col-6 d-flex justify-content-start align-items-center">
                                        <h5 class="m-0">${limit.type == 'Transaction' ? 'TRX' : limit.type.toUpperCase()}</h5>
                                    </div>
                                    <div class="col-6 d-flex justify-content-end align-items-center">
                                        <h5 class="m-0 text-muted fw-bold text-warning">${limit.base.toFixed(2)}</h5>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            });
        }
    }
    $('.limits').html(limits_list);
}
function drawProducts(products, is_loading) {
    products_list = ``;
    if (is_loading) {
        products_list = `
            <div class="col-4 d-flex justify-content-center align-items-center p-2">
                <div class="card w-100 mb-0">
                    <div class="card-body bg-green-dark" style="border-radius: 8px;color: white;">
                        <div class="row mb-2">
                            <div class="col-12 d-flex justify-content-start align-items-center">
                                <span class="placeholder col-8 rounded"></span>
                            </div>
                        </div>
                        <div class="row mb-2">
                            <div class="col-12 d-flex justify-content-center align-items-center">
                                <span class="placeholder col-10 rounded" style="font-size: 5.5rem;"></span>
                            </div>
                        </div>
                        <div class="row">
                            <div class="col-12 d-flex justify-content-end align-items-center">
                                <span class="placeholder col-4 rounded"></span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="col-4 d-flex justify-content-center align-items-center p-2">
                <div class="card w-100 mb-0">
                    <div class="card-body bg-green-dark" style="border-radius: 8px;color: white;">
                        <div class="row mb-2">
                            <div class="col-12 d-flex justify-content-start align-items-center">
                                <span class="placeholder col-8 rounded"></span>
                            </div>
                        </div>
                        <div class="row mb-2">
                            <div class="col-12 d-flex justify-content-center align-items-center">
                                <span class="placeholder col-10 rounded" style="font-size: 5.5rem;"></span>
                            </div>
                        </div>
                        <div class="row">
                            <div class="col-12 d-flex justify-content-end align-items-center">
                                <span class="placeholder col-4 rounded"></span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="col-4 d-flex justify-content-center align-items-center p-2">
                <div class="card w-100 mb-0">
                    <div class="card-body bg-green-dark" style="border-radius: 8px;color: white;">
                        <div class="row mb-2">
                            <div class="col-12 d-flex justify-content-start align-items-center">
                                <span class="placeholder col-8 rounded"></span>
                            </div>
                        </div>
                        <div class="row mb-2">
                            <div class="col-12 d-flex justify-content-center align-items-center">
                                <span class="placeholder col-10 rounded" style="font-size: 5.5rem;"></span>
                            </div>
                        </div>
                        <div class="row">
                            <div class="col-12 d-flex justify-content-end align-items-center">
                                <span class="placeholder col-4 rounded"></span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    } else {
        if (products.length == 0) {
            products_list = `
                <h4 class="text-center">No Products Found</h4>
            `;
        } else {
            products.forEach((product, index) => {
                console.log(product);
                products_list += `
                    <div class="col-4 d-flex justify-content-center align-items-center p-2">
                        <div class="card w-100 mb-0">
                            <div class="card-body bg-green-dark" style="border-radius: 8px;color: white;">
                                <div class="row mb-2">
                                    <div class="col-12 d-flex justify-content-start align-items-center">
                                        <h5 class="m-0">${product.name.toUpperCase()}</h5>
                                    </div>
                                </div>
                                <div class="row mb-2">
                                    <div class="col-12 d-flex justify-content-center align-items-center">
                                        <h1 class="m-0" style="font-weight: bold;font-size: 40px;">${product.price}</h1>
                                    </div>
                                </div>
                                <div class="row mb-2">
                                    <div class="col-12 d-flex justify-content-end align-items-center">
                                        <h5 class="m-0">EGP</h5>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            });
        }
    }
    $('.products').html(products_list);
}
function drawStations(stations, is_loading) {
    if (is_loading) {
        document.getElementById('map').innerHTML = '';
        document.getElementById('map').classList.add('placeholder');
    } else {
        document.getElementById('map').classList.remove('placeholder');
        if (stations.length == 0) {
            document.getElementById('map').classList.add('d-flex', 'justify-content-center', 'align-items-center');
            document.getElementById('map').innerHTML = `
                <h4 class="text-center">No Stations Found</h4>
            `;
        } else {
            document.getElementById('map').classList.remove('d-flex', 'justify-content-center', 'align-items-center');
            const map = new google.maps.Map(document.getElementById("map"), {
                center: { lat: stations.length > 0 ? parseFloat(stations[0].lat) : 0.0, lng: stations.length > 0 ? parseFloat(stations[0].long) : 0.0 },
                zoom: 4,
                mapId: "Abdullah123878" // Required for Advanced Markers
            });
            // test adding marker by click
            map.addListener('click', (e) => {
                const lat = e.latLng.lat(); // Latitude
                const lng = e.latLng.lng(); // Longitude
                document.getElementById('coords').textContent = `Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)}`;

                // Optional: Add a marker at the clicked location
                new google.maps.Marker({
                    position: e.latLng,
                    map: map,
                    title: `Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)}`
                });
                console.log(lat, lng);
            });
            // Add markers for each station
            stations.forEach(station => {
                const marker = new google.maps.marker.AdvancedMarkerElement({
                    position: { lat: parseFloat(station.lat), lng: parseFloat(station.long) },
                    map: map,
                    title: station.station_name // Tooltip on hover
                });

                // Optional: Add an info window for each marker
                const infoWindow = new google.maps.InfoWindow({
                    content: `
                        <div class="text-small text-uppercase fw-bold op-8">
                            CODE ${station.station_code}
                        </div>
                        <h3 class="fw-bold">${station.station_name}</h3>
                        <h4 class="fw-bold mb-1">${station.central_area} - ${station.governorate}</h3>
                        <div class="text-small text-uppercase fw-bold op-8">
                            Lat <i class="fa-solid fa-location-dot me-2"></i> ${station.lat}
                        </div>
                        <div class="text-small text-uppercase fw-bold op-8">
                            Lng <i class="fa-solid fa-location-dot me-2"></i> ${station.long}
                        </div>
                    `,
                });

                marker.addListener("gmp-click", () => {
                    infoWindow.open(map, marker);
                });
            });
        }
    }
}
function drawHolidays(holidays, is_loading) {
    holidays_list = ``;
    if (is_loading) {
        holidays_list += `
            <div class="col-6 d-flex justify-content-center align-items-center p-2">
                <div class="card w-100 mb-0">
                    <div class="card-body bg-green-dark" style="border-radius: 8px;color: white;">
                        <div class="row">
                            <div class="col-6">
                                <div class="row mb-2">
                                    <div class="col-12 d-flex justify-content-center align-items-center">
                                        <span class="placeholder col-12 rounded"></span>
                                    </div>
                                </div>
                                <div class="row mb-2">
                                    <div class="col-12 d-flex justify-content-center align-items-center">
                                        <span class="placeholder col-12 rounded" style="font-size: 5.5rem;"></span>
                                    </div>
                                </div>
                            </div>
                            <div class="col-6">
                                <div class="row mb-2">
                                    <div class="col-12 d-flex justify-content-center align-items-center">
                                        <span class="placeholder col-12 rounded"></span>
                                    </div>
                                </div>
                                <div class="row mb-2">
                                    <div class="col-12 d-flex justify-content-center align-items-center">
                                        <span class="placeholder col-12 rounded" style="font-size: 5.5rem;"></span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="row">
                            <div class="col-3 d-flex justify-content-start align-items-center">
                                <span class="placeholder col-12 rounded"></span>
                            </div>
                            <div class="col-9 d-flex justify-content-center align-items-center">
                                <span class="placeholder col-12 rounded"></span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="col-6 d-flex justify-content-center align-items-center p-2">
                <div class="card w-100 mb-0">
                    <div class="card-body bg-green-dark" style="border-radius: 8px;color: white;">
                        <div class="row">
                            <div class="col-6">
                                <div class="row mb-2">
                                    <div class="col-12 d-flex justify-content-center align-items-center">
                                        <span class="placeholder col-12 rounded"></span>
                                    </div>
                                </div>
                                <div class="row mb-2">
                                    <div class="col-12 d-flex justify-content-center align-items-center">
                                        <span class="placeholder col-12 rounded" style="font-size: 5.5rem;"></span>
                                    </div>
                                </div>
                            </div>
                            <div class="col-6">
                                <div class="row mb-2">
                                    <div class="col-12 d-flex justify-content-center align-items-center">
                                        <span class="placeholder col-12 rounded"></span>
                                    </div>
                                </div>
                                <div class="row mb-2">
                                    <div class="col-12 d-flex justify-content-center align-items-center">
                                        <span class="placeholder col-12 rounded" style="font-size: 5.5rem;"></span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="row">
                            <div class="col-3 d-flex justify-content-start align-items-center">
                                <span class="placeholder col-12 rounded"></span>
                            </div>
                            <div class="col-9 d-flex justify-content-center align-items-center">
                                <span class="placeholder col-12 rounded"></span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    } else {
        if (holidays.length == 0) {
            holidays_list = `
                <h4 class="text-center">No Holidays Found</h4>
            `;
        } else {
            holidays.forEach((holiday, index) => {
                console.log(holiday);
                holidays_list += `
                    <div class="col-6 d-flex justify-content-center align-items-center p-2">
                        <div class="card w-100 mb-0">
                            <div class="card-body bg-green-dark" style="border-radius: 8px;color: white;">
                                <div class="row">
                                    <div class="col-6">
                                        <div class="row mb-2">
                                            <div class="col-12 d-flex justify-content-center align-items-center">
                                                <h5 class="m-0">${holiday.from_month}</h5>
                                            </div>
                                        </div>
                                        <div class="row mb-2">
                                            <div class="col-12 d-flex justify-content-center align-items-center">
                                                <h1 class="m-0" style="font-weight: bold;font-size: 40px;">${holiday.from_day}</h1>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="col-6">
                                        <div class="row mb-2">
                                            <div class="col-12 d-flex justify-content-center align-items-center">
                                                <h5 class="m-0">${holiday.to_month}</h5>
                                            </div>
                                        </div>
                                        <div class="row mb-2">
                                            <div class="col-12 d-flex justify-content-center align-items-center">
                                                <h1 class="m-0" style="font-weight: bold;font-size: 40px;">${holiday.to_day}</h1>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="col-2 d-flex justify-content-start align-items-center">
                                        <i class="fas ${holiday.status == 'active' ? 'fa-check' : 'fa-times text-danger'} text-white" style="font-size: 25px;"></i>
                                    </div>
                                    <div class="col-10 d-flex justify-content-center align-items-center">
                                        <h5 class="m-0 text-center">${holiday.name}</h5>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            });
        }
    }
    $('.holidays').html(holidays_list);
}
function viewDetailsOffCanvas(id) {
    // loading animation
    drawDrivers([], true);
    drawCarInfo([], true);
    drawLimits([], true);
    drawProducts([], true);
    drawStations([], true);
    drawHolidays([], true);
    $('#offcanvasCarDetails').offcanvas('show');

    // show offcanvas
    $.ajax({
        url: "/adminpanal/fleet/view/offcanvas/api/",
        method: "GET",
        dataType: "json",
        data: { 'car_id': id },
        success: function (t) {
            console.log(t);
            // code for drivers
            drawDrivers(t.data.drivers, false);

            // code for car information
            drawCarInfo(t.data, false);

            // code for limits
            drawLimits(t.data.limits, false);

            // code for products
            drawProducts(t.data.products, false)

            // code for stations
            drawStations(t.data.stations, false);

            // code for holidays
            drawHolidays(t.data.holidays, false);
            // $('#offcanvasCarDetails').offcanvas('show');
        },
    });
}

// Define column configurations with headerMenu
function defaultColumns() {
    return [
        {
            title: "", field: "", hozAlign: "start", sorter: "number", headerMenu: headerMenu,
            formatter: function (cell, formatterParams) { //plain text value
                return `<i class="fas fa-eye text-green-dark"></i>`;
            },
            cellClick: function (e, cell) {
                var id = cell.getRow().getData().id;
                viewDetailsOffCanvas(id);
            }
        },
        { title: "ID", field: "id", hozAlign: "start", sorter: "number", headerMenu: headerMenu },
        { title: "NFC Tag", field: "nfc_tag", hozAlign: "start", sorter: "string", headerMenu: headerMenu },
        { title: "Car Plate Number", field: "plate_number", hozAlign: "start", sorter: "string", headerMenu: headerMenu },
        { title: "Car Type", field: "car_type", hozAlign: "start", sorter: "string", headerMenu: headerMenu },
        { title: "Limits", field: "limits", hozAlign: "start", sorter: "number", headerMenu: headerMenu },
        { title: "Holidays", field: "holidays", hozAlign: "start", sorter: "number", headerMenu: headerMenu },
        { title: "Drivers", field: "drivers", hozAlign: "start", sorter: "number", headerMenu: headerMenu },
        { title: "Products", field: "products", hozAlign: "start", sorter: "number", headerMenu: headerMenu },
        { title: "Stations", field: "stations", hozAlign: "start", sorter: "number", headerMenu: headerMenu },
        { title: "Fleet Owner", field: "fleet_owner", hozAlign: "start", sorter: "string", headerMenu: headerMenu },
        {
            title: "Created At", field: "timestamp", hozAlign: "start", sorter: "datetime", sorterParams: {
                format: "yyyy-MM-dd HH:mm:ss",
                alignEmptyValues: "top",
            }, headerMenu: headerMenu
        }
    ];
}

// Initial Table Configuration Function
function createTable() {
    const domain = new URL(window.location.href);
    const port = domain.port ? `:${domain.port}` : ''; // Add port only if it exists
    const ajaxURL = `${domain.protocol}//${domain.hostname}${port}/adminpanal/fleet/view/api/`;
    return new Tabulator("#cars_table", {
        // layout: "fitColumns",          // Fit columns to the table width
        // responsiveLayout: "hide",       // Hide columns that don’t fit
        height: window.innerHeight / 2,
        printAsHtml: true,
        printStyled: true,
        textDirection: "ltr",
        printHeader: `
        <div class="row mt-4 mb-4">
            <div class="col-12 d-flex justify-content-center align-items-center">
                <h1>Cars Table</h1>
            </div>
        </div>
        <hr>
        `,
        printFooter: `
        <div class="row mt-4">
            <div class="col-12 d-flex justify-content-center align-items-center">
                <img src='/static/img/gts-logo.png' alt='gts-logo' style="width: 50%;height: 100%;" />
            </div>
        </div>
        `,
        ajaxURL: ajaxURL,
        ajaxParams: { page: 1, size: 10 },
        progressiveLoad: "scroll",
        placeholder: "No Cars Data",
        selectableRows: false,
        paginationSize: 10,
        columnDefaults: {
            tooltip: true,
        },
        langs: {
            "ar-eg": {
                "columns": {
                    "id": "مسلسل",
                    "nfc_tag": "رقم التعريف",
                    "plate_number": "رقم اللوحة",
                    "car_type": "نوع السيارة",
                    "limits": "حدود التفويل",
                    "holidays": "الاجازات",
                    "drivers": "السائقين",
                    "products": "المنتجات",
                    "stations": "المحطات",
                    "fleet_owner": "مالك الاسطول",
                    "timestamp": "التاريخ",
                },
            }
        },
        columns: defaultColumns(),
        initialSort: [{ column: "timestamp", dir: "desc" }], // Sort by newest first
    });
}

var table = createTable();

// Attach the scroll event
table.on("scrollVertical", function (top) {
    // console.log("Table scrolled to position:", top);
    // Reapply sorting
    table.setSort([{ column: "timestamp", dir: "desc" }]);
});

window.addEventListener('resize', function () {
    table.redraw(true); //trigger full rerender including all data and rows
});


//Trigger sort when "Trigger Sort" button is clicked
document.getElementById("sort_trigger").addEventListener("click", function () {
    table.setSort(fieldSEl.options[fieldSEl.selectedIndex].value, dirEl.options[dirEl.selectedIndex].value);
});

document.getElementById("sort_reset").addEventListener("click", function () {
    table.setSort("id", "asc");
});

table.on("rowSelectionChanged", function (data, rows) {
    document.getElementById("select_stats").innerHTML = data.length;
});

//select row on "select all" button click
document.getElementById("select_all").addEventListener("click", function () {
    table.selectRow();
});

//deselect row on "deselect all" button click
document.getElementById("deselect_all").addEventListener("click", function () {
    table.deselectRow();
});

//Delete row on "Delete Row" button click
document.getElementById("del_row").addEventListener("click", function () {
    var rowid = document.getElementById('row_delete');
    if (rowid.value == '') {
        $.notify({
            icon: 'fas fa-trash',
            title: 'Validation Error',
            message: 'Please enter a valid row number.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
    } else {
        table.deleteRow(parseInt(rowid.value));
        rowid.value = '';
    }
});

//Clear table on "Empty the table" button click
document.getElementById("clear").addEventListener("click", function () {
    table.clearData()
});

//Reset table contents on "Reset the table" button click
document.getElementById("reset").addEventListener("click", function () {
    // table.setData("http://127.0.0.1:8000/adminpanal/product/view/api/", { page: 1, size: 10 });
    // Destroy current instance of the table
    table.destroy();
    // Recreate table with initial settings
    table = createTable();
});

document.getElementById('download_btn').addEventListener('click', () => {
    var file_name = document.getElementById('file_name');
    var download_type = document.getElementById('download_type');
    var flag = true;
    if (file_name.value == '') {
        $.notify({
            icon: 'fas fa-font',
            title: 'Validation Error',
            message: 'Please enter a valid file name.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    }
    if (download_type.value == '') {
        $.notify({
            icon: 'fas fa-gear',
            title: 'Validation Error',
            message: 'Please choose a download type.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    }

    if (flag) {
        if (download_type.value == 'csv') table.download("csv", `${file_name.value}.csv`);
        if (download_type.value == 'json') table.download("json", `${file_name.value}.json`);
        if (download_type.value == 'xlsx') table.download("xlsx", `${file_name.value}.xlsx`, { sheetName: file_name.value });
        if (download_type.value == 'pdf') {
            table.download("pdf", `${file_name.value}.pdf`, {
                orientation: "portrait", //set page orientation to portrait
                title: "Cars Data", //add title to report
            });
        }
        if (download_type.value == 'html') table.download("html", `${file_name.value}.html`, { style: true });
    }
});

//print button
document.getElementById("print_table").addEventListener("click", function () {
    // Get the selected print range from the dropdown
    var selectedRange = document.getElementById("print_range").value;
    console.log(selectedRange);
    // Update printRowRange on the table instance
    table.options.printRowRange = selectedRange;
    // Print the table using the selected printRowRange
    table.print(false, true);
});


//set locale to French
document.getElementById("lang_arabic").addEventListener("click", function () {
    table.setLocale("ar-eg");
    table.setColumns(defaultColumns());  // Reload columns to apply headerMenu
    // document.getElementById("users_table").setAttribute("dir", "rtl");
});

//set default locale
document.getElementById("lang_default").addEventListener("click", function () {
    table.setLocale("");
    table.setColumns(defaultColumns());  // Reload columns to apply headerMenu
    // document.getElementById("users_table").setAttribute("dir", "ltr");
});
