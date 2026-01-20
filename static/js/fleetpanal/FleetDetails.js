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
        url: "/fleetpanal/fleet/view/offcanvas/api/",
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
    const ajaxURL = `${domain.protocol}//${domain.hostname}${port}/fleetpanal/fleet/view/api/`;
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


function getAllCars() {
    $.ajax({
        url: "/fleetpanal/fleet/car/get/all/api/",
        method: "GET",
        dataType: "json",
        data: {},
        success: function (t) {
            console.log(t);
            const limit_select = document.getElementById("limit_cars_list");
            const holiday_select = document.getElementById("holiday_cars_list");
            const product_select = document.getElementById("product_cars_list");
            const station_select = document.getElementById("station_cars_list");
            const driver_select = document.getElementById("driver_cars_list");

            // Clear any existing options (optional)
            limit_select.innerHTML = '<option value="" selected disabled>Choose Car...</option>';
            holiday_select.innerHTML = '<option value="" selected disabled>Choose Car...</option>';
            product_select.innerHTML = '<option value="" selected disabled>Choose Car...</option>';
            station_select.innerHTML = '<option value="" selected disabled>Choose Car...</option>';
            driver_select.innerHTML = '<option value="" selected disabled>Choose Car...</option>';

            // Add new options
            t.forEach(car => {
                const limit_option = document.createElement("option");
                limit_option.value = car.id;
                limit_option.textContent = `${car.plate_number} | ${car.car_type}`;
                limit_option.setAttribute('data-subtext', car.nfc_tag);
                limit_select.appendChild(limit_option);

                const holiday_option = document.createElement("option");
                holiday_option.value = car.id;
                holiday_option.textContent = `${car.plate_number} | ${car.car_type}`;
                holiday_option.setAttribute('data-subtext', car.nfc_tag);
                holiday_select.appendChild(holiday_option);

                const product_option = document.createElement("option");
                product_option.value = car.id;
                product_option.textContent = `${car.plate_number} | ${car.car_type}`;
                product_option.setAttribute('data-subtext', car.nfc_tag);
                product_select.appendChild(product_option);

                const station_option = document.createElement("option");
                station_option.value = car.id;
                station_option.textContent = `${car.plate_number} | ${car.car_type}`;
                station_option.setAttribute('data-subtext', car.nfc_tag);
                station_select.appendChild(station_option);

                const driver_option = document.createElement("option");
                driver_option.value = car.id;
                driver_option.textContent = `${car.plate_number} | ${car.car_type}`;
                driver_option.setAttribute('data-subtext', car.nfc_tag);
                driver_select.appendChild(driver_option);
            });

            // Refresh selectpicker to apply changes
            $('#limit_cars_list').selectpicker('refresh');
            $('#holiday_cars_list').selectpicker('refresh');
            $('#product_cars_list').selectpicker('refresh');
            $('#station_cars_list').selectpicker('refresh');
            $('#driver_cars_list').selectpicker('refresh');
        },
    });
}


// get all limits

function getAllLimits() {
    $.ajax({
        url: "/fleetpanal/fleet/limit/get/all/api/",
        method: "GET",
        dataType: "json",
        data: {},
        success: function (t) {
            console.log(t);
            const select = document.getElementById("limits_list");

            // Clear any existing options (optional)
            select.innerHTML = '<option value="" selected disabled>Choose Limit...</option>';

            // Add new options
            t.forEach(limit => {
                const option = document.createElement("option");
                option.value = limit.id;
                option.textContent = `${limit.limit} | ${limit.type}`;
                select.appendChild(option);
            });

            // Refresh selectpicker to apply changes
            $('#limits_list').selectpicker('refresh');
        },
    });
}
document.getElementById('limit_cars_list').addEventListener('change', (event) => {
    document.querySelector('#pre_limit_number i').className = 'spinner-border';
    console.log(event.target.value);
    $.ajax({
        url: "/fleetpanal/fleet/limit/get/single/api/",
        method: "GET",
        dataType: "json",
        data: {
            'car_id': event.target.value,
        },
        success: function (t) {
            console.log(t);
            if (t.status == 'not_exists') {
                document.getElementById('preview_limits_data').innerHTML = '';
                document.getElementById('preview_limits_no_data_msg').classList.remove('d-none');
                document.getElementById('preview_limits_data').classList.add('d-none');

                document.getElementById('limitsSVG').classList.add('d-none');
                document.getElementById('limitsView').classList.remove('d-none');
                document.querySelector('#pre_limit_number i').className = 'fas fa-sort';
                document.getElementById('limit_number').removeAttribute('disabled');
                document.getElementById('limits_list').removeAttribute('disabled');
                $('#limits_list').selectpicker('refresh');
                document.getElementById('add_limit').removeAttribute('disabled');
                swal("Sorry!", "No limits found in the selected car.", {
                    icon: "error",
                    buttons: false,
                    timer: 2000
                });
            } else {
                var temp_list = ``;
                t.forEach((limit) => {
                    temp_list += `
                    <div class="col-6 d-flex justify-content-center align-items-center p-2" id="limit_${limit.limit_id}">
                        <div class="card w-100 mb-0">
                            <div class="card-body bg-green-dark" style="border-radius: 8px;color: white;position: relative;">
                                <div class="row mb-2">
                                    <div class="col-12 d-flex justify-content-start align-items-center">
                                        <h5 class="m-0">${limit.limit}</h5>
                                        <button class="btn limit-delete-btn" onclick="deleteLimit('${limit.limit_id}', '${limit.value}')"><i class="fas fa-trash"></i></button>
                                    </div>
                                </div>
                                <div class="row mb-2">
                                    <div class="col-12 d-flex justify-content-center align-items-center">
                                        <h1 class="m-0" style="font-weight: bold;font-size: 40px;">${limit.value.toFixed(2)}</h1>
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="col-6 d-flex justify-content-start align-items-center">
                                        <h5 class="m-0">${limit.type}</h5>
                                    </div>
                                    <div class="col-6 d-flex justify-content-end align-items-center">
                                        <h5 class="m-0 text-muted fw-bold text-warning">${limit.base.toFixed(2)}</h5>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>`;
                });
                document.getElementById('preview_limits_data').innerHTML = temp_list;
                document.getElementById('preview_limits_no_data_msg').classList.add('d-none');
                document.getElementById('preview_limits_data').classList.remove('d-none');

                document.getElementById('limitsSVG').classList.add('d-none');
                document.getElementById('limitsView').classList.remove('d-none');

                document.querySelector('#pre_limit_number i').className = 'fas fa-sort';
                document.getElementById('limit_number').removeAttribute('disabled');
                document.getElementById('limits_list').removeAttribute('disabled');
                $('#limits_list').selectpicker('refresh');
                document.getElementById('add_limit').removeAttribute('disabled');
            }
        },
    });
});
function deleteLimit(limit_id, limit_value) {
    swal({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",
        buttons: {
            confirm: {
                text: "Yes, delete it!",
                className: "btn btn-success-dark",
            },
            cancel: {
                visible: true,
                className: "btn btn-danger",
            },
        },
    }).then((Delete) => {
        if (Delete) {
            // Remove the limit from the database
            $.ajax({
                url: "/fleetpanal/fleet/limit/delete/api/",
                method: "GET",
                dataType: "json",
                data: {
                    'limit_id': limit_id,
                    'limit_value': limit_value,
                },
                success: function (t) {
                    console.log(t);
                    // Remove the limit from the DOM
                    document.getElementById(`limit_${limit_id}`).remove();
                    // Check the remaining limits
                    var preview_limits_data_list = document.getElementById('preview_limits_data').children.length;
                    if (preview_limits_data_list < 1) {
                        document.getElementById('preview_limits_data').innerHTML = '';
                        document.getElementById('preview_limits_no_data_msg').classList.remove('d-none');
                        document.getElementById('preview_limits_data').classList.add('d-none');
                    }
                    swal({
                        title: "Deleted!",
                        text: "Your car limit has been deleted.",
                        icon: "success",
                        buttons: {
                            confirm: {
                                className: "btn btn-success-dark",
                            },
                        },
                    });
                },
            });
        } else {
            swal.close();
        }
    });
}
document.getElementById('limit_number').addEventListener('keydown', function (event) {
    // Check if the "Enter" key was pressed
    if (event.key === 'Enter') {
        // Trigger the button click
        document.getElementById('add_limit').click();
    }
});
function deleteTempLimit(limit_id) {
    document.getElementById(limit_id).remove();
    var limits_data_length = document.getElementById('limits_data').children.length;
    if (limits_data_length < 1) {
        document.getElementById('limit_no_data_msg').classList.remove('d-none');
        document.getElementById('limits_data').classList.add('d-none');
    }
}
document.getElementById('add_limit').addEventListener('click', () => {
    var limits_data = document.getElementById('limits_data');
    var limit_number = document.getElementById('limit_number');
    var limits_list = document.getElementById('limits_list');
    var flag = true;

    if (limits_list.value == '') {
        $.notify({
            icon: 'fas fa-sort',
            title: 'Validation Error',
            message: 'Please choose a limit.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    } else {
        flag = true;
    }

    if (limit_number.value <= 0 || limit_number.value == '') {
        $.notify({
            icon: 'fas fa-sort',
            title: 'Validation Error',
            message: 'Please enter a valid limit number.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    } else {
        flag = true;
    }

    if (flag) {
        var limit_id = limits_list.value;
        var limit_name = limits_list.options[limits_list.selectedIndex].text.split(' | ')[0];
        var limit_type = limits_list.options[limits_list.selectedIndex].text.split(' | ')[1];
        if (document.getElementById(`limit_${limit_id}`)) {
            $.notify({
                icon: 'fas fa-sort',
                title: 'Insertion Error',
                message: 'Sorry, this limit already exists.',
            }, {
                type: 'danger',
                placement: {
                    from: "top",
                    align: "right"
                },
                time: 1000,
            });
        } else if (document.getElementById(`temp_limit_card_${limit_id}`)) {
            $.notify({
                icon: 'fas fa-sort',
                title: 'Insertion Error',
                message: 'Sorry, this limit already exists.',
            }, {
                type: 'danger',
                placement: {
                    from: "top",
                    align: "right"
                },
                time: 1000,
            });
        } else {
            limits_data.innerHTML += `
                <div class="col-4 d-flex justify-content-center align-items-center p-2" id="temp_limit_card_${limit_id}">
                    <div class="card w-100 mb-0">
                        <div class="card-body bg-green-dark" style="border-radius: 8px;color: white;position: relative;">
                            <div class="row mb-2">
                                <div class="col-12 d-flex justify-content-start align-items-center">
                                    <h5 class="m-0" id="temp_limit_card_name_${limit_id}">${limit_name}</h5>
                                    <button class="btn limit-delete-btn" onclick="deleteTempLimit('temp_limit_card_${limit_id}')"><i class="fas fa-xmark"></i></button>
                                </div>
                            </div>
                            <div class="row mb-2">
                                <div class="col-12 d-flex justify-content-center align-items-center">
                                    <h1 class="m-0" style="font-weight: bold;font-size: 40px;" id="temp_limit_card_value_${limit_id}">${limit_number.value}</h1>
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-6 d-flex justify-content-start align-items-center">
                                    <h5 class="m-0">${limit_type}</h5>
                                </div>
                                <div class="col-6 d-flex justify-content-end align-items-center">
                                    <h5 class="m-0 text-muted fw-bold text-warning">${limit_number.value}</h5>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>`;
            document.getElementById('limit_no_data_msg').classList.add('d-none');
            limits_data.classList.remove('d-none');
        }
        limit_number.value = '';
        limit_number.focus();
    }
    // if (flag) {
    //     var limit_id = limits_list.value;
    //     var limit_name = limits_list.options[limits_list.selectedIndex].text.split(' | ')[0];
    //     var limit_type = limits_list.options[limits_list.selectedIndex].text.split(' | ')[1];
    //     if (document.getElementById(`limit_${limit_id}_${limit_number.value}_${limit_name}`)) {
    //         $.notify({
    //             icon: 'fas fa-sort',
    //             title: 'Insertion Error',
    //             message: 'Sorry, this limit already exists.',
    //         }, {
    //             type: 'danger',
    //             placement: {
    //                 from: "top",
    //                 align: "right"
    //             },
    //             time: 1000,
    //         });
    //     } else if (document.getElementById(`temp_limit_card_${limit_id}_${limit_number.value}_${limit_name}`)) {
    //         $.notify({
    //             icon: 'fas fa-sort',
    //             title: 'Insertion Error',
    //             message: 'Sorry, this limit already exists.',
    //         }, {
    //             type: 'danger',
    //             placement: {
    //                 from: "top",
    //                 align: "right"
    //             },
    //             time: 1000,
    //         });
    //     } else {
    //         limits_data.innerHTML += `
    //             <div class="col-4 d-flex justify-content-center align-items-center p-2" id="temp_limit_card_${limit_id}_${limit_number.value}_${limit_name}">
    //                 <div class="card w-100 mb-0">
    //                     <div class="card-body bg-green-dark" style="border-radius: 8px;color: white;position: relative;">
    //                         <div class="row mb-2">
    //                             <div class="col-12 d-flex justify-content-start align-items-center">
    //                                 <h5 class="m-0">${limit_name}</h5>
    //                                 <button class="btn limit-delete-btn" onclick="deleteTempLimit('temp_limit_card_${limit_id}_${limit_number.value}_${limit_name}')"><i class="fas fa-xmark"></i></button>
    //                             </div>
    //                         </div>
    //                         <div class="row mb-2">
    //                             <div class="col-12 d-flex justify-content-center align-items-center">
    //                                 <h1 class="m-0" style="font-weight: bold;font-size: 40px;">${limit_number.value}</h1>
    //                             </div>
    //                         </div>
    //                         <div class="row">
    //                             <div class="col-6 d-flex justify-content-start align-items-center">
    //                                 <h5 class="m-0">${limit_type}</h5>
    //                             </div>
    //                             <div class="col-6 d-flex justify-content-end align-items-center">
    //                                 <h5 class="m-0 text-muted fw-bold text-warning">${limit_number.value}</h5>
    //                             </div>
    //                         </div>
    //                     </div>
    //                 </div>
    //             </div>`;
    //         document.getElementById('limit_no_data_msg').classList.add('d-none');
    //         limits_data.classList.remove('d-none');
    //     }
    //     limit_number.value = '';
    //     limit_number.focus();
    // }
});
document.getElementById('submitLimits').addEventListener('click', () => {
    var limit_cars_list = document.getElementById('limit_cars_list');
    var limits_data = document.getElementById('limits_data');
    var flag = true;

    if (limit_cars_list.value == '') {
        // product_num.classList.add('bg-danger', 'text-white');
        $.notify({
            icon: 'fas fa-truck-moving',
            title: 'Validation Error',
            message: 'Please choose a car.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    } else {
        if (limits_data.children.length < 1) {
            // product_num.classList.add('bg-danger', 'text-white');
            $.notify({
                icon: 'fas fa-sort',
                title: 'Submittion Error!',
                message: 'Please enter a limit.',
            }, {
                type: 'danger',
                placement: {
                    from: "top",
                    align: "right"
                },
                time: 1000,
            });
            flag = false;
        } else {
            flag = true;
        }
    }

    if (flag) {
        // Create FormData object
        const formData = new FormData();
        // Append values to FormData
        formData.append('car_id', limit_cars_list.value);
        Array.from(limits_data?.children || []).forEach((limit) => {
            console.log(limit);
            const limit_id = limit.id.split('_')[3];
            const limit_name = document.getElementById(`temp_limit_card_name_${limit_id}`).innerHTML;
            const limit_value = document.getElementById(`temp_limit_card_value_${limit_id}`).innerHTML;
            formData.append('limits', [limit_id, limit_value, limit_name]);
        });
        $.ajax({
            url: "/fleetpanal/fleet/limit/add/api/",
            type: 'POST',
            dataType: "json",
            processData: false,  // Don't process the data
            contentType: false,  // Don't set content type
            data: formData,
            headers: {
                'X-CSRFToken': document.getElementById('csrfToken').value,
            },
            success: function (t) {
                // console.log(t);
                if (t.status == 'No Post') {
                    // $.notify({
                    //     icon: 'fas fa-gears',
                    //     title: 'Technical Error',
                    //     message: 'You have to contact with your administrator.',
                    // }, {
                    //     type: 'danger',
                    //     placement: {
                    //         from: "top",
                    //         align: "right"
                    //     },
                    //     time: 1000,
                    // });
                    swal("Technical Error!", "You have to contact with your administrator.", {
                        icon: "error",
                        buttons: false,
                        timer: 2000
                    });
                }
                if (t.status == 'added') {
                    // $.notify({
                    //     icon: 'fas fa-droplet',
                    //     title: 'Submittion Successfully',
                    //     message: 'The product has been submitted successfully.',
                    // }, {
                    //     type: 'success',
                    //     placement: {
                    //         from: "top",
                    //         align: "right"
                    //     },
                    //     time: 1000,
                    // });
                    swal("Thank you", "The limits has been submitted successfully.", {
                        icon: "success",
                        buttons: false,
                        timer: 2000
                    });
                    document.getElementById('resetLimits').click();
                    document.getElementById("reset").click();
                }
            },
        });
    }
});
document.getElementById('resetLimits').addEventListener('click', () => {
    $('#limit_cars_list').selectpicker('val', '');
    document.getElementById('preview_limits_data').innerHTML = '';
    document.getElementById('preview_limits_data').classList.add('d-none');
    document.getElementById('preview_limits_no_data_msg').classList.remove('d-none');
    document.getElementById('limitsView').classList.add('d-none');
    document.getElementById('limitsSVG').classList.remove('d-none');
    $('#limits_list').selectpicker('val', '');
    document.getElementById('limits_list').setAttribute('disabled', 'true');
    $('#limits_list').selectpicker('refresh');
    document.getElementById('limit_number').value = '';
    document.getElementById('limit_number').setAttribute('disabled', 'true');
    document.getElementById('add_limit').setAttribute('disabled', 'true');
    document.getElementById('limits_data').innerHTML = '';
    document.getElementById('limits_data').classList.add('d-none');
    document.getElementById('limit_no_data_msg').classList.remove('d-none');
});



// get all holidays
// vars
existing_holiday = [];

function getAllHolidays() {
    $.ajax({
        url: "/fleetpanal/fleet/holiday/get/all/api/",
        method: "GET",
        dataType: "json",
        data: {},
        success: function (t) {
            console.log(t);
            const select = document.getElementById("holidays_list");

            // Clear any existing options (optional)
            select.innerHTML = '<option value="" selected disabled>Choose Holiday...</option>';

            // Add new options
            t.forEach(holiday => {
                const option = document.createElement("option");
                option.value = holiday.id;
                option.textContent = `${holiday.name} | ${holiday.holiday_from} to ${holiday.holiday_to}`;
                select.appendChild(option);
            });

            // Refresh selectpicker to apply changes
            $('#holidays_list').selectpicker('refresh');
        },
    });
}
document.getElementById('holiday_cars_list').addEventListener('change', (event) => {
    // reset views
    existing_holiday = [];
    $('#holidays_list').selectpicker('val', '');
    document.getElementById('holidays_list').setAttribute('disabled', 'true');
    $('#holidays_list').selectpicker('refresh');
    $('#holiday_status').selectpicker('val', '');
    document.getElementById('holiday_status').setAttribute('disabled', 'true');
    $('#holiday_status').selectpicker('refresh');
    document.getElementById('add_holiday').setAttribute('disabled', 'true');
    document.getElementById('holidays_data').innerHTML = '';
    document.getElementById('holidays_data').classList.add('d-none');
    document.getElementById('holiday_no_data_msg').classList.remove('d-none');

    document.querySelector('#pre_holiday_status i').className = 'spinner-border';
    console.log(event.target.value);
    $.ajax({
        url: "/fleetpanal/fleet/holiday/get/single/api/",
        method: "GET",
        dataType: "json",
        data: {
            'car_id': event.target.value,
        },
        success: function (t) {
            console.log(t);
            if (t.status == 'not_exists') {
                document.getElementById('preview_holidays_data').innerHTML = '';
                document.getElementById('preview_holidays_no_data_msg').classList.remove('d-none');
                document.getElementById('preview_holidays_data').classList.add('d-none');

                document.getElementById('holidaysSVG').classList.add('d-none');
                document.getElementById('holidaysView').classList.remove('d-none');
                document.querySelector('#pre_holiday_status i').className = 'fas fa-mug-hot';
                document.getElementById('holiday_status').removeAttribute('disabled');
                $('#holiday_status').selectpicker('refresh');
                document.getElementById('holidays_list').removeAttribute('disabled');
                $('#holidays_list').selectpicker('refresh');
                document.getElementById('add_holiday').removeAttribute('disabled');
                swal("Sorry!", "No holidays found in the selected car.", {
                    icon: "error",
                    buttons: false,
                    timer: 2000
                });
            } else {
                var temp_list = ``;
                t.forEach((holiday) => {
                    temp_list += `
                    <div class="col-12 d-flex justify-content-center align-items-center p-2" id="holiday_${holiday.id}">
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
                                                <button class="btn holiday-delete-btn" onclick="deleteHoliday('${holiday.id}')"><i class="fas fa-xmark"></i></button>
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
                                    <div class="col-4 d-flex justify-content-start align-items-center bg-white rounded text-black fw-bold">
                                        <i class="fas ${holiday.status == 'active' ? 'fa-check text-green-dark' : 'fa-times text-danger'} me-2" style="font-size: 25px;"></i> ${holiday.status.toUpperCase()}
                                    </div>
                                    <div class="col-8 d-flex justify-content-center align-items-center">
                                        <h5 class="m-0 text-center">${holiday.name}</h5>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    `;
                    existing_holiday.push({ 'id': holiday.id, 'holiday_id': holiday.holiday_id });
                });
                document.getElementById('preview_holidays_data').innerHTML = temp_list;
                document.getElementById('preview_holidays_no_data_msg').classList.add('d-none');
                document.getElementById('preview_holidays_data').classList.remove('d-none');

                document.getElementById('holidaysSVG').classList.add('d-none');
                document.getElementById('holidaysView').classList.remove('d-none');

                document.querySelector('#pre_holiday_status i').className = 'fas fa-mug-hot';
                document.getElementById('holiday_status').removeAttribute('disabled');
                $('#holiday_status').selectpicker('refresh');
                document.getElementById('holidays_list').removeAttribute('disabled');
                $('#holidays_list').selectpicker('refresh');
                document.getElementById('add_holiday').removeAttribute('disabled');
            }
        },
    });
});
function deleteHoliday(holiday_id) {
    console.log(holiday_id);
    swal({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",
        buttons: {
            confirm: {
                text: "Yes, delete it!",
                className: "btn btn-success-dark",
            },
            cancel: {
                visible: true,
                className: "btn btn-danger",
            },
        },
    }).then((Delete) => {
        if (Delete) {
            // Remove the holiday from the database
            $.ajax({
                url: "/fleetpanal/fleet/holiday/delete/api/",
                method: "GET",
                dataType: "json",
                data: {
                    'car_id': document.getElementById('holiday_cars_list').value,
                    'holiday_id': holiday_id,
                },
                success: function (t) {
                    console.log(t);
                    // Remove the limit from the DOM
                    document.getElementById(`holiday_${holiday_id}`).remove();
                    // Remove the holiday from the existing_holiday array
                    existing_holiday = existing_holiday.filter(holiday => holiday.id !== parseInt(holiday_id));
                    // Check the remaining limits
                    var preview_holidays_data_list = document.getElementById('preview_holidays_data').children.length;
                    if (preview_holidays_data_list < 1) {
                        document.getElementById('preview_holidays_data').innerHTML = '';
                        document.getElementById('preview_holidays_no_data_msg').classList.remove('d-none');
                        document.getElementById('preview_holidays_data').classList.add('d-none');
                    }
                    swal({
                        title: "Deleted!",
                        text: "Your car holiday has been deleted.",
                        icon: "success",
                        buttons: {
                            confirm: {
                                className: "btn btn-success-dark",
                            },
                        },
                    });
                },
            });
        } else {
            swal.close();
        }
    });
}
document.getElementById('holiday_status').addEventListener('change', function (event) {
    // Check if the "Enter" key was pressed
    document.getElementById('add_holiday').click();
    // if (event.key === 'Enter') {
    //     // Trigger the button click
    //     document.getElementById('add_holiday').click();
    // }
});
function deleteTempHoliday(holiday_id) {
    document.getElementById(`temp_holiday_card_${holiday_id}`).remove();
    var holidays_data_length = document.getElementById('holidays_data').children.length;
    if (holidays_data_length < 1) {
        document.getElementById('holiday_no_data_msg').classList.remove('d-none');
        document.getElementById('holidays_data').classList.add('d-none');
    }
}
document.getElementById('add_holiday').addEventListener('click', () => {
    var holidays_data = document.getElementById('holidays_data');
    var holiday_status = document.getElementById('holiday_status');
    var holidays_list = document.getElementById('holidays_list');
    var flag = true;

    if (holidays_list.value == '') {
        $.notify({
            icon: 'fas fa-mug-hot',
            title: 'Validation Error',
            message: 'Please choose a holiday.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    } else {
        flag = true;
    }

    if (holiday_status.value == '') {
        $.notify({
            icon: 'fas fa-mug-hot',
            title: 'Validation Error',
            message: 'Please enter a valid holiday status.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    } else {
        flag = true;
    }

    if (flag) {
        var holiday_id = holidays_list.value;
        var holiday_option = holidays_list.options[holidays_list.selectedIndex].text.split(' | ');
        var holiday_name = holiday_option[0];
        var holiday_from = holiday_option[1].split(' ')[0];
        var holiday_to = holiday_option[1].split(' ')[2];
        // console.log(holiday_id);
        // console.log(holiday_name);
        // console.log(holiday_from);
        // console.log(holiday_to);
        const isHolidayExists = existing_holiday.some(
            (holiday) => holiday.holiday_id === parseInt(holiday_id)
        );
        if (isHolidayExists) {
            $.notify({
                icon: 'fas fa-mug-hot',
                title: 'Insertion Error',
                message: 'Sorry, this holiday already exists.',
            }, {
                type: 'danger',
                placement: {
                    from: "top",
                    align: "right"
                },
                time: 1000,
            });
        } else if (document.getElementById(`temp_holiday_card_${holiday_id}_${holiday_status.value}`)) {
            $.notify({
                icon: 'fas fa-mug-hot',
                title: 'Insertion Error',
                message: 'Sorry, this holiday already exists.',
            }, {
                type: 'danger',
                placement: {
                    from: "top",
                    align: "right"
                },
                time: 1000,
            });
        } else {
            holidays_data.innerHTML += `
                <div class="col-12 d-flex justify-content-center align-items-center p-2" id="temp_holiday_card_${holiday_id}_${holiday_status.value}">
                    <div class="card w-100 mb-0">
                        <div class="card-body bg-green-dark" style="border-radius: 8px;color: white;">
                            <div class="row">
                                <div class="col-6">
                                    <div class="row mb-2">
                                        <div class="col-12 d-flex justify-content-center align-items-center">
                                            <h5 class="m-0">${holiday_from.split('-')[1]} ${holiday_from.split('-')[2]}</h5>
                                        </div>
                                    </div>
                                    <div class="row mb-2">
                                        <div class="col-12 d-flex justify-content-center align-items-center">
                                            <h1 class="m-0" style="font-weight: bold;font-size: 40px;">${holiday_from.split('-')[0]}</h1>
                                        </div>
                                    </div>
                                </div>
                                <div class="col-6">
                                    <div class="row mb-2">
                                        <div class="col-12 d-flex justify-content-center align-items-center">
                                            <h5 class="m-0">${holiday_to.split('-')[1]} ${holiday_to.split('-')[2]}</h5>
                                            <button class="btn holiday-delete-btn" onclick="deleteTempHoliday('${holiday_id}_${holiday_status.value}')"><i class="fas fa-xmark"></i></button>
                                        </div>
                                    </div>
                                    <div class="row mb-2">
                                        <div class="col-12 d-flex justify-content-center align-items-center">
                                            <h1 class="m-0" style="font-weight: bold;font-size: 40px;">${holiday_to.split('-')[0]}</h1>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-4 d-flex justify-content-start align-items-center bg-white rounded text-black fw-bold">
                                    <i class="fas ${holiday_status.value == 'active' ? 'fa-check text-green-dark' : 'fa-times text-danger'} me-2" style="font-size: 25px;"></i> ${holiday_status.value.toUpperCase()}
                                </div>
                                <div class="col-8 d-flex justify-content-center align-items-center">
                                    <h5 class="m-0 text-center">${holiday_name}</h5>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>`;
            document.getElementById('holiday_no_data_msg').classList.add('d-none');
            holidays_data.classList.remove('d-none');
        }
        $('#holiday_status').selectpicker('val', '');
        $('#holiday_status').focus();
        $('#holiday_status').selectpicker('refresh');
    }
});
document.getElementById('submitHolidays').addEventListener('click', () => {

    var holiday_cars_list = document.getElementById('holiday_cars_list');
    var holidays_data = document.getElementById('holidays_data');
    var flag = true;

    if (holiday_cars_list.value == '') {
        // product_num.classList.add('bg-danger', 'text-white');
        $.notify({
            icon: 'fas fa-truck-moving',
            title: 'Validation Error',
            message: 'Please choose a car.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    } else {
        if (holidays_data.children.length < 1) {
            // product_num.classList.add('bg-danger', 'text-white');
            $.notify({
                icon: 'fas fa-mug-hot',
                title: 'Submittion Error!',
                message: 'Please enter a holiday.',
            }, {
                type: 'danger',
                placement: {
                    from: "top",
                    align: "right"
                },
                time: 1000,
            });
            flag = false;
        } else {
            flag = true;
        }
    }

    if (flag) {
        // Create FormData object
        const formData = new FormData();
        // Append values to FormData
        formData.append('car_id', holiday_cars_list.value);
        Array.from(holidays_data?.children || []).forEach((holiday) => {
            formData.append('holidays', [holiday.id.split('_')[3], holiday.id.split('_')[4]]);
        });
        $.ajax({
            url: "/fleetpanal/fleet/holiday/add/api/",
            type: 'POST',
            dataType: "json",
            processData: false,  // Don't process the data
            contentType: false,  // Don't set content type
            data: formData,
            headers: {
                'X-CSRFToken': document.getElementById('csrfToken').value,
            },
            success: function (t) {
                // console.log(t);
                if (t.status == 'No Post') {
                    // $.notify({
                    //     icon: 'fas fa-gears',
                    //     title: 'Technical Error',
                    //     message: 'You have to contact with your administrator.',
                    // }, {
                    //     type: 'danger',
                    //     placement: {
                    //         from: "top",
                    //         align: "right"
                    //     },
                    //     time: 1000,
                    // });
                    swal("Technical Error!", "You have to contact with your administrator.", {
                        icon: "error",
                        buttons: false,
                        timer: 2000
                    });
                }
                if (t.status == 'added') {
                    // $.notify({
                    //     icon: 'fas fa-droplet',
                    //     title: 'Submittion Successfully',
                    //     message: 'The product has been submitted successfully.',
                    // }, {
                    //     type: 'success',
                    //     placement: {
                    //         from: "top",
                    //         align: "right"
                    //     },
                    //     time: 1000,
                    // });
                    swal("Thank you", "The holidays has been submitted successfully.", {
                        icon: "success",
                        buttons: false,
                        timer: 2000
                    });
                    document.getElementById('resetHolidays').click();
                    document.getElementById("reset").click();
                }
            },
        });
    }
});
document.getElementById('resetHolidays').addEventListener('click', () => {
    existing_holiday = [];
    $('#holiday_cars_list').selectpicker('val', '');
    document.getElementById('preview_holidays_data').innerHTML = '';
    document.getElementById('preview_holidays_data').classList.add('d-none');
    document.getElementById('preview_holidays_no_data_msg').classList.remove('d-none');
    document.getElementById('holidaysView').classList.add('d-none');
    document.getElementById('holidaysSVG').classList.remove('d-none');
    $('#holidays_list').selectpicker('val', '');
    document.getElementById('holidays_list').setAttribute('disabled', 'true');
    $('#holidays_list').selectpicker('refresh');
    $('#holiday_status').selectpicker('val', '');
    document.getElementById('holiday_status').setAttribute('disabled', 'true');
    $('#holiday_status').selectpicker('refresh');
    document.getElementById('add_holiday').setAttribute('disabled', 'true');
    document.getElementById('holidays_data').innerHTML = '';
    document.getElementById('holidays_data').classList.add('d-none');
    document.getElementById('holiday_no_data_msg').classList.remove('d-none');
});


// get all products
function getAllProducts() {
    $.ajax({
        url: "/fleetpanal/fleet/product/get/all/api/",
        method: "GET",
        dataType: "json",
        data: {},
        success: function (t) {
            console.log(t);
            const select = document.getElementById("products_list");

            // Clear any existing options (optional)
            select.innerHTML = '';
            // select.innerHTML = '<option value="" selected disabled>Choose Product...</option>';

            // Add new options
            t.forEach(product => {
                const option = document.createElement("option");
                option.value = product.id;
                option.textContent = `${product.name}`;
                option.setAttribute('data-subtext', `💵 ${product.price} E.L`);
                select.appendChild(option);
            });

            // Refresh selectpicker to apply changes
            $('#products_list').selectpicker('refresh');
        },
    });
}
document.getElementById('product_cars_list').addEventListener('change', (event) => {
    // reset views
    $('#products_list').selectpicker('val', '');
    document.getElementById('products_list').setAttribute('disabled', 'true');
    $('#products_list').selectpicker('refresh');
    console.log(event.target.value);

    $.ajax({
        url: "/fleetpanal/fleet/product/get/single/api/",
        method: "GET",
        dataType: "json",
        data: {
            'car_id': event.target.value,
        },
        success: function (t) {
            console.log(t);
            if (t.status == 'not_exists') {
                document.getElementById('products_list').removeAttribute('disabled');
                $('#products_list').selectpicker('refresh');
                swal("Sorry!", "No products found in the selected car.", {
                    icon: "error",
                    buttons: false,
                    timer: 2000
                });
            } else {
                document.getElementById('products_list').value= t.product_id;
                document.getElementById('products_list').removeAttribute('disabled');
                $('#products_list').selectpicker('refresh');
            }
        },
    });
});
// function deleteProduct(product) {
//     console.log(product);
//     swal({
//         title: "Are you sure?",
//         text: "You won't be able to revert this!",
//         icon: "warning",
//         buttons: {
//             confirm: {
//                 text: "Yes, delete it!",
//                 className: "btn btn-success-dark",
//             },
//             cancel: {
//                 visible: true,
//                 className: "btn btn-danger",
//             },
//         },
//     }).then((Delete) => {
//         if (Delete) {
//             // Remove the holiday from the database
//             $.ajax({
//                 url: "/fleetpanal/fleet/product/delete/api/",
//                 method: "GET",
//                 dataType: "json",
//                 data: {
//                     'car_id': document.getElementById('product_cars_list').value,
//                     'product_id': product.split('_')[0],
//                 },
//                 success: function (t) {
//                     console.log(t);
//                     // Remove the limit from the DOM
//                     document.getElementById(`product_${product}`).remove();
//                     // Remove the holiday from the existing_holiday array
//                     existing_product = existing_product.filter(product_id => product_id !== parseInt(product.split('_')[1]));
//                     // Check the remaining limits
//                     var preview_products_data_list = document.getElementById('preview_products_data').children.length;
//                     if (preview_products_data_list < 1) {
//                         document.getElementById('preview_products_data').innerHTML = '';
//                         document.getElementById('preview_products_no_data_msg').classList.remove('d-none');
//                         document.getElementById('preview_products_data').classList.add('d-none');
//                     }
//                     swal({
//                         title: "Deleted!",
//                         text: "Your car product has been deleted.",
//                         icon: "success",
//                         buttons: {
//                             confirm: {
//                                 className: "btn btn-success-dark",
//                             },
//                         },
//                     });
//                 },
//             });
//         } else {
//             swal.close();
//         }
//     });
// }
// function deleteTempProduct(product_id) {
//     document.getElementById(`temp_product_card_${product_id}`).remove();
//     var products_data_length = document.getElementById('products_data').children.length;
//     if (products_data_length < 1) {
//         document.getElementById('product_no_data_msg').classList.remove('d-none');
//         document.getElementById('products_data').classList.add('d-none');
//     }
// }
// document.getElementById('add_product').addEventListener('click', function () {
//     var products_data = document.getElementById('products_data');
//     var products_list = document.getElementById('products_list');
//     var flag = true;

//     if (products_list.selectedOptions.length == 0) {
//         $.notify({
//             icon: 'fas fa-droplet',
//             title: 'Validation Error',
//             message: 'Please choose a product.',
//         }, {
//             type: 'danger',
//             placement: {
//                 from: "top",
//                 align: "right"
//             },
//             time: 1000,
//         });
//         flag = false;
//     } else {
//         flag = true;
//     }

//     if (flag) {
//         var products_options = Array.from(products_list.selectedOptions)
//         for (let option in products_options) {
//             var option_details = products_options[option];
//             console.log(option_details.value);
//             console.log(option_details.text);
//             var product_id = option_details.value;
//             var product_name = option_details.text;
//             var product_price = option_details.dataset.subtext.split(' ')[1];
//             // console.log(product_id);
//             // console.log(product_option);
//             // console.log(product_name);
//             // console.log(product_from);
//             const isProdductExists = existing_product.some(
//                 (product) => product === parseInt(product_id)
//             );
//             if (isProdductExists) {
//                 $.notify({
//                     icon: 'fas fa-droplet',
//                     title: 'Insertion Error',
//                     message: 'Sorry, this product already exists.',
//                 }, {
//                     type: 'danger',
//                     placement: {
//                         from: "top",
//                         align: "right"
//                     },
//                     time: 1000,
//                 });
//             } else if (document.getElementById(`temp_product_card_${product_id}`)) {
//                 $.notify({
//                     icon: 'fas fa-droplet',
//                     title: 'Insertion Error',
//                     message: 'Sorry, this product already exists.',
//                 }, {
//                     type: 'danger',
//                     placement: {
//                         from: "top",
//                         align: "right"
//                     },
//                     time: 1000,
//                 });
//             } else {
//                 products_data.innerHTML += `
//                     <div class="col-4 d-flex justify-content-center align-items-center p-2" id="temp_product_card_${product_id}">
//                         <div class="card w-100 mb-0">
//                             <div class="card-body bg-green-dark" style="border-radius: 8px;color: white;">
//                                 <div class="row mb-2">
//                                     <div class="col-12 d-flex justify-content-start align-items-center">
//                                         <h5 class="m-0">${product_name.toUpperCase()}</h5>
//                                         <button class="btn product-delete-btn" onclick="deleteTempProduct('${product_id}')"><i class="fas fa-xmark"></i></button>
//                                     </div>
//                                 </div>
//                                 <div class="row mb-2">
//                                     <div class="col-12 d-flex justify-content-center align-items-center">
//                                         <h1 class="m-0" style="font-weight: bold;font-size: 40px;">${product_price}</h1>
//                                     </div>
//                                 </div>
//                                 <div class="row mb-2">
//                                     <div class="col-12 d-flex justify-content-end align-items-center">
//                                         <h5 class="m-0">EGP</h5>
//                                     </div>
//                                 </div>
//                             </div>
//                         </div>
//                     </div>
//                     `;
//                 document.getElementById('product_no_data_msg').classList.add('d-none');
//                 products_data.classList.remove('d-none');
//             }
//         }
//     }
// });
document.getElementById('submitProducts').addEventListener('click', () => {
    var product_cars_list = document.getElementById('product_cars_list');
    var products_list = document.getElementById('products_list');
    var flag = true;

    if (product_cars_list.value == '') {
        // product_num.classList.add('bg-danger', 'text-white');
        $.notify({
            icon: 'fas fa-truck-moving',
            title: 'Validation Error',
            message: 'Please choose a car.',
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
        // Create FormData object
        const formData = new FormData();
        // Append values to FormData
        formData.append('car_id', product_cars_list.value);
        formData.append('product_id', products_list.value);
        $.ajax({
            url: "/fleetpanal/fleet/product/add/api/",
            type: 'POST',
            dataType: "json",
            processData: false,  // Don't process the data
            contentType: false,  // Don't set content type
            data: formData,
            headers: {
                'X-CSRFToken': document.getElementById('csrfToken').value,
            },
            success: function (t) {
                // console.log(t);
                if (t.status == 'No Post') {
                    // $.notify({
                    //     icon: 'fas fa-gears',
                    //     title: 'Technical Error',
                    //     message: 'You have to contact with your administrator.',
                    // }, {
                    //     type: 'danger',
                    //     placement: {
                    //         from: "top",
                    //         align: "right"
                    //     },
                    //     time: 1000,
                    // });
                    swal("Technical Error!", "You have to contact with your administrator.", {
                        icon: "error",
                        buttons: false,
                        timer: 2000
                    });
                }
                if (t.status == 'added') {
                    // $.notify({
                    //     icon: 'fas fa-droplet',
                    //     title: 'Submittion Successfully',
                    //     message: 'The product has been submitted successfully.',
                    // }, {
                    //     type: 'success',
                    //     placement: {
                    //         from: "top",
                    //         align: "right"
                    //     },
                    //     time: 1000,
                    // });
                    swal("Thank you", "The products has been changed successfully.", {
                        icon: "success",
                        buttons: false,
                        timer: 2000
                    });
                    document.getElementById('resetProducts').click();
                    document.getElementById("reset").click();
                }
            },
        });
    }
});
document.getElementById('resetProducts').addEventListener('click', () => {
    $('#product_cars_list').selectpicker('val', '');
    $('#products_list').selectpicker('val', '');
    document.getElementById('products_list').setAttribute('disabled', 'true');
    $('#products_list').selectpicker('refresh');
});



// get all stations
// vars
var stationMarkers = [];
var stationMap;

// Listen for tab show events
document.getElementById('line-station-tab').addEventListener('shown.bs.tab', function (e) {
    // This code runs when the Stations tab is shown
    if(!(stationMap instanceof google.maps.Map)) {
        initStationsMap();
    }
});
function initStationsMap() {
    stationMap = new google.maps.Map(document.getElementById("stationMap"), {
        center: { lat: 26.739367357153576, lng: 30.315854742773205 },
        zoom: 4,
        mapId: "Abdullah123888"
    });
}
function buildPinElement(color) {
    const pin = document.createElement("i");
    pin.className = "pin fas fa-location-dot";
    pin.style.color = color;
    pin.style.fontSize = "30px";
    return pin;
}
function addStationMarkers(
    station_long,
    station_lat,
    station_code,
    station_name,
    central_area,
    governorate,
    pin_color,
    station_id,
    car_station_id,
    delete_function_name,
) {
    const marker = new google.maps.marker.AdvancedMarkerElement({
        position: { lat: parseFloat(station_lat), lng: parseFloat(station_long) },
        map: stationMap,
        title: station_name, // Tooltip on hover
        content: buildPinElement(pin_color) // Custom pin element
    });

    // Store marker reference with station ID
    marker.station_id = station_id;
    marker.car_station_id = car_station_id;
    stationMarkers.push(marker);

    // Optional: Add an info window for each marker
    const infoWindow = new google.maps.InfoWindow({
        content: `
            <div class="row mb-1">
                <div class="col-md-12">
                    <span class="text-small text-uppercase fw-bold op-8">CODE ${station_code}</span>
                    <h3 class="fw-bold">${station_name}</h3>
                </div>
            </div>
            <div class="row mb-1">
                <div class="col-md-12">
                    <span class="text-small text-uppercase fw-bold op-8">Address:</span>
                    <h3 class="fw-bold">${central_area} - ${governorate}</h3>
                </div>
            </div>
            <div class="row mb-1">
                <div class="col-md-12">
                    <span class="text-small text-uppercase fw-bold op-8">Position:</span>
                    <h5 class="text-uppercase fw-bold">Lng <i class="fa-solid fa-location-dot me-2"></i> ${station_long}</h5>
                    <h5 class="text-uppercase fw-bold">Lat <i class="fa-solid fa-location-dot me-2"></i> ${station_lat}</h5>
                </div>
            </div>
            <div class="row mb-2">
                <div class="col-md-12">
                    <button class="btn btn-danger w-100 py-2" onclick="${delete_function_name}('${station_id}')">Delete <i class="fas fa-trash ms-2"></i></button>
                </div>
            </div>
        `,
    });

    marker.addListener("gmp-click", () => {
        infoWindow.open(stationMap, marker);
    });
}
function getAllStations() {
    $.ajax({
        url: "/fleetpanal/fleet/station/get/all/api/",
        method: "GET",
        dataType: "json",
        data: {},
        success: function (t) {
            console.log(t);
            const select = document.getElementById("stations_list");

            // Clear any existing options (optional)
            select.innerHTML = '';
            // select.innerHTML = '<option value="" selected disabled>Choose Station...</option>';

            // Add new options
            t.forEach(station => {
                const option = document.createElement("option");
                option.value = station.id;
                option.id = `${station.long} | ${station.lat}`;
                option.textContent = `${station.station_code} | ${station.station_name}`;
                option.setAttribute('data-subtext', `${station.central_area} - ${station.governorate}`);
                select.appendChild(option);
            });

            // Refresh selectpicker to apply changes
            $('#stations_list').selectpicker('refresh');
        },
    });
}
document.getElementById('station_cars_list').addEventListener('change', (event) => {
    // reset views
    // existing_station = [];
    $('#stations_list').selectpicker('val', '');
    document.getElementById('stations_list').setAttribute('disabled', 'true');
    $('#stations_list').selectpicker('refresh');
    document.getElementById('add_station').setAttribute('disabled', 'true');
    // document.getElementById('stationMap').innerHTML = '';
    document.getElementById('stationsView').classList.add('d-none');
    document.getElementById('stationsSVG').classList.remove('d-none');
    stationMarkers.forEach((marker) => {
        marker.map = null;
    });
    stationMarkers = [];

    console.log(event.target.value);
    $.ajax({
        url: "/fleetpanal/fleet/station/get/single/api/",
        method: "GET",
        dataType: "json",
        data: {
            'car_id': event.target.value,
        },
        success: function (t) {
            console.log(t);
            if (t.status == 'not_exists') {
                // document.getElementById('stationMap').classList.add('d-flex', 'justify-content-center', 'align-items-center');
                // document.getElementById('stationMap').innerHTML = `<h4 class="text-center">No Stations Found</h4>`;
                document.getElementById('stationsView').classList.remove('d-none');
                document.getElementById('stationsSVG').classList.add('d-none');

                document.getElementById('stations_list').removeAttribute('disabled');
                document.getElementById('add_station').removeAttribute('disabled');
                $('#stations_list').selectpicker('refresh');
                swal("Sorry!", "No stations found in the selected car.", {
                    icon: "error",
                    buttons: false,
                    timer: 2000
                });
            } else {
                // document.getElementById('stationMap').classList.remove('d-flex', 'justify-content-center', 'align-items-center');
                // document.getElementById('stationMap').innerHTML = ``;

                // const map = new google.maps.Map(document.getElementById("stationMap"), {
                //     center: { lat: t.length > 0 ? parseFloat(t[0].lat) : 0.0, lng: t.length > 0 ? parseFloat(t[0].long) : 0.0 },
                //     zoom: 4,
                //     mapId: "Abdullah123888"
                // });

                // Add markers for each station
                t.forEach(station => {
                    addStationMarkers(
                        station.long,
                        station.lat,
                        station.station_code,
                        station.station_name,
                        station.central_area,
                        station.governorate,
                        '#ff0000',
                        station.id,
                        station.station_id,
                        'deleteStation',
                    );
                    // const marker = new google.maps.marker.AdvancedMarkerElement({
                    //     position: { lat: parseFloat(station.lat), lng: parseFloat(station.long) },
                    //     map: map,
                    //     title: station.station_name, // Tooltip on hover
                    //     content: buildPinElement('#00ff00') // Custom pin element
                    // });

                    // // Store marker reference with station ID
                    // marker.stationId = station.id;
                    // stationMarkers.push(marker);

                    // // Optional: Add an info window for each marker
                    // const infoWindow = new google.maps.InfoWindow({
                    //     content: `
                    //         <div class="row mb-1">
                    //             <div class="col-md-12">
                    //                 <span class="text-small text-uppercase fw-bold op-8">CODE ${station.station_code}</span>
                    //                 <h3 class="fw-bold">${station.station_name}</h3>
                    //             </div>
                    //         </div>
                    //         <div class="row mb-1">
                    //             <div class="col-md-12">
                    //                 <span class="text-small text-uppercase fw-bold op-8">Address:</span>
                    //                 <h3 class="fw-bold">${station.central_area} - ${station.governorate}</h3>
                    //             </div>
                    //         </div>
                    //         <div class="row mb-1">
                    //             <div class="col-md-12">
                    //                 <span class="text-small text-uppercase fw-bold op-8">Position:</span>
                    //                 <h5 class="text-uppercase fw-bold">Lng <i class="fa-solid fa-location-dot me-2"></i> ${station.long}</h5>
                    //                 <h5 class="text-uppercase fw-bold">Lat <i class="fa-solid fa-location-dot me-2"></i> ${station.lat}</h5>
                    //             </div>
                    //         </div>
                    //         <div class="row mb-2">
                    //             <div class="col-md-12">
                    //                 <button class="btn btn-danger w-100 py-2" onclick="deleteStation('${station.id}')">Delete <i class="fas fa-trash ms-2"></i></button>
                    //             </div>
                    //         </div>
                    //     `,
                    // });

                    // marker.addListener("gmp-click", () => {
                    //     infoWindow.open(map, marker);
                    // });

                    // existing_station.push({ 'id': station.id, 'station_id': station.station_id });
                });

                document.getElementById('stationsView').classList.remove('d-none');
                document.getElementById('stationsSVG').classList.add('d-none');
                document.getElementById('stations_list').removeAttribute('disabled');
                $('#stations_list').selectpicker('refresh');
                document.getElementById('add_station').removeAttribute('disabled');
            }
        },
    });
});
function deleteStation(station_id) {
    swal({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",
        buttons: {
            confirm: {
                text: "Yes, delete it!",
                className: "btn btn-success-dark",
            },
            cancel: {
                visible: true,
                className: "btn btn-danger",
            },
        },
    }).then((Delete) => {
        if (Delete) {
            // Remove the station from the database
            $.ajax({
                url: "/fleetpanal/fleet/station/delete/api/",
                method: "GET",
                dataType: "json",
                data: {
                    'car_id': document.getElementById('station_cars_list').value,
                    'station_id': station_id,
                },
                success: function (t) {
                    console.log(t);
                    // Remove the station from the existing_station array
                    // existing_station = existing_station.filter(station => station.id !== parseInt(station_id));
                    // Find the marker by station ID
                    const markerIndex = stationMarkers.findIndex(m => parseInt(m.station_id) === parseInt(station_id));
                    if (markerIndex > -1) {
                        // Remove from map
                        stationMarkers[markerIndex].map = null;
                        // Remove from array
                        stationMarkers.splice(markerIndex, 1);
                    }
                    // // Check the remaining stations
                    // if (stationMarkers.length < 1) {
                    //     // document.getElementById('stationMap').innerHTML = '';
                    //     document.getElementById('stationsView').classList.add('d-none');
                    //     document.getElementById('stationsSVG').classList.remove('d-none');
                    // }
                    swal({
                        title: "Deleted!",
                        text: "Your car station has been deleted.",
                        icon: "success",
                        buttons: {
                            confirm: {
                                className: "btn btn-success-dark",
                            },
                        },
                    });
                    document.getElementById("reset").click();
                },
            });
        } else {
            swal.close();
        }
    });
}
function deleteTempStation(station_id) {
    // Find the marker by station ID
    const markerIndex = stationMarkers.findIndex(m => parseInt(m.station_id) === parseInt(station_id));
    if (markerIndex > -1) {
        // Remove from map
        stationMarkers[markerIndex].map = null;
        // Remove from array
        stationMarkers.splice(markerIndex, 1);
    }
}
document.getElementById('add_station').addEventListener('click', function () {
    var stations_list = document.getElementById('stations_list');
    var flag = true;

    if (stations_list.selectedOptions.length == 0) {
        $.notify({
            icon: 'fas fa-industry',
            title: 'Validation Error',
            message: 'Please choose a station.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    } else {
        flag = true;
    }

    if (flag) {
        var stations_options = Array.from(stations_list.selectedOptions)
        for (let option in stations_options) {
            var option_details = stations_options[option];
            // console.log(option_details.id);
            // console.log(option_details.value);
            // console.log(option_details.text);
            // console.log(option_details.dataset.subtext);
            var station_id = option_details.value;
            var long = option_details.id.split(' | ')[0];
            var lat = option_details.id.split(' | ')[1];
            var station_code = option_details.text.split(' | ')[0];
            var station_name = option_details.text.split(' | ')[1];
            var central_area = option_details.dataset.subtext.split(' - ')[0];
            var governorate = option_details.dataset.subtext.split(' - ')[1];
            // console.log(station_id);
            // console.log(long);
            // console.log(lat);
            // console.log(station_code);
            // console.log(station_name);
            // console.log(central_area);
            // console.log(governorate);

            // Find the marker by station ID
            // Check the remaining stations
            const markerIndex = stationMarkers.findIndex(m => parseInt(m.car_station_id) === parseInt(station_id));
            if (markerIndex > -1) {
                $.notify({
                    icon: 'fas fa-industry',
                    title: 'Insertion Error',
                    message: `Sorry, ${station_name} already exists.`,
                }, {
                    type: 'danger',
                    placement: {
                        from: "top",
                        align: "right"
                    },
                    time: 1000,
                });
            } else {
                addStationMarkers(
                    long,
                    lat,
                    station_code,
                    station_name,
                    central_area,
                    governorate,
                    '#00ff00',
                    station_id,
                    station_id,
                    'deleteTempStation',
                );
            }
        }
    }
});
document.getElementById('submitStations').addEventListener('click', () => {
    var station_cars_list = document.getElementById('station_cars_list');
    // var stations_data = document.getElementById('stations_data');
    var flag = true;

    if (station_cars_list.value == '') {
        // product_num.classList.add('bg-danger', 'text-white');
        $.notify({
            icon: 'fas fa-truck-moving',
            title: 'Validation Error',
            message: 'Please choose a car.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    } else {
        if (stationMarkers.length < 1) {
            // product_num.classList.add('bg-danger', 'text-white');
            $.notify({
                icon: 'fas fa-industry',
                title: 'Submittion Error!',
                message: 'Please enter a station.',
            }, {
                type: 'danger',
                placement: {
                    from: "top",
                    align: "right"
                },
                time: 1000,
            });
            flag = false;
        } else {
            flag = true;
        }
    }

    if (flag) {
        // Create FormData object
        const formData = new FormData();
        // Append values to FormData
        formData.append('car_id', station_cars_list.value);
        Array.from(stationMarkers || []).forEach((marker) => {
            if (parseInt(marker.car_station_id) === parseInt(marker.station_id)) {
                formData.append('stations', marker.station_id);
            }
        });
        $.ajax({
            url: "/fleetpanal/fleet/station/add/api/",
            type: 'POST',
            dataType: "json",
            processData: false,  // Don't process the data
            contentType: false,  // Don't set content type
            data: formData,
            headers: {
                'X-CSRFToken': document.getElementById('csrfToken').value,
            },
            success: function (t) {
                // console.log(t);
                if (t.status == 'No Post') {
                    // $.notify({
                    //     icon: 'fas fa-gears',
                    //     title: 'Technical Error',
                    //     message: 'You have to contact with your administrator.',
                    // }, {
                    //     type: 'danger',
                    //     placement: {
                    //         from: "top",
                    //         align: "right"
                    //     },
                    //     time: 1000,
                    // });
                    swal("Technical Error!", "You have to contact with your administrator.", {
                        icon: "error",
                        buttons: false,
                        timer: 2000
                    });
                }
                if (t.status == 'added') {
                    // $.notify({
                    //     icon: 'fas fa-droplet',
                    //     title: 'Submittion Successfully',
                    //     message: 'The product has been submitted successfully.',
                    // }, {
                    //     type: 'success',
                    //     placement: {
                    //         from: "top",
                    //         align: "right"
                    //     },
                    //     time: 1000,
                    // });
                    swal("Thank you", "The stations has been submitted successfully.", {
                        icon: "success",
                        buttons: false,
                        timer: 2000
                    });
                    document.getElementById('resetStations').click();
                    document.getElementById("reset").click();
                }
            },
        });
    }
});
document.getElementById('resetStations').addEventListener('click', () => {
    $('#station_cars_list').selectpicker('val', '');
    document.getElementById('stationsView').classList.add('d-none');
    document.getElementById('stationsSVG').classList.remove('d-none');
    $('#stations_list').selectpicker('val', '');
    document.getElementById('stations_list').setAttribute('disabled', 'true');
    $('#stations_list').selectpicker('refresh');
    document.getElementById('add_station').setAttribute('disabled', 'true');
    stationMarkers.forEach((marker) => {
        marker.map = null;
    });
    stationMarkers = [];
});



// get all drivers
// vars
existing_driver = [];

function getAllDrivers() {
    $.ajax({
        url: "/fleetpanal/fleet/driver/get/all/api/",
        method: "GET",
        dataType: "json",
        data: {},
        success: function (t) {
            console.log(t);
            const select = document.getElementById("drivers_list");

            // Clear any existing options (optional)
            select.innerHTML = '';
            // select.innerHTML = '<option value="" selected disabled>Choose driver...</option>';

            // Add new options
            t.forEach(driver => {
                const option = document.createElement("option");
                option.id = `${driver.imageUrl} | ${driver.imageAlt} | ${driver.full_name} | ${driver.national_id} | ${driver.age} | ${driver.phone_number} | ${driver.is_activated}`;
                option.value = driver.id;
                option.textContent = `${driver.full_name} | ${driver.national_id}`;
                option.setAttribute('data-content', `<img class="avatar avatar-xs avatar-img rounded-circle me-2" src="${driver.imageUrl}" alt="${driver.imageAlt}" /> ${driver.full_name} | ${driver.national_id} | age: ${driver.age} | phone: ${driver.phone_number} | status: ${driver.is_activated ? 'Active' : 'Inactive'}`);
                // option.setAttribute('data-subtext', `age: ${driver.age} | phone: ${driver.phone_number} | status: ${driver.is_activated ? 'Active' : 'Inactive'}`);
                select.appendChild(option);
            });

            // Refresh selectpicker to apply changes
            $('#drivers_list').selectpicker('refresh');
        },
    });
}
document.getElementById('driver_cars_list').addEventListener('change', (event) => {
    // reset views
    existing_driver = [];
    $('#drivers_list').selectpicker('val', '');
    document.getElementById('drivers_list').setAttribute('disabled', 'true');
    $('#drivers_list').selectpicker('refresh');
    document.getElementById('add_driver').setAttribute('disabled', 'true');
    document.getElementById('drivers_data').innerHTML = '';
    document.getElementById('drivers_data').classList.add('d-none');
    document.getElementById('driver_no_data_msg').classList.remove('d-none');

    console.log(event.target.value);
    $.ajax({
        url: "/fleetpanal/fleet/driver/get/single/api/",
        method: "GET",
        dataType: "json",
        data: {
            'car_id': event.target.value,
        },
        success: function (t) {
            console.log(t);
            if (t.status == 'not_exists') {
                document.getElementById('preview_drivers_data').innerHTML = '';
                document.getElementById('preview_drivers_no_data_msg').classList.remove('d-none');
                document.getElementById('preview_drivers_data').classList.add('d-none');

                document.getElementById('driversSVG').classList.add('d-none');
                document.getElementById('driversView').classList.remove('d-none');
                document.getElementById('drivers_list').removeAttribute('disabled');
                document.getElementById('add_driver').removeAttribute('disabled');
                $('#drivers_list').selectpicker('refresh');
                swal("Sorry!", "No drivers found in the selected car.", {
                    icon: "error",
                    buttons: false,
                    timer: 2000
                });
            } else {
                var temp_list = ``;
                t.forEach((driver) => {
                    temp_list += `
                    <div class="col-10 d-flex justify-content-center align-items-center p-2" id="driver_${driver.id}_${driver.driver_id}">
                        <div class="card card-green-dark bg-secondary-gradient w-100 mb-0">
                            <div class="card-body bubble-shadow">
                                <div class="row mb-4">
                                    <div class="col-4 avatar ${driver.is_activated ? 'avatar-online' : 'avatar-offline'} p-0 ms-3">
                                        <img class="avatar-img rounded-circle" src="${driver.imageUrl}" alt="${driver.imageAlt}">
                                    </div>
                                    <div class="col-8">
                                        <div class="text-small text-uppercase fw-bold op-8">
                                            National ID
                                        </div>
                                        <h5 class="fw-bold mb-1">${driver.national_id}</h5>
                                        <button class="btn driver-delete-btn" onclick="deleteDriver('${driver.id}_${driver.driver_id}')"><i class="fas fa-xmark"></i></button>
                                    </div>
                                </div>
                                <div class="row pt-2 pb-2">
                                    <div class="col-8 pe-0">
                                        <h5 class="fw-bold mb-1">${driver.full_name}</h5>
                                        <div class="text-small text-uppercase fw-bold op-8">
                                            <i class="fa-solid fa-mobile-screen me-2"></i> ${driver.phone_number}
                                        </div>
                                    </div>
                                    <div class="col-4 ps-0 text-end">
                                        <h5 class="fw-bold mb-1">${driver.age}</h5>
                                        <div class="text-small text-uppercase fw-bold op-8">
                                            Age
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    `;
                    existing_driver.push(driver.driver_id);
                });
                document.getElementById('preview_drivers_data').innerHTML = temp_list;
                document.getElementById('preview_drivers_no_data_msg').classList.add('d-none');
                document.getElementById('preview_drivers_data').classList.remove('d-none');

                document.getElementById('driversSVG').classList.add('d-none');
                document.getElementById('driversView').classList.remove('d-none');

                document.getElementById('drivers_list').removeAttribute('disabled');
                $('#drivers_list').selectpicker('refresh');
                document.getElementById('add_driver').removeAttribute('disabled');
            }
        },
    });
});
function deleteDriver(driver) {
    console.log(driver);
    swal({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",
        buttons: {
            confirm: {
                text: "Yes, delete it!",
                className: "btn btn-success-dark",
            },
            cancel: {
                visible: true,
                className: "btn btn-danger",
            },
        },
    }).then((Delete) => {
        if (Delete) {
            // Remove the holiday from the database
            $.ajax({
                url: "/fleetpanal/fleet/driver/delete/api/",
                method: "GET",
                dataType: "json",
                data: {
                    'car_id': document.getElementById('driver_cars_list').value,
                    'driver_id': driver.split('_')[0],
                },
                success: function (t) {
                    console.log(t);
                    // Remove the limit from the DOM
                    document.getElementById(`driver_${driver}`).remove();
                    // Remove the holiday from the existing_holiday array
                    existing_driver = existing_driver.filter(driver_id => driver_id !== parseInt(driver.split('_')[1]));
                    // Check the remaining limits
                    var preview_drivers_data_list = document.getElementById('preview_drivers_data').children.length;
                    if (preview_drivers_data_list < 1) {
                        document.getElementById('preview_drivers_data').innerHTML = '';
                        document.getElementById('preview_drivers_no_data_msg').classList.remove('d-none');
                        document.getElementById('preview_drivers_data').classList.add('d-none');
                    }
                    swal({
                        title: "Deleted!",
                        text: "Your car driver has been deleted.",
                        icon: "success",
                        buttons: {
                            confirm: {
                                className: "btn btn-success-dark",
                            },
                        },
                    });
                },
            });
        } else {
            swal.close();
        }
    });
}
function deleteTempDriver(driver_id) {
    document.getElementById(`temp_driver_card_${driver_id}`).remove();
    var drivers_data_length = document.getElementById('drivers_data').children.length;
    if (drivers_data_length < 1) {
        document.getElementById('driver_no_data_msg').classList.remove('d-none');
        document.getElementById('drivers_data').classList.add('d-none');
    }
}
document.getElementById('add_driver').addEventListener('click', function () {
    var drivers_data = document.getElementById('drivers_data');
    var drivers_list = document.getElementById('drivers_list');
    var flag = true;

    if (drivers_list.selectedOptions.length == 0) {
        $.notify({
            icon: 'fas fa-id-card',
            title: 'Validation Error',
            message: 'Please choose a driver.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    } else {
        flag = true;
    }

    if (flag) {
        var drivers_options = Array.from(drivers_list.selectedOptions)
        for (let option in drivers_options) {
            var option_details = drivers_options[option].id.split(' | ');
            var driver_id = drivers_options[option].value;
            var imageUrl = option_details[0];
            var imageAlt = option_details[1];
            var full_name = option_details[2];
            var national_id = option_details[3];
            var age = option_details[4];
            var phone_number = option_details[5];
            var is_activated = option_details[6];

            const isDriverExists = existing_driver.some(
                (driver) => driver === parseInt(driver_id)
            );
            if (isDriverExists) {
                $.notify({
                    icon: 'fas fa-id-card',
                    title: 'Insertion Error',
                    message: 'Sorry, this driver already exists.',
                }, {
                    type: 'danger',
                    placement: {
                        from: "top",
                        align: "right"
                    },
                    time: 1000,
                });
            } else if (document.getElementById(`temp_driver_card_${driver_id}`)) {
                $.notify({
                    icon: 'fas fa-id-card',
                    title: 'Insertion Error',
                    message: 'Sorry, this driver already exists.',
                }, {
                    type: 'danger',
                    placement: {
                        from: "top",
                        align: "right"
                    },
                    time: 1000,
                });
            } else {
                drivers_data.innerHTML += `
                    <div class="col-6 d-flex justify-content-center align-items-center p-2" id="temp_driver_card_${driver_id}">
                        <div class="card card-green-dark bg-secondary-gradient w-100 mb-0">
                            <div class="card-body bubble-shadow">
                                <div class="row mb-4">
                                    <div class="col-4 avatar ${is_activated ? 'avatar-online' : 'avatar-offline'} p-0 ms-3">
                                        <img class="avatar-img rounded-circle" src="${imageUrl}" alt="${imageAlt}">
                                    </div>
                                    <div class="col-8">
                                        <div class="text-small text-uppercase fw-bold op-8">
                                            National ID
                                        </div>
                                        <span class="fw-bold mb-1">${national_id}</span>
                                        <button class="btn driver-delete-btn" onclick="deleteTempDriver('${driver_id}')"><i class="fas fa-xmark"></i></button>
                                    </div>
                                </div>
                                <div class="row pt-2 pb-2">
                                    <div class="col-8 pe-0">
                                        <span class="fw-bold mb-1">${full_name}</span>
                                        <div class="text-small text-uppercase fw-bold op-8">
                                            <i class="fa-solid fa-mobile-screen me-2"></i> ${phone_number}
                                        </div>
                                    </div>
                                    <div class="col-4 ps-0 text-end">
                                        <span class="fw-bold mb-1">${age}</span>
                                        <div class="text-small text-uppercase fw-bold op-8">
                                            Age
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    `;
                document.getElementById('driver_no_data_msg').classList.add('d-none');
                drivers_data.classList.remove('d-none');
            }
        }
    }
});
document.getElementById('submitDrivers').addEventListener('click', () => {

    var driver_cars_list = document.getElementById('driver_cars_list');
    var drivers_data = document.getElementById('drivers_data');
    var flag = true;

    if (driver_cars_list.value == '') {
        // driver_num.classList.add('bg-danger', 'text-white');
        $.notify({
            icon: 'fas fa-truck-moving',
            title: 'Validation Error',
            message: 'Please choose a car.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    } else {
        if (drivers_data.children.length < 1) {
            // driver_num.classList.add('bg-danger', 'text-white');
            $.notify({
                icon: 'fas fa-id-card',
                title: 'Submittion Error!',
                message: 'Please enter a driver.',
            }, {
                type: 'danger',
                placement: {
                    from: "top",
                    align: "right"
                },
                time: 1000,
            });
            flag = false;
        } else {
            flag = true;
        }
    }

    if (flag) {
        // Create FormData object
        const formData = new FormData();
        // Append values to FormData
        formData.append('car_id', driver_cars_list.value);
        Array.from(drivers_data?.children || []).forEach((driver) => {
            formData.append('drivers', driver.id.split('_')[3]);
        });
        $.ajax({
            url: "/fleetpanal/fleet/driver/add/api/",
            type: 'POST',
            dataType: "json",
            processData: false,  // Don't process the data
            contentType: false,  // Don't set content type
            data: formData,
            headers: {
                'X-CSRFToken': document.getElementById('csrfToken').value,
            },
            success: function (t) {
                // console.log(t);
                if (t.status == 'No Post') {
                    // $.notify({
                    //     icon: 'fas fa-gears',
                    //     title: 'Technical Error',
                    //     message: 'You have to contact with your administrator.',
                    // }, {
                    //     type: 'danger',
                    //     placement: {
                    //         from: "top",
                    //         align: "right"
                    //     },
                    //     time: 1000,
                    // });
                    swal("Technical Error!", "You have to contact with your administrator.", {
                        icon: "error",
                        buttons: false,
                        timer: 2000
                    });
                }
                if (t.status == 'added') {
                    // $.notify({
                    //     icon: 'fas fa-droplet',
                    //     title: 'Submittion Successfully',
                    //     message: 'The driver has been submitted successfully.',
                    // }, {
                    //     type: 'success',
                    //     placement: {
                    //         from: "top",
                    //         align: "right"
                    //     },
                    //     time: 1000,
                    // });
                    swal("Thank you", "The drivers has been submitted successfully.", {
                        icon: "success",
                        buttons: false,
                        timer: 2000
                    });
                    document.getElementById('resetDrivers').click();
                    document.getElementById("reset").click();
                }
            },
        });
    }
});
document.getElementById('resetDrivers').addEventListener('click', () => {
    existing_driver = [];
    $('#driver_cars_list').selectpicker('val', '');
    document.getElementById('preview_drivers_data').innerHTML = '';
    document.getElementById('preview_drivers_data').classList.add('d-none');
    document.getElementById('preview_drivers_no_data_msg').classList.remove('d-none');
    document.getElementById('driversView').classList.add('d-none');
    document.getElementById('driversSVG').classList.remove('d-none');
    $('#drivers_list').selectpicker('val', '');
    document.getElementById('drivers_list').setAttribute('disabled', 'true');
    $('#drivers_list').selectpicker('refresh');
    document.getElementById('add_driver').setAttribute('disabled', 'true');
    document.getElementById('drivers_data').innerHTML = '';
    document.getElementById('drivers_data').classList.add('d-none');
    document.getElementById('driver_no_data_msg').classList.remove('d-none');
});





$(function () {
    getAllCars();
    getAllLimits();
    getAllHolidays();
    getAllProducts();
    getAllStations();
    getAllDrivers();
});

