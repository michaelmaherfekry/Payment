document.getElementById('stations_list').addEventListener('change', (event)=>{
    document.querySelector('#pre_pumps_list i').className = 'spinner-border';
    $('#pumps_list').empty();
    $('#pumps_list').attr('disabled', 'true');
    $('#pumps_list').selectpicker('refresh');
    console.log(event.target.value);
    $.ajax({
        url: "/adminpanal/pos/stations/single/api/",
        method: "GET",
        dataType: "json",
        data: {
            'station_id': event.target.value,
        },
        success: function (t) {
            console.log(t);
            if(t.status == 'not_exists'){
                swal("Sorry!", "No pumps found in the selected station.", {
                    icon: "error",
                    buttons: false,
                    timer: 2000
                });
            }else{
                const select = document.getElementById("pumps_list");

                // Clear any existing options (optional)
                select.innerHTML = '';

                // Add new options
                t.forEach(pump => {
                    const option = document.createElement("option");
                    option.value = pump.id;
                    option.textContent = pump.number;
                    select.appendChild(option);
                });

                // Refresh selectpicker to apply changes
                $('#pumps_list').removeAttr('disabled');
                $('#pumps_list').selectpicker('refresh');
                document.querySelector('#pre_pumps_list i').className = 'fas fa-gas-pump';
            }
        },
    });
});

document.getElementById('submitPOS').addEventListener('click', () => {
    var android_id = document.getElementById('android_id');
    var stations_list = document.getElementById('stations_list');
    var pumps_list = document.getElementById('pumps_list');
    const selectedPumps = Array.from(pumps_list.selectedOptions).map(option => option.value);
    var flag = true;

    if (android_id.value == '') {
        // product_num.classList.add('bg-danger', 'text-white');
        $.notify({
            icon: 'fa-brands fa-android',
            title: 'Submission Error!',
            message: 'Please enter a valid android id.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    }else{
        const android_id_Regex = /^[A-Z]{3}[1-9](?:\.[0-9]{6})?\.[0-9]{3}(?:\.[A-Z0-9]{2})?$/;
        if (!android_id_Regex.test(android_id.value)) {
            // product_num.classList.add('bg-danger', 'text-white');
            $.notify({
                icon: 'fa-brands fa-android',
                title: 'Submission Error!',
                message: `Please enter a valid android id for examples: SKQ1.211019.001`,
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
    }
    if (stations_list.value == '') {
        // product_num.classList.add('bg-danger', 'text-white');
        $.notify({
            icon: 'fas fa-industry',
            title: 'Submission Error!',
            message: 'Please choose a station first.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    }else{
        if(selectedPumps.length < 1){
            // product_num.classList.add('bg-danger', 'text-white');
            $.notify({
                icon: 'fas fa-gas-pump',
                title: 'Submission Error!',
                message: 'Please choose a pump/s first.',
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
    }

    if (flag) {
        // Create FormData object
        const formData = new FormData();
        // Append values to FormData
        formData.append('android_id', android_id.value);
        formData.append('station_id', stations_list.value);
        selectedPumps.forEach((pump)=>{
            formData.append('pumps_ids', pump);
        });
        $.ajax({
            url: "/adminpanal/pos/add/api/",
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
                    swal("Technical Error!", "You have to contact with your administrator.", {
                        icon: "error",
                        buttons: false,
                        timer: 2000
                    });
                }
                if (t.status == 'exists') {
                    swal("Submission Error!", "The pos has been submitted already.", {
                        icon: "error",
                        buttons: false,
                        timer: 2000
                    });
                }
                if (t.status == 'added') {
                    swal("Thank you", "The pos has been submitted successfully.", {
                        icon: "success",
                        buttons: false,
                        timer: 2000
                    });
                    document.getElementById('resetPOS').click();
                    document.getElementById("reset").click();
                }
            },
        });
    }
});


document.getElementById('resetPOS').addEventListener('click', () => {
    $('#pumps_list').empty();
    $('#pumps_list').attr('disabled', 'true');
    $('#pumps_list').selectpicker('refresh');
    $('#stations_list').selectpicker('val', '');
    document.getElementById('android_id').value = '';
});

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

// //Define variables for input elements
// var fieldEl = document.getElementById("filter_field");
// var typeEl = document.getElementById("filter_type");
// var valueEl = document.getElementById("filter_value");


// //Trigger setFilter function with correct parameters
// function updateFilter() {
//     var filterVal = fieldEl.options[fieldEl.selectedIndex].value;
//     var typeVal = typeEl.options[typeEl.selectedIndex].value;

//     var filter = filterVal;

//     if (filterVal) {
//         table.setFilter(filter, typeVal, valueEl.value);
//     }
// }

// //Update filters on value change
// document.getElementById("filter_field").addEventListener("change", updateFilter);
// document.getElementById("filter_type").addEventListener("change", updateFilter);
// document.getElementById("filter_value").addEventListener("keyup", updateFilter);

// //Clear filters on "Clear Filters" button click
// document.getElementById("filter_clear").addEventListener("click", function () {
//     fieldEl.value = "";
//     typeEl.value = "";
//     valueEl.value = "";

//     table.clearFilter();
// });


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



// Define column configurations with headerMenu
function defaultColumns() {
    return [
        { title: "ID", field: "id", hozAlign: "start", sorter: "number", headerMenu: headerMenu },
        { title: "Android ID", field: "android_id", hozAlign: "start", sorter: "string", headerMenu: headerMenu },
        {
            title: "Status",
            field: "status",
            hozAlign: "start",
            sorter: "string",
            formatter: function (cell, formatterParams) {
                var status = cell.getValue();
                if (status == 'created') {
                    return `<span class="badge btn-blue-dark py-2 px-4 text-white rounded-pill">New<i class="fas fa-plug-circle-plus ms-2"></i></span>`;
                } else if (status == 'offline') {
                    return `<span class="badge bg-danger py-2 px-4 text-white rounded-pill">Offline<i class="fas fa-plug-circle-xmark ms-2"></i></span>`;
                } else {
                    return `<span class="badge btn-success-dark py-2 px-4 text-white rounded-pill">Online<i class="fas fa-plug-circle-bolt ms-2"></i></span>`;
                }
            },
            headerMenu: headerMenu },
        {
            title: "Last Connection", field: "last_connection", hozAlign: "start", sorter: "datetime", sorterParams: {
                format: "yyyy-MM-dd HH:mm:ss",
                alignEmptyValues: "top",
            }, headerMenu: headerMenu
        },
        {
            title: "Pump",
            field: "pump",
            hozAlign: "start",
            sorter: "number",
            formatter: function (cell, formatterParams) {
                var pos_id = cell.getValue();
                return `<button class="btn btn-success-dark btn-border py-1 px-4" onclick="pumpsViewModal('${pos_id}')">
                            Pumps <i class="fas fa-gas-pump ms-2"></i>
                        </button>`;
            },
            headerMenu: headerMenu,
            print: false,
            download: false
        },
        { title: "Station Code", field: "station_code", hozAlign: "start", sorter: "number", headerMenu: headerMenu },
        { title: "Station Name", field: "station_name", hozAlign: "start", sorter: "string", headerMenu: headerMenu },
        {
            title: "Creation Date", field: "timestamp", hozAlign: "start", sorter: "datetime", sorterParams: {
                format: "yyyy-MM-dd HH:mm:ss",
                alignEmptyValues: "top",
            }, headerMenu: headerMenu
        },
    ];
}


// Initial Table Configuration Function
function createTable() {
    const domain = new URL(window.location.href);
    const port = domain.port ? `:${domain.port}` : ''; // Add port only if it exists
    const ajaxURL = `${domain.protocol}//${domain.hostname}${port}/adminpanal/pos/view/api/`;
    return new Tabulator("#pos_table", {
        layout: "fitColumns",          // Fit columns to the table width
        responsiveLayout: "hide",       // Hide columns that don’t fit
        height: window.innerHeight / 2,
        printAsHtml: true,
        printStyled: true,
        textDirection: "ltr",
        // groupBy: ["station_name", "status"],
        // groupStartOpen: true,
        // groupToggleElement: "header",
        // groupHeaderPrint: function(value, count, data, group){
        //     return value;
        // },
        // groupHeaderDownload: function(value, count, data, group){
        //     return value;
        // },
        // downloadRowRange: "all",
        printHeader: `
        <div class="row mt-4 mb-4">
            <div class="col-12 d-flex justify-content-center align-items-center">
                <h1>Point of Sale Table</h1>
            </div>
        </div>
        <hr>`,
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
        placeholder: "No Point of Sale Data",
        // selectableRows: true,
        paginationSize: 10,
        columnDefaults: {
            tooltip: true,
        },
        langs: {
            "ar-eg": {
                "columns": {
                    "id": "مسلسل",
                    "android_id": "رقم الجهاز",
                    "status": "الحالة",
                    "last_connection": "اخر اتصال",
                    "pump": "رقم المضخة",
                    "station_code": "كود المحطة",
                    "station_name": "اسم المحطة",
                    "timestamp": "تاريخ الانشاء",
                },
            }
        },
        columns: defaultColumns(),
        initialSort: [{ column: "timestamp", dir: "desc" }], // Sort by newest first
    });
}

var table = createTable();



// var table = new Tabulator("#pos_table", {
//     layout: "fitColumns",          // Fit columns to the table width
//     responsiveLayout: "hide",       // Hide columns that don’t fit
//     height: window.innerHeight / 2,
//     printAsHtml: true,
//     printStyled: true,
//     // autoColumns:true,
//     // printRowRange: "all",
//     // textDirection: "rtl",
//     printHeader: `
//     <div class="row mt-4 mb-4">
//         <div class="col-12 d-flex justify-content-center align-items-center">
//             <h1>Products Table</h1>
//         </div>
//     </div>
//     <hr>
//     `,
//     printFooter: `
//     <div class="row mt-4">
//         <div class="col-12 d-flex justify-content-center align-items-center">
//             <img src='/static/img/gts-logo.png' alt='gts-logo' style="width: 50%;height: 100%;" />
//         </div>
//     </div>
//     `,
//     // clipboard: true,
//     // clipboardPasteAction: "replace",
//     // resizableRows: true,
//     // resizableRowGuide: true,
//     // resizableColumnGuide: true,
//     // movableColumns: true,
//     ajaxURL: "http://127.0.0.1:8000/adminpanal/product/view/api/",
//     ajaxParams: { page: 1, size: 10 },  // Start with page 1 and size 3
//     progressiveLoad: "scroll",      // Enable progressive loading with scroll
//     placeholder: "No Product Data",
//     selectableRows: true, //make rows selectable
//     // addRowPos: "top",
//     // history: true,
//     paginationSize: 10,
//     columnDefaults: {
//         tooltip: true,
//     },
//     langs: {
//         "ar-eg": { //French language definition
//             "columns": {
//                 "id": "مسلسل",
//                 "number": "الرقم",
//                 "name": "الاسم",
//                 "price": "السعر",
//                 "timestamp": "تاريخ الانشاء",
//             },
//         }
//     },
//     columns: [
//         { title: "ID", field: "id", hozAlign: "start", sorter: "number", headerMenu: headerMenu },
//         { title: "Number", field: "number", hozAlign: "start", sorter: "number", headerMenu: headerMenu },
//         { title: "Name", field: "name", hozAlign: "start", sorter: "string", headerMenu: headerMenu },
//         { title: "Price", field: "price", hozAlign: "start", sorter: "number", headerMenu: headerMenu },
//         { title: "Timestamp", field: "timestamp", hozAlign: "start", sorter: "datetime", headerMenu: headerMenu },
//     ],
// });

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
                title: "Point Of Sale Data", //add title to report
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
    // document.getElementById("pos_table").setAttribute("dir", "rtl");
});

//set default locale
document.getElementById("lang_default").addEventListener("click", function () {
    table.setLocale("");
    table.setColumns(defaultColumns());  // Reload columns to apply headerMenu
    // document.getElementById("pos_table").setAttribute("dir", "ltr");
});


function pumpsViewModal(pos_id) {
    console.log(pos_id);
    // Open the modal with specific options
    $.ajax({
        url: "/adminpanal/pos/pumps/api/",
        method: "GET",
        dataType: "json",
        data: {
            'pos_id': pos_id,
        },
        success: function (t) {
            console.log(t);
            if(t.status == 'pos_error'){
                swal("Sorry!", "No point of sale data found.", {
                    icon: "error",
                    buttons: false,
                    timer: 2000
                });
            }else{
                document.getElementById('pumpsModalGroupName').innerHTML = `${t.android_id} Pumps #${t.pumps.length}`;
                var pumpsModalOL = document.getElementById('pumpsModalOL');
                var tempList = ``;
                if(t.pumps.length > 0){
                    t.pumps.forEach((pump) => {
                        tempList += `
                        <li class="list-group-item d-flex justify-content-between align-items-start">
                            <div class="ms-2 me-auto">
                                <div class="fw-bold">${pump.number}</div>
                                ${pump.timestamp}
                            </div>
                            <span class="badge btn-success-dark btn-border rounded-pill">${t.station_code}</span>
                        </li>`;
                    });
                }else{
                    tempList = `
                        <li class="d-flex justify-content-between align-items-start">
                            <div class="ms-2 me-auto">
                                <div class="fw-bold">Note</div>
                                No pump/s assigned yet to this point of sale.
                            </div>
                        </li>`;
                }
                pumpsModalOL.innerHTML = tempList;
                $('#pumpsModal').modal('show');
            }
        },
    });
}


function getAllStations() {
    $.ajax({
        url: "/adminpanal/pos/stations/all/api/",
        method: "GET",
        dataType: "json",
        data: {},
        success: function (t) {
            console.log(t);
            const select = document.getElementById("stations_list");
            const editSelect = document.getElementById("e_stations_list");
            const deleteSelect = document.getElementById("d_stations_list");

            // Clear any existing options (optional)
            select.innerHTML = '<option value="" selected disabled>Choose station...</option>';
            editSelect.innerHTML = '<option value="" selected disabled>Choose station...</option>';
            deleteSelect.innerHTML = '<option value="" selected disabled>Choose station...</option>';

            // Add new options
            t.forEach(station => {
                const option1 = document.createElement("option");
                option1.value = station.id;
                option1.textContent = `${station.station_code} - ${station.station_name}`;
                select.appendChild(option1);

                const option2 = document.createElement("option");
                option2.value = station.id;
                option2.textContent = `${station.station_code} - ${station.station_name}`;
                editSelect.appendChild(option2);

                const option3 = document.createElement("option");
                option3.value = station.id;
                option3.textContent = `${station.station_code} - ${station.station_name}`;
                deleteSelect.appendChild(option3);
            });

            // Refresh selectpicker to apply changes
            $('#stations_list').selectpicker('refresh');
            $('#e_stations_list').selectpicker('refresh');
            $('#d_stations_list').selectpicker('refresh');
        },
    });
}


$(function () {
    getAllStations();
});


document.getElementById('e_stations_list').addEventListener('change', (event)=>{
    document.querySelector('#pre_e_pos_list i').className = 'spinner-border';
    document.getElementById("e_pos_list").innerHTML = '<option value="" selected disabled>Choose POS...</option>';
    document.getElementById("e_android_id").value = '';
    document.getElementById("e_android_id").setAttribute('disabled', 'true');
    $('#e_pos_list').selectpicker('val', '');
    $('#e_pos_list').attr('disabled', 'true');
    $('#e_pos_list').selectpicker('refresh');
    $('#e_pumps_list').selectpicker('val', '');
    $('#e_pumps_list').attr('disabled', 'true');
    $('#e_pumps_list').selectpicker('refresh');
    console.log(event.target.value);
    $.ajax({
        url: "/adminpanal/pos/all/api/",
        method: "GET",
        dataType: "json",
        data: {
            'station_id': event.target.value,
        },
        success: function (t) {
            console.log(t);
            if(t.status == 'not_exists'){
                swal("Sorry!", "No POS/s found in the selected station.", {
                    icon: "error",
                    buttons: false,
                    timer: 2000
                });
            }else{
                const select = document.getElementById("e_pos_list");
                const e_pumps_select = document.getElementById("e_pumps_list");

                // Clear any existing options (optional)
                select.innerHTML = '<option value="" selected disabled>Choose POS...</option>';
                e_pumps_select.innerHTML = '';

                // Add new options
                t.poses.forEach(pos => {
                    const option = document.createElement("option");
                    option.value = pos.id;
                    option.textContent = pos.android_id;
                    option.setAttribute("data-subtext", `Status: ${pos.status} | Pumps #${pos.pumps}`);
                    select.appendChild(option);
                });

                // Add new options
                t.pumps.forEach(pump => {
                    const option = document.createElement("option");
                    option.value = pump.id;
                    option.textContent = pump.number;
                    e_pumps_select.appendChild(option);
                });

                // Refresh selectpicker to apply changes
                $('#e_pos_list').removeAttr('disabled');
                $('#e_pos_list').selectpicker('refresh');
            }
            document.querySelector('#pre_e_pos_list i').className = 'fas fa-mobile-screen fs-4';
        },
    });
});

document.getElementById('e_pos_list').addEventListener('change', (event)=>{
    document.querySelector('#pre_e_android_id i').className = 'spinner-border';
    document.querySelector('#pre_e_pumps_list i').className = 'spinner-border';
    document.getElementById("e_android_id").value = '';
    $('#e_pumps_list').select('val', '');
    $('#e_pumps_list').attr('disabled', 'true');
    $('#e_pumps_list').selectpicker('refresh');
    console.log(event.target.value);
    $.ajax({
        url: "/adminpanal/pos/pumps/single/api/",
        method: "GET",
        dataType: "json",
        data: {
            'pos_id': event.target.value,
            'station_id': document.getElementById('e_stations_list').value,
        },
        success: function (t) {
            console.log(t);
            document.getElementById('e_android_id').value = t.android_id;
            document.getElementById('e_android_id').removeAttribute('disabled', 'true');
            document.querySelector('#pre_e_android_id i').className = 'fa-brands fa-android';

            // Refresh selectpicker to apply changes
            $('#e_pumps_list').selectpicker('val', t.pumps);
            $('#e_pumps_list').removeAttr('disabled');
            $('#e_pumps_list').selectpicker('refresh');
            document.querySelector('#pre_e_pumps_list i').className = 'fas fa-gas-pump';
        },
    });
});


document.getElementById('submitEditPOS').addEventListener('click', () => {
    var e_stations_list = document.getElementById('e_stations_list');
    var e_pos_list = document.getElementById('e_pos_list');
    var e_android_id = document.getElementById('e_android_id');
    var e_pumps_list = document.getElementById('e_pumps_list');
    var selectedPumps = Array.from(e_pumps_list.selectedOptions).map(option => option.value);
    var flag = true;

    if (e_stations_list.value == '') {
        $.notify({
            icon: 'fas fa-industry',
            title: 'Submission Error!',
            message: 'Please choose a station first!',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    }else{
        if (e_pos_list.value == '') {
            $.notify({
                icon: 'fas fa-mobile-screen',
                title: 'Submission Error!',
                message: 'Please choose a pos first!',
            }, {
                type: 'danger',
                placement: {
                    from: "top",
                    align: "right"
                },
                time: 1000,
            });
            flag = false;
        }else{
            if (e_android_id.value == '') {
                $.notify({
                    icon: 'fa-brands fa-android',
                    title: 'Submission Error!',
                    message: 'Please enter a pos android id',
                }, {
                    type: 'danger',
                    placement: {
                        from: "top",
                        align: "right"
                    },
                    time: 1000,
                });
                flag = false;
            }else{
                const android_id_Regex = /^[A-Z]{3}[1-9](?:\.[0-9]{6})?\.[0-9]{3}(?:\.[A-Z0-9]{2})?$/;
                if (!android_id_Regex.test(e_android_id.value)) {
                    // product_num.classList.add('bg-danger', 'text-white');
                    $.notify({
                        icon: 'fa-brands fa-android',
                        title: 'Submission Error!',
                        message: `Please enter a valid android id for examples: SKQ1.211019.001`,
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
            }
        }
    }
    if (flag) {
        // Create FormData object
        const formData = new FormData();
        // Append values to FormData
        formData.append('station_id', e_stations_list.value);
        formData.append('pos_id', e_pos_list.value);
        formData.append('android_id', e_android_id.value);
        selectedPumps.forEach(pump => {
            formData.append('pumps_ids', pump);
        });
        $.ajax({
            url: "/adminpanal/pos/edit/api/",
            type: 'POST',
            dataType: "json",
            processData: false,  // Don't process the data
            contentType: false,  // Don't set content type
            data: formData,
            headers: {
                'X-CSRFToken': document.getElementById('csrfToken').value,
            },
            success: function (response) {
                // console.log(t);
                if (response.status == 'updated') {
                    swal("Thank you", "The selected POS have been updated successfully.", {
                        icon: "success",
                        buttons: false,
                        timer: 3000
                    });
                }
                if (response.status == 'No_Post') {
                    swal("Sorry!", "You have to send a request.", {
                        icon: "error",
                        buttons: false,
                        timer: 3000
                    });
                }
                document.getElementById('resetEditPOS').click();
                document.getElementById("reset").click();
            },
        });
    }
});

document.getElementById('resetEditPOS').addEventListener('click', () => {
    $('#e_pumps_list').empty();
    $('#e_pumps_list').attr('disabled', 'true');
    $('#e_pumps_list').selectpicker('refresh');
    
    document.getElementById("e_android_id").value = '';
    document.getElementById("e_android_id").setAttribute('disabled', 'true');
    
    document.getElementById("e_pos_list").innerHTML = '<option value="" selected="" disabled="">Choose POS...</option>';
    $('#e_pos_list').selectpicker('val', '');
    $('#e_pos_list').attr('disabled', 'true');
    $('#e_pos_list').selectpicker('refresh');
    
    $('#e_stations_list').selectpicker('val', '');
});


document.getElementById('d_stations_list').addEventListener('change', (event)=>{
    $('#d_pos_list').empty();
    $('#d_pos_list').attr('disabled', 'true');
    $('#d_pos_list').selectpicker('refresh');
    console.log(event.target.value);
    $.ajax({
        url: "/adminpanal/pos/all/api/",
        method: "GET",
        dataType: "json",
        data: {
            'station_id': event.target.value,
        },
        success: function (t) {
            console.log(t);
            if(t.status == 'not_exists'){
                swal("Sorry!", "No POS/s found in the selected station.", {
                    icon: "error",
                    buttons: false,
                    timer: 2000
                });
            }else{
                const select = document.getElementById("d_pos_list");

                // Clear any existing options (optional)
                select.innerHTML = '';

                // Add new options
                t.poses.forEach(pos => {
                    const option = document.createElement("option");
                    option.value = pos.id;
                    option.textContent = pos.android_id;
                    option.setAttribute("data-subtext", `Status: ${pos.status} | Pumps #${pos.pumps}`);
                    select.appendChild(option);
                });

                // Refresh selectpicker to apply changes
                $('#d_pos_list').removeAttr('disabled');
                $('#d_pos_list').selectpicker('refresh');
            }
        },
    });
});


document.getElementById('submitDeletePOS').addEventListener('click', () => {
    var d_stations_list = document.getElementById('d_stations_list');
    var d_pos_list = document.getElementById('d_pos_list');
    var flag = true;
    // Get the selected options as an array of values
    const selectedValues = Array.from(d_pos_list.selectedOptions).map(option => option.value);
    console.log(selectedValues);
    if (d_stations_list.value == '') {
        $.notify({
            icon: 'fas fa-industry',
            title: 'Submission Error!',
            message: 'Please choose a station first!',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    }else{
        if (selectedValues.length == 0) {
            $.notify({
                icon: 'fas fa-mobile-screen',
                title: 'Submission Error!',
                message: 'Please choose at least one POS to delete.',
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
    }
    if (flag) {
        // Create FormData object
        const formData = new FormData();
        // Append values to FormData
        // formData.append('station_id', d_stations_list.value);
        // formData.append('pump_id', d_pumps_list.value);
        selectedValues.forEach((id, index) => {
            formData.append('poses_ids', id);
        });
        $.ajax({
            url: "/adminpanal/pos/delete/api/",
            type: 'POST',
            dataType: "json",
            processData: false,  // Don't process the data
            contentType: false,  // Don't set content type
            data: formData,
            headers: {
                'X-CSRFToken': document.getElementById('csrfToken').value,
            },
            success: function (response) {
                // console.log(t);
                if (response.status == 'deleted') {
                    swal("Thank you", "The selected POS/s have been deleted successfully.", {
                        icon: "success",
                        buttons: false,
                        timer: 3000
                    });
                }
                if (response.status == 'No_Post') {
                    swal("Sorry!", "You have to send a request.", {
                        icon: "error",
                        buttons: false,
                        timer: 3000
                    });
                }
                document.getElementById('resetDeletePOS').click();
                document.getElementById("reset").click();
            },
        });
    }
});

document.getElementById('resetDeletePOS').addEventListener('click', () => {
    document.getElementById("d_pos_list").innerHTML = '';
    $('#d_pos_list').attr('disabled', 'true');
    $('#d_pos_list').selectpicker('refresh');
    
    $('#d_stations_list').selectpicker('val', '');
});