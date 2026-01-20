// document.getElementById('upload_btn').addEventListener('click', ()=>{
//     // Get references to the DOM elements
//     const ppInput = document.getElementById("pp_input");
//     const newAvatar = document.getElementById("new_avater");
//     const defaultAvatar = document.getElementById("default_avater");
//     const avatarImg = newAvatar.querySelector(".avatar-img");
//     ppInput.click();

//     // Handle the file input change event
//     ppInput.addEventListener("change", function () {
//         const file = this.files[0];
        
//         if (file) {
//             // Create a URL for the selected file and update the img src
//             const reader = new FileReader();
//             reader.onload = function (e) {
//                 avatarImg.src = e.target.result;
//                 avatarImg.alt = file.name;
//                 newAvatar.classList.remove("d-none"); // Show the image container
//                 defaultAvatar.classList.add('d-none'); // Hide the SVG
//             };
//             reader.readAsDataURL(file);
//         }
//     });
// });

document.getElementById('submitLimit').addEventListener('click', () => {
    var limit = document.getElementById('limit');
    var type = document.getElementById('type');
    var flag = true;

    if (limit.value == '') {
        let parentFormGroup = $('#limit').closest('.form-group');
        parentFormGroup.addClass('has-error');
        $('#limit').selectpicker('setStyle', 'border-gray', 'remove');
        $('#limit').selectpicker('setStyle', 'border-danger', 'add');
        // $.notify({
        //     icon: 'fas fa-sort',
        //     title: 'Validation Error',
        //     message: 'Please enter a valid limit period.',
        // }, {
        //     type: 'danger',
        //     placement: {
        //         from: "top",
        //         align: "right"
        //     },
        //     time: 1000,
        // });
        flag = false;
    }else{
        var limitPattern = /^[A-Za-z]{1,}$/;
        // Test the input value against the pattern
        if (!limitPattern.test(limit.value)) {
            let parentFormGroup = $('#limit').closest('.form-group');
            parentFormGroup.addClass('has-error');
            $.notify({
                icon: 'fas fa-sort',
                title: 'Validation Error',
                message: 'limit period must be at least 1 characters long and contain only letters.',
            },{
                type: 'danger',
                placement: {
                    from: "top",
                    align: "right"
                },
                time: 1000,
            });
            flag = false;
        }else{
            let parentFormGroup = $('#limit').closest('.form-group');
            parentFormGroup.removeClass('has-error');
            $('#limit').selectpicker('setStyle', 'border-gray', 'add');
            $('#limit').selectpicker('setStyle', 'border-danger', 'remove');
        }
    }
    if (type.value == '') {
        let parentFormGroup = $('#type').closest('.form-group');
        parentFormGroup.addClass('has-error');
        $('#type').selectpicker('setStyle', 'border-gray', 'remove');
        $('#type').selectpicker('setStyle', 'border-danger', 'add');
        // $.notify({
        //     icon: 'fas fa-sliders',
        //     title: 'Validation Error',
        //     message: 'Please enter a valid limit type.',
        // }, {
        //     type: 'danger',
        //     placement: {
        //         from: "top",
        //         align: "right"
        //     },
        //     time: 1000,
        // });
        flag = false;
    }else{
        var typePattern = /^[A-Za-z]{1,}$/;
        // Test the input value against the pattern
        if (!typePattern.test(type.value)) {
            let parentFormGroup = $('#type').closest('.form-group');
            parentFormGroup.addClass('has-error');
            $.notify({
                icon: 'fas fa-sliders',
                title: 'Validation Error',
                message: 'limit type must be at least 1 characters long and contain only letters.',
            },{
                type: 'danger',
                placement: {
                    from: "top",
                    align: "right"
                },
                time: 1000,
            });
            flag = false;
        }else{
            let parentFormGroup = $('#type').closest('.form-group');
            parentFormGroup.removeClass('has-error');
            $('#type').selectpicker('setStyle', 'border-gray', 'add');
            $('#type').selectpicker('setStyle', 'border-danger', 'remove');
        }
    }

    if (flag) {
        // Create FormData object
        const formData = new FormData();
        // Append files to FormData
        formData.append(`limit`, limit.value);
        formData.append(`type`, type.value);

        $.ajax({
            url: '/fleetpanal/limit/add/api/',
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
                    swal("Submittion Error!", "limit already exists.", {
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
                    swal("Thank you", "The limit has been submitted successfully.", {
                        icon: "success",
                        buttons: false,
                        timer: 2000
                    });
                    document.getElementById('resetLimit').click();
                    getAllLimits();
                    document.getElementById("reset").click();
                }

            },
        });
    }
});

// function submitProduct(){
//     product_num = document.getElementById('product_num');
//     product_name = document.getElementById('product_name');
//     product_price = document.getElementById('product_price');
//     if(product_num.value == ''){
//         product_num.classList.add('bg-danger', 'text-white');
//     }else if(product_name.value == ''){
//         product_name.classList.add('bg-danger', 'text-white');
//     }else if(product_price.value == ''){
//         product_price.classList.add('bg-danger', 'text-white');
//     }else{
//         document.getElementById('miniloader').classList.remove('d-none');
//         $.ajax({
//             url: "/adminpanal/product/add/api/",
//             method: "GET",
//             dataType: "json",
//             data: {
//                 'product_num': product_num.value,
//                 'product_name': product_name.value,
//                 'product_price': product_price.value,
//             },
//             success: function (t) {
//                 console.log(t);
//                 if(t.status == 'exists'){
//                     document.getElementById('error_msg').innerHTML = 'Product Already Exists!';
//                     document.getElementById('error_msg').classList.add('text-danger');
//                     document.getElementById('error_msg').classList.remove('d-none');
//                     document.getElementById('miniloader').classList.add('d-none');
//                     setTimeout(()=>{
//                         document.getElementById('error_msg').innerHTML = '';
//                         document.getElementById('error_msg').classList.remove('text-danger');
//                         document.getElementById('error_msg').classList.add('d-none');
//                     },3000);
//                 }


//                 if(t.status == 'No Get'){
//                     document.getElementById('error_msg').innerHTML = 'Technical Error!';
//                     document.getElementById('error_msg').classList.add('text-danger');
//                     document.getElementById('error_msg').classList.remove('d-none');

//                     setTimeout(()=>{
//                         document.getElementById('error_msg').innerHTML = '';
//                         document.getElementById('error_msg').classList.remove('text-danger');
//                         document.getElementById('error_msg').classList.add('d-none');
//                     },3000);
//                 }


//                 if(t.status == 'added'){
//                     document.getElementById('error_msg').innerHTML = 'Product is added successfully.';
//                     document.getElementById('error_msg').classList.add('text-success');
//                     document.getElementById('error_msg').classList.remove('d-none');

//                     product_num.classList.remove('bg-danger', 'text-white');
//                     product_name.classList.remove('bg-danger', 'text-white');
//                     product_price.classList.remove('bg-danger', 'text-white');
//                     product_num.value = '';
//                     product_name.value = '';
//                     product_price.value = '';

//                     var e = $("#productTbl");
//                     e.bootstrapTable("showLoading");
//                     e.bootstrapTable("append",{
//                         'id':t.id,
//                         'number':t.number,
//                         'name':t.name,
//                         'price':t.price,
//                         'timestamp':t.timestamp,
//                         'actions': `<button class="btn btn-dark w-100" onclick="deleteProduct('${t.id}')">Delete</button>`,
//                     });
//                     e.bootstrapTable("refresh");
//                     e.bootstrapTable("hideLoading");
//                     document.getElementById('miniloader').classList.add('d-none');
//                     document.getElementById('products_num').innerHTML = parseInt(document.getElementById('products_num').innerHTML) + 1;

//                     setTimeout(()=>{
//                         document.getElementById('error_msg').innerHTML = '';
//                         document.getElementById('error_msg').classList.remove('text-danger');
//                         document.getElementById('error_msg').classList.add('d-none');
//                     },3000);
//                 }

//             },
//         });
//     }
// }

document.getElementById('resetLimit').addEventListener('click', () => {
    document.getElementById('limit').value = '';
    $('#limit').selectpicker('refresh');
    document.getElementById('type').value = '';
    $('#type').selectpicker('refresh');
    // Loop over each element and remove the 'has-error' class if it exists
    document.querySelectorAll('.form-group').forEach((formGroup) => {
        if (formGroup.classList.contains('has-error')) {
            formGroup.classList.remove('has-error');
        }
    });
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
        { title: "Limit", field: "limit", hozAlign: "start", sorter: "string", headerMenu: headerMenu },
        { title: "Type", field: "type", hozAlign: "start", sorter: "string", headerMenu: headerMenu },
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
    const ajaxURL = `${domain.protocol}//${domain.hostname}${port}/fleetpanal/limit/view/api/`;
    return new Tabulator("#limits_table", {
        layout: "fitColumns",          // Fit columns to the table width
        responsiveLayout: "hide",       // Hide columns that don’t fit
        height: window.innerHeight / 2,
        printAsHtml: true,
        printStyled: true,
        textDirection: "ltr",
        printHeader: `
        <div class="row mt-4 mb-4">
            <div class="col-12 d-flex justify-content-center align-items-center">
                <h1>Car Limits Table</h1>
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
        placeholder: "No Limits Data",
        selectableRows: true,
        paginationSize: 10,
        columnDefaults: {
            tooltip: true,
        },
        langs: {
            "ar-eg": {
                "columns": {
                    "id": "مسلسل",
                    "limit": "الحد",
                    "type": "النوع",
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

window.addEventListener('resize', function(){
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
                title: "Limits Data", //add title to report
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


function getAllLimits() {
    $.ajax({
        url: "/fleetpanal/limit/all/api/",
        method: "GET",
        dataType: "json",
        data: {},
        success: function (t) {
            console.log(t);
            const select = document.getElementById("limits_edit_list");
            const del_select = document.getElementById("limits_list");

            // Clear any existing options (optional)
            select.innerHTML = '<option value="" selected disabled>Choose limit to edit...</option>';
            del_select.innerHTML = '';

            // Add new options
            t.forEach(limit => {
                const option1 = document.createElement("option");
                option1.value = limit.id;
                option1.textContent = `${limit.limit} | ${limit.type}`;
                select.appendChild(option1);

                const option2 = document.createElement("option");
                option2.value = limit.id;
                option2.textContent = `${limit.limit} | ${limit.type}`;
                del_select.appendChild(option2);
            });

            // Refresh selectpicker to apply changes
            $('#limits_edit_list').selectpicker('refresh');
            $('#limits_list').selectpicker('refresh');
        },
    });
}

$(function () {
    getAllLimits();
});

document.getElementById('limits_edit_list').addEventListener('change', (event)=>{
    console.log(event.target.value);
    document.querySelector('#pre_e_limit i').className = 'spinner-border';
    document.querySelector('#pre_e_type i').className = 'spinner-border';
    $.ajax({
        url: "/fleetpanal/limit/single/api/",
        method: "GET",
        dataType: "json",
        data: {
            'limit_id': event.target.value,
        },
        success: function (t) {
            console.log(t);
            document.getElementById('e_limit').value = t.limit;
            document.getElementById('e_limit').removeAttribute('disabled');
            $('#e_limit').selectpicker('refresh');
            document.getElementById('e_type').value = t.type;
            document.getElementById('e_type').removeAttribute('disabled');
            $('#e_type').selectpicker('refresh');
            document.querySelector('#pre_e_limit i').className = 'fas fa-sort';
            document.querySelector('#pre_e_type i').className = 'fas fa-sliders';
        },
    });
});


document.getElementById('submitEditLimit').addEventListener('click', () => {
    var limits_edit_list = document.getElementById('limits_edit_list');
    var e_limit = document.getElementById('e_limit');
    var e_type = document.getElementById('e_type');
    var flag = true;

    if (e_limit.value == '') {
        let parentFormGroup = $('#e_limit').closest('.form-group');
        parentFormGroup.addClass('has-error');
        $('#e_limit').selectpicker('setStyle', 'border-gray', 'remove');
        $('#e_limit').selectpicker('setStyle', 'border-danger', 'add');
        // $.notify({
        //     icon: 'fas fa-sort',
        //     title: 'Validation Error',
        //     message: 'Please enter a valid limit period.',
        // }, {
        //     type: 'danger',
        //     placement: {
        //         from: "top",
        //         align: "right"
        //     },
        //     time: 1000,
        // });
        flag = false;
    }else{
        var periodPattern = /^[A-Za-z]{1,}$/;
        // Test the input value against the pattern
        if (!periodPattern.test(e_limit.value)) {
            let parentFormGroup = $('#e_limit').closest('.form-group');
            parentFormGroup.addClass('has-error');
            $.notify({
                icon: 'fas fa-sort',
                title: 'Validation Error',
                message: 'Limit period must be at least 1 characters long and contain only letters.',
            },{
                type: 'danger',
                placement: {
                    from: "top",
                    align: "right"
                },
                time: 1000,
            });
            flag = false;
        }else{
            let parentFormGroup = $('#e_limit').closest('.form-group');
            parentFormGroup.removeClass('has-error');
            $('#e_limit').selectpicker('setStyle', 'border-gray', 'add');
            $('#e_limit').selectpicker('setStyle', 'border-danger', 'remove');
        }
    }
    if (e_type.value == '') {
        let parentFormGroup = $('#e_type').closest('.form-group');
        parentFormGroup.addClass('has-error');
        $('#e_type').selectpicker('setStyle', 'border-gray', 'remove');
        $('#e_type').selectpicker('setStyle', 'border-danger', 'add');
        // $.notify({
        //     icon: 'fas fa-sliders',
        //     title: 'Validation Error',
        //     message: 'Please enter a valid limit type.',
        // }, {
        //     type: 'danger',
        //     placement: {
        //         from: "top",
        //         align: "right"
        //     },
        //     time: 1000,
        // });
        flag = false;
    }else{
        var typePattern = /^[A-Za-z]{1,}$/;
        // Test the input value against the pattern
        if (!typePattern.test(e_type.value)) {
            let parentFormGroup = $('#e_type').closest('.form-group');
            parentFormGroup.addClass('has-error');
            $.notify({
                icon: 'fas fa-sliders',
                title: 'Validation Error',
                message: 'Limit type must be at least 2 characters long and contain only letters.',
            },{
                type: 'danger',
                placement: {
                    from: "top",
                    align: "right"
                },
                time: 1000,
            });
            flag = false;
        }else{
            let parentFormGroup = $('#e_type').closest('.form-group');
            parentFormGroup.removeClass('has-error');
            $('#e_type').selectpicker('setStyle', 'border-gray', 'add');
            $('#e_type').selectpicker('setStyle', 'border-danger', 'remove');
        }
    }

    if (flag) {
        // Create FormData object
        const formData = new FormData();
        // Append files to FormData
        formData.append(`limit_id`, limits_edit_list.value);
        formData.append(`e_limit`, e_limit.value);
        formData.append(`e_type`, e_type.value);

        $.ajax({
            url: '/fleetpanal/limit/edit/api/',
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
                    swal("Submittion Error!", "Limit already exists.", {
                        icon: "error",
                        buttons: false,
                        timer: 2000
                    });
                }
                if (t.status == 'limit_error') {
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
                    swal("Sorry!", "Can't edit the selected limit.", {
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
                    swal("Thank you", "The Limit has been updated successfully.", {
                        icon: "success",
                        buttons: false,
                        timer: 2000
                    });
                    document.getElementById('resetEditLimit').click();
                    getAllLimits();
                    document.getElementById("reset").click();
                }

            },
        });
    }
});

document.getElementById('resetEditLimit').addEventListener('click', () => {
    $('#limits_edit_list').selectpicker('val', '');
    document.getElementById('e_limit').value = '';
    document.getElementById('e_limit').setAttribute('disabled', 'true');
    $('#e_limit').selectpicker('refresh');
    document.getElementById('e_type').value = '';
    document.getElementById('e_type').setAttribute('disabled', 'true');
    $('#e_type').selectpicker('refresh');

    // Loop over each element and remove the 'has-error' class if it exists
    document.querySelectorAll('.form-group').forEach((formGroup) => {
        if (formGroup.classList.contains('has-error')) {
            formGroup.classList.remove('has-error');
        }
    });
});

document.getElementById('submitDeleteLimit').addEventListener('click', () => {
    var limits_list = document.getElementById('limits_list');
    var flag = true;
    // Get the selected options as an array of values
    const selectedValues = Array.from(limits_list.selectedOptions).map(option => option.value);
    console.log(selectedValues);
    if (selectedValues.length == 0) {
        $.notify({
            icon: 'fas fa-trash',
            title: 'Validation Error',
            message: 'Please choose at least one limit to delete.',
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
            formData.append('limits_ids', id);
        });
        $.ajax({
            url: "/fleetpanal/limit/delete/api/",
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
                    swal("Thank you", "The selected limits has been deleted successfully.", {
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
                getAllLimits();
                document.getElementById('resetDeleteLimit').click();
                document.getElementById("reset").click();
            },
        });
    }
});

document.getElementById('resetDeleteLimit').addEventListener('click', () => {
    $('#limits_list').selectpicker('val', '');
});