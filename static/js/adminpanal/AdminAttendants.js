// code for PIN
document.getElementById('num_1').addEventListener('keyup', (event) => {
    const value = event.target.value;
    if (event.target.value.length > 0) {
        event.target.value = value.slice(0, 1);
        document.getElementById('num_2').focus();
    }
    if (event.key == 'Enter') {
        event.target.value = value.slice(0, 1);
        document.getElementById('num_2').focus();
    }
});
document.getElementById('num_2').addEventListener('keyup', (event) => {
    const value = event.target.value;
    if (event.target.value.length > 0) {
        event.target.value = value.slice(0, 1);
        document.getElementById('num_3').focus();
    }
    if (event.key == 'Enter') {
        event.target.value = value.slice(0, 1);
        document.getElementById('num_3').focus();
    }
    if (event.key == 'Backspace') {
        event.target.value = '';
        document.getElementById('num_1').focus();
    }
});
document.getElementById('num_3').addEventListener('keyup', (event) => {
    const value = event.target.value;
    if (event.target.value.length > 0) {
        event.target.value = value.slice(0, 1);
        document.getElementById('num_4').focus();
    }
    if (event.key == 'Enter') {
        event.target.value = value.slice(0, 1);
        document.getElementById('num_4').focus();
    }
    if (event.key == 'Backspace') {
        event.target.value = '';
        document.getElementById('num_2').focus();
    }
});
document.getElementById('num_4').addEventListener('keyup', (event) => {
    const value = event.target.value;
    if (event.target.value.length > 0) {
        event.target.value = value.slice(0, 1);
    }
    if (event.key == 'Enter') {
        event.target.value = value.slice(0, 1);
        document.getElementById('num_4').blur();
    }
    if (event.key == 'Backspace') {
        event.target.value = '';
        document.getElementById('num_3').focus();
    }
});


document.getElementById('submitAttendant').addEventListener('click', () => {
    var stations_list = document.getElementById('stations_list');
    var first_name = document.getElementById('first_name');
    var last_name = document.getElementById('last_name');
    var role = document.getElementById('role');
    var num_1 = document.getElementById('num_1');
    var num_2 = document.getElementById('num_2');
    var num_3 = document.getElementById('num_3');
    var num_4 = document.getElementById('num_4');
    var flag = true;

    if (stations_list.value == '') {
        let parentFormGroup = $('#stations_list').closest('.form-group');
        parentFormGroup.addClass('has-error');
        // Add Class
        $('#stations_list').selectpicker('setStyle', 'border-danger', 'add');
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
        let parentFormGroup = $('#stations_list').closest('.form-group');
        parentFormGroup.removeClass('has-error');
        // Add Class
        $('#stations_list').selectpicker('setStyle', 'border-danger', 'remove');
        $('#stations_list').selectpicker('setStyle', 'border-gray', 'add');
    }
    if (first_name.value == '') {
        let parentFormGroup = $('#first_name').closest('.form-group');
        parentFormGroup.addClass('has-error');
        $.notify({
            icon: 'fas fa-id-card',
            title: 'Validation Error',
            message: 'Please enter a valid first name.',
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
        var firstNamePattern = /^[A-Za-z]{2,}$/;
        // Test the input value against the pattern
        if (!firstNamePattern.test(first_name.value)) {
            let parentFormGroup = $('#first_name').closest('.form-group');
            parentFormGroup.addClass('has-error');
            $.notify({
                icon: 'fas fa-id-card',
                title: 'Validation Error',
                message: 'First name must be at least 2 characters long and contain only letters.',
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
            let parentFormGroup = $('#first_name').closest('.form-group');
            parentFormGroup.removeClass('has-error');
        }
    }
    if (last_name.value == '') {
        let parentFormGroup = $('#last_name').closest('.form-group');
        parentFormGroup.addClass('has-error');
        $.notify({
            icon: 'fas fa-id-card',
            title: 'Validation Error',
            message: 'Please enter a valid last name.',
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
        var lastNamePattern = /^[A-Za-z]{2,}$/;
        // Test the input value against the pattern
        if (!lastNamePattern.test(last_name.value)) {
            let parentFormGroup = $('#last_name').closest('.form-group');
            parentFormGroup.addClass('has-error');
            $.notify({
                icon: 'fas fa-id-card',
                title: 'Validation Error',
                message: 'Last name must be at least 2 characters long and contain only letters.',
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
            let parentFormGroup = $('#last_name').closest('.form-group');
            parentFormGroup.removeClass('has-error');
        }
    }
    if (role.value == '') {
        let parentFormGroup = $('#role').closest('.form-group');
        parentFormGroup.addClass('has-error');
        // Add Class
        $('#role').selectpicker('setStyle', 'border-danger', 'add');
        $.notify({
            icon: 'fas fa-user-tie',
            title: 'Validation Error',
            message: 'Please choose a role.',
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
        let parentFormGroup = $('#role').closest('.form-group');
        parentFormGroup.removeClass('has-error');
        // Add Class
        $('#role').selectpicker('setStyle', 'border-danger', 'remove');
        $('#role').selectpicker('setStyle', 'border-gray', 'add');
    }
    if (num_1.value == '' || num_2.value == '' || num_3.value == '' || num_4.value == '') {
        let parentFormGroup = $('#num_1').closest('.form-group');
        parentFormGroup.addClass('has-error');
        $.notify({
            icon: 'fas fa-id-card',
            title: 'Validation Error',
            message: 'Please enter a valid PIN.',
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
        let parentFormGroup = $('#num_1').closest('.form-group');
        parentFormGroup.removeClass('has-error');
    }


    if (flag) {
        // Create FormData object
        const formData = new FormData();
        // Append files to FormData
        formData.append(`station_id`, stations_list.value);
        formData.append(`first_name`, first_name.value);
        formData.append(`last_name`, last_name.value);
        formData.append(`role`, role.value);
        formData.append(`pin`, `${num_1.value}${num_2.value}${num_3.value}${num_4.value}`);

        $.ajax({
            url: '/adminpanal/attendants/add/api/',
            type: 'POST',
            dataType: 'json', // Set the content type if sending JSON data
            data: formData, // Convert data to JSON string if sending JSON
            processData: false,  // Don't process the data
            contentType: false,  // Don't set content type
            headers: {
                'X-CSRFToken': document.getElementById('csrfToken').value,
            },
            success: function (t) {
                // console.log(t);
                if (t.status == 'exists') {
                    // $.notify({
                    //     icon: 'fas fa-droplet',
                    //     title: 'Submittion Error',
                    //     message: 'Product number already exists.',
                    // }, {
                    //     type: 'danger',
                    //     placement: {
                    //         from: "top",
                    //         align: "right"
                    //     },
                    //     time: 1000,
                    // });
                    swal("Submittion Error!", "Name already exists.", {
                        icon: "error",
                        buttons: false,
                        timer: 2000
                    });
                }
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
                    swal("Thank you", "The Attendant has been submitted successfully.", {
                        icon: "success",
                        buttons: false,
                        timer: 2000
                    });
                    document.getElementById('resetAttendant').click();
                    getAllUsers();
                    document.getElementById("reset").click();
                }

            },
        });
    }
});

document.getElementById('resetAttendant').addEventListener('click', () => {
    $('#stations_list').selectpicker('val', '');
    $('#stations_list').selectpicker('refresh');
    document.getElementById('first_name').value = '';
    document.getElementById('last_name').value = '';
    $('#role').selectpicker('val', '');
    $('#role').selectpicker('refresh');
    // Loop over each element and remove the 'has-error' class if it exists
    document.querySelectorAll('.form-group').forEach((formGroup) => {
        if (formGroup.classList.contains('has-error')) {
            formGroup.classList.remove('has-error');
        }
    });
    $('#stations_list').selectpicker('setStyle', 'border-danger', 'remove');
    $('#stations_list').selectpicker('setStyle', 'border-gray', 'add');
    $('#role').selectpicker('setStyle', 'border-danger', 'remove');
    $('#role').selectpicker('setStyle', 'border-gray', 'add');
    document.getElementById('num_1').value = '';
    document.getElementById('num_2').value = '';
    document.getElementById('num_3').value = '';
    document.getElementById('num_4').value = '';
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



function pinFormatter(cell, formatterParams, onRendered) {
    // Default hidden state
    const value = cell.getValue();
    const isHidden = formatterParams.hidden || true;

    // Create toggle button and formatted value
    const container = document.createElement('div');
    const toggleSpan = document.createElement('span');
    toggleSpan.innerHTML = isHidden ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>'; // Eye icons for toggle
    toggleSpan.style.marginLeft = '20px';
    toggleSpan.style.color = '#176e38';

    const pinSpan = document.createElement('span');
    pinSpan.textContent = isHidden ? '****' : value;

    // Toggle function
    toggleSpan.addEventListener('click', () => {
        if (pinSpan.textContent === '****') {
            pinSpan.textContent = value; // Show PIN
            toggleSpan.innerHTML = '<i class="fas fa-eye-slash"></i>'; // Hide icon
        } else {
            pinSpan.textContent = '****'; // Hide PIN
            toggleSpan.innerHTML = '<i class="fas fa-eye"></i>'; // Show icon
        }
    });

    container.appendChild(pinSpan);
    container.appendChild(toggleSpan);

    return container;
}

// Define column configurations with headerMenu
function defaultColumns() {
    return [
        { title: "ID", field: "id", hozAlign: "start", sorter: "number", headerMenu: headerMenu },
        { title: "First Name", field: "first_name", hozAlign: "start", sorter: "string", headerMenu: headerMenu },
        { title: "Last Name", field: "last_name", hozAlign: "start", sorter: "string", headerMenu: headerMenu },
        {
            title: "PIN", field: "pin", hozAlign: "start", sorter: "number", headerMenu: headerMenu, formatter: pinFormatter, // Use custom formatter
            formatterParams: { hidden: true }, // Start hidden
            tooltip: false
        },
        { title: "Role", field: "role", hozAlign: "start", sorter: "string", headerMenu: headerMenu },
        {
            title: "Add Date", field: "timestamp", hozAlign: "start", sorter: "datetime", sorterParams: {
                format: "yyyy-MM-dd HH:mm:ss",
                alignEmptyValues: "top",
            }, headerMenu: headerMenu
        },
        { title: "Station", field: "station", hozAlign: "start", sorter: "string", headerMenu: headerMenu },
    ];
}

// Initial Table Configuration Function
function createTable() {
    const domain = new URL(window.location.href);
    const port = domain.port ? `:${domain.port}` : ''; // Add port only if it exists
    const ajaxURL = `${domain.protocol}//${domain.hostname}${port}/adminpanal/attendants/view/api/`;
    return new Tabulator("#attendants_table", {
        layout: "fitColumns",          // Fit columns to the table width
        responsiveLayout: "hide",       // Hide columns that don’t fit
        height: window.innerHeight / 2,
        printAsHtml: true,
        printStyled: true,
        textDirection: "ltr",
        groupBy: ["station"],
        groupStartOpen: true,
        groupToggleElement: "header",
        groupHeaderPrint: function (value, count, data, group) {
            return value;
        },
        groupHeaderDownload: function (value, count, data, group) {
            return value;
        },
        downloadRowRange: "all",
        printHeader: `
        <div class="row mt-4 mb-4">
            <div class="col-12 d-flex justify-content-center align-items-center">
                <h1>Attendants Table</h1>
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
        placeholder: "No Attendants Data",
        // selectableRows: true,
        paginationSize: 10,
        columnDefaults: {
            tooltip: true,
        },
        langs: {
            "ar-eg": {
                "columns": {
                    "id": "مسلسل",
                    "first_name": "الاسم الاول",
                    "last_name": "الاسم الاخير",
                    "pin": "الرقم السري",
                    "role": "الوظيفة",
                    "timestamp": "تاريخ الانشاء",
                    "station": "المحطة",
                },
            }
        },
        columns: defaultColumns(),
        initialSort: [{ column: "timestamp", dir: "desc" }], // Sort by newest first
    });
}

var table = createTable();



window.addEventListener('resize', function () {
    table.redraw(true); //trigger full rerender including all data and rows
});

// var table = new Tabulator("#users_table", {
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
                title: "Attendants Data", //add title to report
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

function getAllStations() {
    $.ajax({
        url: "/adminpanal/attendants/stations/all/api/",
        method: "GET",
        dataType: "json",
        data: {},
        success: function (t) {
            console.log(t);
            const select = document.getElementById("stations_list");
            const e_select = document.getElementById("e_stations_list");
            const d_select = document.getElementById("d_stations_list");

            // Clear any existing options (optional)
            select.innerHTML = '<option value="" selected disabled>Choose station...</option>';
            e_select.innerHTML = '<option value="" selected disabled>Choose station...</option>';
            d_select.innerHTML = '<option value="" selected disabled>Choose station...</option>';

            // Add new options
            t.forEach(station => {
                const option1 = document.createElement("option");
                option1.value = station.id;
                option1.textContent = station.station_code;
                option1.setAttribute("data-subtext", `${station.station_name}`);
                select.appendChild(option1);

                const option2 = document.createElement("option");
                option2.value = station.id;
                option2.textContent = station.station_code;
                option2.setAttribute("data-subtext", `${station.station_name}`);
                e_select.appendChild(option2);

                const option3 = document.createElement("option");
                option3.value = station.id;
                option3.textContent = station.station_code;
                option3.setAttribute("data-subtext", `${station.station_name}`);
                d_select.appendChild(option3);
            });

            // Refresh selectpicker to apply changes
            $('#stations_list').selectpicker('refresh');
            $('#e_stations_list').selectpicker('refresh');
            $('#d_stations_list').selectpicker('refresh');
        },
    });
}

function getAllRoles() {
    $.ajax({
        url: "/adminpanal/attendants/roles/api/",
        method: "GET",
        dataType: "json",
        data: {},
        success: function (t) {
            console.log(t);
            const select = document.getElementById("role");
            const e_select = document.getElementById("e_role");

            // Clear any existing options (optional)
            select.innerHTML = '<option value="" selected disabled>Choose a role...</option>';
            e_select.innerHTML = '<option value="" selected disabled>Choose a role...</option>';

            // Add new options
            t.forEach(role => {
                const option1 = document.createElement("option");
                option1.value = role.id;
                option1.textContent = role.type;
                select.appendChild(option1);

                const option2 = document.createElement("option");
                option2.value = role.id;
                option2.textContent = role.type;
                e_select.appendChild(option2);
            });

            // Refresh selectpicker to apply changes
            $('#role').selectpicker('refresh');
            $('#e_role').selectpicker('refresh');
        },
    });
}

function getStationUsers(station_id) {
    $.ajax({
        url: "/adminpanal/attendants/all/api/",
        method: "GET",
        dataType: "json",
        data: {
            'station_id': station_id,
        },
        success: function (t) {
            console.log(t);
            const select = document.getElementById("attendants_edit_list");
            const del_select = document.getElementById("attendants_list");

            // Clear any existing options (optional)
            select.innerHTML = '<option value="" selected disabled>Choose attendant to edit...</option>';
            del_select.innerHTML = '';

            // Add new options
            t.forEach(attendant => {
                const option1 = document.createElement("option");
                option1.value = attendant.id;
                option1.textContent = `${attendant.first_name} ${attendant.last_name}@${attendant.role}`;
                option1.setAttribute("data-subtext", `${attendant.station}`);
                select.appendChild(option1);

                const option2 = document.createElement("option");
                option2.value = attendant.id;
                option2.textContent = `${attendant.first_name} ${attendant.last_name}@${attendant.role}`;
                option2.setAttribute("data-subtext", `${attendant.station}`);
                del_select.appendChild(option2);
            });

            // Refresh selectpicker to apply changes
            $('#attendants_edit_list').selectpicker('refresh');
            $('#attendants_list').selectpicker('refresh');
        },
    });
}

$(function () {
    getAllStations();
    getAllRoles();
    // getAllUsers();
});

document.getElementById('e_stations_list').addEventListener('change', (event) => {
    document.getElementById('attendants_edit_list').innerHTML = '<option value="" selected disabled>Choose attendant to edit...</option>';
    $('#attendants_edit_list').attr('disabled', 'true');
    $('#attendants_edit_list').selectpicker('refresh');

    document.getElementById('e_first_name').value = '';
    document.getElementById('e_first_name').setAttribute('disabled', 'true');
    document.getElementById('e_last_name').value = '';
    document.getElementById('e_last_name').setAttribute('disabled', 'true');
    $('#e_role').selectpicker('val', '');
    $('#e_role').attr('disabled', 'true');
    $('#e_role').selectpicker('refresh');

    // Loop over each element and remove the 'has-error' class if it exists
    document.querySelectorAll('.form-group').forEach((formGroup) => {
        if (formGroup.classList.contains('has-error')) {
            formGroup.classList.remove('has-error');
        }
    });
    $('#attendants_edit_list').selectpicker('setStyle', 'border-danger', 'remove');
    $('#attendants_edit_list').selectpicker('setStyle', 'border-gray', 'add');
    $('#e_role').selectpicker('setStyle', 'border-danger', 'remove');
    $('#e_role').selectpicker('setStyle', 'border-gray', 'add');
    document.getElementById('e_num_1').value = '';
    document.getElementById('e_num_1').setAttribute('disabled', 'true');
    document.getElementById('e_num_2').value = '';
    document.getElementById('e_num_2').setAttribute('disabled', 'true');
    document.getElementById('e_num_3').value = '';
    document.getElementById('e_num_3').setAttribute('disabled', 'true');
    document.getElementById('e_num_4').value = '';
    document.getElementById('e_num_4').setAttribute('disabled', 'true');

    console.log(event.target.value);
    document.querySelector('#pre_attendants_edit_list i').className = 'spinner-border';
    $.ajax({
        url: "/adminpanal/attendants/all/api/",
        method: "GET",
        dataType: "json",
        data: {
            'station_id': event.target.value,
        },
        success: function (t) {
            console.log(t);
            if (t.length < 1) {
                // $.notify({
                //     icon: 'fas fa-users-gear',
                //     title: 'Submission Error',
                //     message: 'Sorry, there is no attendants in the selected station.',
                // }, {
                //     type: 'danger',
                //     placement: {
                //         from: "top",
                //         align: "right"
                //     },
                //     time: 1000,
                // });
                swal("Submission Warning!", "Sorry, there is no attendants in the selected station.", {
                    icon: "warning",
                    buttons: false,
                    timer: 2000
                });
            } else {
                const select = document.getElementById("attendants_edit_list");

                // Clear any existing options (optional)
                select.innerHTML = '<option value="" selected disabled>Choose attendant to edit...</option>';

                // Add new options
                t.forEach(attendant => {
                    const option = document.createElement("option");
                    option.value = attendant.id;
                    option.textContent = `${attendant.first_name} ${attendant.last_name}@${attendant.role}`;
                    option.setAttribute("data-subtext", `${attendant.station}`);
                    select.appendChild(option);
                });

                // Refresh selectpicker to apply changes
                $('#attendants_edit_list').removeAttr('disabled');
                $('#attendants_edit_list').selectpicker('refresh');
            }
            document.querySelector('#pre_attendants_edit_list i').className = 'fas fa-users-gear';
        },
    });
});


// code for PIN
document.getElementById('e_num_1').addEventListener('keyup', (event) => {
    const value = event.target.value;
    if (event.target.value.length > 0) {
        event.target.value = value.slice(0, 1);
        document.getElementById('e_num_2').focus();
    }
    if (event.key == 'Enter') {
        event.target.value = value.slice(0, 1);
        document.getElementById('e_num_2').focus();
    }
    if (event.key == 'Backspace') {
        let parentFormGroup = $('#e_num_1').closest('.form-group');
        parentFormGroup.removeClass('has-error');
    }
});
document.getElementById('e_num_2').addEventListener('keyup', (event) => {
    const value = event.target.value;
    if (event.target.value.length > 0) {
        event.target.value = value.slice(0, 1);
        document.getElementById('e_num_3').focus();
    }
    if (event.key == 'Enter') {
        event.target.value = value.slice(0, 1);
        document.getElementById('e_num_3').focus();
    }
    if (event.key == 'Backspace') {
        event.target.value = '';
        document.getElementById('e_num_1').focus();
    }
});
document.getElementById('e_num_3').addEventListener('keyup', (event) => {
    const value = event.target.value;
    if (event.target.value.length > 0) {
        event.target.value = value.slice(0, 1);
        document.getElementById('e_num_4').focus();
    }
    if (event.key == 'Enter') {
        event.target.value = value.slice(0, 1);
        document.getElementById('e_num_4').focus();
    }
    if (event.key == 'Backspace') {
        event.target.value = '';
        document.getElementById('e_num_2').focus();
    }
});
document.getElementById('e_num_4').addEventListener('keyup', (event) => {
    const value = event.target.value;
    if (event.target.value.length > 0) {
        event.target.value = value.slice(0, 1);
    }
    if (event.key == 'Enter') {
        event.target.value = value.slice(0, 1);
        document.getElementById('e_num_4').blur();
    }
    if (event.key == 'Backspace') {
        event.target.value = '';
        document.getElementById('e_num_3').focus();
    }
});


document.getElementById('attendants_edit_list').addEventListener('change', (event) => {
    console.log(event.target.value);
    document.querySelector('#pre_e_first_name i').className = 'spinner-border';
    document.querySelector('#pre_e_last_name i').className = 'spinner-border';
    document.querySelector('#pre_e_role i').className = 'spinner-border';
    $.ajax({
        url: "/adminpanal/attendants/single/api/",
        method: "GET",
        dataType: "json",
        data: {
            'attendant_id': event.target.value,
        },
        success: function (t) {
            console.log(t);
            document.getElementById('e_first_name').value = t.first_name;
            document.getElementById('e_first_name').removeAttribute('disabled');
            document.getElementById('e_last_name').value = t.last_name;
            document.getElementById('e_last_name').removeAttribute('disabled');
            $('#e_role').selectpicker('val', `${t.role}`);
            document.getElementById('e_role').removeAttribute('disabled');
            $('#e_role').selectpicker('refresh');
            document.getElementById('e_num_1').value = t.num_1;
            document.getElementById('e_num_1').removeAttribute('disabled');
            document.getElementById('e_num_2').value = t.num_2;
            document.getElementById('e_num_2').removeAttribute('disabled');
            document.getElementById('e_num_3').value = t.num_3;
            document.getElementById('e_num_3').removeAttribute('disabled');
            document.getElementById('e_num_4').value = t.num_4;
            document.getElementById('e_num_4').removeAttribute('disabled');
            document.querySelector('#pre_e_first_name i').className = 'fas fa-id-card';
            document.querySelector('#pre_e_last_name i').className = 'fas fa-id-card';
            document.querySelector('#pre_e_role i').className = 'fas fa-user-tie';
        },
    });
});


document.getElementById('submitEditAttendant').addEventListener('click', () => {
    var e_stations_list = document.getElementById('e_stations_list');
    var attendants_edit_list = document.getElementById('attendants_edit_list');
    var e_first_name = document.getElementById('e_first_name');
    var e_last_name = document.getElementById('e_last_name');
    var e_role = document.getElementById('e_role');
    var e_num_1 = document.getElementById('e_num_1');
    var e_num_2 = document.getElementById('e_num_2');
    var e_num_3 = document.getElementById('e_num_3');
    var e_num_4 = document.getElementById('e_num_4');
    var flag = true;

    if (attendants_edit_list.value == '') {
        let parentFormGroup = $('#attendants_edit_list').closest('.form-group');
        parentFormGroup.addClass('has-error');
        // Add Class
        $('#attendants_edit_list').selectpicker('setStyle', 'border-danger', 'add');
        $.notify({
            icon: 'fas fa-users-gear',
            title: 'Validation Error',
            message: 'Please choose an attendant.',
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
        let parentFormGroup = $('#attendants_edit_list').closest('.form-group');
        parentFormGroup.removeClass('has-error');
        // Add Class
        $('#attendants_edit_list').selectpicker('setStyle', 'border-danger', 'remove');
        $('#attendants_edit_list').selectpicker('setStyle', 'border-gray', 'add');
    }
    if (e_first_name.value == '') {
        let parentFormGroup = $('#e_first_name').closest('.form-group');
        parentFormGroup.addClass('has-error');
        $.notify({
            icon: 'fas fa-id-card',
            title: 'Validation Error',
            message: 'Please enter a valid first name.',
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
        var firstNamePattern = /^[A-Za-z]{2,}$/;
        // Test the input value against the pattern
        if (!firstNamePattern.test(e_first_name.value)) {
            let parentFormGroup = $('#e_first_name').closest('.form-group');
            parentFormGroup.addClass('has-error');
            $.notify({
                icon: 'fas fa-id-card',
                title: 'Validation Error',
                message: 'First name must be at least 2 characters long and contain only letters.',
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
            let parentFormGroup = $('#e_first_name').closest('.form-group');
            parentFormGroup.removeClass('has-error');
        }
    }
    if (e_last_name.value == '') {
        let parentFormGroup = $('#e_last_name').closest('.form-group');
        parentFormGroup.addClass('has-error');
        $.notify({
            icon: 'fas fa-id-card',
            title: 'Validation Error',
            message: 'Please enter a valid last name.',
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
        var lastNamePattern = /^[A-Za-z]{2,}$/;
        // Test the input value against the pattern
        if (!lastNamePattern.test(e_last_name.value)) {
            let parentFormGroup = $('#e_last_name').closest('.form-group');
            parentFormGroup.addClass('has-error');
            $.notify({
                icon: 'fas fa-id-card',
                title: 'Validation Error',
                message: 'Last name must be at least 2 characters long and contain only letters.',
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
            let parentFormGroup = $('#e_last_name').closest('.form-group');
            parentFormGroup.removeClass('has-error');
        }
    }
    if (e_role.value == '') {
        let parentFormGroup = $('#e_role').closest('.form-group');
        parentFormGroup.addClass('has-error');
        // Add Class
        $('#e_role').selectpicker('setStyle', 'border-danger', 'add');
        $.notify({
            icon: 'fas fa-user-tie',
            title: 'Validation Error',
            message: 'Please choose a role.',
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
        let parentFormGroup = $('#e_role').closest('.form-group');
        parentFormGroup.removeClass('has-error');
        // Add Class
        $('#e_role').selectpicker('setStyle', 'border-danger', 'remove');
        $('#e_role').selectpicker('setStyle', 'border-gray', 'add');
    }
    if (e_num_1.value == '' || e_num_2.value == '' || e_num_3.value == '' || e_num_4.value == '') {
        let parentFormGroup = $('#e_num_1').closest('.form-group');
        parentFormGroup.addClass('has-error');
        $.notify({
            icon: 'fas fa-id-card',
            title: 'Validation Error',
            message: 'Please enter a valid PIN.',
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
        var PinPattern = /^[0-9]$/;
        // Test the input value against the pattern
        if ((!PinPattern.test(e_num_1.value)) || (!PinPattern.test(e_num_2.value)) || (!PinPattern.test(e_num_3.value)) || (!PinPattern.test(e_num_4.value))) {
            let parentFormGroup = $('#e_num_1').closest('.form-group');
            parentFormGroup.addClass('has-error');
            $.notify({
                icon: 'fas fa-id-card',
                title: 'Validation Error',
                message: 'Please enter a valid PIN.',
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
            let parentFormGroup = $('#e_num_1').closest('.form-group');
            parentFormGroup.removeClass('has-error');
        }
    }

    if (flag) {
        // Create FormData object
        const formData = new FormData();
        // Append files to FormData
        formData.append(`station_id`, e_stations_list.value);
        formData.append(`attendant_id`, attendants_edit_list.value);
        formData.append(`e_first_name`, e_first_name.value);
        formData.append(`e_last_name`, e_last_name.value);
        formData.append(`e_role`, e_role.value);
        formData.append(`e_pin`, `${e_num_1.value}${e_num_2.value}${e_num_3.value}${e_num_4.value}`);


        $.ajax({
            url: '/adminpanal/attendants/edit/api/',
            type: 'POST',
            dataType: 'json', // Set the content type if sending JSON data
            data: formData, // Convert data to JSON string if sending JSON
            processData: false,  // Don't process the data
            contentType: false,  // Don't set content type
            headers: {
                'X-CSRFToken': document.getElementById('csrfToken').value,
            },
            success: function (t) {
                // console.log(t);
                if (t.status == 'exists') {
                    // $.notify({
                    //     icon: 'fas fa-droplet',
                    //     title: 'Submittion Error',
                    //     message: 'Product number already exists.',
                    // }, {
                    //     type: 'danger',
                    //     placement: {
                    //         from: "top",
                    //         align: "right"
                    //     },
                    //     time: 1000,
                    // });
                    swal("Submittion Error!", "Attendant already exists.", {
                        icon: "error",
                        buttons: false,
                        timer: 2000
                    });
                }
                if (t.status == 'user_error') {
                    // $.notify({
                    //     icon: 'fas fa-droplet',
                    //     title: 'Submittion Error',
                    //     message: 'Product number already exists.',
                    // }, {
                    //     type: 'danger',
                    //     placement: {
                    //         from: "top",
                    //         align: "right"
                    //     },
                    //     time: 1000,
                    // });
                    swal("Sorry!", "Can't edit the selected attendant.", {
                        icon: "error",
                        buttons: false,
                        timer: 2000
                    });
                }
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
                if (t.status == 'updated') {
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
                    swal("Thank you", "The Attendant has been submitted successfully.", {
                        icon: "success",
                        buttons: false,
                        timer: 2000
                    });
                    document.getElementById('resetEditAttendant').click();
                    // getAllProducts();
                    document.getElementById("reset").click();
                }

            },
        });
    }
});

document.getElementById('resetEditAttendant').addEventListener('click', () => {
    $('#e_stations_list').selectpicker('val', '');
    $('#e_stations_list').selectpicker('refresh');
    document.getElementById('attendants_edit_list').innerHTML = '<option value="" selected disabled>Choose attendant to edit...</option>';
    $('#attendants_edit_list').attr('disabled', 'true');
    $('#attendants_edit_list').selectpicker('refresh');
    document.getElementById('e_first_name').value = '';
    document.getElementById('e_first_name').setAttribute('disabled', 'true');
    document.getElementById('e_last_name').value = '';
    document.getElementById('e_last_name').setAttribute('disabled', 'true');
    $('#e_role').selectpicker('val', '');
    $('#e_role').attr('disabled', 'true');
    $('#e_role').selectpicker('refresh');
    // Loop over each element and remove the 'has-error' class if it exists
    document.querySelectorAll('.form-group').forEach((formGroup) => {
        if (formGroup.classList.contains('has-error')) {
            formGroup.classList.remove('has-error');
        }
    });
    $('#e_stations_list').selectpicker('setStyle', 'border-danger', 'remove');
    $('#e_stations_list').selectpicker('setStyle', 'border-gray', 'add');
    $('#attendants_edit_list').selectpicker('setStyle', 'border-danger', 'remove');
    $('#attendants_edit_list').selectpicker('setStyle', 'border-gray', 'add');
    $('#e_role').selectpicker('setStyle', 'border-danger', 'remove');
    $('#e_role').selectpicker('setStyle', 'border-gray', 'add');
    document.getElementById('e_num_1').value = '';
    document.getElementById('e_num_1').setAttribute('disabled', 'true');
    document.getElementById('e_num_2').value = '';
    document.getElementById('e_num_2').setAttribute('disabled', 'true');
    document.getElementById('e_num_3').value = '';
    document.getElementById('e_num_3').setAttribute('disabled', 'true');
    document.getElementById('e_num_4').value = '';
    document.getElementById('e_num_4').setAttribute('disabled', 'true');
});

document.getElementById('d_stations_list').addEventListener('change', (event) => {
    document.getElementById('attendants_list').innerHTML = '';
    $('#attendants_list').attr('disabled', 'true');
    $('#attendants_list').selectpicker('refresh');

    // Loop over each element and remove the 'has-error' class if it exists
    document.querySelectorAll('.form-group').forEach((formGroup) => {
        if (formGroup.classList.contains('has-error')) {
            formGroup.classList.remove('has-error');
        }
    });
    $('#attendants_list').selectpicker('setStyle', 'border-danger', 'remove');
    $('#attendants_list').selectpicker('setStyle', 'border-gray', 'add');

    console.log(event.target.value);
    document.querySelector('#pre_attendants_list i').className = 'spinner-border';
    $.ajax({
        url: "/adminpanal/attendants/all/api/",
        method: "GET",
        dataType: "json",
        data: {
            'station_id': event.target.value,
        },

        success: function (t) {
            console.log(t);
            if (t.length < 1) {
                swal("Submission Warning!", "Sorry, there is no attendants in the selected station.", {
                    icon: "warning",
                    buttons: false,
                    timer: 2000
                });
            } else {
                const select = document.getElementById("attendants_list");

                // Clear any existing options (optional)
                select.innerHTML = '';

                // Add new options
                t.forEach(attendant => {
                    const option = document.createElement("option");
                    option.value = attendant.id;
                    option.textContent = `${attendant.first_name} ${attendant.last_name}@${attendant.role}`;
                    select.appendChild(option);
                });

                // Refresh selectpicker to apply changes
                $('#attendants_list').removeAttr('disabled');
                $('#attendants_list').selectpicker('refresh');
            }
            document.querySelector('#pre_attendants_list i').className = 'fas fa-users-gear';
        },
    });
});


document.getElementById('submitDeleteAttendant').addEventListener('click', () => {
    var d_stations_list = document.getElementById('d_stations_list');
    var attendants_list = document.getElementById('attendants_list');
    var flag = true;
    // Get the selected options as an array of values
    const selectedValues = Array.from(attendants_list.selectedOptions).map(option => option.value);
    console.log(selectedValues);


    if (d_stations_list.value == '') {
        let parentFormGroup = $('#d_stations_list').closest('.form-group');
        parentFormGroup.addClass('has-error');
        // Add Class
        $('#d_stations_list').selectpicker('setStyle', 'border-danger', 'add');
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
        let parentFormGroup = $('#d_stations_list').closest('.form-group');
        parentFormGroup.removeClass('has-error');
        // Add Class
        $('#d_stations_list').selectpicker('setStyle', 'border-danger', 'remove');
        $('#d_stations_list').selectpicker('setStyle', 'border-gray', 'add');
    }
    if (selectedValues.length == 0) {
        $.notify({
            icon: 'fas fa-trash',
            title: 'Validation Error',
            message: 'Please choose at least one attendant to delete.',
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
        // formData.append('f_st_codes', selectedValues);
        selectedValues.forEach((id, index) => {
            formData.append('attendants_ids', id);
        });
        $.ajax({
            url: "/adminpanal/attendants/delete/api/",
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
                // if (response.status == 'delete_exists') {
                //     var spans = ``;
                //     if (response.ids) {
                //         response.ids.forEach((id) => {
                //             console.log(id);
                //             spans += `<span class="m-1 col-1">${id}</span>`; // Adding each code inside a span with margin
                //         });
                //     } else {
                //         spans = "No Exists IDs.";
                //     }
                //     swal("Thank you", "The selected products has been deleted successfully.", {
                //         icon: "success",
                //         buttons: {
                //             confirm: {
                //                 text: "cannot delete IDs!",
                //                 className: "btn btn-success-dark",
                //             },
                //             cancel: {
                //                 visible: true,
                //                 className: "btn btn-danger",
                //             },
                //         },
                //     }).then((exists) => {
                //         if (exists) {
                //             swal({
                //                 title: "Cannot Delete Product IDs!",
                //                 content: {
                //                     element: "div",
                //                     attributes: {
                //                         innerHTML: spans,
                //                         className: "row" // Insert the concatenated HTML string
                //                     },
                //                 },
                //                 icon: "error",
                //                 buttons: {
                //                     confirm: {
                //                         className: "btn btn-danger",
                //                     },
                //                 },
                //             });
                //         } else {
                //             swal.close();
                //         }
                //     });
                // }
                // if (response.status == 'exists') {
                //     swal("Sorry!", "Can't delete the selected products, already linked with Nozzles.", {
                //         icon: "error",
                //         buttons: false,
                //         timer: 3000
                //     });
                // }
                if (response.status == 'deleted') {
                    swal("Thank you", "The selected attendants has been deleted successfully.", {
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
                // getAllUsers();
                getAllStations();
                document.getElementById('resetDeleteAttendant').click();
                document.getElementById("reset").click();
            },
        });
    }
});

document.getElementById('resetDeleteAttendant').addEventListener('click', () => {
    $('#attendants_list').empty();
    $('#attendants_list').attr('disabled', 'true');
    $('#attendants_list').selectpicker('refresh');

    $('#d_stations_list').selectpicker('val', '');
});