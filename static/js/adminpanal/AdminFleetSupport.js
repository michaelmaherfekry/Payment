document.getElementById('submitFleetSupport').addEventListener('click', () => {
    var fleet_owner_list = document.getElementById('fleet_owner_list');
    var email = document.getElementById('email');
    var phone_1 = document.getElementById('phone_1');
    var phone_2 = document.getElementById('phone_2');
    var fax = document.getElementById('fax');
    var flag = true;

    if (fleet_owner_list.value == '') {
        $.notify({
            icon: 'fas fa-headset',
            title: 'Validation Error',
            message: 'Please choose a fleet owner.',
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
    if (email.value == '') {
        $.notify({
            icon: 'fas fa-envelope',
            title: 'Validation Error',
            message: 'Please enter a valid email.',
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
        // Define the pattern for a basic email format
        var emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        // Test the input value against the pattern
        if (!emailPattern.test(email.value)) {
            $.notify({
                icon: 'fas fa-envelope',
                title: 'Validation Error',
                message: 'Email is invalid. Please enter a valid email address, e.g., user@example.com.',
            },{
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
    if (phone_1.value == '') {
        $.notify({
            icon: 'fas fa-phone',
            title: 'Validation Error',
            message: 'Please enter a valid phone.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    }else {
        var phoneNumberPattern = /^01[0-9]{9}$/; // Matches Egyptian phone numbers starting with 01 followed by 9 digits
        // Test the input value against the pattern
        if (!phoneNumberPattern.test(phone_1.value)) {
            $.notify({
                icon: 'fas fa-phone',
                title: 'Validation Error',
                message: 'phone number must be a valid Egyptian phone number.',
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
    if (phone_2.value == '') {
        $.notify({
            icon: 'fas fa-phone',
            title: 'Validation Error',
            message: 'Please enter a valid phone.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    }else {
        var phoneNumberPattern = /^01[0-9]{9}$/; // Matches Egyptian phone numbers starting with 01 followed by 9 digits
        // Test the input value against the pattern
        if (!phoneNumberPattern.test(phone_2.value)) {
            $.notify({
                icon: 'fas fa-phone',
                title: 'Validation Error',
                message: 'phone number must be a valid Egyptian phone number.',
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
    if (fax.value == '') {
        $.notify({
            icon: 'fas fa-fax',
            title: 'Validation Error',
            message: 'Please enter a valid fax.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    }else {
        var internationalFaxPattern = /^\+?[0-9\s\-()]{7,20}$/;
        // Test the input value against the pattern
        if (!internationalFaxPattern.test(fax.value)) {
            $.notify({
                icon: 'fas fa-fax',
                title: 'Validation Error',
                message: 'Please enter a valid fax number (e.g. +20 2 1234 5678, (02) 12345678, +1-212-555-1234).',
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
        $.ajax({
            url: "/adminpanal/fleetSupport/add/api/",
            method: "GET",
            dataType: "json",
            data: {
                'email': email.value,
                'phone_1': phone_1.value,
                'phone_2': phone_2.value,
                'fax': fax.value,
                'fleet_owner': fleet_owner_list.value,
            },
            success: function (t) {
                // console.log(t);
                if (t.status == 'exists') {
                    swal("Submittion Error!", "Fleet support already exists.", {
                        icon: "error",
                        buttons: false,
                        timer: 2000
                    });
                }
                if (t.status == 'No Get') {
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
                    swal("Thank you", "The fleet support has been submitted successfully.", {
                        icon: "success",
                        buttons: false,
                        timer: 2000
                    });
                    document.getElementById('resetFleetSupport').click();
                    getAllFleetSupports();
                    document.getElementById("reset").click();
                }

            },
        });
    }
});

document.getElementById('resetFleetSupport').addEventListener('click', () => {
    document.getElementById('fleet_owner_list').value = '';
    $('#fleet_owner_list').selectpicker('refresh');
    document.getElementById('email').value = '';
    document.getElementById('phone_1').value = '';
    document.getElementById('phone_2').value = '';
    document.getElementById('fax').value = '';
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
        { title: "E-Mail", field: "email", hozAlign: "start", sorter: "string", headerMenu: headerMenu },
        { title: "First Phone", field: "phone_1", hozAlign: "start", sorter: "string", headerMenu: headerMenu },
        { title: "Second Phone", field: "phone_2", hozAlign: "start", sorter: "string", headerMenu: headerMenu },
        { title: "Fax", field: "fax", hozAlign: "start", sorter: "string", headerMenu: headerMenu },
        { title: "Fleet Owner", field: "fleet_owner", hozAlign: "start", sorter: "string", headerMenu: headerMenu },
        {
            title: "Timestamp", field: "timestamp", hozAlign: "start", sorter: "datetime", sorterParams: {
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
    const ajaxURL = `${domain.protocol}//${domain.hostname}${port}/adminpanal/fleetSupport/view/api/`;
    return new Tabulator("#fleet_support_table", {
        // layout: "fitColumns",          // Fit columns to the table width
        // responsiveLayout: "hide",       // Hide columns that don’t fit
        height: window.innerHeight / 2,
        printAsHtml: true,
        printStyled: true,
        textDirection: "ltr",
        printHeader: `
        <div class="row mt-4 mb-4">
            <div class="col-12 d-flex justify-content-center align-items-center">
                <h1>Fleet Support Table</h1>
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
        placeholder: "No Fleet Support Data",
        selectableRows: true,
        paginationSize: 10,
        columnDefaults: {
            tooltip: true,
        },
        langs: {
            "ar-eg": {
                "columns": {
                    "id": "مسلسل",
                    "email": "البريد الالكتروني",
                    "phone_1": "الرقم 1",
                    "phone_2": "الرقم 2",
                    "fax": "الفاكس",
                    "fleet_owner": "مالك الاسطول",
                    "timestamp": "تاريخ الانشاء",
                },
            }
        },
        columns: defaultColumns(),
        initialSort: [{ column: "timestamp", dir: "desc" }], // Sort by newest first
    });
}

var table = createTable();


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
                title: "Fleet Support Data", //add title to report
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
    // document.getElementById("product_table").setAttribute("dir", "rtl");
});

//set default locale
document.getElementById("lang_default").addEventListener("click", function () {
    table.setLocale("");
    table.setColumns(defaultColumns());  // Reload columns to apply headerMenu
    // document.getElementById("product_table").setAttribute("dir", "ltr");
});

function getAllFleetOwners() {
    $.ajax({
        url: "/adminpanal/fleetSupport/owners/all/api/",
        method: "GET",
        dataType: "json",
        data: {},
        success: function (t) {
            console.log(t);
            const select = document.getElementById("fleet_owner_list");

            // Clear any existing options (optional)
            select.innerHTML = '<option value="" selected disabled>Choose...</option>';

            // Add new options
            t.forEach(owner => {
                const option1 = document.createElement("option");
                option1.value = owner.id;
                option1.textContent = owner.full_name;
                option1.setAttribute("data-subtext", `E-Mail:  ${owner.email}`);
                select.appendChild(option1);
            });

            // Refresh selectpicker to apply changes
            $('.selectpicker').selectpicker('refresh');
        },
    });
}


function getAllFleetSupports() {
    $.ajax({
        url: "/adminpanal/fleetSupport/all/api/",
        method: "GET",
        dataType: "json",
        data: {},
        success: function (t) {
            console.log(t);
            const editSelect = document.getElementById("fleet_support_edit_list");
            const deleteSelect = document.getElementById("fleet_support_delete_list");

            // Clear any existing options (optional)
            editSelect.innerHTML = '<option value="" selected disabled>Choose...</option>';
            deleteSelect.innerHTML = '';

            // Add new options
            t.forEach(fleet_support => {
                const option1 = document.createElement("option");
                option1.value = fleet_support.id;
                option1.textContent = fleet_support.fleet_owner;
                option1.setAttribute("data-subtext", `E-Mail:  ${fleet_support.email}`);
                editSelect.appendChild(option1);

                const option2 = document.createElement("option");
                option2.value = fleet_support.id;
                option2.textContent = fleet_support.fleet_owner;
                option2.setAttribute("data-subtext", `E-Mail:  ${fleet_support.email}`);
                deleteSelect.appendChild(option2);
            });

            // Refresh selectpicker to apply changes
            $('.selectpicker').selectpicker('refresh');
        },
    });
}

$(function () {
    getAllFleetOwners();
    getAllFleetSupports();
});

document.getElementById('fleet_support_edit_list').addEventListener('change', (event)=>{
    console.log(event.target.value);
    document.querySelector('#pre_e_email i').className = 'spinner-border';
    document.querySelector('#pre_e_phone_1 i').className = 'spinner-border';
    document.querySelector('#pre_e_phone_2 i').className = 'spinner-border';
    document.querySelector('#pre_e_fax i').className = 'spinner-border';
    $.ajax({
        url: "/adminpanal/fleetSupport/single/api/",
        method: "GET",
        dataType: "json",
        data: {
            'fleet_support_id': event.target.value,
        },
        success: function (t) {
            console.log(t);
            document.getElementById('e_email').value = t.email;
            document.getElementById('e_email').removeAttribute('disabled');
            document.getElementById('e_phone_1').value = t.phone_1;
            document.getElementById('e_phone_1').removeAttribute('disabled');
            document.getElementById('e_phone_2').value = t.phone_2;
            document.getElementById('e_phone_2').removeAttribute('disabled');
            document.getElementById('e_fax').value = t.fax;
            document.getElementById('e_fax').removeAttribute('disabled');

            document.querySelector('#pre_e_email i').className = 'fas fa-envelope';
            document.querySelector('#pre_e_phone_1 i').className = 'fas fa-phone';
            document.querySelector('#pre_e_phone_2 i').className = 'fas fa-phone';
            document.querySelector('#pre_e_fax i').className = 'fas fa-fax';
        },
    });
});

document.getElementById('submitEditFleetSupport').addEventListener('click', () => {
    var fleet_support_edit_list = document.getElementById('fleet_support_edit_list');
    var e_email = document.getElementById('e_email');
    var e_phone_1 = document.getElementById('e_phone_1');
    var e_phone_2 = document.getElementById('e_phone_2');
    var e_fax = document.getElementById('e_fax');
    var flag = true;

    if (fleet_support_edit_list.value == '') {
        $.notify({
            icon: 'fas fa-headset',
            title: 'Validation Error',
            message: 'Please choose a fleet owner.',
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
    if (e_email.value == '') {
        $.notify({
            icon: 'fas fa-envelope',
            title: 'Validation Error',
            message: 'Please enter a valid email.',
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
        // Define the pattern for a basic email format
        var emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        // Test the input value against the pattern
        if (!emailPattern.test(e_email.value)) {
            $.notify({
                icon: 'fas fa-envelope',
                title: 'Validation Error',
                message: 'Email is invalid. Please enter a valid email address, e.g., user@example.com.',
            },{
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
    if (e_phone_1.value == '') {
        $.notify({
            icon: 'fas fa-phone',
            title: 'Validation Error',
            message: 'Please enter a valid phone.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    }else {
        var phoneNumberPattern = /^01[0-9]{9}$/; // Matches Egyptian phone numbers starting with 01 followed by 9 digits
        // Test the input value against the pattern
        if (!phoneNumberPattern.test(e_phone_1.value)) {
            $.notify({
                icon: 'fas fa-phone',
                title: 'Validation Error',
                message: 'phone number must be a valid Egyptian phone number.',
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
    if (e_phone_2.value == '') {
        $.notify({
            icon: 'fas fa-phone',
            title: 'Validation Error',
            message: 'Please enter a valid phone.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    }else {
        var phoneNumberPattern = /^01[0-9]{9}$/; // Matches Egyptian phone numbers starting with 01 followed by 9 digits
        // Test the input value against the pattern
        if (!phoneNumberPattern.test(e_phone_2.value)) {
            $.notify({
                icon: 'fas fa-phone',
                title: 'Validation Error',
                message: 'phone number must be a valid Egyptian phone number.',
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
    if (e_fax.value == '') {
        $.notify({
            icon: 'fas fa-fax',
            title: 'Validation Error',
            message: 'Please enter a valid fax.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    }else {
        var internationalFaxPattern = /^\+?[0-9\s\-()]{7,20}$/;
        // Test the input value against the pattern
        if (!internationalFaxPattern.test(e_fax.value)) {
            $.notify({
                icon: 'fas fa-fax',
                title: 'Validation Error',
                message: 'Please enter a valid fax number (e.g. +20 2 1234 5678, (02) 12345678, +1-212-555-1234).',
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
        formData.append('fleet_support_id', fleet_support_edit_list.value);
        formData.append('e_email', e_email.value);
        formData.append('e_phone_1', e_phone_1.value);
        formData.append('e_phone_2', e_phone_2.value);
        formData.append('e_fax', e_fax.value);
        $.ajax({
            url: "/adminpanal/fleetSupport/edit/api/",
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
                if (response.status == 'exists') {
                    swal("Sorry!", "Can't edit the fleet support with already existing values.", {
                        icon: "error",
                        buttons: false,
                        timer: 3000
                    });
                }
                if (response.status == 'error') {
                    swal("Sorry!", "Can't edit the selected fleet support.", {
                        icon: "error",
                        buttons: false,
                        timer: 3000
                    });
                }
                if (response.status == 'updated') {
                    swal("Thank you", "The selected fleet support has been updated successfully.", {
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
                getAllFleetSupports();
                document.getElementById('resetEditFleetSupport').click();
                document.getElementById("reset").click();
            },
        });
    }
});

document.getElementById('resetEditFleetSupport').addEventListener('click', () => {
    $('#fleet_support_edit_list').selectpicker('val', '');
    document.getElementById('e_email').value = "";
    document.getElementById('e_email').setAttribute('disabled', 'true');
    document.getElementById('e_phone_1').value = "";
    document.getElementById('e_phone_1').setAttribute('disabled', 'true');
    document.getElementById('e_phone_2').value = "";
    document.getElementById('e_phone_2').setAttribute('disabled', 'true');
    document.getElementById('e_fax').value = "";
    document.getElementById('e_fax').setAttribute('disabled', 'true');
});

document.getElementById('submitDeleteFleetSupport').addEventListener('click', () => {
    var fleet_support_delete_list = document.getElementById('fleet_support_delete_list');
    var flag = true;
    // Get the selected options as an array of values
    const selectedValues = Array.from(fleet_support_delete_list.selectedOptions).map(option => option.value);
    console.log(selectedValues);
    if (selectedValues.length == 0) {
        $.notify({
            icon: 'fas fa-trash',
            title: 'Validation Error',
            message: 'Please choose at least a fleet support to delete.',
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
            formData.append('fleet_support_ids', id);
        });
        $.ajax({
            url: "/adminpanal/fleetSupport/delete/api/",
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
                    swal("Thank you", "The selected fleets has been deleted successfully.", {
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
                getAllFleetSupports();
                document.getElementById('resetDeleteFleetSupport').click();
                document.getElementById("reset").click();
            },
        });
    }
});

document.getElementById('resetDeleteFleetSupport').addEventListener('click', () => {
    $('#fleet_support_delete_list').selectpicker('val', '');
});